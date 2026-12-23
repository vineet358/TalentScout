import React, { useState } from "react";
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
} from "lucide-react";
import PlayerNavbar from "../components/PlayerNavbar";

const SAMPLE_ASSESSMENTS = [
  {
    id: 1,
    name: "Shooting Accuracy Drill",
    category: "Shooting",
    type: "Match Footage",
    date: "20 Dec 2026",
    aiScore: 87,
    motionQuality: 85,
    status: "Verified",
  },
  {
    id: 2,
    name: "30m Sprint & Acceleration",
    category: "Speed",
    type: "Timed Trial",
    date: "14 Dec 2026",
    aiScore: 84,
    motionQuality: 82,
    status: "Verified",
  },
  {
    id: 3,
    name: "Agility & Dribbling Test",
    category: "Agility",
    type: "Guided Drill",
    date: "08 Dec 2026",
    aiScore: null,
    motionQuality: null,
    status: "Pending",
  },
];

const RECOMMENDED_FIRST_TESTS = [
  {
    id: 1,
    name: "Shooting Accuracy Drill",
    desc: "Measure shot precision, balance & follow-through.",
    img: "https://images.unsplash.com/photo-1579952363873-27f3bade9f55?auto=format&fit=crop&w=200&q=80",
  },
  {
    id: 2,
    name: "Dribbling Speed Obstacle Drill",
    desc: "Test close ball control, agility & turn speed.",
    img: "https://images.unsplash.com/photo-1517466787929-bc90951d0974?auto=format&fit=crop&w=200&q=80",
  },
  {
    id: 3,
    name: "30m Sprint Acceleration",
    desc: "Track explosive start, stride length & top speed.",
    img: "https://images.unsplash.com/photo-1552674605-db6ffd4facb5?auto=format&fit=crop&w=200&q=80",
  },
];

const CATEGORIES = ["All", "Shooting", "Speed", "Agility", "Dribbling"];
const STATUS_TABS = ["All", "Verified", "Pending"];

