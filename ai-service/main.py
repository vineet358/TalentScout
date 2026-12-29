from dataclasses import dataclass
from collections import deque
import logging
import threading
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
    allow_origins=[v.strip() for v in os.getenv("CORS_ORIGINS", "*").split(",")],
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

# Drill-wise Duration Rules (seconds)
DRILL_DURATION_RULES = {
    "sprint": {"min": 4.8, "max": 7.5, "label": "4.8–7.5 seconds"},
    "agility_t_test": {"min": 5.5, "max": 22.0, "label": "5.5–22 seconds"},
}

SCOUT_READY_CUTOFF = 60
MAX_MID_PAUSE_SEC = 1.0
MOTION_THRESHOLD = 0.015
TARGET_PROCESS_FPS = 15.0


def get_drill_key(drill: str) -> str | None:
    d = "_".join(drill.lower().replace("-", " ").replace("_", " ").split())
    if d in {"agility", "t_test", "agility_t_test", "ttest"}:
        return "agility_t_test"
    if d in {"sprint", "sprint_mechanics", "sprint_mechanics_assessment"}:
        return "sprint"
    return None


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
    if len(arr) < window:
        return np.array(arr, dtype=float)
    kernel = np.ones(window) / window
    return np.convolve(
        np.pad(arr, (window // 2, (window - 1) // 2), mode="edge"), kernel, mode="valid"
    )


def strict_score_in_range(value, ideal_min, ideal_max, tolerance=15):
    if ideal_min <= value <= ideal_max:
        return 95
    dist = min(abs(value - ideal_min), abs(value - ideal_max))
    penalty = (dist / max(tolerance, 1e-6)) * 55
    return int(max(20, round(95 - penalty)))


def count_zero_crossings(signal, deadzone, min_gap_sec, times):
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


@dataclass
class Candidate:
    pose: list
    hip: np.ndarray
    shoulder: np.ndarray
    size: float
    quality: float

    @classmethod
    def read(cls, pose, aspect, height, drill):
        if len(pose) < 29:
            return None
        indices = [11, 12, 23, 24, 25, 26, 27, 28]
        if drill == "sprint":
            indices.extend((13, 14, 15, 16))
        confidences = []
        for i in indices:
            p = pose[i]
            if not (
                0 <= p.x <= 1
                and 0 <= p.y <= 1
                and 0.35 <= (p.visibility or 0) <= 1
                and 0.35 <= (p.presence or 0) <= 1
            ):
                return None
            confidences.append(min(p.visibility, p.presence))

        def midpoint(i):
            return (
                np.array(
                    [(pose[i].x + pose[i + 1].x) * aspect, (pose[i].y + pose[i + 1].y)]
                )
                / 2
            )

        hip, shoulder = midpoint(23), midpoint(11)
        size = float(np.linalg.norm(hip - shoulder))
        # Distant athletes may be well resolved in high resolution footage.
        if size < max(0.022, 16 / height):
            return None
        return cls(pose, hip, shoulder, size, float(np.mean(confidences)))

    def overlaps(self, other):
        size = max(self.size, other.size)
        return (
            min(self.size, other.size) >= 0.55 * size
            and np.linalg.norm(self.hip - other.hip) < 0.52 * size
            and np.linalg.norm(self.shoulder - other.shoulder) < 0.62 * size
        )


class AthleteTracker:
    """Per-request track. Never average skeletons or switch to a distant bystander."""

    def __init__(self):
        self.last = None
        self.last_time = None
        self.secondary = None
        self.evidence = deque()
        self.multiple = False
        self.duplicates = 0

    def select(self, poses, t, width, height, drill):
        candidates = [
            c
            for p in poses
            if (c := Candidate.read(p, width / height, height, drill)) is not None
        ]
        while self.evidence and self.evidence[0] < t - 0.7:
            self.evidence.popleft()
        if not candidates:
            return None
        if self.last is None:
            primary = max(candidates, key=lambda c: c.size * c.quality)
        else:
            dt = t - self.last_time

            def cost(c):
                return (
                    np.linalg.norm(c.hip - self.last.hip) / self.last.size
                    + abs(np.log(c.size / self.last.size))
                    - 0.5 * c.quality
                )

            plausible = [
                c
                for c in candidates
                if 0.5 <= c.size / self.last.size <= 1.8
                and np.linalg.norm(c.hip - self.last.hip) / self.last.size
                <= min(2.8, 0.4 + 10 * dt)
            ]
            if not plausible:
                return None
            primary = min(plausible, key=cost)
        for other in candidates:
            if other is primary:
                continue
            if primary.overlaps(other):
                self.duplicates += 1
                continue
            if other.size < 0.55 * primary.size:
                continue
            if self.evidence:
                dt = t - self.evidence[-1]
                if dt > 0.22 or np.linalg.norm(
                    other.hip - self.secondary.hip
                ) > self.secondary.size * (0.5 + 10 * dt):
                    self.evidence.clear()
            self.secondary = other
            self.evidence.append(t)
            if len(self.evidence) >= 6 and t - self.evidence[0] >= 0.35:
                self.multiple = True
            break
        self.last, self.last_time = primary, t
        return primary.pose


def filter_id_switches(records):
    """Drops outlier frames caused by background people / MediaPipe ID switching."""
    if len(records) < 3:
        return records
    cleaned = [records[0]]
    for r in records[1:]:
        prev = cleaned[-1]
        ref_torso = max(prev["torso_len"], 1e-6)
        hip_jump = abs(r["hip_x"] - prev["hip_x"]) / ref_torso
        torso_jump = abs(r["torso_len"] - prev["torso_len"]) / ref_torso
        dt = r["time"] - prev["time"]
        if dt <= 0:
            return []
        if hip_jump > min(2.8, 0.4 + 10 * dt) or torso_jump > 0.8:
            continue
        cleaned.append(r)
    return cleaned


@app.get("/")
def health():
    return {"status": "TalentScout AI Service v8 (Sprint Mechanics + Agility T-Test)"}


def analyze_sprint_mechanics(
    frame_records, duration_sec, frames_checked, detected_frames, drill
):
    frame_records = filter_id_switches(frame_records)
    error = validate_track(frame_records, duration_sec, frames_checked)
    if error:
        return reject(error)
    detected_frames = len(frame_records)
    active_indices = [i for i, r in enumerate(frame_records) if r["active"]]
    if len(active_indices) < 6:
        return {
            "error": "No continuous running movement detected. Please upload a clear 5–7 second max-effort sprint video.",
            "countsAsAttempt": False,
        }

    trimmed = frame_records[active_indices[0] : active_indices[-1] + 1]

    active = [r for r in trimmed if r["active"]]
    active_duration_sec = max(trimmed[-1]["time"] - trimmed[0]["time"], 0.5)
    times = np.array([r["time"] for r in active])

    median_shoulder_ratio = float(np.median([r["shoulder_to_torso"] for r in active]))
    camera_view = "front" if median_shoulder_ratio > 0.58 else "side"

    knee_sig = smooth_signal([r["knee_diff_norm"] for r in active], window=3)
    ankle_sig = smooth_signal([r["ankle_diff_norm"] for r in active], window=3)

    knee_deadzone = 0.04 if camera_view == "front" else 0.06
    ankle_deadzone = 0.06 if camera_view == "front" else 0.09

    # At 15 Hz two samples are 133 ms apart. A 140 ms gap hides fast steps.
    steps_knee = count_zero_crossings(knee_sig, knee_deadzone, 0.10, times)
    steps_ankle = count_zero_crossings(ankle_sig, ankle_deadzone, 0.10, times)
    steps = (
        max(steps_knee, steps_ankle)
        if camera_view == "front"
        else round((steps_knee + steps_ankle) / 2.0)
    )

    if steps < 4:
        return reject(
            "Too few alternating steps. Show a continuous sprint with both feet visible."
        )
    cadence_sps = steps / active_duration_sec
    avg_lean = float(np.mean([r["lean"] for r in active]))
    avg_elbow = float(np.mean([r["elbow"] for r in active]))
    max_stride_ratio = float(np.percentile([r["stride_ratio"] for r in active], 90))

    velocity_index = cadence_sps * max_stride_ratio

    # Time manipulation / sped-up guard
    if cadence_sps > 6.8:
        return {
            "error": "Unrealistic cadence detected. Please upload a normal-speed (1x) video.",
            "countsAsAttempt": False,
        }

    speed_cadence_score = strict_score_in_range(cadence_sps, 3.6, 5.5, tolerance=2.0)
    stride_score = strict_score_in_range(max_stride_ratio, 1.05, 2.3, tolerance=0.75)
    velocity_score = strict_score_in_range(velocity_index, 4.2, 9.5, tolerance=2.8)
    posture_score = (
        strict_score_in_range(avg_lean, 10, 28, tolerance=14)
        if camera_view == "side"
        else strict_score_in_range(avg_lean, 3, 20, tolerance=14)
    )
    arm_score = strict_score_in_range(avg_elbow, 75, 110, tolerance=25)
    consistency_score = min(
        100, round((detected_frames / max(frames_checked, 1)) * 100)
    )

    overall_score = round(
        (velocity_score * 0.30)
        + (speed_cadence_score * 0.20)
        + (stride_score * 0.15)
        + (posture_score * 0.15)
        + (arm_score * 0.15)
        + (consistency_score * 0.05)
    )

    is_slow_jog = (cadence_sps < 2.2) and (velocity_index < 2.8)
    if is_slow_jog:
        overall_score = min(overall_score, 52)

    feedback = []
    if camera_view == "front":
        feedback.append(
            "Front view detected — side-profile videos give the most accurate stride length and forward-lean readings."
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
        feedback.append(
            "Keep elbows bent around 90° and drive your arms straight back and forward."
        )
    else:
        feedback.append("Solid arm swing mechanics.")

    return {
        "drill": "Sprint Mechanics Assessment",
        "drillKey": "sprint",
        "status": "valid",
        "countsAsAttempt": True,
        "scoutReady": overall_score >= SCOUT_READY_CUTOFF,
        "overallScore": overall_score,
        "metrics": {
            "velocityIndex": velocity_score,
            "speedCadence": speed_cadence_score,
            "stridePower": stride_score,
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


def reject(message):
    return {"error": message, "countsAsAttempt": False}


def validate_track(records, duration, checked):
    if len(records) < max(8, checked * 0.75):
        return "Too few reliable poses. Keep one athlete fully visible throughout."
    t = np.array([r["time"] for r in records])
    if (
        np.any(np.diff(t) <= 0)
        or np.max(np.diff(t)) > 0.4
        or t[0] > 0.35
        or duration - t[-1] > 0.4
    ):
        return "Tracking lost. Show the full start, movement and finish without cuts."
    moving = [r["time"] for r in records if r["active"]]
    if (
        len(moving) < max(6, len(records) * 0.30)
        or moving[-1] - moving[0] < duration * 0.55
    ):
        return "Too little continuous movement. Trim idle footage and retry."
    if max(np.diff(moving)) > MAX_MID_PAUSE_SEC + 1 / TARGET_PROCESS_FPS:
        return "Long pause detected. Record one continuous attempt."
    return None


def validate_t_path(x, scale, times):
    """Infer the stem and crossbar from image x and apparent body scale.
    Assumes a fixed, centered camera and one continuous attempt.
    """
    center = np.median(x[:4])
    offsets = (x - center) / np.median(scale)
    lo, hi = int(np.argmin(offsets)), int(np.argmax(offsets))
    first, second = sorted((lo, hi))
    short, long = sorted((-offsets[lo], offsets[hi]))
    if short < 0.60 or short < 0.45 * long:
        return "Show a full shuffle to both sides of the middle cone."
    band = min(0.55, 0.28 * short)
    if abs(np.median(offsets[-4:])) > max(0.35, band):
        return "Finish at the original start line, centered in the frame."
    outside = np.flatnonzero(np.abs(offsets) > band)
    a, b = int(outside[0]), int(outside[-1])
    marks = [0, a, first, second, b, len(x) - 1]
    if offsets[a] * offsets[first] <= 0 or offsets[b] * offsets[second] <= 0:
        return "Unexpected side movement during the approach or return."
    if np.any(np.diff(times[marks]) < [0.55, 0.22, 0.55, 0.22, 0.55]):
        return (
            "Show a straight approach, both shuffles, center return and final run back."
        )

    # Reject significant extra reversals while ignoring small steps and jitter.
    for start, end in zip(marks[1:4], marks[2:5]):
        segment = offsets[start : end + 1]
        directed = segment * np.sign(segment[-1] - segment[0])
        if np.max(np.maximum.accumulate(directed) - directed) > max(0.28, 0.20 * short):
            return "Extra reversal detected. Record a single uninterrupted T pattern."

    # Work in log scale for symmetric approach and retreat tests.
    z = np.log(scale)
    base, finish = np.median(z[:4]), np.median(z[-4:])
    bar = np.median(z[a : b + 1])
    delta = bar - base
    if abs(delta) < np.log(1.12):
        return "Straight sprint depth unclear. Use a fixed front or rear camera and show the start."
    progress = (z - base) / delta
    if abs(finish - base) > min(0.11, 0.38 * abs(delta)):
        return "Return all the way from the middle cone to the starting depth."
    crossbar = z[a : b + 1]
    if (
        np.percentile(np.abs(crossbar - bar), 90)
        > min(0.16, max(0.065, 0.36 * abs(delta)))
        or min(progress[a], progress[b]) < 0.60
    ):
        return "Curved or diagonal path detected. Stay level across both wings and return to center before running back."
    for leg in (progress[: a + 1], progress[b:][::-1]):
        if (
            np.max(np.maximum.accumulate(leg) - leg) > 0.45
            or np.count_nonzero((leg > 0.15) & (leg < 0.85)) < 3
        ):
            return "Approach or return is unclear. Show continuous straight movement without cuts."
    return a, b, first, second, float(np.exp(delta))


def sustained_speed(x, t):
    if t[-1] - t[0] < 0.6:
        return float("inf")
    start = t[t <= t[-1] - 0.6]
    speeds = abs(np.interp(start + 0.6, t, x) - x[: len(start)]) / 0.6
    return float(np.percentile(speeds, 90))


def review_oblique_return(x, scale, times):
    """Conservative, review-only fallback for a receding run with finish overshoot.

    Find the crossbar by depth before looking for lateral extrema. A runner
    passing the finish in an angled view can travel beyond both wing x values.
    Never use this approximation to establish automatic scouting eligibility.
    """
    base = np.median(scale[:4])
    bar = np.median(scale[len(scale) // 3 : 2 * len(scale) // 3])
    if bar > 0.70 * base or np.median(scale[-4:]) < 1.20 * base:
        return None
    depth = np.log(scale / base) / np.log(bar / base)
    far = np.flatnonzero(depth >= 0.78)
    if len(far) < 12:
        return None
    a, b = int(far[0]), int(far[-1])
    if times[a] - times[0] < 0.65 or times[-1] - times[b] < 0.65:
        return None
    # Require both depth transitions, and reject loops crossing near the camera.
    for leg in (depth[: a + 1], depth[b:][::-1]):
        if (
            np.count_nonzero((leg > 0.1) & (leg < 0.75)) < 3
            or np.max(np.maximum.accumulate(leg) - leg) > 0.4
        ):
            return None
    if (
        np.min(depth[a : b + 1]) < 0.45
        or np.percentile(abs(depth[a : b + 1] - 1), 90) > 0.72
    ):
        return None
    section = x[a : b + 1]
    first, second = sorted((a + int(np.argmin(section)), a + int(np.argmax(section))))
    span = abs(x[first] - x[second])
    center = (x[first] + x[second]) / 2
    if span < 2.4 * bar or max(abs(x[a] - center), abs(x[b] - center)) > 0.21 * span:
        return None
    if min(np.diff(times[[a, first, second, b]])) < 0.32:
        return None
    # Require passage through the initial x corridor after depth is recovered.
    start = np.median(x[:4])
    side = np.sign(start - center)
    if abs(start - center) < 0.15 * span or (x[-1] - start) * side < 0:
        return None
    if not np.any((abs(x[b:] - start) < 0.9 * base) & (scale[b:] >= 0.9 * base)):
        return None
    for i, j in ((0, a), (a, first), (first, second), (second, b), (b, len(x) - 1)):
        directed = x[i : j + 1] * np.sign(x[j] - x[i])
        if np.max(np.maximum.accumulate(directed) - directed) > 0.12 * span:
            return None
    return a, b, first, second, float(bar / base)


def analyze_agility_t_test(
    frame_records, duration_sec, frames_checked, detected_frames, drill
):
    active = filter_id_switches(frame_records)
    error = validate_track(active, duration_sec, frames_checked)
    if error:
        return reject(error)
    if sum(r["active"] for r in active) < 8:
        return reject("Insufficient agility movement.")
    if np.median([r["shoulder_to_torso"] for r in active]) < 0.43:
        return reject("Use a front or rear view of the T-Test.")
    times = np.array([r["time"] for r in active])
    hip_xs = smooth_signal([r["hip_x"] for r in active], 3)
    scale = smooth_signal([r["torso_len"] for r in active], 5)
    path = validate_t_path(hip_xs, scale, times)
    oblique = isinstance(path, str)
    if oblique:
        reviewed = review_oblique_return(hip_xs, scale, times)
        if reviewed is None:
            return reject(path)
        path = reviewed
    a, b, first, second, depth_growth_ratio = path
    for start, end in (
        (0, a),
        (a, first),
        (first, second),
        (second, b),
        (b, len(active) - 1),
    ):
        if sum(r["active"] for r in active[start : end + 1]) < max(
            2, 0.2 * (end - start)
        ):
            return reject(
                "Movement unclear in part of the T-Test. Keep both feet visible throughout."
            )
    movement = [r["time"] for r in active if r["active"]]
    active_duration_sec = movement[-1] - movement[0]
    median_torso = float(np.median(scale[a : b + 1]))
    hip_span = float(np.ptp(hip_xs[a : b + 1]) / median_torso)
    if hip_span < 1.2:
        return reject("Lateral shuffle too short. Show both wings.")
    # Normalize each interval in an angled view because apparent scale changes across the field.
    local_scale = (scale[a:b] + scale[a + 1 : b + 1]) / 2 if oblique else median_torso
    displacements = np.diff(hip_xs[a : b + 1]) / local_scale
    vx_norm = smooth_signal(displacements / np.diff(times[a : b + 1]), 3)
    abs_vx = np.abs(vx_norm)
    if min(np.sum(vx_norm < -0.35), np.sum(vx_norm > 0.35)) < 3:
        return reject("Both lateral pushes must be visible.")
    direction_changes = count_zero_crossings(vx_norm, 0.35, 0.35, times[a + 1 : b + 1])
    if direction_changes < 2:
        return reject("Both lateral turns must be visible.")
    flagged = oblique or direction_changes > 3
    detected_frames = len(active)
    peak_lateral_speed = float(np.percentile(abs_vx, 90)) if len(abs_vx) > 0 else 0.0
    # In oblique footage, crouching can inflate short peaks. Require sustained speed over a 0.6 s window for rejection.
    if peak_lateral_speed > 6.5 and (
        not oblique
        or peak_lateral_speed > 8.0
        or sustained_speed(np.r_[0, np.cumsum(displacements)], times[a : b + 1]) > 6.5
    ):
        return {
            "error": "Unrealistic lateral speed detected. Please upload a normal-speed (1x) video.",
            "countsAsAttempt": False,
        }

    # Left vs Right lateral shuffle symmetry
    left_speeds = abs_vx[vx_norm < -0.35]
    right_speeds = abs_vx[vx_norm > 0.35]
    avg_left = float(np.median(left_speeds)) if len(left_speeds) > 0 else 0.0
    avg_right = float(np.median(right_speeds)) if len(right_speeds) > 0 else 0.0
    symmetry_score = (
        round(min(100, (min(avg_left, avg_right) / max(avg_left, avg_right)) * 100))
        if max(avg_left, avg_right) > 0
        else 35
    )

    lateral = active[a : b + 1]
    avg_knee_angle = float(np.mean([r["knee_angle"] for r in lateral]))
    avg_lean = float(np.mean([r["lean"] for r in active]))

    # Preserve original metric weights
    lateral_speed_score = strict_score_in_range(
        peak_lateral_speed, 1.2, 4.5, tolerance=1.5
    )
    low_stance_score = strict_score_in_range(avg_knee_angle, 110, 148, tolerance=30)
    posture_score = strict_score_in_range(avg_lean, 6, 25, tolerance=15)
    cuts_score = strict_score_in_range(direction_changes, 2, 6, tolerance=2)
    consistency_score = min(
        100, round((detected_frames / max(frames_checked, 1)) * 100)
    )

    overall_score = round(
        (lateral_speed_score * 0.30)
        + (low_stance_score * 0.25)
        + (symmetry_score * 0.20)
        + (posture_score * 0.10)
        + (consistency_score * 0.10)
        + (cuts_score * 0.05)
    )

    feedback = []
    if oblique:
        feedback.append(
            "Angled view with finish overshoot. Review the cone positions and return manually. Speed is approximate."
        )
    if peak_lateral_speed > 6.5:
        feedback.append(
            "Brief high lateral speed detected. Verify video playback speed before using this score."
        )
    if direction_changes > 3:
        feedback.append(
            "Extra direction changes detected. Review the two turns before scouting."
        )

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
        "drill": "Agility T-Test",
        "drillKey": "agility_t_test",
        "status": "flagged" if flagged else "valid",
        "countsAsAttempt": True,
        "scoutReady": not flagged and overall_score >= SCOUT_READY_CUTOFF,
        "overallScore": overall_score,
        "metrics": {
            "lateralSpeed": lateral_speed_score,
            "lowStance": low_stance_score,
            "lateralSymmetry": symmetry_score,
            "posture": posture_score,
            "consistency": consistency_score,
            "changeOfDirection": cuts_score,
        },
        "rawStats": {
            "videoDurationSec": round(duration_sec, 2),
            "activeDrillDurationSec": round(active_duration_sec, 2),
            "requiresPerspectiveReview": oblique,
            "phaseTimesSec": [round(float(times[i]), 2) for i in (a, first, second, b)],
            "directionChangesDetected": int(direction_changes),
            "peakLateralSpeedTorsoPerSec": round(peak_lateral_speed, 2),
            "hipSpanTorsoRatio": round(hip_span, 2),
            "depthGrowthRatio": round(depth_growth_ratio, 2),
            "returnedToCenter": True,
            "avgKneeBendDeg": round(avg_knee_angle, 1),
            "avgTorsoLeanDeg": round(avg_lean, 1),
            "framesAnalyzed": len(active),
        },
        "feedback": feedback,
    }


MAX_BYTES = 100 * 1024 * 1024
slots = threading.BoundedSemaphore(2)


@app.post("/analyze-video")
def analyze_video(file: UploadFile = File(...), drill: str = Form("sprint")):
    # A sync route keeps decoding and CPU inference off the event loop.
    drill_key = get_drill_key(drill)
    if not drill_key:
        return reject("Unsupported drill. Choose sprint or agility_t_test.")
    if not os.path.isfile(MODEL_PATH):
        return reject("Pose model unavailable. Try again later.")
    if not slots.acquire(blocking=False):
        return reject("Analysis busy. Please retry shortly.")
    try:
        with tempfile.TemporaryDirectory() as folder:
            path = os.path.join(folder, "input.mp4")
            size = 0
            with open(path, "wb") as dst:
                while chunk := file.file.read(1024 * 1024):
                    size += len(chunk)
                    if size > MAX_BYTES:
                        return reject("Video exceeds 100 MiB.")
                    dst.write(chunk)
            if not size:
                return reject("Empty video.")
            return process_video(path, drill_key)
    except Exception:
        logging.exception("Video analysis failed")
        return reject(
            "Could not analyze video. Retry with a clear, constant frame rate MP4."
        )
    finally:
        slots.release()


def process_video(temp_path, drill):
    drill_key = drill
    rules = DRILL_DURATION_RULES[drill_key]
    cap = cv2.VideoCapture(temp_path)
    try:
        if not cap.isOpened():
            return {"error": "Could not open the video file.", "countsAsAttempt": False}

        fps = cap.get(cv2.CAP_PROP_FPS)
        total_frames = cap.get(cv2.CAP_PROP_FRAME_COUNT)
        width, height = cap.get(cv2.CAP_PROP_FRAME_WIDTH), cap.get(
            cv2.CAP_PROP_FRAME_HEIGHT
        )
        if not (
            12 <= fps <= 120
            and 0 < total_frames <= 2640
            and 0 < width <= 4096
            and 0 < height <= 4096
            and width * height <= 4096 * 2160
        ):
            return reject(
                "Unsupported video metadata. Use a 12–120 FPS video up to 4K."
            )
        duration_sec = total_frames / fps
        if duration_sec < rules["min"] or duration_sec > rules["max"]:
            return {
                "error": f"Invalid video duration ({duration_sec:.1f}s). For this drill, please upload a video between {rules['label']}.",
                "countsAsAttempt": False,
            }

        tracker = AthleteTracker()
        previous_pts = None
        next_sample = 0
        frame_records = []
        frames_checked = 0
        detected_frames = 0
        prev_ankle_pts = None

        base_options = python.BaseOptions(model_asset_path=MODEL_PATH)
        options = vision.PoseLandmarkerOptions(
            base_options=base_options,
            running_mode=vision.RunningMode.VIDEO,
            num_poses=2,
            min_pose_detection_confidence=0.45,
            min_tracking_confidence=0.45,
        )

        with vision.PoseLandmarker.create_from_options(options) as landmarker:
            frame_idx = 0
            while cap.isOpened():
                ret, frame = cap.read()
                if not ret:
                    break

                if frame_idx >= total_frames + 1 or frame.shape[:2] != (
                    int(height),
                    int(width),
                ):
                    return reject("Video length or resolution changed during decoding.")
                timestamp_sec = cap.get(cv2.CAP_PROP_POS_MSEC) / 1000
                if (
                    not np.isfinite(timestamp_sec)
                    or timestamp_sec < 0
                    or (
                        previous_pts is not None
                        and (
                            timestamp_sec <= previous_pts
                            or timestamp_sec - previous_pts > 0.4
                        )
                    )
                ):
                    return reject(
                        "Invalid video timestamps. Re-export as a constant frame rate MP4."
                    )
                previous_pts = timestamp_sec
                if timestamp_sec + 1e-8 < next_sample:
                    frame_idx += 1
                    continue
                next_sample = (
                    int((timestamp_sec + 1e-8) * TARGET_PROCESS_FPS) + 1
                ) / TARGET_PROCESS_FPS
                frames_checked += 1
                rgb_frame = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
                mp_image = mp.Image(image_format=mp.ImageFormat.SRGB, data=rgb_frame)
                timestamp_ms = round(timestamp_sec * 1000)

                result = landmarker.detect_for_video(mp_image, timestamp_ms)

                lm = tracker.select(
                    result.pose_landmarks or [], timestamp_sec, width, height, drill
                )
                if tracker.multiple:
                    return reject("Multiple people detected. Record only one athlete.")
                if lm is not None:
                    detected_frames += 1

                    # Use image height as the unit for both axes.
                    def point(i):
                        return np.array([lm[i].x * width / height, lm[i].y])

                    l_sh, r_sh = point(LEFT_SHOULDER), point(RIGHT_SHOULDER)
                    l_hip, r_hip = point(LEFT_HIP), point(RIGHT_HIP)
                    mid_sh = (l_sh + r_sh) / 2.0
                    mid_hip = (l_hip + r_hip) / 2.0

                    l_el, r_el = point(LEFT_ELBOW), point(RIGHT_ELBOW)
                    l_wr, r_wr = point(LEFT_WRIST), point(RIGHT_WRIST)
                    l_knee, r_knee = point(LEFT_KNEE), point(RIGHT_KNEE)
                    l_ankle, r_ankle = point(LEFT_ANKLE), point(RIGHT_ANKLE)
                    torso_len = float(np.linalg.norm(mid_sh - mid_hip))
                    shoulder_width = float(np.linalg.norm(l_sh - r_sh))

                    curr_ankle_pts = np.array([l_ankle, r_ankle])
                    if prev_ankle_pts is not None:
                        move_dist = float(
                            np.mean(
                                np.linalg.norm(curr_ankle_pts - prev_ankle_pts, axis=1)
                            )
                            / torso_len
                        )
                    else:
                        move_dist = 0.0
                    prev_ankle_pts = curr_ankle_pts

                    vertical_pt = np.array([mid_hip[0], mid_hip[1] - 0.3])
                    lean = calculate_angle(mid_sh, mid_hip, vertical_pt)
                    elbow = (
                        calculate_angle(l_sh, l_el, l_wr)
                        + calculate_angle(r_sh, r_el, r_wr)
                    ) / 2.0
                    knee_angle = (
                        calculate_angle(l_hip, l_knee, l_ankle)
                        + calculate_angle(r_hip, r_knee, r_ankle)
                    ) / 2.0

                    frame_records.append(
                        {
                            "time": timestamp_sec,
                            "active": move_dist >= MOTION_THRESHOLD,
                            "torso_len": torso_len,
                            "shoulder_to_torso": shoulder_width / torso_len,
                            "lean": lean,
                            "elbow": elbow,
                            "knee_diff_norm": float(
                                (l_knee[1] - r_knee[1]) / torso_len
                            ),
                            "ankle_diff_norm": float(
                                (l_ankle[1] - r_ankle[1]) / torso_len
                            ),
                            "stride_ratio": float(np.linalg.norm(l_ankle - r_ankle))
                            / torso_len,
                            "hip_x": float(mid_hip[0]),
                            "knee_angle": float(knee_angle),
                        }
                    )

                frame_idx += 1

        if (
            abs(frame_idx - total_frames) > 1
            or not rules["min"] <= frame_idx / fps <= rules["max"]
        ):
            return reject("Video is incomplete or duration metadata is inconsistent.")
        duration_sec = frame_idx / fps

        if previous_pts is None or abs(previous_pts + 1 / fps - duration_sec) > 0.2:
            return reject("Inconsistent video timestamps. Re-export the video.")
        if detected_frames < 8 or len(frame_records) < 8:
            return {
                "error": "Athlete is not clearly visible in the video. Please upload a clear drill video.",
                "countsAsAttempt": False,
            }

        scorer = (
            analyze_agility_t_test
            if drill_key == "agility_t_test"
            else analyze_sprint_mechanics
        )
        response = scorer(
            frame_records, duration_sec, frames_checked, detected_frames, drill
        )
        if "rawStats" in response:
            response["rawStats"].update(
                duplicatePosesIgnored=tracker.duplicates, sampledFrames=frames_checked
            )
        return response

    finally:
        cap.release()
