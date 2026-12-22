import React, { useState, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";

// Modern duotone / bold vector sport icons
const SportIcon = ({ id, className = "w-5 h-5" }) => {
  switch (id) {
    case "Cricket":
      return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M13.5 3.5 20.5 10.5l-9 9-7-7 9-9Z" fill="currentColor" fillOpacity="0.16" />
          <path d="M7.5 16.5 3 21" />
          <path d="M11 6l7 7" />
          <circle cx="18.5" cy="18.5" r="2.2" fill="currentColor" stroke="none" />
        </svg>
      );
    case "Football":
      return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="9.5" fill="currentColor" fillOpacity="0.12" />
          <polygon points="12 7.2 15.8 10 14.3 14.5 9.7 14.5 8.2 10" fill="currentColor" fillOpacity="0.28" />
          <path d="M12 2.5v4.7M15.8 10l5.2-1.4M14.3 14.5l3.2 4.8M9.7 14.5l-3.2 4.8M8.2 10L3 8.6" />
        </svg>
      );
    case "Athletics":
      return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="15.5" cy="4.5" r="2" fill="currentColor" stroke="none" />
          <path d="M7.5 10.5 11.5 8l3.5 2.5 3 1.5" />
          <path d="M11.5 8 9.5 14l4.5 2 2 4.5" />
          <path d="M9.5 14 5.5 17.5 3 18.5" />
        </svg>
      );
    case "Kabaddi":
      return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="8" cy="5.5" r="2" fill="currentColor" stroke="none" />
          <circle cx="16.5" cy="6.5" r="2" fill="currentColor" stroke="none" />
          <path d="M4 18.5 7 12l4 2 2 4.5" />
          <path d="M11 11.5 15 10l3.5 3.5L20 18" />
          <path d="M7 12l4-.5" />
        </svg>
      );
    case "Badminton":
      return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <ellipse cx="14.5" cy="9.5" rx="4.5" ry="6" transform="rotate(45 14.5 9.5)" fill="currentColor" fillOpacity="0.16" />
          <path d="M11.5 6.5l6 6M11.5 12.5l6-6" strokeWidth="1.2" />
          <path d="M10.2 13.8 4 20" strokeWidth="2.3" />
          <circle cx="4.5" cy="4.5" r="1.5" fill="currentColor" stroke="none" />
        </svg>
      );
    case "Hockey":
      return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M17.5 3.5 9 18.2a2.8 2.8 0 0 1-5-1.6" />
          <circle cx="16.5" cy="18.5" r="2.4" fill="currentColor" stroke="none" />
        </svg>
      );
    default:
      return null;
  }
};

// Sport-specific badge colors + real photos inside frontend/public/
const SPORTS = [
  {
    id: "Cricket",
    label: "Cricket",
    sub: "Batting, Bowling, Fielding",
    img: "/sport-1.png",
    aiBadge: true,
    iconBg: "bg-blue-50 text-blue-600 border-blue-100",
  },
  {
    id: "Football",
    label: "Football",
    sub: "Striker, Midfield, Defense",
    img: "/sport-2.png",
    aiBadge: true,
    iconBg: "bg-indigo-50 text-indigo-600 border-indigo-100",
  },
  {
    id: "Athletics",
    label: "Athletics",
    sub: "Sprints, Jumps, Throws",
    img: "/sport-3.png",
    aiBadge: false,
    iconBg: "bg-amber-50 text-amber-600 border-amber-100",
  },
  {
    id: "Kabaddi",
    label: "Kabaddi",
    sub: "Raider, Defender, All-Rounder",
    img: "/kabaddi.png",
    aiBadge: false,
    iconBg: "bg-rose-50 text-rose-600 border-rose-100",
  },
  {
    id: "Badminton",
    label: "Badminton",
    sub: "Singles, Doubles",
    img: "/badminton.png",
    aiBadge: false,
    iconBg: "bg-teal-50 text-teal-600 border-teal-100",
  },
  {
    id: "Hockey",
    label: "Field Hockey",
    sub: "Forward, Midfield, Goal",
    img: "/hockey.png",
    aiBadge: false,
    iconBg: "bg-emerald-50 text-emerald-600 border-emerald-100",
  },
];

