import React, { useState, useMemo } from "react";
import PlayerNavbar from "../components/PlayerNavbar";

const DRILLS = [
  {
    id: 1,
    title: "Shooting Accuracy Drill",
    category: "Technique",
    duration: "5 mins",
    level: "Intermediate",
    desc: "Evaluates strike power, body balance, and target accuracy from multiple angles.",
    img: "/sport-2.png",
  },
  {
    id: 2,
    title: "30m Sprint Assessment",
    category: "Speed",
    duration: "4 mins",
    level: "Beginner",
    desc: "Measures explosive acceleration, stride length, and top-end sprint speed.",
    img: "/sport-3.png",
  },
  {
    id: 3,
    title: "Agility Obstacle Drill",
    category: "Agility",
    duration: "6 mins",
    level: "Intermediate",
    desc: "Tracks quick footwork, change of direction speed, and low center of gravity.",
    img: "/sport-2.png",
  },
  {
    id: 4,
    title: "Ball Control & First Touch",
    category: "Technique",
    duration: "5 mins",
    level: "All Levels",
    desc: "Analyzes cushion control, weak-foot responsiveness, and posture stability.",
    img: "/sport-2.png",
  },
  {
    id: 5,
    title: "Endurance Shuttle Run",
    category: "Stamina",
    duration: "8 mins",
    level: "Advanced",
    desc: "Tests aerobic recovery and consistency across repeated high-intensity sprints.",
    img: "/sport-3.png",
  },
  {
    id: 6,
    title: "Reaction Start Test",
    category: "Speed",
    duration: "3 mins",
    level: "All Levels",
    desc: "Captures launch reaction time and initial 5-meter burst mechanics.",
    img: "/sport-3.png",
  },
];

const CATEGORIES = ["All", "Speed", "Technique", "Agility", "Stamina"];

export default function Drills() {
  const [activeCategory, setActiveCategory] = useState("All");

  const { sport, role, ageGroup } = useMemo(() => {
    let onboarding = {};
    try {
      onboarding = JSON.parse(localStorage.getItem("onboardingData")) || {};
    } catch {
      // ignore parse errors
    }
    return {
      sport: onboarding.sport || "Football",
      role: onboarding.playingRole || "Forward",
      ageGroup: onboarding.ageGroup || "U18",
    };
  }, []);

  const filteredDrills = DRILLS.filter((d) =>
    activeCategory === "All" ? true : d.category === activeCategory
  );

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 font-sans">
      <PlayerNavbar />

      <main className="max-w-[1320px] mx-auto px-6 py-8">
        {/* Header Card */}
        <section className="bg-white rounded-2xl border border-slate-200/80 p-7 mb-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Drills &amp; Guided Tests
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              Recommended camera-guided drills tailored for{" "}
              <strong className="text-slate-700">
                {sport} · {role} · {ageGroup}
              </strong>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                  activeCategory === cat
                    ? "bg-[#0066ff] border-[#0066ff] text-white"
                    : "bg-white border-slate-200 text-slate-600 hover:border-slate-300"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </section>

        {/* Drills Grid */}
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredDrills.map((drill) => (
            <div
              key={drill.id}
              className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden flex flex-col hover:shadow-md transition-shadow"
            >
              <div className="relative h-56 bg-slate-900/5 overflow-hidden flex items-center justify-center p-2">
                <img
                  src={drill.img}
                  alt={drill.title}
                  className="w-full h-full object-contain rounded-lg"
                />
                <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full bg-white/95 text-[#0066ff] text-[11px] font-bold shadow-xs">
                  {drill.category}
                </span>
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <h2 className="text-base font-bold text-slate-900">
                    {drill.title}
                  </h2>
                  <div className="flex items-center gap-3 mt-1.5 text-xs text-slate-500">
                    <span>{drill.duration}</span>
                    <span>•</span>
                    <span>{drill.level}</span>
                  </div>
                  <p className="text-xs text-slate-500 mt-3 leading-relaxed">
                    {drill.desc}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => alert(`Starting ${drill.title}...`)}
                  className="mt-5 w-full py-2.5 rounded-xl bg-[#0066ff] hover:bg-[#0052cc] text-white text-xs font-semibold transition-colors cursor-pointer border-none"
                >
                  Start Drill →
                </button>
              </div>
            </div>
          ))}
        </section>
      </main>
    </div>
  );
}