import os
import tempfile
import cv2
import mediapipe as mp
from mediapipe.tasks import python
from mediapipe.tasks.python import vision
import numpy as np
from fastapi import FastAPI, File, Form, UploadFile
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

MODEL_PATH = os.path.join(os.path.dirname(__file__), "pose_landmarker_lite.task")

# MediaPipe Landmark Indices
LEFT_SHOULDER, RIGHT_SHOULDER = 11, 12
LEFT_ELBOW, RIGHT_ELBOW = 13, 14
LEFT_WRIST, RIGHT_WRIST = 15, 16
LEFT_HIP, RIGHT_HIP = 23, 24
LEFT_KNEE, RIGHT_KNEE = 25, 26
LEFT_ANKLE, RIGHT_ANKLE = 27, 28

# Global Thresholds
MIN_DURATION_SEC = 2.0
MAX_DURATION_SEC = 25.0
MAX_MID_PAUSE_SEC = 1.0
MOTION_THRESHOLD = 0.015  # Torso-normalized ankle movement per processed step
TARGET_PROCESS_FPS = 15.0


def calculate_angle(a, b, c):
    a, b, c = np.array(a), np.array(b), np.array(c)
    radians = np.arctan2(c[1] - b[1], c[0] - b[0]) - np.arctan2(
        a[1] - b[1], a[0] - b[0]
    )
    angle = np.abs(radians * 180.0 / np.pi)
    if angle > 180.0:
        angle = 360.0 - angle
    return float(angle)


def smooth_signal(arr, window=3):
    """Simple moving average to suppress MediaPipe jitter."""
    if len(arr) < window:
        return np.array(arr, dtype=float)
    kernel = np.ones(window) / window
    return np.convolve(arr, kernel, mode="same")


def strict_score_in_range(value, ideal_min, ideal_max, tolerance=15):
    """Piecewise scoring: 95 inside ideal range, smooth drop outside."""
    if ideal_min <= value <= ideal_max:
        return 95
    dist = min(abs(value - ideal_min), abs(value - ideal_max))
    penalty = (dist / max(tolerance, 1e-6)) * 55
    return int(max(20, round(95 - penalty)))


def count_zero_crossings(signal, deadzone, min_gap_sec, times):
    """Counts meaningful oscillation cycles (steps or cuts) with deadzone + cooldown."""
    cleaned = np.copy(signal)
    cleaned[np.abs(cleaned) < deadzone] = 0.0

    last_sign = 0
    last_event_time = -999.0
    count = 0

    for val, t in zip(cleaned, times):
        if val == 0.0:
            continue
        sign = 1 if val > 0 else -1
        if last_sign != 0 and sign != last_sign:
            if (t - last_event_time) >= min_gap_sec:
                count += 1
                last_event_time = t
        last_sign = sign

    return count


@app.get("/")
def health():
    return {"status": "TalentScout AI Service v5 (Biomechanics + Edge-Case Hardened)"}