const ROLES_BY_SPORT = {
  Cricket: ["Batter", "Fast Bowler", "Spin Bowler", "All-Rounder", "Wicketkeeper"],
  Football: ["Striker", "Midfielder", "Defender", "Goalkeeper", "Winger"],
  Athletics: ["Sprinter (100m/200m)", "Middle/Long Distance", "Jumper", "Thrower"],
  Kabaddi: ["Raider", "Left/Right Corner", "All-Rounder", "Cover Defender"],
  Badminton: ["Singles", "Doubles", "Mixed Doubles"],
  Hockey: ["Forward", "Midfielder", "Defender", "Goalkeeper"],
};

const DISTRICTS_BY_STATE = {
  Uttarakhand: ["Nainital", "Haldwani", "Dehradun", "Almora", "Haridwar", "Udham Singh Nagar", "Pithoragarh"],
  "Uttar Pradesh": ["Lucknow", "Kanpur", "Agra", "Varanasi", "Prayagraj", "Bareilly", "Noida"],
  Maharashtra: ["Mumbai", "Pune", "Nagpur", "Nashik", "Thane"],
  Delhi: ["New Delhi", "North Delhi", "South Delhi", "East Delhi", "West Delhi"],
  Punjab: ["Chandigarh", "Ludhiana", "Amritsar", "Jalandhar", "Patiala"],
  Haryana: ["Gurugram", "Rohtak", "Hisar", "Panipat", "Karnal"],
};

const CALIBRATION_TIPS = {
  Cricket: {
    "Fast Bowler":
      "AI Calibration: Selecting 'Fast Bowler' sets up video analysis to measure run-up speed, bowling arm release angle, and delivery stride length.",
    Batter:
      "AI Calibration: Selecting 'Batter' configures tracking for stance balance, backlift angle, head stability, and shot follow-through.",
    "Spin Bowler":
      "AI Calibration: Tracks pivot rotation, arm path consistency, and wrist release snap.",
    default:
      "AI Calibration: Configures camera pose tracking for Cricket biomechanical markers.",
  },
  Football: {
    default:
      "AI Calibration: Tracks sprint acceleration, directional agility cuts, body posture, and kicking mechanics.",
  },
  Athletics: {
    default:
      "AI Calibration: Configures high-speed stride length, start reaction time, knee drive, and ground contact.",
  },
  Kabaddi: {
    default:
      "AI Calibration: Measures explosive footwork, toe-touch reach, low center of gravity, and core stability.",
  },
  Badminton: {
    default:
      "AI Calibration: Tracks court coverage speed, jump-smash mechanics, and wrist snap angles.",
  },
  Hockey: {
    default:
      "AI Calibration: Measures low dribbling posture, sprint recovery, and stick-handling agility.",
  },
};

