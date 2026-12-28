import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Upload,
  Search,
  Trophy,
  Activity,
  CheckCircle2,
  Clock,
  Video,
  Sparkles,
  Sun,
  Smartphone,
  Maximize2,
  ListChecks,
  X,
  FileText,
  AlertTriangle,
} from "lucide-react";
import PlayerNavbar from "../components/PlayerNavbar";

const API_BASE = "http://localhost:5001";

const RECOMMENDED_FIRST_TESTS = [
  {
    id: "sprint",
    name: "Sprint Mechanics Assessment",
    desc: "Upload a 5–7s max-effort sprint to track velocity index, cadence & posture.",
    img: "https://images.unsplash.com/photo-1552674605-db6ffd4facb5?auto=format&fit=crop&w=200&q=80",
  },
  {
    id: "agility_t_test",
    name: "Agility T-Test",
    desc: "Measure lateral shuffle speed, low stance, and left/right symmetry.",
    img: "https://images.unsplash.com/photo-1517466787929-bc90951d0974?auto=format&fit=crop&w=200&q=80",
  },
];

const CATEGORIES = ["All", "Speed", "Agility", "Technique"];
const STATUS_TABS = ["All", "Scout Ready", "Needs Work"];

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

export default function Assessments() {
  const [assessments, setAssessments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedReport, setSelectedReport] = useState(null);

  useEffect(() => {
    const fetchAssessments = async () => {
      const token = localStorage.getItem("token");
      let savedUser = {};
      try {
        savedUser = JSON.parse(localStorage.getItem("user")) || {};
      } catch {
        // ignore
      }

      let tokenUserId = null;
      if (token) {
        try {
          const payload = JSON.parse(atob(token.split(".")[1]));
          tokenUserId = payload.userId || payload.id || payload.sub;
        } catch {
          // ignore
        }
      }

      const userId =
        savedUser.id || savedUser._id || savedUser.userId || tokenUserId;

      if (!userId) {
        setLoading(false);
        return;
      }

      try {
        const res = await fetch(`${API_BASE}/api/assessments/${userId}`);
        const json = await res.json();
        if (res.ok && Array.isArray(json.data)) {
          const mapped = json.data.map((a) => {
            const dLower = (a.drill || "").toLowerCase();
            const isAgility = dLower.includes("agility") || dLower.includes("t-test") || dLower.includes("t_test");
            const isSprint = dLower.includes("sprint") || dLower.includes("30m");
            const score = Math.round(a.overallScore);
            const scoutReady = a.rawStats?.scoutReady ?? score >= 60;

            return {
              id: a.id,
              name: isSprint
                ? "Sprint Mechanics Assessment"
                : isAgility
                ? "Agility T-Test"
                : a.drill.replace(/[-_]/g, " "),
              category: isSprint ? "Speed" : isAgility ? "Agility" : "Technique",
              type: "AI Video Test",
              date: new Date(a.createdAt).toLocaleDateString("en-GB", {
                day: "2-digit",
                month: "short",
                year: "numeric",
              }),
              aiScore: score,
              motionQuality: Math.round(
                a.metrics?.consistency ?? a.metrics?.posture ?? a.overallScore
              ),
              status: scoutReady ? "Scout Ready" : "Needs Work",
              reportStatus: a.rawStats?.status || "valid",
              metrics: a.metrics || {},
              rawStats: a.rawStats || {},
              feedback: Array.isArray(a.feedback) ? a.feedback : [],
            };
          });
          setAssessments(mapped);
        }
      } catch (err) {
        console.error("Failed to fetch assessments:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchAssessments();
  }, []);

  const isEmpty = !loading && assessments.length === 0;

  const filtered = assessments.filter((item) => {
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = categoryFilter === "All" || item.category === categoryFilter;
    const matchesStatus = statusFilter === "All" || item.status === statusFilter;
    return matchesSearch && matchesCategory && matchesStatus;
  });

  const avgScore =
    assessments.length > 0
      ? Math.round(assessments.reduce((sum, a) => sum + a.aiScore, 0) / assessments.length)
      : null;

  const avgMotion =
    assessments.length > 0
      ? Math.round(assessments.reduce((sum, a) => sum + a.motionQuality, 0) / assessments.length)
      : null;

  const scoutReadyCount = assessments.filter((a) => a.status === "Scout Ready").length;

  return (
    <div className="min-h-screen w-full bg-white text-slate-900 font-sans flex flex-col">
      <PlayerNavbar />

      <section className="w-full border-b border-slate-200/80 bg-gradient-to-r from-white via-white to-blue-50/60">
        <div className="w-full px-6 md:px-10 py-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-slate-950">
              Assessments
            </h1>
            <p className="text-sm text-slate-500 mt-2">
              Track all your recorded video tests, AI scores, and full biomechanical reports.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-end gap-3 shrink-0">
            <Link
              to="/upload?drill=sprint"
              className="inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold px-6 py-3.5 rounded-xl transition-all shadow-sm hover:shadow"
            >
              <Upload className="w-4 h-4" />
              {isEmpty ? "Start First Test" : "Record New Test"}
              <ArrowRight className="w-4 h-4" />
            </Link>
            <p className="text-xs text-slate-400">
              5–7s Sprint · Instant AI Biomechanical Report
            </p>
          </div>
        </div>
      </section>

      <main className="w-full flex-1 px-6 md:px-10">
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 py-9 border-b border-slate-200/80 gap-8 lg:gap-0 lg:divide-x divide-slate-200/80">
          <div className="lg:pr-8 flex items-start gap-4">
            <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
              <Trophy className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">
                Average AI Score
              </p>
              <p className="text-3xl font-bold tracking-tight text-slate-950 mt-1">
                {avgScore !== null ? (
                  <>
                    {avgScore}
                    <span className="text-base font-medium text-slate-400"> / 100</span>
                  </>
                ) : (
                  <span className="text-slate-400">— / 100</span>
                )}
              </p>
              <p className="text-xs text-slate-500 mt-1">
                {avgScore !== null
                  ? `From ${assessments.length} valid tests`
                  : "Complete 1 test to unlock score"}
              </p>
            </div>
          </div>

          <div className="lg:px-8 flex items-start gap-4">
            <div className="w-11 h-11 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center shrink-0">
              <Activity className="w-5 h-5" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">
                Avg Motion Quality
              </p>
              <p className="text-3xl font-bold tracking-tight text-slate-950 mt-1">
                {avgMotion !== null ? (
                  <>
                    {avgMotion}
                    <span className="text-lg font-medium text-sky-500">%</span>
                  </>
                ) : (
                  <span className="text-xl font-semibold text-slate-400">Not Rated</span>
                )}
              </p>
              <div className="w-full h-1.5 bg-slate-100 rounded-full mt-2 overflow-hidden">
                {avgMotion !== null && (
                  <div
                    className="h-full bg-gradient-to-r from-blue-600 to-sky-400 rounded-full transition-all"
                    style={{ width: `${avgMotion}%` }}
                  />
                )}
              </div>
            </div>
          </div>

          <div className="lg:px-8 flex items-start gap-4">
            <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">
                Scout Ready Tests
              </p>
              <p className="text-3xl font-bold tracking-tight text-slate-950 mt-1">
                {scoutReadyCount}
              </p>
              <p className="text-xs text-slate-500 mt-1">
                Score 60+ highlighted for coaches
              </p>
            </div>
          </div>

          <div className="lg:pl-8 flex items-start gap-4">
            <div className="w-11 h-11 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">
                Total Valid Attempts
              </p>
              <p className="text-3xl font-bold tracking-tight text-slate-950 mt-1">
                {assessments.length}
              </p>
              <p className="text-xs text-slate-500 mt-1">
                Max 3 valid attempts / drill / week
              </p>
            </div>
          </div>
        </section>

        {loading ? (
          <div className="py-16 text-center text-sm text-slate-500">
            Loading your assessments...
          </div>
        ) : isEmpty ? (
          <section className="py-10 space-y-12">
            <div>
              <h2 className="text-lg font-bold text-slate-950">
                How your first assessment works
              </h2>
              <p className="text-xs text-slate-500 mt-0.5 mb-6">
                No tests completed yet. Follow these 3 quick steps to get your AI evaluation.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-0 md:divide-x divide-slate-200 border border-slate-200/80 rounded-xl bg-slate-50/40">
                <div className="p-6 flex items-start gap-4">
                  <div className="w-10 h-10 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center shrink-0">
                    <ListChecks className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-blue-600">Step 1</p>
                    <p className="text-sm font-bold text-slate-900 mt-1">Pick a Drill</p>
                    <p className="text-xs text-slate-500 mt-1">
                      Start with Sprint Mechanics Assessment or Agility T-Test.
                    </p>
                  </div>
                </div>
                <div className="p-6 flex items-start gap-4">
                  <div className="w-10 h-10 rounded-lg bg-sky-100 text-sky-600 flex items-center justify-center shrink-0">
                    <Video className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-sky-600">Step 2</p>
                    <p className="text-sm font-bold text-slate-900 mt-1">Record Live</p>
                    <p className="text-xs text-slate-500 mt-1">
                      Sprint: 5–7 sec (side view). Agility: 5.5–22 sec (front view).
                    </p>
                  </div>
                </div>
                <div className="p-6 flex items-start gap-4">
                  <div className="w-10 h-10 rounded-lg bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
                    <Sparkles className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-emerald-600">Step 3</p>
                    <p className="text-sm font-bold text-slate-900 mt-1">Get Full Report</p>
                    <p className="text-xs text-slate-500 mt-1">
                      Receive instant biomechanical metrics, raw stats & feedback.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-x-8 gap-y-3 py-4 border-y border-slate-100 text-xs text-slate-600">
              <span className="font-bold text-slate-900 uppercase tracking-wider text-[11px]">
                Recording Tips:
              </span>
              <span className="inline-flex items-center gap-2">
                <Smartphone className="w-4 h-4 text-blue-500" /> Landscape mode
              </span>
              <span className="inline-flex items-center gap-2">
                <Maximize2 className="w-4 h-4 text-blue-500" /> 5–8m away (full body)
              </span>
              <span className="inline-flex items-center gap-2">
                <Sun className="w-4 h-4 text-blue-500" /> Bright daylight
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {RECOMMENDED_FIRST_TESTS.map((drill) => (
                <div
                  key={drill.id}
                  className="flex flex-col border border-slate-200/80 rounded-xl overflow-hidden"
                >
                  <img
                    src={drill.img}
                    alt={drill.name}
                    className="w-full h-36 object-cover bg-slate-100"
                  />
                  <div className="p-4 flex flex-col flex-1 justify-between gap-4">
                    <div>
                      <p className="text-sm font-bold text-slate-900">{drill.name}</p>
                      <p className="text-xs text-slate-500 mt-1">{drill.desc}</p>
                    </div>
                    <Link
                      to={`/upload?drill=${drill.id}`}
                      className="inline-flex items-center justify-center gap-1.5 w-full py-2 rounded-lg border border-blue-200 text-blue-600 text-xs font-semibold hover:bg-blue-600 hover:text-white transition-colors"
                    >
                      Start Test <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </section>
        ) : (
          <section className="py-8">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
              <div>
                <h2 className="text-lg font-bold text-slate-950">All Assessments</h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Showing {filtered.length} of {assessments.length} evaluations
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search drill..."
                    className="pl-9 pr-4 py-2 text-xs rounded-lg border border-slate-200 bg-white w-48 sm:w-56"
                  />
                </div>
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 bg-white cursor-pointer"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat === "All" ? "All Categories" : cat}
                    </option>
                  ))}
                </select>
                <div className="flex items-center gap-1 bg-slate-100/80 p-1 rounded-lg">
                  {STATUS_TABS.map((tab) => (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setStatusFilter(tab)}
                      className={`px-3 py-1 rounded-md text-xs font-semibold cursor-pointer border-none ${
                        statusFilter === tab
                          ? "bg-white text-slate-900 shadow-sm"
                          : "bg-transparent text-slate-500"
                      }`}
                    >
                      {tab}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="overflow-x-auto border border-slate-200/80 rounded-xl">
              <table className="w-full text-left border-collapse min-w-[720px]">
                <thead>
                  <tr className="bg-slate-50/80 border-b border-slate-200/80 text-xs font-medium text-slate-500">
                    <th className="py-3.5 px-5">Assessment</th>
                    <th className="py-3.5 px-4">Date Completed</th>
                    <th className="py-3.5 px-4">AI Score</th>
                    <th className="py-3.5 px-4">Motion Quality</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-5 text-right">Report</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {filtered.map((item) => (
                    <tr key={item.id} className="hover:bg-blue-50/30">
                      <td className="py-4 px-5">
                        <div className="font-semibold text-slate-900">{item.name}</div>
                        <div className="text-xs text-slate-500 mt-0.5">
                          {item.category} · {item.type}
                        </div>
                      </td>
                      <td className="py-4 px-4 text-slate-500">{item.date}</td>
                      <td className="py-4 px-4">
                        <span className="inline-block px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 text-xs font-semibold border border-blue-100">
                          {item.aiScore} / 100
                        </span>
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-2.5">
                          <div className="w-20 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-gradient-to-r from-blue-600 to-sky-400 rounded-full"
                              style={{ width: `${item.motionQuality}%` }}
                            />
                          </div>
                          <span className="text-xs font-semibold text-slate-700">
                            {item.motionQuality}% Form
                          </span>
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                            item.status === "Scout Ready"
                              ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                              : "bg-amber-50 text-amber-700 border-amber-200"
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              item.status === "Scout Ready"
                                ? "bg-emerald-500"
                                : "bg-amber-500"
                            }`}
                          />
                          {item.status}
                        </span>
                      </td>
                      <td className="py-4 px-5 text-right">
                        <button
                          type="button"
                          onClick={() => setSelectedReport(item)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-blue-600 text-white text-xs font-semibold transition-colors cursor-pointer border-none"
                        >
                          <FileText className="w-3.5 h-3.5" />
                          View Report
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </main>

      {/* Full Biomechanical Report Drawer */}
      {selectedReport && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-slate-950/40 backdrop-blur-xs"
          onClick={() => setSelectedReport(null)}
        >
          <aside
            className="w-full max-w-lg h-full bg-white shadow-2xl flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-5 border-b border-slate-200/80 flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-blue-600">
                  Full AI Biomechanical Report
                </p>
                <h3 className="text-xl font-bold text-slate-950 mt-0.5">
                  {selectedReport.name}
                </h3>
                <p className="text-xs text-slate-500 mt-1">{selectedReport.date}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedReport(null)}
                className="p-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer bg-transparent border-none"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
              {/* Top Hero Score Card */}
              <div className="p-5 rounded-2xl bg-gradient-to-br from-slate-950 to-blue-950 text-white flex items-center justify-between">
                <div>
                  <p className="text-xs uppercase tracking-wider text-blue-200 font-semibold">
                    Overall Score
                  </p>
                  <p className="text-4xl font-bold mt-1">
                    {selectedReport.aiScore}
                    <span className="text-lg font-medium text-blue-300"> / 100</span>
                  </p>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-bold ${
                      selectedReport.status === "Scout Ready"
                        ? "bg-emerald-500/20 text-emerald-300 border border-emerald-400/30"
                        : "bg-amber-500/20 text-amber-300 border border-amber-400/30"
                    }`}
                  >
                    {selectedReport.status}
                  </span>
                  {selectedReport.rawStats?.cameraViewDetected && (
                    <span className="text-[11px] text-blue-200 capitalize">
                      View: {selectedReport.rawStats.cameraViewDetected}
                    </span>
                  )}
                </div>
              </div>

              {selectedReport.reportStatus === "flagged" && (
                <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 flex items-start gap-2.5 text-xs text-amber-900">
                  <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <span>
                    This attempt was flagged for form/pattern deviation (see coaching feedback below).
                  </span>
                </div>
              )}

              {/* Metrics Breakdown */}
              <div>
                <h4 className="text-sm font-bold text-slate-950 mb-3">
                  Score Breakdown
                </h4>
                <div className="space-y-3 bg-slate-50/70 border border-slate-200/80 rounded-xl p-4">
                  {Object.entries(selectedReport.metrics).map(([key, val]) => (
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

              {/* Raw Stats Grid */}
              <div>
                <h4 className="text-sm font-bold text-slate-950 mb-3">
                  Biomechanical Stats
                </h4>
                <div className="grid grid-cols-2 gap-3">
                  {Object.entries(selectedReport.rawStats)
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

              {/* Actionable AI Feedback */}
              <div>
                <h4 className="text-sm font-bold text-slate-950 mb-3 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-blue-600" />
                  AI Coaching Feedback
                </h4>
                <ul className="space-y-2.5">
                  {selectedReport.feedback.map((tip, idx) => (
                    <li
                      key={idx}
                      className="p-3.5 rounded-xl bg-blue-50/50 border border-blue-100 text-xs text-slate-700 leading-relaxed flex items-start gap-2.5"
                    >
                      <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="px-6 py-4 border-t border-slate-200/80 bg-white flex items-center justify-end">
              <button
                type="button"
                onClick={() => setSelectedReport(null)}
                className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold cursor-pointer border-none"
              >
                Close Report
              </button>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}