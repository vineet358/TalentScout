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
} from "lucide-react";
import PlayerNavbar from "../components/PlayerNavbar";

const API_BASE = "http://localhost:5001";

const RECOMMENDED_FIRST_TESTS = [
  {
    id: "30m_sprint",
    name: "30m Sprint Acceleration",
    desc: "Track explosive start, stride length & top speed.",
    img: "https://images.unsplash.com/photo-1552674605-db6ffd4facb5?auto=format&fit=crop&w=200&q=80",
  },
];

const CATEGORIES = ["All", "Speed", "Technique", "Agility"];
const STATUS_TABS = ["All", "Verified", "Pending"];

export default function Assessments() {
  const [assessments, setAssessments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  useEffect(() => {
    const fetchAssessments = async () => {
      const token = localStorage.getItem("token");
      let savedUser = {};
      try {
        savedUser = JSON.parse(localStorage.getItem("user")) || {};
      } catch {
        // ignore
      }

      // Token (JWT) se userId fallback decode
      let tokenUserId = null;
      if (token) {
        try {
          const payload = JSON.parse(atob(token.split(".")[1]));
          tokenUserId = payload.userId || payload.id || payload.sub;
        } catch {
          // ignore decode error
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
          const mapped = json.data.map((a) => ({
            id: a.id,
            name:
              a.drill === "30m_sprint"
                ? "30m Sprint Assessment"
                : a.drill.replace(/[-_]/g, " "),
            category: a.drill.includes("sprint") ? "Speed" : "Technique",
            type: "AI Video Test",
            date: new Date(a.createdAt).toLocaleDateString("en-GB", {
              day: "2-digit",
              month: "short",
              year: "numeric",
            }),
            aiScore: Math.round(a.overallScore),
            motionQuality: Math.round(
              a.metrics?.consistency ?? a.metrics?.posture ?? a.overallScore
            ),
            status: "Verified",
          }));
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

      <section className="w-full border-b border-slate-200/80 bg-gradient-to-r from-white via-white to-blue-50/60">
        <div className="w-full px-6 md:px-10 py-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-slate-950">
              Assessments
            </h1>
            <p className="text-sm text-slate-500 mt-2">
              Track all your recorded video tests, AI scores, and biomechanical
              form evaluations.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-end gap-3 shrink-0">
            <Link
              to="/upload?drill=30m_sprint"
              className="inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold px-6 py-3.5 rounded-xl transition-all shadow-sm hover:shadow"
            >
              <Upload className="w-4 h-4" />
              {isEmpty ? "Start First Test" : "Record New Test"}
              <ArrowRight className="w-4 h-4" />
            </Link>
            <p className="text-xs text-slate-400">
              Camera Capture · Instant AI Form Analysis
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
                    <span className="text-base font-medium text-slate-400">
                      {" "}
                      / 100
                    </span>
                  </>
                ) : (
                  <span className="text-slate-400">— / 100</span>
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
            <div>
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
            <div>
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
                No tests completed yet. Follow these 3 quick steps to get your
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
                    <p className="text-xs text-slate-500 mt-1">
                      Start with the 30m Sprint Acceleration test.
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
                      Record Live
                    </p>
                    <p className="text-xs text-slate-500 mt-1">
                      Shoot 2–15 sec in landscape with full body visible.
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
                    <p className="text-xs text-slate-500 mt-1">
                      Receive instant biomechanical metrics & feedback.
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
                      <p className="text-sm font-bold text-slate-900">
                        {drill.name}
                      </p>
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
                <h2 className="text-lg font-bold text-slate-950">
                  All Assessments
                </h2>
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
              <table className="w-full text-left border-collapse min-w-[680px]">
                <thead>
                  <tr className="bg-slate-50/80 border-b border-slate-200/80 text-xs font-medium text-slate-500">
                    <th className="py-3.5 px-5">Assessment</th>
                    <th className="py-3.5 px-4">Date Completed</th>
                    <th className="py-3.5 px-4">AI Score</th>
                    <th className="py-3.5 px-4">Motion Quality</th>
                    <th className="py-3.5 px-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {filtered.map((item) => (
                    <tr key={item.id} className="hover:bg-blue-50/30">
                      <td className="py-4 px-5">
                        <div className="font-semibold text-slate-900">
                          {item.name}
                        </div>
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
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border bg-emerald-50 text-emerald-700 border-emerald-200">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                          {item.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}