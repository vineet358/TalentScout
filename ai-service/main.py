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


def calculate_angle(a, b, c):
    a, b, c = np.array(a), np.array(b), np.array(c)
    radians = np.arctan2(c[1] - b[1], c[0] - b[0]) - np.arctan2(
        a[1] - b[1], a[0] - b[0]
    )
    angle = np.abs(radians * 180.0 / np.pi)
    if angle > 180.0:
        angle = 360 - angle
    return angle


def strict_score_in_range(value, ideal_min, ideal_max, tolerance=15):
    """Strict scoring: score drops sharply when the value falls outside the ideal range."""
    if ideal_min <= value <= ideal_max:
        return 95
    dist = min(abs(value - ideal_min), abs(value - ideal_max))
    penalty = (dist / tolerance) * 55
    return max(20, round(95 - penalty))


@app.get("/")
def health():
    return {"status": "TalentScout AI Service v2 running"}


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

        fps = cap.get(cv2.CAP_PROP_FPS) or 30.0
        total_frames = cap.get(cv2.CAP_PROP_FRAME_COUNT) or 0
        duration_sec = total_frames / fps if total_frames > 0 else 0

        lean_angles = []
        elbow_angles = []
        knee_y_diff = []
        ankle_spreads = []
        frames_checked = 0
        detected_frames = 0

        base_options = python.BaseOptions(model_asset_path=MODEL_PATH)
        options = vision.PoseLandmarkerOptions(
            base_options=base_options,
            running_mode=vision.RunningMode.VIDEO,
            num_poses=1,
            min_pose_detection_confidence=0.5,
            min_tracking_confidence=0.5,
        )

        with vision.PoseLandmarker.create_from_options(options) as landmarker:
            frame_idx = 0
            while cap.isOpened():
                ret, frame = cap.read()
                if not ret:
                    break

                # Process every 2nd frame to avoid missing fast footsteps
                if frame_idx % 2 != 0:
                    frame_idx += 1
                    continue

                frames_checked += 1
                rgb_frame = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
                mp_image = mp.Image(image_format=mp.ImageFormat.SRGB, data=rgb_frame)
                timestamp_ms = int((frame_idx / fps) * 1000)

                result = landmarker.detect_for_video(mp_image, timestamp_ms)

                if result.pose_landmarks and len(result.pose_landmarks) > 0:
                    detected_frames += 1
                    lm = result.pose_landmarks[0]

                    # Right-side keypoints for torso lean and elbow angle
                    r_sh = [lm[RIGHT_SHOULDER].x, lm[RIGHT_SHOULDER].y]
                    r_hip = [lm[RIGHT_HIP].x, lm[RIGHT_HIP].y]
                    r_el = [lm[RIGHT_ELBOW].x, lm[RIGHT_ELBOW].y]
                    r_wr = [lm[RIGHT_WRIST].x, lm[RIGHT_WRIST].y]

                    l_knee = lm[LEFT_KNEE]
                    r_knee = lm[RIGHT_KNEE]
                    l_ankle = lm[LEFT_ANKLE]
                    r_ankle = lm[RIGHT_ANKLE]

                    # Torso height for scale normalization (camera distance independent)
                    torso_len = max(
                        np.linalg.norm(np.array(r_sh) - np.array(r_hip)), 0.05
                    )

                    # 1. Forward Lean Angle
                    vertical_pt = [r_hip[0], r_hip[1] - 0.3]
                    lean_angles.append(calculate_angle(r_sh, r_hip, vertical_pt))

                    # 2. Elbow Angle
                    elbow_angles.append(calculate_angle(r_sh, r_el, r_wr))

                    # 3. Knee Y difference (for step cadence zero-crossing)
                    knee_y_diff.append(l_knee.y - r_knee.y)

                    # 4. Normalized stride spread (horizontal/vertical ankle gap)
                    ankle_dist = np.linalg.norm(
                        np.array([l_ankle.x - r_ankle.x, l_ankle.y - r_ankle.y])
                    )
                    ankle_spreads.append(ankle_dist / torso_len)

                frame_idx += 1

        cap.release()

        if detected_frames < 8 or duration_sec <= 0.5:
            return {
                "error": "Athlete is not clearly visible or the video is too short."
            }

        # --- Calculate Real Metrics ---
        avg_lean = float(np.mean(lean_angles))
        avg_elbow = float(np.mean(elbow_angles))
        max_stride_ratio = float(np.percentile(ankle_spreads, 90))

        # Step counting via zero-crossings of (left_knee.y - right_knee.y)
        knee_arr = np.array(knee_y_diff)
        # Small deadband to ignore jitter/noise
        knee_arr[np.abs(knee_arr) < 0.015] = 0
        signs = np.sign(knee_arr)
        nonzero_signs = signs[signs != 0]
        steps = int(np.sum(np.diff(nonzero_signs) != 0))
        cadence_sps = steps / duration_sec  # steps per second

        visibility_ratio = detected_frames / max(frames_checked, 1)

        # --- Strict Component Scoring ---
        # Cadence ideal for sprint: 3.8 - 5.5 steps/sec
        speed_cadence_score = strict_score_in_range(
            cadence_sps, 3.8, 5.5, tolerance=2.0
        )
        # Stride power ratio ideal: > 1.0x torso length
        stride_score = strict_score_in_range(
            max_stride_ratio, 1.0, 2.2, tolerance=0.7
        )
        # Forward lean ideal: 12° - 28°
        posture_score = strict_score_in_range(avg_lean, 12, 28, tolerance=12)
        # Elbow angle ideal: 75° - 108°
        arm_score = strict_score_in_range(avg_elbow, 75, 108, tolerance=25)
        consistency_score = min(100, round(visibility_ratio * 100))

        # Weighted Overall Score (Speed/Cadence & Stride have highest weight)
        overall_score = round(
            (speed_cadence_score * 0.35)
            + (stride_score * 0.20)
            + (posture_score * 0.25)
            + (arm_score * 0.15)
            + (consistency_score * 0.05)
        )

        # --- Hard Cap Penalty for Slow Jogging ---
        is_slow_jog = cadence_sps < 2.8
        if is_slow_jog:
            overall_score = min(overall_score, 52)

        # --- Actionable Coaching Feedback ---
        feedback = []
        if is_slow_jog:
            feedback.append(
                f"Speed is too low ({cadence_sps:.1f} steps/sec) — this looks like a slow jog rather than a sprint. Aim for higher intensity and an explosive drive."
            )
        elif cadence_sps < 3.6:
            feedback.append(
                f"Cadence ({cadence_sps:.1f} steps/sec) is slightly slow — focus on quick ground contact and faster leg turnover."
            )
        else:
            feedback.append(
                f"Solid sprint cadence ({cadence_sps:.1f} steps/sec)!"
            )

        if avg_lean < 12:
            feedback.append(
                f"Body posture is too upright ({avg_lean:.1f}° lean) — maintain a 12°–28° forward lean during the sprint."
            )
        elif avg_lean > 28:
            feedback.append(
                f"Forward lean is excessive ({avg_lean:.1f}°) — keep your core tight and posture balanced."
            )
        else:
            feedback.append("Good forward lean posture.")

        if avg_elbow < 75 or avg_elbow > 108:
            feedback.append("Keep your elbows bent around 90° and pump your arms actively.")
        else:
            feedback.append("Solid arm swing angle.")

        return {
            "drill": drill,
            "overallScore": overall_score,
            "metrics": {
                "speedCadence": speed_cadence_score,
                "stridePower": stride_score,
                "posture": posture_score,
                "armMechanics": arm_score,
                "consistency": consistency_score,
            },
            "rawStats": {
                "durationSec": round(duration_sec, 2),
                "estimatedSteps": steps,
                "cadenceStepsPerSec": round(cadence_sps, 2),
                "avgForwardLeanDeg": round(avg_lean, 1),
                "avgElbowAngleDeg": round(avg_elbow, 1),
                "strideToTorsoRatio": round(max_stride_ratio, 2),
                "framesAnalyzed": detected_frames,
            },
            "feedback": feedback,
        }

    finally:
        if os.path.exists(temp_path):
            os.remove(temp_path)