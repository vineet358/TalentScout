import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Upload,
  LogOut,
  Calendar,
  MapPin,
  Ruler,
  Weight,
  Globe,
  User,
  Footprints,
  Trophy,
  Activity,
  CheckCircle2,
  Target,
} from "lucide-react";

const Dashboard = () => {
  const navigate = useNavigate();

  const [player, setPlayer] = useState({
    name: "Aman Sharma",
    sport: "Football",
    playingRole: "Forward",
    ageGroup: "U18",
    dominantSide: "Right Foot",
    heightCm: 178,
    weightKg: 68,
    district: "Haldwani",
    state: "Uttarakhand",
    language: "English",
    overallScore: 84,
    motionQuality: 82,
    completedTests: 3,
  });

  useEffect(() => {
    const fetchProfile = async () => {
      const token = localStorage.getItem("token");
      if (!token) return;

      try {
        const res = await fetch("http://localhost:5001/api/player/me", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const data = await res.json();
          if (data.profile) {
            setPlayer((prev) => ({ ...prev, ...data.profile }));
          }
        }
      } catch (err) {
        console.error("Failed to fetch player profile:", err);
      }
    };

    fetchProfile();
  }, []);

  const assessments = [
    {
      id: 1,
      name: "Shooting Accuracy Drill",
      date: "Dec 20, 2026",
      score: 87,
      form: "88%",
    },
    {
      id: 2,
      name: "Agility & Dribbling Test",
      date: "Dec 14, 2026",
      score: 81,
      form: "79%",
    },
    {
      id: 3,
      name: "30m Acceleration Sprint",
      date: "Dec 08, 2026",
      score: 84,
      form: "81%",
    },
  ];

  const drills = [
    {
      id: 1,
      name: "Shooting Accuracy Drill",
      desc: "Improve your shooting precision & power.",
      img: "https://images.unsplash.com/photo-1579952363873-27f3bade9f55?auto=format&fit=crop&w=160&q=80",
    },
    {
      id: 2,
      name: "Dribbling Speed Obstacle Drill",
      desc: "Enhance your close control & timing.",
      img: "https://images.unsplash.com/photo-1517466787929-bc90951d0974?auto=format&fit=crop&w=160&q=80",
    },
    {
      id: 3,
      name: "30m Sprint Acceleration",
      desc: "Build explosive acceleration & stride.",
      img: "https://images.unsplash.com/photo-1552674605-db6ffd4facb5?auto=format&fit=crop&w=160&q=80",
    },
  ];

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  return (
    <div className="min-h-screen w-full bg-white text-slate-900 font-sans flex flex-col">
      {/* Top Navbar — Full Width */}
      <header className="sticky top-0 z-20 w-full bg-white/95 backdrop-blur border-b border-slate-200/80">
        <div className="w-full px-6 md:px-10 h-16 flex items-center justify-between">
          <Link
            to="/dashboard"
            className="text-xl font-black tracking-[0.14em] uppercase select-none flex items-center"
          >
            <span className="text-slate-950">TALENT</span>
            <span className="bg-gradient-to-r from-blue-600 via-sky-500 to-cyan-400 bg-clip-text text-transparent">
              SCOUT
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-500">
            <Link
              to="/dashboard"
              className="text-blue-600 font-semibold border-b-2 border-blue-600 py-[21px]"
            >
              Dashboard
            </Link>
            <Link
              to="/assessments"
              className="hover:text-slate-900 transition-colors py-[21px]"
            >
              Assessments
            </Link>
            <Link
              to="/drills"
              className="hover:text-slate-900 transition-colors py-[21px]"
            >
              Drills
            </Link>
            <Link
              to="/profile"
              className="hover:text-slate-900 transition-colors py-[21px]"
            >
              My Profile
            </Link>
          </nav>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-600 to-sky-500 text-white font-bold text-xs flex items-center justify-center shadow-sm">
                {player.name
                  .split(" ")
                  .map((n) => n[0])
                  .join("")
                  .slice(0, 2)}
              </div>
              <div className="hidden sm:block leading-tight">
                <p className="text-sm font-semibold text-slate-900">
                  {player.name}
                </p>
                <p className="text-xs text-slate-500">
                  {player.sport} · {player.playingRole}
                </p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              title="Logout"
              className="p-2 rounded-lg border border-slate-200 text-slate-500 hover:text-slate-900 hover:bg-slate-50 transition-colors"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section — Football Silhouette sits cleanly to the LEFT of the CTA button */}
      <section className="relative w-full overflow-hidden border-b border-slate-200/80 bg-gradient-to-r from-white via-white to-blue-50/60">
        <div className="relative z-10 w-full px-6 md:px-10 py-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          {/* Left: Greeting + Metadata Pills */}
          <div className="max-w-2xl">
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-slate-950">
              Welcome back, {player.name}
            </h1>
            <p className="text-slate-500 text-sm mt-2">
              Keep pushing your limits. Your talent is our focus.
            </p>

            <div className="flex flex-wrap items-center gap-2 mt-5 text-xs font-medium text-slate-600">
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-slate-200 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
                <User className="w-3.5 h-3.5 text-blue-500" />
                {player.playingRole}
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-slate-200 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
                <Calendar className="w-3.5 h-3.5 text-blue-500" />
                {player.ageGroup}
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-slate-200 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
                <Footprints className="w-3.5 h-3.5 text-blue-500" />
                {player.dominantSide}
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-slate-200 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
                <MapPin className="w-3.5 h-3.5 text-blue-500" />
                {player.district}, {player.state}
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-slate-200 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
                <Ruler className="w-3.5 h-3.5 text-blue-500" />
                {player.heightCm} cm
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-slate-200 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
                <Weight className="w-3.5 h-3.5 text-blue-500" />
                {player.weightKg} kg
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-slate-200 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
                <Globe className="w-3.5 h-3.5 text-blue-500" />
                {player.language}
              </span>
            </div>
          </div>

          {/* Middle + Right: Athlete Graphic beside CTA Button */}
          <div className="flex items-center gap-6 lg:gap-10 shrink-0">
            <svg
              viewBox="0 0 260 220"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="hidden xl:block h-40 w-auto text-blue-600/15 select-none pointer-events-none shrink-0"
              aria-hidden="true"
            >
              <circle cx="155" cy="36" r="16" fill="currentColor" />
              <path
                d="M148 58C139 60 127 69 115 80L87 71C82 69 76 73 75 78C73 84 76 89 82 91L115 101C119 102 124 101 127 98L134 92L129 125L98 165C94 170 95 176 100 180C104 183 110 182 114 177L150 132L167 155L164 193C163 199 167 204 173 204C178 204 183 200 183 194L187 149C188 144 186 140 183 136L164 115L171 86L199 105C203 108 209 107 213 102C216 98 215 92 210 88L176 65C167 59 157 56 148 58Z"
                fill="currentColor"
              />
              <circle cx="76" cy="182" r="15" fill="currentColor" />
            </svg>

            <div className="flex flex-col lg:items-end gap-2 shrink-0">
              <Link
                to="/upload"
                className="inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold px-6 py-3.5 rounded-xl transition-all shadow-sm hover:shadow"
              >
                <Upload className="w-4 h-4" />
                Upload Video & Start Test
                <ArrowRight className="w-4 h-4" />
              </Link>
              <p className="text-xs text-slate-400">
                Supports MP4, MOV · Instant AI Form Analysis
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content — Full Width */}
      <main className="w-full flex-1 px-6 md:px-10">
        {/* Metrics Strip */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 py-9 border-b border-slate-200/80 gap-8 lg:gap-0 lg:divide-x divide-slate-200/80">
          <div className="lg:pr-8 flex items-start gap-4">
            <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
              <Trophy className="w-5 h-5" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">
                Overall AI Score
              </p>
              <p className="text-3xl font-bold tracking-tight text-slate-950 mt-1">
                {player.overallScore > 0 ? (
                  <>
                    {player.overallScore}
                    <span className="text-base font-medium text-slate-400">
                      {" "}
                      / 100
                    </span>
                  </>
                ) : (
                  "Not Assessed"
                )}
              </p>
              <p className="text-xs font-medium text-blue-600 mt-1">
                Top 12% in {player.ageGroup} {player.sport}
              </p>
            </div>
          </div>

          <div className="lg:px-8 flex items-start gap-4">
            <div className="w-11 h-11 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center shrink-0">
              <Activity className="w-5 h-5" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">
                Motion Quality
              </p>
              <p className="text-3xl font-bold tracking-tight text-slate-950 mt-1">
                {player.motionQuality}
                <span className="text-lg font-medium text-sky-500">%</span>
              </p>
              <div className="w-full h-1.5 bg-slate-100 rounded-full mt-2 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-blue-600 to-sky-400 rounded-full transition-all"
                  style={{ width: `${player.motionQuality}%` }}
                />
              </div>
            </div>
          </div>

          <div className="lg:px-8 flex items-start gap-4">
            <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">
                Completed Tests
              </p>
              <p className="text-3xl font-bold tracking-tight text-slate-950 mt-1">
                {player.completedTests}
              </p>
              <p className="text-xs text-slate-500 mt-1">
                All assessments verified by AI
              </p>
            </div>
          </div>

          <div className="lg:pl-8 flex items-start gap-4">
            <div className="w-11 h-11 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
              <Target className="w-5 h-5" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">
                Primary Sport
              </p>
              <p className="text-3xl font-bold tracking-tight text-slate-950 mt-1">
                {player.sport}
              </p>
              <p className="text-xs text-slate-500 mt-1">
                {player.playingRole} · {player.ageGroup}
              </p>
            </div>
          </div>
        </section>

        {/* Bottom Two-Column Layout */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 py-10">
          {/* Left: Recent Assessments Table */}
          <div className="lg:col-span-8">
            <div className="flex items-end justify-between mb-5">
              <div>
                <h2 className="text-lg font-bold text-slate-950">
                  Recent Assessments
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Latest video tests and AI evaluations
                </p>
              </div>
              <Link
                to="/assessments"
                className="text-sm font-semibold text-blue-600 hover:text-blue-700 inline-flex items-center gap-1"
              >
                View All <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {assessments.length === 0 ? (
              <div className="py-12 text-center border border-dashed border-slate-200 rounded-xl">
                <p className="text-sm text-slate-500">
                  No assessments yet. Upload your first video to get your AI
                  score.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto border border-slate-200/80 rounded-xl">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50/80 border-b border-slate-200/80 text-xs font-medium text-slate-500">
                      <th className="py-3.5 px-5">Assessment</th>
                      <th className="py-3.5 px-4">Date Completed</th>
                      <th className="py-3.5 px-4">AI Score</th>
                      <th className="py-3.5 px-4">Motion Quality</th>
                      <th className="py-3.5 px-5 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    {assessments.map((item) => (
                      <tr
                        key={item.id}
                        className="hover:bg-blue-50/30 transition-colors"
                      >
                        <td className="py-4 px-5 font-semibold text-slate-900">
                          {item.name}
                        </td>
                        <td className="py-4 px-4 text-slate-500 whitespace-nowrap">
                          {item.date}
                        </td>
                        <td className="py-4 px-4 whitespace-nowrap">
                          <span className="inline-block px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 text-xs font-semibold border border-blue-100">
                            {item.score} / 100
                          </span>
                        </td>
                        <td className="py-4 px-4 text-slate-700 font-medium whitespace-nowrap">
                          {item.form} Form
                        </td>
                        <td className="py-4 px-5 text-right whitespace-nowrap">
                          <Link
                            to={`/assessments/${item.id}`}
                            className="inline-flex items-center gap-1 text-blue-600 font-semibold text-xs hover:text-blue-700"
                          >
                            View Report <ArrowRight className="w-3.5 h-3.5" />
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Right: Recommended Drills */}
          <div className="lg:col-span-4 lg:border-l lg:border-slate-200/80 lg:pl-8">
            <div className="mb-5">
              <h2 className="text-lg font-bold text-slate-950">
                Recommended Drills
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Suggested drills for {player.playingRole} / {player.ageGroup}
              </p>
            </div>

            <div className="space-y-3">
              {drills.map((drill) => (
                <div
                  key={drill.id}
                  className="group flex items-center gap-3.5 p-3 rounded-xl border border-slate-200/80 hover:border-blue-300 hover:bg-blue-50/20 transition-all"
                >
                  <img
                    src={drill.img}
                    alt={drill.name}
                    className="w-16 h-12 rounded-lg object-cover shrink-0 bg-slate-100"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-slate-900 truncate">
                      {drill.name}
                    </p>
                    <p className="text-[11px] text-slate-500 leading-snug mt-0.5">
                      {drill.desc}
                    </p>
                  </div>
                  <Link
                    to={`/upload?drill=${drill.id}`}
                    className="shrink-0 px-3 py-1.5 rounded-lg border border-blue-200 text-blue-600 text-xs font-semibold hover:bg-blue-600 hover:text-white hover:border-blue-600 transition-colors"
                  >
                    Start Test
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};

export default Dashboard;