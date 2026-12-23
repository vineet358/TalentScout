import React, { useState, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";

const SPORT_IMAGES = {
  Cricket: "/sport-1.png",
  Football: "/sport-2.png",
  Athletics: "/sport-3.png",
  Kabaddi: "/kabaddi.png",
  Badminton: "/badminton.png",
  Hockey: "/hockey.png",
};

const SKILLS_BY_SPORT = {
  Football: [
    { name: "Shooting", score: 89 },
    { name: "Sprint Speed", score: 84 },
    { name: "Ball Control", score: 81 },
    { name: "Stamina", score: 78 },
  ],
  Cricket: [
    { name: "Run-up Speed", score: 86 },
    { name: "Release Angle", score: 84 },
    { name: "Balance", score: 80 },
    { name: "Stamina", score: 77 },
  ],
  Athletics: [
    { name: "Stride Length", score: 88 },
    { name: "Reaction Time", score: 82 },
    { name: "Acceleration", score: 85 },
    { name: "Endurance", score: 79 },
  ],
  Kabaddi: [
    { name: "Raiding Agility", score: 87 },
    { name: "Toe-Touch Reach", score: 83 },
    { name: "Core Stability", score: 81 },
    { name: "Stamina", score: 80 },
  ],
  Badminton: [
    { name: "Smash Power", score: 85 },
    { name: "Court Coverage", score: 83 },
    { name: "Wrist Snap", score: 80 },
    { name: "Stamina", score: 78 },
  ],
  Hockey: [
    { name: "Dribbling Speed", score: 86 },
    { name: "Sprint Recovery", score: 82 },
    { name: "Posture Control", score: 81 },
    { name: "Stamina", score: 79 },
  ],
};

const NAV_ITEMS = [
  "Dashboard",
  "Assessments",
  "Drills & Tests",
  "Scouts Feed",
  "Messages",
];

const RECENT_ASSESSMENTS = [
  {
    id: 1,
    name: "Shooting Drill #2",
    date: "20 Dec 2026",
    score: 87,
    status: "Verified",
    type: "Match Footage",
    duration: "02:14",
  },
  {
    id: 2,
    name: "Agility & Dribbling Test",
    date: "14 Dec 2026",
    score: 81,
    status: "Verified",
    type: "Guided Drill",
    duration: "04:05",
  },
  {
    id: 3,
    name: "30m Sprint & Acceleration",
    date: "08 Dec 2026",
    score: 84,
    status: "Pending",
    type: "Timed Trial",
    duration: "01:48",
  },
];

const TREND_BARS = [
  { label: "W1", val: 68 },
  { label: "W2", val: 74 },
  { label: "W3", val: 79 },
  { label: "W4", val: 81 },
  { label: "W5", val: 87 },
];

const RECOMMENDED_DRILLS = [
  {
    id: 1,
    title: "30m Sprint Assessment",
    meta: "Timed Trial · ~4 mins",
    tag: "Speed",
  },
  {
    id: 2,
    title: "Agility Obstacle Drill",
    meta: "Camera Guided · ~6 mins",
    tag: "Footwork",
  },
];

const SCOUT_ACTIVITY = [
  {
    id: 1,
    academy: "Nainital Cricket Academy",
    action: "Shortlisted your profile",
    time: "2h ago",
    initials: "NC",
  },
  {
    id: 2,
    academy: "Haldwani FC Youth",
    action: "Viewed your Shooting Drill #2",
    time: "Yesterday",
    initials: "HF",
  },
  {
    id: 3,
    academy: "Dehradun Track Club",
    action: "Checked your U-18 stats",
    time: "3d ago",
    initials: "DT",
  },
];

export default function PlayerDashboard() {
  const navigate = useNavigate();
  const [activeNav, setActiveNav] = useState("Dashboard");

  const user = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem("user")) || {};
    } catch {
      return {};
    }
  }, []);

  const onboarding = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem("onboardingData")) || {};
    } catch {
      return {};
    }
  }, []);

  const fullName = user.name || "Suhani Chilwal";
  const firstName = fullName.split(" ")[0];
  const sport = onboarding.sport || "Football";
  const role = onboarding.playingRole || "Striker";
  const ageGroup = onboarding.ageGroup || "U-18";
  const district = onboarding.district || "Nainital";
  const state = onboarding.state || "Uttarakhand";
  const dominantSide = onboarding.dominantSide
    ? onboarding.dominantSide.replace(" / Foot", "")
    : "Right Foot";
  const heightCm = onboarding.heightCm || 178;
  const weightKg = onboarding.weightKg || 68;

  const heroImage = SPORT_IMAGES[sport] || "/sport-2.png";
  const skills = SKILLS_BY_SPORT[sport] || SKILLS_BY_SPORT.Football;
  const initials = fullName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <div className="min-h-screen bg-[#f4f6f8] text-slate-900 font-sans">
      {/* ========== TOP NAVBAR (UPAR HI, SIDE MEIN NAHI) ========== */}
      <header className="sticky top-0 z-30 bg-white border-b border-slate-200/90">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
          {/* Brand */}
          <Link
            to="/"
            className="flex items-center gap-2 text-slate-900 no-underline flex-shrink-0"
          >
            <div className="w-7 h-7 rounded bg-[#0f172a] flex items-center justify-center">
              <span className="text-[#38bdf8] font-black text-xs leading-none">
                TS
              </span>
            </div>
            <span className="font-extrabold tracking-[0.06em] text-[15px]">
              TALENT<span className="text-[#0066ff]">SCOUT</span>
            </span>
          </Link>

          {/* Center Nav Links */}
          <nav className="hidden md:flex items-center gap-8 h-full">
            {NAV_ITEMS.map((item) => {
              const isActive = activeNav === item;
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => setActiveNav(item)}
                  className={`relative h-full px-0.5 text-[13.5px] font-semibold transition-colors cursor-pointer bg-transparent border-none ${
                    isActive
                      ? "text-[#0066ff]"
                      : "text-slate-600 hover:text-slate-950"
                  }`}
                >
                  {item}
                  {isActive && (
                    <span className="absolute bottom-0 left-0 right-0 h-[2.5px] bg-[#0066ff]" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-3.5 flex-shrink-0">
            <button
              type="button"
              onClick={() => alert("No new notifications")}
              className="relative p-2 rounded-lg text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
              aria-label="Notifications"
            >
              <svg
                className="w-[18px] h-[18px]"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                <path d="M13.73 21a2 2 0 0 1-3.46 0" />
              </svg>
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#0066ff] ring-2 ring-white" />
            </button>

            <div className="flex items-center gap-2.5 pl-3.5 border-l border-slate-200">
              <div className="w-8 h-8 rounded-full bg-[#0f172a] text-white text-[11px] font-bold flex items-center justify-center">
                {initials}
              </div>
              <div className="hidden sm:block leading-tight">
                <div className="text-[13px] font-bold text-slate-900">
                  {fullName}
                </div>
                <div className="text-[11px] text-slate-500">
                  {sport} · {ageGroup}
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* ========== MAIN WORKSPACE ========== */}
      <main className="max-w-[1280px] mx-auto px-5 sm:px-8 py-6">
        {activeNav === "Dashboard" && (
          <div className="space-y-6">
            {/* 1. REAL ATHLETE HERO BANNER (Sport photo backdrop + sharp contrast) */}
            <section className="relative rounded-2xl overflow-hidden bg-[#0f172a] text-white shadow-[0_12px_30px_rgba(15,23,42,0.12)] min-h-[210px] flex items-stretch">
              {/* Right side sport photography fading smoothly into solid navy */}
              <img
                src={heroImage}
                alt={sport}
                className="absolute right-0 top-0 h-full w-full md:w-[58%] object-cover object-center opacity-55 md:opacity-75"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#0f172a] via-[#0f172a]/92 to-[#0f172a]/35" />

              <div className="relative z-10 w-full px-6 py-7 sm:px-9 sm:py-8 flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
                <div className="max-w-xl">
                  <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.1em] text-sky-300 mb-2.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-400" />
                    Talent Passport Active · {ageGroup}
                  </div>
                  <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                    Welcome back, {firstName}
                  </h1>
                  <p className="text-sm text-slate-300 mt-1.5 font-medium">
                    {sport} · {role} · {district}, {state}
                  </p>

                  {/* Physical Spec Strip */}
                  <div className="flex flex-wrap items-center gap-x-6 gap-y-2 mt-5 pt-4 border-t border-white/15 text-xs">
                    <div>
                      <span className="text-slate-400 block text-[10px] uppercase tracking-wider">
                        Dominant
                      </span>
                      <span className="font-semibold text-white">
                        {dominantSide}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px] uppercase tracking-wider">
                        Height
                      </span>
                      <span className="font-semibold text-white">
                        {heightCm} cm
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px] uppercase tracking-wider">
                        Weight
                      </span>
                      <span className="font-semibold text-white">
                        {weightKg} kg
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px] uppercase tracking-wider">
                        District Rank
                      </span>
                      <span className="font-semibold text-sky-300">
                        #4 in {district}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-wrap items-center gap-3 flex-shrink-0">
                  <button
                    type="button"
                    onClick={() => navigate("/onboarding")}
                    className="px-4 py-2.5 rounded-lg bg-white/10 hover:bg-white/20 backdrop-blur-sm border border-white/25 text-white text-xs font-semibold transition-colors cursor-pointer"
                  >
                    Edit Profile
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      alert("Video assessment upload module coming next!")
                    }
                    className="px-5 py-2.5 rounded-lg bg-[#0066ff] hover:bg-[#0052cc] text-white text-xs sm:text-[13px] font-semibold shadow-sm transition-colors cursor-pointer border-none"
                  >
                    Upload Assessment Video →
                  </button>
                </div>
              </div>
            </section>

            {/* 2. KPI STRIP WITH SHARP LEFT ACCENTS (Real sports dashboard feel) */}
            <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white rounded-xl border border-slate-200 border-l-4 border-l-[#0066ff] p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Season Score
                </div>
                <div className="mt-2 flex items-baseline gap-1.5 tabular-nums">
                  <span className="text-3xl font-extrabold text-slate-900">
                    84
                  </span>
                  <span className="text-sm font-semibold text-slate-400">
                    / 100
                  </span>
                </div>
                <div className="mt-1.5 text-xs font-medium text-emerald-700">
                  ↑ +6 pts from last month
                </div>
              </div>

              <div className="bg-white rounded-xl border border-slate-200 border-l-4 border-l-slate-900 p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Motion Quality
                </div>
                <div className="mt-2 text-3xl font-extrabold text-slate-900 tabular-nums">
                  82%
                </div>
                <div className="mt-2.5 w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full w-[82%] bg-slate-900 rounded-full" />
                </div>
              </div>

              <div className="bg-white rounded-xl border border-slate-200 border-l-4 border-l-emerald-600 p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Assessments
                </div>
                <div className="mt-2 text-3xl font-extrabold text-slate-900 tabular-nums">
                  3
                </div>
                <div className="mt-1.5 text-xs font-medium text-slate-500">
                  2 verified · 1 pending review
                </div>
              </div>

              <div className="bg-white rounded-xl border border-slate-200 border-l-4 border-l-amber-500 p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Scout Views
                </div>
                <div className="mt-2 flex items-baseline gap-2 tabular-nums">
                  <span className="text-3xl font-extrabold text-slate-900">
                    14
                  </span>
                  <span className="text-xs font-semibold text-emerald-700">
                    +22% wk
                  </span>
                </div>
                <div className="mt-1.5 text-xs font-medium text-slate-500">
                  3 verified academies
                </div>
              </div>
            </section>

            {/* 3. LOWER 2-COLUMN WORKSPACE */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* LEFT: Table + Score Trend */}
              <div className="lg:col-span-8 space-y-6">
                {/* Recent Assessments Table */}
                <section className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
                  <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
                    <div>
                      <h2 className="text-[15px] font-bold text-slate-900">
                        Recent Assessments
                      </h2>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Uploaded drills and match footage
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveNav("Assessments")}
                      className="text-xs font-semibold text-[#0066ff] hover:underline cursor-pointer bg-transparent border-none"
                    >
                      View all →
                    </button>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse min-w-[540px]">
                      <thead>
                        <tr className="bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500 border-b border-slate-200">
                          <th className="py-3 px-6">Assessment</th>
                          <th className="py-3 px-4">Date</th>
                          <th className="py-3 px-4">Score</th>
                          <th className="py-3 px-4">Status</th>
                          <th className="py-3 px-6 text-right">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-sm">
                        {RECENT_ASSESSMENTS.map((row) => (
                          <tr
                            key={row.id}
                            className="hover:bg-slate-50 transition-colors"
                          >
                            <td className="py-4 px-6">
                              <div className="font-semibold text-slate-900">
                                {row.name}
                              </div>
                              <div className="text-xs text-slate-500 mt-0.5">
                                {row.type} · {row.duration}
                              </div>
                            </td>
                            <td className="py-4 px-4 text-xs text-slate-600">
                              {row.date}
                            </td>
                            <td className="py-4 px-4 font-bold text-slate-900 tabular-nums">
                              {row.score}
                              <span className="text-slate-400 font-normal text-xs">
                                /100
                              </span>
                            </td>
                            <td className="py-4 px-4">
                              <span
                                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                                  row.status === "Verified"
                                    ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                    : "bg-amber-50 text-amber-700 border border-amber-200"
                                }`}
                              >
                                <span
                                  className={`w-1.5 h-1.5 rounded-full ${
                                    row.status === "Verified"
                                      ? "bg-emerald-600"
                                      : "bg-amber-500"
                                  }`}
                                />
                                {row.status}
                              </span>
                            </td>
                            <td className="py-4 px-6 text-right">
                              <button
                                type="button"
                                onClick={() =>
                                  alert(`Opening report for ${row.name}`)
                                }
                                className="px-3 py-1.5 rounded-md bg-[#0f172a] hover:bg-[#0066ff] text-white text-xs font-semibold transition-colors cursor-pointer border-none"
                              >
                                View Report
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>

                {/* Mini Performance Progression Chart */}
                <section className="bg-white rounded-xl border border-slate-200 p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
                  <div className="flex items-center justify-between mb-5">
                    <div>
                      <h2 className="text-[15px] font-bold text-slate-900">
                        Performance Trend
                      </h2>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Weekly assessment average over the last 5 weeks
                      </p>
                    </div>
                    <span className="px-2.5 py-1 rounded bg-emerald-50 text-emerald-700 text-[11px] font-bold">
                      +19 pts total
                    </span>
                  </div>

                  <div className="flex items-end justify-between gap-4 h-36 pt-4 px-2 border-b border-slate-200">
                    {TREND_BARS.map((bar, idx) => {
                      const isLatest = idx === TREND_BARS.length - 1;
                      return (
                        <div
                          key={bar.label}
                          className="flex-1 flex flex-col items-center justify-end h-full gap-2"
                        >
                          <span className="text-[11px] font-bold text-slate-700 tabular-nums">
                            {bar.val}
                          </span>
                          <div
                            className={`w-full max-w-[54px] rounded-t-md transition-all ${
                              isLatest
                                ? "bg-[#0066ff]"
                                : "bg-slate-200 hover:bg-slate-300"
                            }`}
                            style={{ height: `${bar.val}%` }}
                          />
                        </div>
                      );
                    })}
                  </div>
                  <div className="flex items-center justify-between gap-4 px-2 mt-2 text-[11px] font-semibold text-slate-500">
                    {TREND_BARS.map((bar) => (
                      <div key={bar.label} className="flex-1 text-center">
                        {bar.label}
                      </div>
                    ))}
                  </div>
                </section>
              </div>

              {/* RIGHT: Skills, Drills & Scout Feed */}
              <aside className="lg:col-span-4 space-y-6">
                {/* Skill Breakdown */}
                <section className="bg-white rounded-xl border border-slate-200 p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-[15px] font-bold text-slate-900">
                      Skill Breakdown
                    </h2>
                    <span className="text-xs font-semibold text-slate-500">
                      {sport}
                    </span>
                  </div>
                  <div className="space-y-4">
                    {skills.map((skill) => (
                      <div key={skill.name}>
                        <div className="flex items-center justify-between text-xs mb-1.5">
                          <span className="font-semibold text-slate-700">
                            {skill.name}
                          </span>
                          <span className="font-bold text-slate-900 tabular-nums">
                            {skill.score}%
                          </span>
                        </div>
                        <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-[#0066ff] rounded-full"
                            style={{ width: `${skill.score}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </section>

                {/* Recommended Drills */}
                <section className="bg-white rounded-xl border border-slate-200 p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
                  <h2 className="text-[15px] font-bold text-slate-900 mb-3.5">
                    Recommended Drills
                  </h2>
                  <div className="space-y-3">
                    {RECOMMENDED_DRILLS.map((drill) => (
                      <div
                        key={drill.id}
                        className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between gap-3"
                      >
                        <div>
                          <div className="text-[13px] font-bold text-slate-900">
                            {drill.title}
                          </div>
                          <div className="text-[11px] text-slate-500 mt-0.5">
                            {drill.tag} · {drill.meta}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => alert(`Starting ${drill.title}...`)}
                          className="flex-shrink-0 px-3 py-1.5 rounded-md bg-[#0066ff] hover:bg-[#0052cc] text-white text-[11px] font-semibold transition-colors cursor-pointer border-none"
                        >
                          Start
                        </button>
                      </div>
                    ))}
                  </div>
                </section>

                {/* Recent Scout Activity */}
                <section className="bg-white rounded-xl border border-slate-200 p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
                  <div className="flex items-center justify-between mb-3.5">
                    <h2 className="text-[15px] font-bold text-slate-900">
                      Scout Activity
                    </h2>
                    <button
                      type="button"
                      onClick={() => setActiveNav("Scouts Feed")}
                      className="text-xs font-semibold text-[#0066ff] hover:underline cursor-pointer bg-transparent border-none"
                    >
                      See feed
                    </button>
                  </div>
                  <div className="divide-y divide-slate-100">
                    {SCOUT_ACTIVITY.map((item) => (
                      <div
                        key={item.id}
                        className="py-3 first:pt-0 last:pb-0 flex items-start gap-3"
                      >
                        <div className="w-8 h-8 rounded-full bg-slate-100 border border-slate-200 text-slate-700 text-[10px] font-bold flex items-center justify-center flex-shrink-0">
                          {item.initials}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-bold text-slate-900 truncate">
                            {item.academy}
                          </div>
                          <div className="text-[11px] text-slate-500 mt-0.5">
                            {item.action} · {item.time}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              </aside>
            </div>
          </div>
        )}

        {/* ========== OTHER TOP NAVBAR TABS ========== */}
        {activeNav !== "Dashboard" && (
          <section className="bg-white rounded-xl border border-slate-200 p-8 sm:p-10">
            <div className="max-w-lg">
              <span className="text-xs font-bold uppercase tracking-wider text-[#0066ff]">
                {activeNav}
              </span>
              <h2 className="text-xl font-extrabold text-slate-900 mt-1.5">
                {activeNav === "Assessments" && "Your video assessments"}
                {activeNav === "Drills & Tests" &&
                  `${sport} drills & guided tests`}
                {activeNav === "Scouts Feed" && "Verified academy updates"}
                {activeNav === "Messages" && "Coach invites & messages"}
              </h2>
              <p className="text-sm text-slate-500 mt-2 leading-relaxed">
                This section is ready to connect with your backend APIs. Head
                back to the Dashboard to view your latest snapshot.
              </p>
              <button
                type="button"
                onClick={() => setActiveNav("Dashboard")}
                className="mt-5 px-4 py-2 rounded-lg bg-[#0f172a] hover:bg-slate-800 text-white text-xs font-semibold transition-colors cursor-pointer border-none"
              >
                ← Back to Dashboard
              </button>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
