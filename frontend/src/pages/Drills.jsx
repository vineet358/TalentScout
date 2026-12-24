import React, { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  Clock,
  ArrowRight,
  BookOpen,
  Camera,
  CheckCircle2,
  Sparkles,
  X,
  Trophy,
  Activity,
  Smartphone,
  Maximize2,
  Sun,
} from "lucide-react";
import PlayerNavbar from "../components/PlayerNavbar";

// 1. Basic Fitness Drills — Shown to ALL sports
const BASIC_DRILLS = [
  {
    id: "basic-sprint-30m",
    title: "30m Sprint Assessment",
    category: "Speed",
    duration: "4 mins",
    level: "Beginner",
    desc: "Measures explosive acceleration, stride length, and top-end sprint speed.",
    img: "/sport-3.png",
    cameraSetup: "Side view, 6–8 meters away from the track in landscape mode.",
    aiMetrics: ["Acceleration Burst", "Stride Length", "Body Lean Angle"],
    steps: [
      "Mark a clear 30-meter straight lane using cones or chalk.",
      "Stand behind the start line in a two-point or three-point stance.",
      "Sprint at maximum effort past the 30m finish mark without slowing down early.",
      "Rest 2 minutes before recording a second attempt if needed.",
    ],
    proTip: "Keep your eyes down for the first 10 meters and pump your arms straight front-to-back.",
  },
  {
    id: "basic-agility-t-test",
    title: "Agility Obstacle (T-Test)",
    category: "Agility",
    duration: "6 mins",
    level: "Intermediate",
    desc: "Tracks quick footwork, change of direction speed, and low center of gravity.",
    img: "/sport-2.png",
    cameraSetup: "Front-diagonal view covering all 4 cones in a single frame.",
    aiMetrics: ["Change of Direction", "Hip Drop & Balance", "Footwork Speed"],
    steps: [
      "Place 4 cones in a 'T' shape: 10m straight ahead, then 5m left and 5m right.",
      "Sprint straight to the center cone and touch it with your right hand.",
      "Side-shuffle left to the far cone, then shuffle all the way to the right cone.",
      "Shuffle back to the center cone and backpedal past the start line.",
    ],
    proTip: "Avoid crossing your feet during side-shuffles to keep balance and save time.",
  },
  {
    id: "basic-endurance-shuttle",
    title: "Endurance Shuttle Run",
    category: "Stamina",
    duration: "8 mins",
    level: "Advanced",
    desc: "Tests aerobic recovery and consistency across repeated high-intensity sprints.",
    img: "/sport-3.png",
    cameraSetup: "Wide landscape view positioned at the midpoint, 8m away.",
    aiMetrics: ["Pacing Consistency", "Turn Efficiency", "Fatigue Drop-off"],
    steps: [
      "Mark two parallel lines exactly 20 meters apart on flat ground.",
      "Start running on cue and reach the opposite line before turning sharply.",
      "Repeat 6 continuous shuttles maintaining a strong, steady pace.",
      "Keep your posture upright while decelerating at each line.",
    ],
    proTip: "Bend your knees low on every turn so you can explode back quickly.",
  },
  {
    id: "basic-reaction-start",
    title: "Reaction Start Test",
    category: "Speed",
    duration: "3 mins",
    level: "All Levels",
    desc: "Captures launch reaction time and initial 5-meter burst mechanics.",
    img: "/sport-3.png",
    cameraSetup: "Side view focused tightly on the start line and first 5 meters.",
    aiMetrics: ["Launch Reaction", "First Step Power", "Shin Angle"],
    steps: [
      "Set up a 5-meter sprint zone from a visible start line.",
      "Hold an athletic ready stance with knees bent and weight forward.",
      "On a verbal clap or whistle cue, explode out for 5 full meters.",
      "Ensure both your body and the start cue are clearly captured on video.",
    ],
    proTip: "Push off the balls of your feet simultaneously for a cleaner first stride.",
  },
];