def analyze_30m_sprint(frame_records, duration_sec, frames_checked, detected_frames, drill):
    active_indices = [i for i, r in enumerate(frame_records) if r["active"]]
    if len(active_indices) < 5:
        return {
            "error": "No continuous running movement detected. Please upload a valid 30m sprint video."
        }

    start_idx = active_indices[0]
    end_idx = active_indices[-1]
    trimmed = frame_records[start_idx : end_idx + 1]

    # Mid-sprint pause check
    pause_start_time = None
    for r in trimmed:
        if not r["active"]:
            if pause_start_time is None:
                pause_start_time = r["time"]
            elif (r["time"] - pause_start_time) > MAX_MID_PAUSE_SEC:
                return {
                    "error": f"Invalid attempt: Detected a pause longer than {MAX_MID_PAUSE_SEC:.0f}s during the sprint. Please record a continuous run."
                }
        else:
            pause_start_time = None

    active = [r for r in trimmed if r["active"]]
    active_duration_sec = max(trimmed[-1]["time"] - trimmed[0]["time"], 0.5)
    times = np.array([r["time"] for r in active])

    # Detect approximate camera view (side vs front) using median shoulder width / torso ratio
    median_shoulder_ratio = float(np.median([r["shoulder_to_torso"] for r in active]))
    camera_view = "front" if median_shoulder_ratio > 0.58 else "side"

    # Torso-normalized step oscillation signals
    knee_sig = smooth_signal([r["knee_diff_norm"] for r in active], window=3)
    ankle_sig = smooth_signal([r["ankle_diff_norm"] for r in active], window=3)

    # Front view has smaller vertical knee separation; adapt deadzone automatically
    knee_deadzone = 0.04 if camera_view == "front" else 0.06
    ankle_deadzone = 0.06 if camera_view == "front" else 0.09

    # Cooldown 0.14s prevents double-counting noise (max ~7 steps/sec physical limit)
    steps_knee = count_zero_crossings(knee_sig, knee_deadzone, 0.14, times)
    steps_ankle = count_zero_crossings(ankle_sig, ankle_deadzone, 0.14, times)

    # Take the more reliable signal (max when front-occluded, average otherwise)
    if camera_view == "front":
        steps = max(steps_knee, steps_ankle)
    else:
        steps = round((steps_knee + steps_ankle) / 2.0)

    cadence_sps = steps / active_duration_sec

    # Core Biomechanical Averages
    avg_lean = float(np.mean([r["lean"] for r in active]))
    avg_elbow = float(np.mean([r["elbow"] for r in active]))
    # 90th percentile ignores occasional crossed-leg frames while capturing peak extension
    max_stride_ratio = float(np.percentile([r["stride_ratio"] for r in active], 90))

    # --- Biomechanical Speed Index (Cadence × Stride Length) ---
    # Rewards athletes who either turn legs fast OR take long, powerful strides
    velocity_index = cadence_sps * max_stride_ratio

    speed_cadence_score = strict_score_in_range(cadence_sps, 3.6, 5.5, tolerance=2.0)
    stride_score = strict_score_in_range(max_stride_ratio, 1.05, 2.3, tolerance=0.75)
    velocity_score = strict_score_in_range(velocity_index, 4.2, 9.5, tolerance=2.8)

    # Posture ideal depends slightly on view
    if camera_view == "side":
        posture_score = strict_score_in_range(avg_lean, 10, 28, tolerance=14)
    else:
        posture_score = strict_score_in_range(avg_lean, 3, 20, tolerance=14)

    arm_score = strict_score_in_range(avg_elbow, 75, 110, tolerance=25)
    visibility_ratio = detected_frames / max(frames_checked, 1)
    consistency_score = min(100, round(visibility_ratio * 100))

    overall_score = round(
        (velocity_score * 0.30)
        + (speed_cadence_score * 0.20)
        + (stride_score * 0.15)
        + (posture_score * 0.15)
        + (arm_score * 0.15)
        + (consistency_score * 0.05)
    )

    # Slow jog cap ONLY if BOTH cadence AND velocity index are genuinely low
    is_slow_jog = (cadence_sps < 2.2) and (velocity_index < 2.8)
    if is_slow_jog:
        overall_score = min(overall_score, 52)

    feedback = []
    if camera_view == "front":
        feedback.append(
            "Note: Front view detected — side-profile videos give the most accurate stride length and forward-lean readings."
        )

    if is_slow_jog:
        feedback.append(
            f"Overall sprint intensity is low (cadence {cadence_sps:.1f} steps/sec, stride ratio {max_stride_ratio:.2f}). Aim for a more explosive drive."
        )
    elif cadence_sps < 3.4 and max_stride_ratio >= 1.35:
        feedback.append(
            f"Strong long strides ({max_stride_ratio:.2f}× torso) compensating well for lower cadence ({cadence_sps:.1f} steps/sec)."
        )
    elif cadence_sps >= 3.6:
        feedback.append(f"Solid sprint cadence ({cadence_sps:.1f} steps/sec)!")
    else:
        feedback.append(
            f"Cadence is moderate ({cadence_sps:.1f} steps/sec) — focus on quicker ground contact and faster leg turnover."
        )

    if camera_view == "side":
        if avg_lean < 10:
            feedback.append(
                f"Posture is slightly upright ({avg_lean:.1f}° lean) — lean forward 10°–28° during acceleration."
            )
        elif avg_lean > 28:
            feedback.append(
                f"Forward lean is excessive ({avg_lean:.1f}°) — keep your core braced and posture balanced."
            )
        else:
            feedback.append("Good forward lean posture.")

    if avg_elbow < 75 or avg_elbow > 110:
        feedback.append("Keep elbows bent around 90° and drive your arms straight back and forward.")
    else:
        feedback.append("Solid arm swing mechanics.")

    return {
        "drill": drill,
        "overallScore": overall_score,
        "metrics": {
            "speedCadence": speed_cadence_score,
            "stridePower": stride_score,
            "velocityIndex": velocity_score,
            "posture": posture_score,
            "armMechanics": arm_score,
            "consistency": consistency_score,
        },
        "rawStats": {
            "cameraViewDetected": camera_view,
            "videoDurationSec": round(duration_sec, 2),
            "activeSprintDurationSec": round(active_duration_sec, 2),
            "estimatedSteps": int(steps),
            "cadenceStepsPerSec": round(cadence_sps, 2),
            "strideToTorsoRatio": round(max_stride_ratio, 2),
            "velocityIndex": round(velocity_index, 2),
            "avgForwardLeanDeg": round(avg_lean, 1),
            "avgElbowAngleDeg": round(avg_elbow, 1),
            "framesAnalyzed": len(active),
        },
        "feedback": feedback,
    }


