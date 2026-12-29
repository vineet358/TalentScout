import React, { useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  Camera,
  Video,
  Square,
  Upload,
  ArrowLeft,
  Loader2,
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  RotateCcw,
  Clock,
  ShieldCheck,
  BarChart3,
  Sparkles,
  FileText,
} from "lucide-react";
import PlayerNavbar from "../components/PlayerNavbar";

const API_BASE = "http://localhost:5001";

const DRILL_META = {
  sprint: {
    key: "sprint",
    name: "Sprint Mechanics Assessment",
    category: "Speed",
    durationLabel: "5–7 seconds",
    minSec: 4.8,
    maxRecSec: 7,
    cameraTip: "Side view, 6–8m away in landscape mode. Keep full body visible.",
    description:
      "Record a continuous max-effort straight-line sprint. Avoid pausing (>1s pause is rejected).",
    scoringBreakdown: [
      { label: "Velocity Index", weight: 30 },
      { label: "Speed / Cadence", weight: 20 },
      { label: "Stride Power", weight: 15 },
      { label: "Posture (Lean)", weight: 15 },
      { label: "Arm Mechanics", weight: 15 },
      { label: "Consistency", weight: 5 },
    ],
  },
  agility_t_test: {
    key: "agility_t_test",
    name: "Agility T-Test",
    category: "Agility",
    durationLabel: "5.5–22 seconds",
    minSec: 5.5,
    maxRecSec: 22,
    cameraTip: "Front view facing the cones so center, left, and right cones fit in frame.",
    description:
      "Sprint forward to the center cone, shuffle left & right, and return to the center cone.",
    scoringBreakdown: [
      { label: "Lateral Speed", weight: 30 },
      { label: "Low Stance", weight: 25 },
      { label: "Lateral Symmetry", weight: 20 },
      { label: "Posture", weight: 10 },
      { label: "Consistency", weight: 10 },
      { label: "Change of Direction", weight: 5 },
    ],
  },
};

const getDrillMeta = (rawId) => {
  const d = String(rawId || "").toLowerCase();
  if (d.includes("agility") || d.includes("t-test") || d.includes("t_test")) {
    return DRILL_META.agility_t_test;
  }
  return DRILL_META.sprint;
};

const formatLabel = (key) =>
  key
    .replace(/([A-Z])/g, " $1")
    .replace(/[_-]/g, " ")
    .replace(/^./, (c) => c.toUpperCase());

const getBarColor = (val) => {
  if (val >= 80) return "bg-emerald-500";
  if (val >= 60) return "bg-amber-500";
  return "bg-rose-500";
};