// 2. Sport-Specific Drills — Filtered by user's onboarding Primary Sport
const SPORT_DRILLS_MAP = {
  Football: [
    {
      id: "fb-shooting-accuracy",
      title: "Shooting Accuracy Drill",
      category: "Technique",
      duration: "5 mins",
      level: "Intermediate",
      desc: "Evaluates strike power, body balance, and target accuracy from multiple angles.",
      img: "/sport-2.png",
      cameraSetup: "Slightly behind and to the side of the shooter (5m away), goal visible.",
      aiMetrics: ["Plant Foot Angle", "Kicking Follow-through", "Hip Rotation"],
      steps: [
        "Place 3 footballs at the edge of the penalty box (16–18 yards).",
        "Place cones or markers inside the top or bottom corners as targets.",
        "Take a controlled touch and strike firmly toward the target corner.",
        "Record 3–5 clean shots in a single continuous clip.",
      ],
      proTip: "Keep your chest slightly over the ball to avoid skying the shot.",
    },
    {
      id: "fb-ball-control",
      title: "Ball Control & First Touch",
      category: "Technique",
      duration: "5 mins",
      level: "All Levels",
      desc: "Analyzes cushion control, weak-foot responsiveness, and posture stability.",
      img: "/sport-2.png",
      cameraSetup: "Front 45-degree angle, full body and ball always in frame.",
      aiMetrics: ["Touch Cushioning", "Weak-foot Balance", "Head-up Frequency"],
      steps: [
        "Have a partner pass the ball firmly from 10 meters away (or use a wall).",
        "Control the ball cleanly inside a 2x2 meter marked box on your first touch.",
        "Alternate between your right and left foot for 10 total reps.",
        "Immediately scan upward after each control touch.",
      ],
      proTip: "Pull your receiving foot slightly back on contact to absorb pace.",
    },
  ],
  Cricket: [
    {
      id: "cr-batting-drive",
      title: "Cover Drive & Stance Check",
      category: "Technique",
      duration: "6 mins",
      level: "Intermediate",
      desc: "Tracks head stability, backlift angle, weight transfer, and bat swing path.",
      img: "/sport-2.png",
      cameraSetup: "Straight-on view from the bowler's end (8–10m away), full crease visible.",
      aiMetrics: ["Head Stability", "Backlift Angle", "Front-foot Stride"],
      steps: [
        "Take your natural guard in front of the stumps with full kit.",
        "Face 5–6 half-volley deliveries outside off stump.",
        "Play a crisp cover drive transferring weight into the front knee.",
        "Hold your follow-through position for 1 second after each shot.",
      ],
      proTip: "Keep your top-hand elbow high and eyes level at the moment of impact.",
    },
    {
      id: "cr-bowling-action",
      title: "Bowling Action & Release",
      category: "Technique",
      duration: "6 mins",
      level: "All Levels",
      desc: "Measures run-up rhythm, front-arm pull, release angle, and landing stability.",
      img: "/sport-3.png",
      cameraSetup: "Side-on view perpendicular to the popping crease, 7m away.",
      aiMetrics: ["Release Angle", "Front-leg Brace", "Arm Path Consistency"],
      steps: [
        "Measure your normal run-up length with a visible marker.",
        "Bowl 4–6 deliveries at match intensity in a single session.",
        "Focus on a tall release point and balanced follow-through.",
        "Ensure both the loading stride and landing foot stay inside frame.",
      ],
      proTip: "Brace your front leg at release to transfer maximum momentum into the ball.",
    },
  ],
  Athletics: [
    {
      id: "ath-start-blocks",
      title: "Crouch Start & Drive Phase",
      category: "Speed",
      duration: "5 mins",
      level: "Intermediate",
      desc: "Analyzes reaction burst, shin angle, and first 10-meter drive mechanics.",
      img: "/sport-3.png",
      cameraSetup: "Side profile at hip height, 6m from the start line.",
      aiMetrics: ["Shin Angle", "Hip Extension", "Drive Phase Symmetry"],
      steps: [
        "Set your blocks or crouch start position behind the line.",
        "Hold steady in the 'Set' position with hips slightly higher than shoulders.",
        "Explode out for 15 meters maintaining low forward lean.",
        "Gradually transition upright only after the 10m mark.",
      ],
      proTip: "Drive your elbows hard and keep your toes pulled up during flight.",
    },
  ],
  Kabaddi: [
    {
      id: "kb-toe-touch",
      title: "Raid Footwork & Toe-Touch",
      category: "Agility",
      duration: "5 mins",
      level: "Intermediate",
      desc: "Evaluates raid reach, low center of gravity, and recovery escape speed.",
      img: "/sport-2.png",
      cameraSetup: "Front-side angle showing full mat lane and baulk line.",
      aiMetrics: ["Reach Extension", "Center of Gravity", "Escape Speed"],
      steps: [
        "Start behind the baulk line in a low attacking crouch.",
        "Execute 3 rapid lateral feints across the width of the frame.",
        "Extend into a sharp toe-touch toward a cone target.",
        "Recover backwards immediately to the starting line.",
      ],
      proTip: "Stay on your toes throughout the raid so you never get flat-footed.",
    },
  ],
  Badminton: [
    {
      id: "bd-footwork-6point",
      title: "6-Point Court Footwork",
      category: "Agility",
      duration: "6 mins",
      level: "Intermediate",
      desc: "Tracks split-step timing, lunge stability, and fast return to center court.",
      img: "/sport-2.png",
      cameraSetup: "Elevated rear-court view capturing all 4 corners of the half-court.",
      aiMetrics: ["Split-step Timing", "Lunge Knee Angle", "Center Recovery"],
      steps: [
        "Start at the center 'T' position on your half of the court.",
        "Perform a quick split-step and lunge to all 6 corners sequentially.",
        "Touch the floor with your racket hand at each corner.",
        "Return sharply to the center mark between every lunge.",
      ],
      proTip: "Keep your non-racket arm back during lunges for better balance.",
    },
  ],
  Hockey: [
    {
      id: "hk-dribble-weave",
      title: "Indian Dribble Cone Weave",
      category: "Technique",
      duration: "5 mins",
      level: "Intermediate",
      desc: "Measures stick-handling speed, low dribbling posture, and close control.",
      img: "/sport-2.png",
      cameraSetup: "Front-diagonal angle covering a 10m line of 6 cones.",
      aiMetrics: ["Posture Angle", "Stick Control Speed", "Head-up Awareness"],
      steps: [
        "Place 6 cones 1.5 meters apart in a straight line.",
        "Weave rapidly through the cones using tight Indian dribble pulls.",
        "Keep the ball closely attached to the stick face on every turn.",
        "Sprint straight back to the starting cone after the final gate.",
      ],
      proTip: "Use your left hand to rotate the stick quickly while the right hand guides.",
    },
  ],
};