def analyze_agility_t_test(frame_records, duration_sec, frames_checked, detected_frames, drill):
    active_indices = [i for i, r in enumerate(frame_records) if r["active"]]
    if len(active_indices) < 6:
        return {
            "error": "No continuous agility movement detected. Please upload a clear T-Test video from the front view."
        }

    active = frame_records[active_indices[0] : active_indices[-1] + 1]
    active_duration_sec = max(active[-1]["time"] - active[0]["time"], 0.5)

    hip_xs = smooth_signal([r["hip_x"] for r in active], window=3)
    torso_lens = np.array([r["torso_len"] for r in active])
    median_torso = max(float(np.median(torso_lens)), 0.05)
    times = np.array([r["time"] for r in active])

    dt = np.maximum(np.diff(times), 1e-3)
    # Torso-normalized horizontal velocity (torso lengths per second)
    vx_norm = (np.diff(hip_xs) / dt) / median_torso
    vx_norm = smooth_signal(vx_norm, window=3)

    # Count crisp lateral direction changes (deadzone 0.35 torso/s, cooldown 0.35s)
    direction_changes = count_zero_crossings(
        vx_norm, deadzone=0.35, min_gap_sec=0.35, times=times[1:]
    )

    # Peak lateral speed (90th percentile ignores single-frame spikes)
    abs_vx = np.abs(vx_norm)
    peak_lateral_speed = float(np.percentile(abs_vx, 90)) if len(abs_vx) > 0 else 0.0

    # Left vs Right lateral shuffle symmetry
    left_speeds = abs_vx[vx_norm < -0.35]
    right_speeds = abs_vx[vx_norm > 0.35]
    avg_left = float(np.median(left_speeds)) if len(left_speeds) > 0 else 0.0
    avg_right = float(np.median(right_speeds)) if len(right_speeds) > 0 else 0.0

    if max(avg_left, avg_right) > 0:
        symmetry_score = round(min(100, (min(avg_left, avg_right) / max(avg_left, avg_right)) * 100))
    else:
        symmetry_score = 35

    avg_knee_angle = float(np.mean([r["knee_angle"] for r in active]))
    avg_lean = float(np.mean([r["lean"] for r in active]))

    cuts_score = strict_score_in_range(direction_changes, 2, 6, tolerance=2)
    lateral_speed_score = strict_score_in_range(peak_lateral_speed, 1.2, 4.5, tolerance=1.5)
    low_stance_score = strict_score_in_range(avg_knee_angle, 110, 148, tolerance=30)
    posture_score = strict_score_in_range(avg_lean, 6, 25, tolerance=15)
    visibility_ratio = detected_frames / max(frames_checked, 1)
    consistency_score = min(100, round(visibility_ratio * 100))

    overall_score = round(
        (cuts_score * 0.25)
        + (lateral_speed_score * 0.20)
        + (low_stance_score * 0.20)
        + (symmetry_score * 0.15)
        + (posture_score * 0.10)
        + (consistency_score * 0.10)
    )

    feedback = []
    if direction_changes < 2:
        feedback.append(
            "Few direction changes detected — record from the front facing the cones so both left and right shuffles are clearly visible."
        )
    else:
        feedback.append(f"Detected {direction_changes} crisp direction changes during the T-Test!")

    if avg_knee_angle > 150:
        feedback.append(
            f"Stance is too tall (avg knee angle {avg_knee_angle:.0f}°) — bend your knees lower for faster lateral cuts."
        )
    else:
        feedback.append("Good low center of gravity during lateral transitions.")

    if symmetry_score < 75:
        feedback.append(
            f"Noticeable left/right shuffle speed gap (symmetry {symmetry_score}%) — build equal push-off power on both legs."
        )
    else:
        feedback.append(f"Balanced left/right shuffle symmetry ({symmetry_score}%).")

    return {
        "drill": drill,
        "overallScore": overall_score,
        "metrics": {
            "changeOfDirection": cuts_score,
            "lateralSpeed": lateral_speed_score,
            "lowStance": low_stance_score,
            "lateralSymmetry": symmetry_score,
            "posture": posture_score,
            "consistency": consistency_score,
        },
        "rawStats": {
            "videoDurationSec": round(duration_sec, 2),
            "activeDrillDurationSec": round(active_duration_sec, 2),
            "directionChangesDetected": int(direction_changes),
            "peakLateralSpeedTorsoPerSec": round(peak_lateral_speed, 2),
            "avgKneeBendDeg": round(avg_knee_angle, 1),
            "avgTorsoLeanDeg": round(avg_lean, 1),
            "framesAnalyzed": len(active),
        },
        "feedback": feedback,
    }