export default function Onboarding() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);

  const [formData, setFormData] = useState({
    sport: "Football",
    playingRole: "Striker",
    dominantSide: "Right Hand / Foot",
    dob: "",
    gender: "Male",
    heightCm: "",
    weightKg: "",
    state: "Uttarakhand",
    district: "Nainital",
    city: "",
    language: "English",
  });

  // Auto Age Group from DOB
  const ageInfo = useMemo(() => {
    if (!formData.dob) return null;
    const birth = new Date(formData.dob);
    const today = new Date();
    let age = today.getFullYear() - birth.getFullYear();
    const m = today.getMonth() - birth.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--;
    let group = "Open";
    if (age <= 14) group = "U-14";
    else if (age <= 17) group = "U-17";
    else if (age <= 19) group = "U-19";
    return { age, group };
  }, [formData.dob]);

  // Auto BMI
  const bmi = useMemo(() => {
    const h = parseFloat(formData.heightCm) / 100;
    const w = parseFloat(formData.weightKg);
    if (!h || !w || h <= 0) return null;
    return (w / (h * h)).toFixed(1);
  }, [formData.heightCm, formData.weightKg]);

  const activeSport = SPORTS.find((s) => s.id === formData.sport) || SPORTS[0];

  const handleSportSelect = (sportId) => {
    const defaultRole = ROLES_BY_SPORT[sportId]?.[0] || "";
    setFormData((prev) => ({ ...prev, sport: sportId, playingRole: defaultRole }));
  };

  const handleStateChange = (newState) => {
    const firstDistrict = DISTRICTS_BY_STATE[newState]?.[0] || "";
    setFormData((prev) => ({ ...prev, state: newState, district: firstDistrict }));
  };

  const handleComplete = () => {
    const payload = {
      ...formData,
      ageGroup: ageInfo?.group || null,
      bmi,
    };
    localStorage.setItem("onboardingData", JSON.stringify(payload));
    alert("Profile completed! Your Talent Passport is ready.");
    navigate("/");
  };

  const tipText =
    CALIBRATION_TIPS[formData.sport]?.[formData.playingRole] ||
    CALIBRATION_TIPS[formData.sport]?.default;

  const timelineSteps = [
    { num: 1, title: "Sport & Playing Profile", sub: "Select sport, role & preferences" },
    { num: 2, title: "Physical & Fitness Bio", sub: "Age, height, weight & vitals" },
    { num: 3, title: "Location & Language", sub: "District, village & preference" },
  ];

  return (
    <div className="flex flex-col lg:flex-row min-h-screen w-full font-sans bg-white text-slate-900 overflow-x-hidden">
      {/* ========== LEFT PANEL: Dark Navy Tech-Grid + Clean Uncropped Preview Card ========== */}
      <aside
        className="w-full lg:w-[40%] bg-[#070d1a] text-white px-6 py-5 lg:px-10 lg:py-7 flex flex-col justify-between gap-6 relative"
        style={{
          backgroundImage: `
            radial-gradient(circle at 18% 12%, rgba(56, 189, 248, 0.25) 0%, transparent 45%),
            radial-gradient(circle at 82% 78%, rgba(37, 99, 235, 0.3) 0%, transparent 48%),
            linear-gradient(rgba(96, 165, 250, 0.1) 1px, transparent 1px),
            linear-gradient(90deg, rgba(96, 165, 250, 0.1) 1px, transparent 1px)
          `,
          backgroundSize: "100% 100%, 100% 100%, 34px 34px, 34px 34px",
        }}
      >
        <div>
          <Link to="/" className="text-lg font-extrabold tracking-[0.6px] text-white no-underline inline-block">
            TALENT<span className="text-blue-500">SCOUT</span>
          </Link>

          <div className="mt-5">
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className="text-[11px] font-medium text-slate-300">
                India&apos;s Grassroots Sports Platform
              </span>
              <span className="px-2 py-0.5 rounded-full text-[9px] font-bold tracking-wider uppercase bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                ● Athlete Verified
              </span>
            </div>

            <h1 className="text-2xl lg:text-[30px] font-extrabold leading-[1.15]">
              Building your <br />
              Talent Passport.
            </h1>
            <p className="mt-2 text-xs text-slate-400 leading-relaxed max-w-sm">
              Select your sport to calibrate your AI motion-tracking, unlock
              performance assessments, and get scouted by coaches.
            </p>
          </div>

          {/* Vertical 3-Step Timeline */}
          <div className="mt-6 space-y-3.5 relative">
            <div className="absolute left-[11px] top-3 bottom-3 w-px bg-slate-700/80" />
            {timelineSteps.map((item) => {
              const isActive = step === item.num;
              const isDone = step > item.num;
              return (
                <div key={item.num} className="relative flex items-start gap-3">
                  <div
                    className={`relative z-10 w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-bold flex-shrink-0 transition-all ${
                      isActive
                        ? "bg-[#0066ff] text-white ring-4 ring-blue-500/25"
                        : isDone
                        ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/40"
                        : "bg-slate-800 text-slate-400 border border-slate-700"
                    }`}
                  >
                    {isDone ? "✓" : item.num}
                  </div>
                  <div>
                    <div
                      className={`text-xs lg:text-sm font-semibold leading-tight flex items-center gap-2 ${
                        isActive ? "text-white" : isDone ? "text-slate-200" : "text-slate-400"
                      }`}
                    >
                      <span>
                        {item.num}. {item.title}
                      </span>
                      {isActive && <span className="text-sky-400 text-xs">✓</span>}
                    </div>
                    <p className="text-[11px] text-slate-500 mt-0.5">{item.sub}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Calibration Preview Card (Uncropped Athlete Image) */}
        <div className="w-full max-w-[380px] mx-auto lg:mx-0">
          <div className="relative rounded-xl border border-sky-400/35 bg-[#0a1326]/90 p-2 shadow-[0_0_25px_rgba(14,165,233,0.18)]">
            <div className="relative w-full h-[195px] rounded-lg overflow-hidden bg-[#070d1a] flex items-center justify-center">
              <img
                key={activeSport.id}
                src={activeSport.img}
                alt={activeSport.label}
                className="w-full h-full object-contain transition-all duration-300"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#070d1a]/80 via-transparent to-[#070d1a]/25 pointer-events-none" />

              <span className="absolute top-2 left-2 bg-[#070d1a]/85 backdrop-blur-sm border border-sky-400/30 text-sky-300 text-[9px] font-bold tracking-wider uppercase px-2 py-0.5 rounded-md">
                ● AI Camera Calibration Ready
              </span>

              <div className="absolute bottom-2 left-2.5 right-2.5 flex items-end justify-between gap-2">
                <div>
                  <div className="text-xs font-bold text-white leading-tight">{activeSport.label}</div>
                  <div className="text-[10px] text-slate-200">
                    {formData.playingRole}
                    {ageInfo ? ` · ${ageInfo.group}` : ""}
                  </div>
                </div>
                <div className="bg-[#070d1a]/85 backdrop-blur-sm border border-white/15 rounded-lg px-2 py-1 text-right flex-shrink-0">
                  <div className="text-[8px] text-slate-400 leading-tight">Connected to</div>
                  <div className="text-[10px] font-bold text-white leading-tight">450+ Academies</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* ========== RIGHT PANEL: Crisp White Form (Duotone Icon Badge Cards) ========== */}
      <main className="flex-1 bg-white px-6 py-5 lg:px-14 lg:py-7 flex flex-col">
        {/* Top Utility Bar */}
        <div className="flex items-center justify-end gap-3 pb-3">
          <button
            type="button"
            onClick={() => navigate("/")}
            className="px-3.5 py-1.5 rounded-full border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer"
          >
            Save &amp; Exit
          </button>
          <div className="flex items-center bg-slate-100 rounded-full p-0.5 border border-slate-200">
            {["English", "Hindi"].map((lang) => (
              <button
                key={lang}
                type="button"
                onClick={() => setFormData({ ...formData, language: lang })}
                className={`px-3 py-1 rounded-full text-[11px] font-semibold transition-all cursor-pointer ${
                  formData.language === lang
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                {lang === "Hindi" ? "हिंदी" : "English"}
              </button>
            ))}
          </div>
        </div>

        {/* Center Form Container */}
        <div className="w-full max-w-xl mx-auto my-auto py-2">
          <span className="inline-block px-2.5 py-1 rounded-md bg-blue-50 text-[#0066ff] text-[11px] font-bold tracking-wide mb-2.5">
            Step {step} of 3
          </span>

          <h2 className="text-2xl lg:text-[28px] font-extrabold text-slate-900 tracking-tight">
            {step === 1 && "Which sport do you play?"}
            {step === 2 && "Basic & Physical Details"}
            {step === 3 && "Location & Language"}
          </h2>
          <p className="text-sm text-slate-500 mt-1 mb-5">
            {step === 1 &&
              "Choose your primary sport and role to configure your AI skill tests and physical assessments."}
            {step === 2 &&
              "Your Date of Birth automatically assigns your Age Group (U-14, U-17, U-19)."}
            {step === 3 &&
              "Add your state and district so we can generate your District Rank and leaderboard."}
          </p>

          {/* ========== STEP 1: Sport & Role ========== */}
          {step === 1 && (
            <div className="space-y-5">
              {/* Professional Text + Colored Icon Badge Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
                {SPORTS.map((sport) => {
                  const selected = formData.sport === sport.id;
                  return (
                    <button
                      key={sport.id}
                      type="button"
                      onClick={() => handleSportSelect(sport.id)}
                      className={`group relative p-4 rounded-xl border-2 text-left transition-all duration-200 cursor-pointer flex flex-col justify-between min-h-[112px] ${
                        selected
                          ? "border-[#0066ff] bg-gradient-to-br from-blue-50/90 to-white shadow-[0_8px_20px_rgba(0,102,255,0.14)] -translate-y-0.5"
                          : "border-slate-200 bg-white hover:border-slate-300 hover:shadow-md hover:-translate-y-0.5"
                      }`}
                    >
                      <div className="flex items-start justify-between w-full mb-3">
                        {/* Colored Icon Badge */}
                        <div
                          className={`w-10 h-10 rounded-xl border flex items-center justify-center transition-all duration-200 ${
                            selected
                              ? "bg-[#0066ff] text-white border-[#0066ff] shadow-[0_4px_12px_rgba(0,102,255,0.3)]"
                              : `${sport.iconBg} group-hover:scale-105`
                          }`}
                        >
                          <SportIcon id={sport.id} className="w-5 h-5" />
                        </div>

                        <div className="flex items-center gap-1.5">
                          {sport.aiBadge && (
                            <span className="px-1.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[8px] font-bold tracking-wider uppercase">
                              AI Active
                            </span>
                          )}
                          {selected && (
                            <span className="w-4 h-4 rounded-full bg-[#0066ff] text-white flex items-center justify-center text-[9px] font-bold">
                              ✓
                            </span>
                          )}
                        </div>
                      </div>

                      <div>
                        <div className="text-[13px] font-bold text-slate-900">
                          {sport.label}
                        </div>
                        <div className="text-[10px] text-slate-500 mt-0.5 leading-snug">
                          {sport.sub}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Playing Role & Dominant Side */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Primary Playing Role
                  </label>
                  <select
                    value={formData.playingRole}
                    onChange={(e) =>
                      setFormData({ ...formData, playingRole: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 outline-none focus:border-[#0066ff] focus:ring-2 focus:ring-[#0066ff]/15"
                  >
                    {(ROLES_BY_SPORT[formData.sport] || []).map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Dominant Side
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {["Right Hand / Foot", "Left Hand / Foot"].map((side) => {
                      const active = formData.dominantSide === side;
                      return (
                        <button
                          key={side}
                          type="button"
                          onClick={() =>
                            setFormData({ ...formData, dominantSide: side })
                          }
                          className={`py-2 px-2 rounded-lg text-[11px] font-semibold border leading-tight transition-all cursor-pointer ${
                            active
                              ? "bg-[#0066ff] border-[#0066ff] text-white shadow-sm"
                              : "bg-white border-slate-300 text-slate-700 hover:bg-slate-50"
                          }`}
                        >
                          {side}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* AI Calibration Tip */}
              <div className="rounded-lg border border-blue-100 bg-blue-50/70 px-4 py-3 text-xs text-slate-700 leading-relaxed flex gap-2.5 items-start">
                <span className="text-[#0066ff] font-bold mt-0.5">●</span>
                <span>{tipText}</span>
              </div>
            </div>
          )}

          {/* ========== STEP 2: Physical & Bio ========== */}
          {step === 2 && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Date of Birth (DOB)
                  </label>
                  <input
                    type="date"
                    value={formData.dob}
                    onChange={(e) =>
                      setFormData({ ...formData, dob: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-900 outline-none focus:border-[#0066ff] focus:ring-2 focus:ring-[#0066ff]/15"
                  />
                  {ageInfo && (
                    <div className="mt-2 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-blue-50 border border-blue-200 text-[#0066ff] text-xs font-semibold">
                      Age: {ageInfo.age} yrs · Auto Group: {ageInfo.group}
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Gender
                  </label>
                  <div className="flex bg-slate-100 p-1 rounded-lg">
                    {["Male", "Female", "Other"].map((g) => (
                      <button
                        key={g}
                        type="button"
                        onClick={() => setFormData({ ...formData, gender: g })}
                        className={`flex-1 py-2 rounded-md text-xs font-semibold transition-all cursor-pointer ${
                          formData.gender === g
                            ? "bg-[#0066ff] text-white shadow-sm"
                            : "text-slate-700 hover:text-slate-900"
                        }`}
                      >
                        {g}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Height (cm)
                  </label>
                  <input
                    type="number"
                    placeholder="e.g. 172"
                    value={formData.heightCm}
                    onChange={(e) =>
                      setFormData({ ...formData, heightCm: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:border-[#0066ff] focus:ring-2 focus:ring-[#0066ff]/15"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Weight (kg)
                  </label>
                  <input
                    type="number"
                    placeholder="e.g. 64"
                    value={formData.weightKg}
                    onChange={(e) =>
                      setFormData({ ...formData, weightKg: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:border-[#0066ff] focus:ring-2 focus:ring-[#0066ff]/15"
                  />
                </div>
              </div>

              {bmi && (
                <div className="rounded-lg border border-blue-100 bg-blue-50/70 px-4 py-3 text-xs text-slate-700">
                  Calculated BMI:{" "}
                  <span className="font-bold text-slate-900">{bmi} kg/m²</span>{" "}
                  — saved for AI camera calibration.
                </div>
              )}
            </div>
          )}

          {/* ========== STEP 3: Location & Language ========== */}
          {step === 3 && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    State
                  </label>
                  <select
                    value={formData.state}
                    onChange={(e) => handleStateChange(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 outline-none focus:border-[#0066ff] focus:ring-2 focus:ring-[#0066ff]/15"
                  >
                    {Object.keys(DISTRICTS_BY_STATE).map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    District
                  </label>
                  <select
                    value={formData.district}
                    onChange={(e) =>
                      setFormData({ ...formData, district: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 outline-none focus:border-[#0066ff] focus:ring-2 focus:ring-[#0066ff]/15"
                  >
                    {(DISTRICTS_BY_STATE[formData.state] || []).map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Village / Town / City
                </label>
                <input
                  type="text"
                  placeholder="Enter your village, town, or city"
                  value={formData.city}
                  onChange={(e) =>
                    setFormData({ ...formData, city: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:border-[#0066ff] focus:ring-2 focus:ring-[#0066ff]/15"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Preferred Language
                </label>
                <div className="flex bg-slate-100 p-1 rounded-lg max-w-xs">
                  {["English", "Hindi"].map((lang) => (
                    <button
                      key={lang}
                      type="button"
                      onClick={() => setFormData({ ...formData, language: lang })}
                      className={`flex-1 py-2.5 rounded-md text-xs font-semibold transition-all cursor-pointer ${
                        formData.language === lang
                          ? "bg-[#0066ff] text-white shadow-sm"
                          : "text-slate-700 hover:text-slate-900"
                      }`}
                    >
                      {lang === "Hindi" ? "Hindi (हिंदी)" : "English"}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Footer Navigation */}
          <div className="mt-7 pt-4 border-t border-slate-100 flex items-center justify-between">
            <button
              type="button"
              onClick={() => (step > 1 ? setStep(step - 1) : navigate("/login"))}
              className="px-4 py-2.5 rounded-lg border border-slate-300 text-slate-700 text-xs font-semibold hover:bg-slate-50 transition-colors cursor-pointer"
            >
              {step === 1 ? "← Back to Login" : "← Back"}
            </button>

            {step < 3 ? (
              <button
                type="button"
                onClick={() => setStep(step + 1)}
                className="px-6 py-2.5 rounded-lg bg-[#0066ff] text-white text-xs font-semibold hover:bg-[#0052cc] shadow-sm transition-colors cursor-pointer"
              >
                {step === 1
                  ? "Next Step: Physical Details →"
                  : "Next Step: Location & Language →"}
              </button>
            ) : (
              <button
                type="button"
                onClick={handleComplete}
                className="px-6 py-2.5 rounded-lg bg-[#0066ff] text-white text-xs font-semibold hover:bg-[#0052cc] shadow-sm transition-colors cursor-pointer"
              >
                Complete Profile ✓
              </button>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}