export default function UploadTest() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const drillMeta = getDrillMeta(searchParams.get("drill"));

  const videoRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const chunksRef = useRef([]);
  const timerRef = useRef(null);
  const streamRef = useRef(null);

  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);

  const [videoFile, setVideoFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [errorInfo, setErrorInfo] = useState(null); // { message, type: "error" | "warn", countsAsAttempt }
  const [result, setResult] = useState(null);
  const [resultMeta, setResultMeta] = useState(null);

  const startCamera = async () => {
    setCameraError("");
    setErrorInfo(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setCameraActive(true);
    } catch {
      setCameraError(
        "Camera access denied or not available. Allow camera permission in browser or use the upload button below."
      );
      setCameraActive(false);
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  useEffect(() => {
    startCamera();
    return () => {
      stopCamera();
      clearInterval(timerRef.current);
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, []);

  const handleStopRecording = () => {
    clearInterval(timerRef.current);
    if (
      mediaRecorderRef.current &&
      mediaRecorderRef.current.state !== "inactive"
    ) {
      mediaRecorderRef.current.stop();
    }
    setIsRecording(false);
  };

  const handleStartRecording = () => {
    if (!streamRef.current) return;
    setErrorInfo(null);
    setResult(null);
    setResultMeta(null);
    chunksRef.current = [];
    setRecordSeconds(0);

    const recorder = new MediaRecorder(streamRef.current, {
      mimeType: MediaRecorder.isTypeSupported("video/webm;codecs=vp9")
        ? "video/webm;codecs=vp9"
        : "video/webm",
    });

    recorder.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) chunksRef.current.push(e.data);
    };

    recorder.onstop = () => {
      const blob = new Blob(chunksRef.current, { type: "video/webm" });
      const file = new File([blob], `${drillMeta.key}.webm`, {
        type: "video/webm",
      });
      setVideoFile(file);
      setPreviewUrl(URL.createObjectURL(blob));
      stopCamera();
    };

    recorder.start();
    mediaRecorderRef.current = recorder;
    setIsRecording(true);

    timerRef.current = setInterval(() => {
      setRecordSeconds((prev) => {
        if (prev + 1 >= drillMeta.maxRecSec) {
          handleStopRecording();
          return drillMeta.maxRecSec;
        }
        return prev + 1;
      });
    }, 1000);
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorInfo(null);
    setResult(null);
    setResultMeta(null);
    stopCamera();
    setVideoFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleRetake = () => {
    setVideoFile(null);
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl("");
    setResult(null);
    setResultMeta(null);
    setErrorInfo(null);
    setRecordSeconds(0);
    startCamera();
  };

  const handleSubmit = async () => {
    if (!videoFile) return;

    let savedUser = {};
    try {
      savedUser = JSON.parse(localStorage.getItem("user")) || {};
    } catch {
      // ignore
    }

    const token = localStorage.getItem("token");
    let tokenUserId = null;
    if (token) {
      try {
        const payload = JSON.parse(atob(token.split(".")[1]));
        tokenUserId = payload.userId || payload.id || payload.sub;
      } catch {
        // ignore
      }
    }

    const userId = savedUser.id || savedUser._id || savedUser.userId || tokenUserId;
    if (!userId) {
      setErrorInfo({
        type: "error",
        message: "User ID not found. Please log in again.",
      });
      return;
    }

    setIsAnalyzing(true);
    setErrorInfo(null);

    try {
      const formData = new FormData();
      formData.append("file", videoFile);
      formData.append("drill", drillMeta.key);
      formData.append("userId", userId);

      const res = await fetch(`${API_BASE}/api/assessments/upload`, {
        method: "POST",
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        body: formData,
      });

      const payload = await res.json();

      if (!res.ok) {
        setErrorInfo({
          type: res.status === 429 ? "warn" : "error",
          message: payload.error || "Video analysis failed.",
          countsAsAttempt: payload.countsAsAttempt,
        });
        return;
      }

      setResult(payload.data);
      setResultMeta(payload.meta || null);
    } catch {
      setErrorInfo({
        type: "error",
        message:
          "Could not connect to server. Make sure Node backend and Python AI service are running.",
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  const scoutReady =
    resultMeta?.scoutReady ??
    result?.rawStats?.scoutReady ??
    (result?.overallScore ?? 0) >= 60;

  return (
    <div className="min-h-screen w-full bg-slate-50/40 text-slate-900 font-sans flex flex-col">
      <PlayerNavbar />

      <main className="w-full max-w-6xl mx-auto px-6 py-8 space-y-6 flex-1">
        {/* Top Back + Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900 bg-transparent border-none cursor-pointer mb-2 p-0"
            >
              <ArrowLeft className="w-4 h-4" /> Back
            </button>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-2xl md:text-3xl font-bold text-slate-950">
                {drillMeta.name}
              </h1>
              <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200 text-xs font-bold">
                {drillMeta.category}
              </span>
            </div>
            <p className="text-sm text-slate-500 mt-1">{drillMeta.description}</p>
          </div>

          <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-700 shrink-0 shadow-xs">
            <Clock className="w-4 h-4 text-blue-600" />
            Required Duration: <span className="text-blue-700">{drillMeta.durationLabel}</span>
          </div>
        </div>

        {/* Main Grid: Camera/Result (Left) + Instructions/Weights (Right) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column */}
          <div className="lg:col-span-8 space-y-5">
            {!result ? (
              <>
                {/* Camera / Preview Box */}
                <div className="rounded-2xl overflow-hidden border border-slate-200 bg-slate-950 relative aspect-video flex items-center justify-center shadow-sm">
                  {!previewUrl ? (
                    <>
                      <video
                        ref={videoRef}
                        autoPlay
                        playsInline
                        muted
                        className="w-full h-full object-cover"
                      />
                      {isRecording && (
                        <div className="absolute top-4 left-4 flex items-center gap-2 bg-red-600 text-white text-xs font-bold px-3 py-1.5 rounded-full shadow">
                          <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
                          REC {recordSeconds}s / {drillMeta.maxRecSec}s
                        </div>
                      )}
                      {cameraError && (
                        <div className="absolute inset-0 bg-slate-900/95 flex flex-col items-center justify-center p-6 text-center text-white">
                          <Camera className="w-9 h-9 text-slate-400 mb-3" />
                          <p className="text-sm max-w-md text-slate-200">{cameraError}</p>
                        </div>
                      )}
                    </>
                  ) : (
                    <video
                      src={previewUrl}
                      controls
                      className="w-full h-full object-contain bg-black"
                    />
                  )}
                </div>

                {/* Error / Warning Alert */}
                {errorInfo && (
                  <div
                    className={`p-4 rounded-xl border text-sm flex items-start gap-2.5 ${
                      errorInfo.type === "warn"
                        ? "bg-amber-50 border-amber-200 text-amber-900"
                        : "bg-red-50 border-red-200 text-red-700"
                    }`}
                  >
                    {errorInfo.type === "warn" ? (
                      <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5 text-amber-600" />
                    ) : (
                      <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-red-600" />
                    )}
                    <div>
                      <p className="font-medium">{errorInfo.message}</p>
                      {errorInfo.countsAsAttempt === false && (
                        <p className="text-xs mt-1 opacity-85">
                          This rejected attempt did <strong>not</strong> count toward your weekly limit.
                        </p>
                      )}
                    </div>
                  </div>
                )}

                {/* Controls Bar */}
                <div className="flex flex-wrap items-center justify-between gap-4 bg-white border border-slate-200 rounded-2xl p-4">
                  <div className="flex flex-wrap items-center gap-3">
                    {!previewUrl ? (
                      !isRecording ? (
                        <button
                          type="button"
                          onClick={handleStartRecording}
                          disabled={!cameraActive}
                          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white text-sm font-semibold cursor-pointer border-none transition-colors"
                        >
                          <Video className="w-4 h-4" /> Start Recording
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={handleStopRecording}
                          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold cursor-pointer border-none transition-colors"
                        >
                          <Square className="w-4 h-4 fill-white" /> Stop ({recordSeconds}s)
                        </button>
                      )
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={handleRetake}
                          disabled={isAnalyzing}
                          className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-sm font-semibold cursor-pointer transition-colors"
                        >
                          <RotateCcw className="w-4 h-4" /> Retake
                        </button>
                        <button
                          type="button"
                          onClick={handleSubmit}
                          disabled={isAnalyzing}
                          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-semibold cursor-pointer border-none transition-colors"
                        >
                          {isAnalyzing ? (
                            <>
                              <Loader2 className="w-4 h-4 animate-spin" /> Analyzing Video...
                            </>
                          ) : (
                            <>
                              <CheckCircle2 className="w-4 h-4" /> Analyze with AI
                            </>
                          )}
                        </button>
                      </>
                    )}
                  </div>

                  {/* Test / File Upload Button */}
                  <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-dashed border-slate-300 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-semibold cursor-pointer transition-colors">
                    <Upload className="w-4 h-4 text-blue-600" />
                    Upload Video
                    <input
                      type="file"
                      accept="video/*"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                  </label>
                </div>
              </>
            ) : (
              /* Full Instant Biomechanical Report */
              <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
                <div className="p-6 bg-gradient-to-br from-slate-950 to-blue-950 text-white flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-blue-300">
                      Analysis Complete & Saved
                    </p>
                    <h2 className="text-4xl font-bold mt-1">
                      {Math.round(result.overallScore)}
                      <span className="text-lg font-medium text-blue-300"> / 100</span>
                    </h2>
                    {resultMeta && (
                      <p className="text-xs text-blue-200 mt-1.5">
                        Weekly Attempts: {resultMeta.attemptsUsedThisWeek} /{" "}
                        {resultMeta.maxAttemptsPerWeek} · Best Score:{" "}
                        <strong>{Math.round(resultMeta.bestScore)}</strong>
                      </p>
                    )}
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <span
                      className={`px-3.5 py-1 rounded-full text-xs font-bold ${
                        scoutReady
                          ? "bg-emerald-500/20 text-emerald-300 border border-emerald-400/30"
                          : "bg-amber-500/20 text-amber-300 border border-amber-400/30"
                      }`}
                    >
                      {scoutReady ? "Scout Ready (60+)" : "Needs Improvement"}
                    </span>
                    <div className="flex items-center gap-2 mt-1">
                      <button
                        type="button"
                        onClick={() => navigate("/assessments")}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold border-none cursor-pointer"
                      >
                        <FileText className="w-3.5 h-3.5" /> View All Reports
                      </button>
                      <button
                        type="button"
                        onClick={handleRetake}
                        className="px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-semibold border border-white/20 cursor-pointer"
                      >
                        Try Again
                      </button>
                    </div>
                  </div>
                </div>

                <div className="p-6 space-y-6">
                  {/* Metrics Progress Bars */}
                  {result.metrics && (
                    <div>
                      <h3 className="text-sm font-bold text-slate-950 mb-3">
                        Score Breakdown
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50/70 border border-slate-200/80 rounded-xl p-4">
                        {Object.entries(result.metrics).map(([key, val]) => (
                          <div key={key} className="space-y-1">
                            <div className="flex justify-between text-xs font-semibold text-slate-700">
                              <span>{formatLabel(key)}</span>
                              <span>{Math.round(val)} / 100</span>
                            </div>
                            <div className="w-full h-2 bg-slate-200/80 rounded-full overflow-hidden">
                              <div
                                className={`h-full rounded-full ${getBarColor(val)}`}
                                style={{ width: `${Math.min(100, Math.max(0, val))}%` }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Raw Stats Grid */}
                  {result.rawStats && (
                    <div>
                      <h3 className="text-sm font-bold text-slate-950 mb-3">
                        Biomechanical Stats
                      </h3>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                        {Object.entries(result.rawStats)
                          .filter(([key]) => !["status", "scoutReady"].includes(key))
                          .map(([key, val]) => (
                            <div
                              key={key}
                              className="p-3 rounded-xl border border-slate-200/80 bg-white"
                            >
                              <p className="text-[11px] font-medium text-slate-500">
                                {formatLabel(key)}
                              </p>
                              <p className="text-sm font-bold text-slate-900 mt-1">
                                {typeof val === "boolean" ? (val ? "Yes" : "No") : String(val)}
                              </p>
                            </div>
                          ))}
                      </div>
                    </div>
                  )}

                  {/* Coaching Feedback */}
                  {result.feedback?.length > 0 && (
                    <div>
                      <h3 className="text-sm font-bold text-slate-950 mb-2.5 flex items-center gap-1.5">
                        <Sparkles className="w-4 h-4 text-blue-600" />
                        AI Coaching Feedback
                      </h3>
                      <ul className="space-y-2">
                        {result.feedback.map((line, i) => (
                          <li
                            key={i}
                            className="p-3 rounded-xl bg-blue-50/50 border border-blue-100 text-xs text-slate-700 flex items-start gap-2.5 leading-relaxed"
                          >
                            <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                            <span>{line}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Instructions, Rules & Scoring Weights */}
          <aside className="lg:col-span-4 space-y-4">
            <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
              <div className="flex items-start gap-3">
                <Camera className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                    Camera Setup
                  </h3>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                    {drillMeta.cameraTip}
                  </p>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-start gap-3">
                <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                    Attempt Rules
                  </h3>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                    Max <strong>3 valid attempts/week</strong> with a{" "}
                    <strong>15-min cooldown</strong>. Invalid/rejected clips do not count.
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-5">
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                <BarChart3 className="w-4 h-4 text-blue-600" />
                Scoring Weights
              </h3>
              <div className="space-y-2.5">
                {drillMeta.scoringBreakdown.map((item) => (
                  <div key={item.label} className="space-y-1">
                    <div className="flex justify-between text-xs font-semibold text-slate-700">
                      <span>{item.label}</span>
                      <span className="text-blue-600">{item.weight}%</span>
                    </div>
                    <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-blue-600 rounded-full"
                        style={{ width: `${item.weight}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}