@app.post("/analyze-video")
async def analyze_video(
    file: UploadFile = File(...),
    drill: str = Form("30m_sprint"),
):
    if not os.path.exists(MODEL_PATH):
        return {"error": "pose_landmarker_lite.task file is missing."}

    with tempfile.NamedTemporaryFile(delete=False, suffix=".mp4") as tmp:
        tmp.write(await file.read())
        temp_path = tmp.name

    try:
        cap = cv2.VideoCapture(temp_path)
        if not cap.isOpened():
            return {"error": "Could not open the video file."}

        fps = cap.get(cv2.CAP_PROP_FPS)
        if not fps or fps <= 0 or np.isnan(fps):
            fps = 30.0
        total_frames = cap.get(cv2.CAP_PROP_FRAME_COUNT) or 0
        duration_sec = total_frames / fps if total_frames > 0 else 0

        if duration_sec < MIN_DURATION_SEC or duration_sec > MAX_DURATION_SEC:
            return {
                "error": f"Invalid video duration ({duration_sec:.1f}s). Please upload a clip between {MIN_DURATION_SEC:.0f} and {MAX_DURATION_SEC:.0f} seconds."
            }

        # Dynamic frame skip to normalize processing around ~15 FPS
        frame_step = max(1, int(round(fps / TARGET_PROCESS_FPS)))

        frame_records = []
        frames_checked = 0
        detected_frames = 0
        prev_ankle_pts = None

        base_options = python.BaseOptions(model_asset_path=MODEL_PATH)
        options = vision.PoseLandmarkerOptions(
            base_options=base_options,
            running_mode=vision.RunningMode.VIDEO,
            num_poses=1,
            min_pose_detection_confidence=0.45,
            min_tracking_confidence=0.45,
        )

        with vision.PoseLandmarker.create_from_options(options) as landmarker:
            frame_idx = 0
            while cap.isOpened():
                ret, frame = cap.read()
                if not ret:
                    break

                if frame_idx % frame_step != 0:
                    frame_idx += 1
                    continue

                frames_checked += 1
                rgb_frame = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
                mp_image = mp.Image(image_format=mp.ImageFormat.SRGB, data=rgb_frame)
                timestamp_sec = frame_idx / fps
                timestamp_ms = int(timestamp_sec * 1000)

                result = landmarker.detect_for_video(mp_image, timestamp_ms)

                if result.pose_landmarks and len(result.pose_landmarks) > 0:
                    detected_frames += 1
                    lm = result.pose_landmarks[0]

                    l_sh = np.array([lm[LEFT_SHOULDER].x, lm[LEFT_SHOULDER].y])
                    r_sh = np.array([lm[RIGHT_SHOULDER].x, lm[RIGHT_SHOULDER].y])
                    l_hip = np.array([lm[LEFT_HIP].x, lm[LEFT_HIP].y])
                    r_hip = np.array([lm[RIGHT_HIP].x, lm[RIGHT_HIP].y])

                    mid_sh = (l_sh + r_sh) / 2.0
                    mid_hip = (l_hip + r_hip) / 2.0

                    l_el = np.array([lm[LEFT_ELBOW].x, lm[LEFT_ELBOW].y])
                    r_el = np.array([lm[RIGHT_ELBOW].x, lm[RIGHT_ELBOW].y])
                    l_wr = np.array([lm[LEFT_WRIST].x, lm[LEFT_WRIST].y])
                    r_wr = np.array([lm[RIGHT_WRIST].x, lm[RIGHT_WRIST].y])

                    l_knee = np.array([lm[LEFT_KNEE].x, lm[LEFT_KNEE].y])
                    r_knee = np.array([lm[RIGHT_KNEE].x, lm[RIGHT_KNEE].y])
                    l_ankle = np.array([lm[LEFT_ANKLE].x, lm[LEFT_ANKLE].y])
                    r_ankle = np.array([lm[RIGHT_ANKLE].x, lm[RIGHT_ANKLE].y])

                    torso_len = max(float(np.linalg.norm(mid_sh - mid_hip)), 0.05)
                    shoulder_width = float(np.linalg.norm(l_sh - r_sh))

                    curr_ankle_pts = np.array([l_ankle, r_ankle])
                    if prev_ankle_pts is not None:
                        move_dist = float(
                            np.mean(np.linalg.norm(curr_ankle_pts - prev_ankle_pts, axis=1))
                            / torso_len
                        )
                    else:
                        move_dist = 0.0
                    prev_ankle_pts = curr_ankle_pts

                    is_active = move_dist >= MOTION_THRESHOLD

                    vertical_pt = np.array([mid_hip[0], mid_hip[1] - 0.3])
                    lean = calculate_angle(mid_sh, mid_hip, vertical_pt)
                    elbow = (
                        calculate_angle(l_sh, l_el, l_wr)
                        + calculate_angle(r_sh, r_el, r_wr)
                    ) / 2.0

                    ankle_dist = float(np.linalg.norm(l_ankle - r_ankle))
                    knee_angle = (
                        calculate_angle(l_hip, l_knee, l_ankle)
                        + calculate_angle(r_hip, r_knee, r_ankle)
                    ) / 2.0

                    frame_records.append(
                        {
                            "time": timestamp_sec,
                            "active": is_active,
                            "torso_len": torso_len,
                            "shoulder_to_torso": shoulder_width / torso_len,
                            "lean": lean,
                            "elbow": elbow,
                            "knee_diff_norm": float((l_knee[1] - r_knee[1]) / torso_len),
                            "ankle_diff_norm": float((l_ankle[1] - r_ankle[1]) / torso_len),
                            "stride_ratio": ankle_dist / torso_len,
                            "hip_x": float(mid_hip[0]),
                            "knee_angle": float(knee_angle),
                        }
                    )

                frame_idx += 1

        cap.release()

        if detected_frames < 8 or len(frame_records) < 8:
            return {
                "error": "Athlete is not clearly visible in the video. Please upload a clear drill video."
            }

        if "agility" in drill.lower() or "t-test" in drill.lower():
            return analyze_agility_t_test(
                frame_records, duration_sec, frames_checked, detected_frames, drill
            )

        return analyze_30m_sprint(
            frame_records, duration_sec, frames_checked, detected_frames, drill
        )

    finally:
        if os.path.exists(temp_path):
            os.remove(temp_path)