const CATEGORIES = ["All", "Speed", "Technique", "Agility", "Stamina"];

export default function Drills() {
  const navigate = useNavigate();
  const [activeCategory, setActiveCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDrill, setSelectedDrill] = useState(null);

  const { sport, role, ageGroup } = useMemo(() => {
    let onboarding = {};
    try {
      onboarding = JSON.parse(localStorage.getItem("onboardingData")) || {};
    } catch {
      // ignore parse errors
    }
    return {
      sport: onboarding.sport || "Football",
      role: onboarding.playingRole || "Striker",
      ageGroup: onboarding.ageGroup || "U18",
    };
  }, []);

  const sportDrills = SPORT_DRILLS_MAP[sport] || SPORT_DRILLS_MAP.Football;

  const filterList = (list) =>
    list.filter((d) => {
      const matchesCat =
        activeCategory === "All" || d.category === activeCategory;
      const matchesSearch =
        d.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        d.desc.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCat && matchesSearch;
    });

  const filteredSportDrills = filterList(sportDrills);
  const filteredBasicDrills = filterList(BASIC_DRILLS);

  const renderDrillCard = (drill, badgeLabel) => (
    <article
      key={drill.id}
      className="group border border-slate-200/80 rounded-xl overflow-hidden bg-white flex flex-col hover:border-blue-300 hover:shadow-[0_6px_24px_rgba(37,99,235,0.08)] transition-all"
    >
      <div className="relative h-48 bg-slate-50 overflow-hidden">
        <img
          src={drill.img}
          alt={drill.title}
          className="w-full h-full object-contain p-3 group-hover:scale-105 transition-transform duration-300"
        />
        <div className="absolute top-3 left-3 flex items-center gap-1.5">
          <span className="px-2.5 py-0.5 rounded-full bg-white/95 border border-slate-200 text-blue-600 text-[11px] font-bold shadow-xs">
            {drill.category}
          </span>
          {badgeLabel && (
            <span className="px-2.5 py-0.5 rounded-full bg-blue-600 text-white text-[10px] font-semibold">
              {badgeLabel}
            </span>
          )}
        </div>
      </div>

      <div className="p-5 flex-1 flex flex-col justify-between gap-5">
        <div>
          <h3 className="text-base font-bold text-slate-950">{drill.title}</h3>
          <div className="flex items-center gap-3 mt-1.5 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-slate-400" />
              {drill.duration}
            </span>
            <span>•</span>
            <span>{drill.level}</span>
          </div>
          <p className="text-xs text-slate-500 mt-3 leading-relaxed">
            {drill.desc}
          </p>
        </div>

        <div className="flex items-center gap-2.5 pt-3 border-t border-slate-100">
          <button
            type="button"
            onClick={() => setSelectedDrill(drill)}
            className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-colors cursor-pointer"
          >
            <BookOpen className="w-3.5 h-3.5 text-blue-600" />
            Instructions
          </button>
          <button
            type="button"
            onClick={() => navigate(`/upload?drill=${drill.id}`)}
            className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-colors cursor-pointer border-none"
          >
            Start Test <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </article>
  );

  return (
    <div className="min-h-screen w-full bg-white text-slate-900 font-sans flex flex-col">
      <PlayerNavbar />

      {/* Top Full-Width Header — Left-aligned, Boxless */}
      <section className="w-full border-b border-slate-200/80 bg-gradient-to-r from-white via-white to-blue-50/60">
        <div className="w-full px-6 md:px-10 py-10 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-slate-950">
              Drills & Guided Tests
            </h1>
            <p className="text-sm text-slate-500 mt-2">
              Showing basic fitness drills and{" "}
              <strong className="text-slate-800">{sport}-specific</strong>{" "}
              evaluations tailored for{" "}
              <strong className="text-blue-600">
                {role} · {ageGroup}
              </strong>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Search */}
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search drills..."
                className="pl-9 pr-4 py-2 text-xs rounded-lg border border-slate-200 bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-500 w-52"
              />
            </div>

            {/* Category Pills */}
            <div className="flex flex-wrap items-center gap-1.5">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  className={`px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                    activeCategory === cat
                      ? "bg-blue-600 border-blue-600 text-white"
                      : "bg-white border-slate-200 text-slate-600 hover:border-slate-300"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Main Content — Full Width, Left Aligned */}
      <main className="w-full flex-1 px-6 md:px-10 py-10 space-y-12">
        {/* Quick Recording Strip */}
        <div className="flex flex-wrap items-center gap-x-8 gap-y-2.5 pb-6 border-b border-slate-100 text-xs text-slate-600">
          <span className="font-bold text-slate-900 uppercase tracking-wider text-[11px]">
            Quick Recording Guide:
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Smartphone className="w-4 h-4 text-blue-500" />
            Landscape mode
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Maximize2 className="w-4 h-4 text-blue-500" />
            Full body in frame (5–8m away)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Sun className="w-4 h-4 text-blue-500" />
            Good daylight / well-lit ground
          </span>
        </div>

        {/* SECTION 1: Sport-Specific Drills */}
        <section>
          <div className="flex items-center gap-2.5 mb-5">
            <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
              <Trophy className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-950">
                {sport}-Specific Drills
              </h2>
              <p className="text-xs text-slate-500">
                Designed specifically for {sport} players ({role})
              </p>
            </div>
          </div>

          {filteredSportDrills.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {filteredSportDrills.map((drill) =>
                renderDrillCard(drill, sport)
              )}
            </div>
          ) : (
            <p className="text-xs text-slate-400 py-4">
              No {sport}-specific drills match your filter.
            </p>
          )}
        </section>

        {/* SECTION 2: Basic Fitness Drills (For All Sports) */}
        <section className="pt-8 border-t border-slate-200/80">
          <div className="flex items-center gap-2.5 mb-5">
            <div className="w-8 h-8 rounded-lg bg-sky-50 text-sky-600 flex items-center justify-center">
              <Activity className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-950">
                Basic Athletic Drills (All Sports)
              </h2>
              <p className="text-xs text-slate-500">
                Core speed, agility, and endurance benchmarks required for every
                athlete
              </p>
            </div>
          </div>

          {filteredBasicDrills.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {filteredBasicDrills.map((drill) =>
                renderDrillCard(drill, "Basic")
              )}
            </div>
          ) : (
            <p className="text-xs text-slate-400 py-4">
              No basic drills match your filter.
            </p>
          )}
        </section>
      </main>

      {/* Slide-over Detailed Instructions Drawer */}
      {selectedDrill && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-slate-950/40 backdrop-blur-xs"
          onClick={() => setSelectedDrill(null)}
        >
          <aside
            className="w-full max-w-lg h-full bg-white shadow-2xl flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Drawer Header */}
            <div className="px-6 py-5 border-b border-slate-200/80 flex items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-600 text-[11px] font-bold">
                    {selectedDrill.category}
                  </span>
                  <span className="text-xs text-slate-400">
                    {selectedDrill.duration} · {selectedDrill.level}
                  </span>
                </div>
                <h3 className="text-xl font-bold text-slate-950">
                  {selectedDrill.title}
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setSelectedDrill(null)}
                aria-label="Close instructions"
                className="p-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer bg-transparent border-none"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Drawer Body */}
            <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
              <img
                src={selectedDrill.img}
                alt={selectedDrill.title}
                className="w-full h-44 object-contain bg-slate-50 rounded-xl border border-slate-100 p-2"
              />

              <p className="text-sm text-slate-600 leading-relaxed">
                {selectedDrill.desc}
              </p>

              {/* Camera Setup */}
              <div className="p-4 rounded-xl bg-blue-50/70 border border-blue-100 flex items-start gap-3">
                <Camera className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-bold text-blue-900 uppercase tracking-wider">
                    Camera Setup
                  </p>
                  <p className="text-xs text-slate-700 mt-1 leading-relaxed">
                    {selectedDrill.cameraSetup}
                  </p>
                </div>
              </div>

              {/* Step-by-step Instructions */}
              <div>
                <h4 className="text-sm font-bold text-slate-950 mb-3">
                  How to Perform This Drill
                </h4>
                <ol className="space-y-3">
                  {selectedDrill.steps.map((step, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-3 text-sm text-slate-700"
                    >
                      <span className="w-6 h-6 rounded-full bg-slate-900 text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                        {idx + 1}
                      </span>
                      <span className="leading-relaxed">{step}</span>
                    </li>
                  ))}
                </ol>
              </div>

              {/* AI Metrics Measured */}
              <div>
                <h4 className="text-sm font-bold text-slate-950 mb-2.5 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-blue-600" />
                  What AI Measures
                </h4>
                <div className="flex flex-wrap gap-2">
                  {selectedDrill.aiMetrics.map((metric) => (
                    <span
                      key={metric}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-700"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                      {metric}
                    </span>
                  ))}
                </div>
              </div>

              {/* Pro Tip */}
              <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-200/80 text-xs text-amber-900 leading-relaxed">
                <strong>Pro Tip:</strong> {selectedDrill.proTip}
              </div>
            </div>

            {/* Drawer Footer */}
            <div className="px-6 py-4 border-t border-slate-200/80 bg-white flex items-center gap-3">
              <button
                type="button"
                onClick={() => setSelectedDrill(null)}
                className="px-4 py-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-sm font-semibold transition-colors cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => navigate(`/upload?drill=${selectedDrill.id}`)}
                className="flex-1 inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors cursor-pointer border-none shadow-sm"
              >
                Start Drill & Upload Video <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}