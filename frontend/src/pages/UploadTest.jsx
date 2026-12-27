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
  RotateCcw,
} from "lucide-react";
import PlayerNavbar from "../components/PlayerNavbar";

const API_BASE = "http://localhost:5001"; // Apna Node backend port check kar lena

// Backend ko bhejne ke liye drill ID map
const mapDrillId = (rawId) => {
  if (!rawId) return "30m_sprint";
  if (rawId.includes("sprint") || rawId === "3") return "30m_sprint";
  return rawId;
};

const getDrillLabel = (drillKey) => {
  if (drillKey === "30m_sprint") return "30m Sprint Assessment";
  return drillKey.replace(/[-_]/g, " ");
};

export default function UploadTest() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const drillParam = mapDrillId(searchParams.get("drill"));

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
  const [errorMsg, setErrorMsg] = useState("");
  const [result, setResult] = useState(null);

  // Camera start karne ka function
  const startCamera = async () => {
    setCameraError("");
    setErrorMsg("");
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
        "Camera access denied or not available. Allow camera permission in browser or use the temporary upload button below."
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

  // Page khulte hi automatically camera open karo
  useEffect(() => {
    startCamera();
    return () => {
      stopCamera();
      clearInterval(timerRef.current);
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, []);

  // Recording start karo
  const handleStartRecording = () => {
    if (!streamRef.current) return;
    setErrorMsg("");
    setResult(null);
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
      const file = new File([blob], `${drillParam}.webm`, {
        type: "video/webm",
      });
      setVideoFile(file);
      setPreviewUrl(URL.createObjectURL(blob));
      stopCamera();
    };

    recorder.start();
    mediaRecorderRef.current = recorder;
    setIsRecording(true);

    // Timer — max 15 seconds auto-stop
    timerRef.current = setInterval(() => {
      setRecordSeconds((prev) => {
        if (prev + 1 >= 15) {
          handleStopRecording();
          return 15;
        }
        return prev + 1;
      });
    }, 1000);
  };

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

  // Temporary file upload handler (baad mein hata sakte ho)
  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg("");
    setResult(null);
    stopCamera();
    setVideoFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleRetake = () => {
    setVideoFile(null);
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl("");
    setResult(null);
    setErrorMsg("");
    setRecordSeconds(0);
    startCamera();
  };

  // Backend API call: POST /api/assessments/upload
  const handleSubmit = async () => {
    if (!videoFile) return;

    let savedUser = {};
    try {
      savedUser = JSON.parse(localStorage.getItem("user")) || {};
    } catch {
      // ignore
    }

    const userId = savedUser.id || savedUser._id;
    if (!userId) {
      setErrorMsg("User ID not found. Please log in again.");
      return;
    }

    setIsAnalyzing(true);
    setErrorMsg("");

    try {
      const formData = new FormData();
      formData.append("file", videoFile);
      formData.append("drill", drillParam);
      formData.append("userId", userId);

      const token = localStorage.getItem("token");
      const res = await fetch(`${API_BASE}/api/assessments/upload`, {
        method: "POST",
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        body: formData,
      });

      const payload = await res.json();

      if (!res.ok) {
        setErrorMsg(payload.error || "Video analysis failed.");
        return;
      }

      setResult(payload.data);
    } catch {
      setErrorMsg(
        "Could not connect to server. Make sure Node backend and Python AI service are running."
      );
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-white text-slate-900 font-sans flex flex-col">
      <PlayerNavbar />

      <main className="w-full max-w-4xl mx-auto px-6 py-8 space-y-6">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900 bg-transparent border-none cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Back
        </button>

        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-slate-950 capitalize">
            {getDrillLabel(drillParam)}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Record a continuous <strong>2–15 second</strong> attempt in landscape
            mode with your full body visible.
          </p>
        </div>

        {/* Camera / Preview Box */}
        <div className="rounded-2xl overflow-hidden border border-slate-200 bg-slate-950 relative aspect-video flex items-center justify-center">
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
                <div className="absolute top-4 left-4 flex items-center gap-2 bg-red-600 text-white text-xs font-bold px-3 py-1.5 rounded-full">
                  <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
                  REC {recordSeconds}s / 15s
                </div>
              )}
              {cameraError && (
                <div className="absolute inset-0 bg-slate-900/90 flex flex-col items-center justify-center p-6 text-center text-white">
                  <Camera className="w-8 h-8 text-slate-400 mb-2" />
                  <p className="text-sm max-w-md">{cameraError}</p>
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

        {/* Error Alert */}
        {errorMsg && (
          <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-start gap-2.5">
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Controls */}
        {!result && (
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              {!previewUrl ? (
                !isRecording ? (
                  <button
                    type="button"
                    onClick={handleStartRecording}
                    disabled={!cameraActive}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white text-sm font-semibold cursor-pointer border-none"
                  >
                    <Video className="w-4 h-4" /> Start Recording
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleStopRecording}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold cursor-pointer border-none"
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
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-sm font-semibold cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" /> Retake
                  </button>
                  <button
                    type="button"
                    onClick={handleSubmit}
                    disabled={isAnalyzing}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-semibold cursor-pointer border-none"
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

            {/* TEMPORARY TEST UPLOAD BUTTON — Baad mein yeh label block hata dena */}
            <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-dashed border-slate-300 bg-slate-50 hover:bg-slate-100 text-slate-600 text-xs font-semibold cursor-pointer">
              <Upload className="w-4 h-4" />
              Upload Video (Test Only)
              <input
                type="file"
                accept="video/*"
                onChange={handleFileChange}
                className="hidden"
              />
            </label>
          </div>
        )}

        {/* Instant Result Card */}
        {result && (
          <div className="p-6 rounded-2xl border border-emerald-200 bg-emerald-50/40 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs font-bold text-emerald-700 uppercase tracking-wider">
                  Analysis Complete & Saved
                </p>
                <h2 className="text-2xl font-bold text-slate-950 mt-1">
                  Overall Score: {Math.round(result.overallScore)} / 100
                </h2>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => navigate("/assessments")}
                  className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold border-none cursor-pointer"
                >
                  View Assessments
                </button>
                <button
                  type="button"
                  onClick={() => navigate("/dashboard")}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold cursor-pointer"
                >
                  Go to Dashboard
                </button>
              </div>
            </div>

            {result.feedback?.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-bold text-slate-700 uppercase">
                  AI Coaching Feedback
                </p>
                <ul className="space-y-1.5 text-sm text-slate-700 list-disc pl-5">
                  {result.feedback.map((line, i) => (
                    <li key={i}>{line}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}