export default function Assessments() {
  // Toggle this to preview empty state vs populated state before backend is wired
  const [assessments, setAssessments] = useState(SAMPLE_ASSESSMENTS);
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  const isEmpty = assessments.length === 0;

  const filtered = assessments.filter((item) => {
    const matchesSearch = item.name
      .toLowerCase()
      .includes(searchQuery.toLowerCase());
    const matchesCategory =
      categoryFilter === "All" || item.category === categoryFilter;
    const matchesStatus =
      statusFilter === "All" || item.status === statusFilter;
    return matchesSearch && matchesCategory && matchesStatus;
  });

  const verifiedItems = assessments.filter(
    (a) => a.status === "Verified" && a.aiScore !== null
  );
  const pendingCount = assessments.filter((a) => a.status === "Pending").length;

  const avgScore =
    verifiedItems.length > 0
      ? Math.round(
          verifiedItems.reduce((sum, a) => sum + a.aiScore, 0) /
            verifiedItems.length
        )
      : null;

  const avgMotion =
    verifiedItems.length > 0
      ? Math.round(
          verifiedItems.reduce((sum, a) => sum + a.motionQuality, 0) /
            verifiedItems.length
        )
      : null;

  return (
    <div className="min-h-screen w-full bg-white text-slate-900 font-sans flex flex-col">
      <PlayerNavbar />

      {/* Top Header Strip — Full Width, Boxless */}
      <section className="w-full border-b border-slate-200/80 bg-gradient-to-r from-white via-white to-blue-50/60">
        <div className="w-full px-6 md:px-10 py-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-slate-950">
              Assessments
            </h1>
            <p className="text-sm text-slate-500 mt-2">
              Track all your uploaded video tests, AI scores, and biomechanical
              form evaluations.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-end gap-3 shrink-0">
            <div className="flex items-center gap-3">
              {/* Temporary preview toggle — remove once backend API is connected */}
              <button
                type="button"
                onClick={() =>
                  setAssessments((prev) =>
                    prev.length > 0 ? [] : SAMPLE_ASSESSMENTS
                  )
                }
                className="text-xs font-medium text-slate-500 hover:text-slate-900 border border-slate-200 bg-white px-3 py-2 rounded-lg transition-colors cursor-pointer"
              >
                {isEmpty ? "Preview With Data" : "Preview Empty State"}
              </button>

              <Link
                to="/upload"
                className="inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold px-6 py-3.5 rounded-xl transition-all shadow-sm hover:shadow"
              >
                <Upload className="w-4 h-4" />
                {isEmpty ? "Upload First Video" : "Upload Video & Start Test"}
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <p className="text-xs text-slate-400">
              Supports MP4, MOV · Instant AI Form Analysis
            </p>
          </div>
        </div>
      </section>

      <main className="w-full flex-1 px-6 md:px-10">
        {/* Summary Metrics Strip — Handles null/0 gracefully */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 py-9 border-b border-slate-200/80 gap-8 lg:gap-0 lg:divide-x divide-slate-200/80">
          <div className="lg:pr-8 flex items-start gap-4">
            <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
              <Trophy className="w-5 h-5" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">
                Average AI Score
              </p>
              <p className="text-3xl font-bold tracking-tight text-slate-950 mt-1">
                {avgScore !== null ? (
                  <>
                    {avgScore}
                    <span className="text-base font-medium text-slate-400">
                      {" "}
                      / 100
                    </span>
                  </>
                ) : (
                  <span className="text-slate-400">
                    —<span className="text-base font-medium"> / 100</span>
                  </span>
                )}
              </p>
              <p className="text-xs text-slate-500 mt-1">
                {avgScore !== null
                  ? `From ${verifiedItems.length} verified tests`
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
                  <span className="text-xl font-semibold text-slate-400">
                    Not Rated
                  </span>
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
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">
                Verified Tests
              </p>
              <p className="text-3xl font-bold tracking-tight text-slate-950 mt-1">
                {verifiedItems.length}
              </p>
              <p className="text-xs text-slate-500 mt-1">
                {verifiedItems.length > 0
                  ? "AI analysis completed"
                  : "Start your first drill today"}
              </p>
            </div>
          </div>

          <div className="lg:pl-8 flex items-start gap-4">
            <div className="w-11 h-11 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
              <Clock className="w-5 h-5" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">
                Pending Review
              </p>
              <p className="text-3xl font-bold tracking-tight text-slate-950 mt-1">
                {pendingCount}
              </p>
              <p className="text-xs text-slate-500 mt-1">
                {pendingCount > 0
                  ? "Processing video footage"
                  : "No videos in queue"}
              </p>
            </div>
          </div>
        </section>

        {/* Main Body: Guided Empty State vs Assessments Table */}
        {isEmpty ? (
          <section className="py-10 space-y-12">
            {/* 3-Step Guided Strip */}
            <div>
              <h2 className="text-lg font-bold text-slate-950">
                How your first assessment works
              </h2>
              <p className="text-xs text-slate-500 mt-0.5 mb-6">
                No videos uploaded yet. Follow these 3 quick steps to get your
                AI evaluation.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-0 md:divide-x divide-slate-200 border border-slate-200/80 rounded-xl bg-slate-50/40">
                <div className="p-6 flex items-start gap-4">
                  <div className="w-10 h-10 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center shrink-0">
                    <ListChecks className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-blue-600">
                      Step 1
                    </p>
                    <p className="text-sm font-bold text-slate-900 mt-1">
                      Pick a Drill
                    </p>
                    <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                      Choose a sport-specific test like 30m Sprint or Shooting
                      Accuracy.
                    </p>
                  </div>
                </div>

                <div className="p-6 flex items-start gap-4">
                  <div className="w-10 h-10 rounded-lg bg-sky-100 text-sky-600 flex items-center justify-center shrink-0">
                    <Video className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-sky-600">
                      Step 2
                    </p>
                    <p className="text-sm font-bold text-slate-900 mt-1">
                      Record & Upload
                    </p>
                    <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                      Shoot in landscape mode with your full body visible
                      (MP4/MOV).
                    </p>
                  </div>
                </div>

                <div className="p-6 flex items-start gap-4">
                  <div className="w-10 h-10 rounded-lg bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
                    <Sparkles className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-emerald-600">
                      Step 3
                    </p>
                    <p className="text-sm font-bold text-slate-900 mt-1">
                      Get AI Score
                    </p>
                    <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                      Receive instant form breakdown, motion quality & feedback
                      report.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Recording Tips */}
            <div className="flex flex-wrap items-center gap-x-8 gap-y-3 py-4 border-y border-slate-100 text-xs text-slate-600">
              <span className="font-bold text-slate-900 uppercase tracking-wider text-[11px]">
                Recording Tips:
              </span>
              <span className="inline-flex items-center gap-2">
                <Smartphone className="w-4 h-4 text-blue-500" />
                Shoot in Landscape mode
              </span>
              <span className="inline-flex items-center gap-2">
                <Maximize2 className="w-4 h-4 text-blue-500" />
                Keep camera 5–8m away (full body in frame)
              </span>
              <span className="inline-flex items-center gap-2">
                <Sun className="w-4 h-4 text-blue-500" />
                Record in bright daylight or well-lit ground
              </span>
            </div>

            {/* Recommended First Tests */}
            <div>
              <div className="mb-5">
                <h2 className="text-lg font-bold text-slate-950">
                  Recommended First Tests
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Pick any drill below to record and upload your first
                  assessment
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {RECOMMENDED_FIRST_TESTS.map((drill) => (
                  <div
                    key={drill.id}
                    className="flex flex-col border border-slate-200/80 rounded-xl overflow-hidden hover:border-blue-300 transition-all"
                  >
                    <img
                      src={drill.img}
                      alt={drill.name}
                      className="w-full h-36 object-cover bg-slate-100"
                    />
                    <div className="p-4 flex flex-col flex-1 justify-between gap-4">
                      <div>
                        <p className="text-sm font-bold text-slate-900">
                          {drill.name}
                        </p>
                        <p className="text-xs text-slate-500 mt-1">
                          {drill.desc}
                        </p>
                      </div>
                      <Link
                        to={`/upload?drill=${drill.id}`}
                        className="inline-flex items-center justify-center gap-1.5 w-full py-2 rounded-lg border border-blue-200 text-blue-600 text-xs font-semibold hover:bg-blue-600 hover:text-white hover:border-blue-600 transition-colors"
                      >
                        Start Test <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        ) : (
          <section className="py-8">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
              <div>
                <h2 className="text-lg font-bold text-slate-950">
                  All Assessments
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Showing {filtered.length} of {assessments.length} video
                  evaluations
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
                    className="pl-9 pr-4 py-2 text-xs rounded-lg border border-slate-200 bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-500 w-48 sm:w-56"
                  />
                </div>

                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 bg-white text-slate-700 focus:outline-none focus:border-blue-500 cursor-pointer"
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
                      className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer border-none ${
                        statusFilter === tab
                          ? "bg-white text-slate-900 shadow-sm"
                          : "bg-transparent text-slate-500 hover:text-slate-900"
                      }`}
                    >
                      {tab}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {filtered.length === 0 ? (
              <div className="py-16 text-center border border-dashed border-slate-200 rounded-xl">
                <p className="text-sm font-medium text-slate-600">
                  No assessments match your filters.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery("");
                    setCategoryFilter("All");
                    setStatusFilter("All");
                  }}
                  className="mt-3 text-xs font-semibold text-blue-600 hover:text-blue-700 cursor-pointer bg-transparent border-none"
                >
                  Clear all filters
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto border border-slate-200/80 rounded-xl">
                <table className="w-full text-left border-collapse min-w-[680px]">
                  <thead>
                    <tr className="bg-slate-50/80 border-b border-slate-200/80 text-xs font-medium text-slate-500">
                      <th className="py-3.5 px-5">Assessment</th>
                      <th className="py-3.5 px-4">Date Completed</th>
                      <th className="py-3.5 px-4">AI Score</th>
                      <th className="py-3.5 px-4">Motion Quality</th>
                      <th className="py-3.5 px-4">Status</th>
                      <th className="py-3.5 px-5 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    {filtered.map((item) => (
                      <tr
                        key={item.id}
                        className="hover:bg-blue-50/30 transition-colors"
                      >
                        <td className="py-4 px-5">
                          <div className="font-semibold text-slate-900">
                            {item.name}
                          </div>
                          <div className="text-xs text-slate-500 mt-0.5">
                            {item.category} · {item.type}
                          </div>
                        </td>
                        <td className="py-4 px-4 text-slate-500 whitespace-nowrap">
                          {item.date}
                        </td>
                        <td className="py-4 px-4 whitespace-nowrap">
                          {item.aiScore !== null ? (
                            <span className="inline-block px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 text-xs font-semibold border border-blue-100">
                              {item.aiScore} / 100
                            </span>
                          ) : (
                            <span className="text-xs text-slate-400 italic">
                              Analyzing…
                            </span>
                          )}
                        </td>
                        <td className="py-4 px-4">
                          {item.motionQuality !== null ? (
                            <div className="flex items-center gap-2.5">
                              <div className="w-20 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                                <div
                                  className="h-full bg-gradient-to-r from-blue-600 to-sky-400 rounded-full"
                                  style={{ width: `${item.motionQuality}%` }}
                                />
                              </div>
                              <span className="text-xs font-semibold text-slate-700 tabular-nums">
                                {item.motionQuality}% Form
                              </span>
                            </div>
                          ) : (
                            <span className="text-xs text-slate-400">—</span>
                          )}
                        </td>
                        <td className="py-4 px-4 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                              item.status === "Verified"
                                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                : "bg-amber-50 text-amber-700 border-amber-200"
                            }`}
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${
                                item.status === "Verified"
                                  ? "bg-emerald-500"
                                  : "bg-amber-500"
                              }`}
                            />
                            {item.status}
                          </span>
                        </td>
                        <td className="py-4 px-5 text-right whitespace-nowrap">
                          {item.status === "Verified" ? (
                            <Link
                              to={`/assessments/${item.id}`}
                              className="inline-flex items-center gap-1 text-blue-600 font-semibold text-xs hover:text-blue-700"
                            >
                              View AI Report{" "}
                              <ArrowRight className="w-3.5 h-3.5" />
                            </Link>
                          ) : (
                            <span className="text-xs text-slate-400">
                              Processing
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}
      </main>
    </div>
  );
}