import React, { useState, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";

const SPORTS = [
  {
    id: "Cricket",
    label: "Cricket",
    sub: "Bat, Bowl & All-Round",
    img: "/cricket.jpg",
    aiBadge: true,
    iconBg: "bg-blue-50 text-blue-600 border-blue-200",
  },
  {
    id: "Football",
    label: "Football",
    sub: "Striker, Mid & Defense",
    img: "/football.jpg",
    aiBadge: true,
    iconBg: "bg-emerald-50 text-emerald-600 border-emerald-200",
  },
  {
    id: "Athletics",
    label: "Athletics",
    sub: "Sprints, Jumps & Throws",
    img: "/athletics.jpg",
    aiBadge: true,
    iconBg: "bg-amber-50 text-amber-600 border-amber-200",
  },
  {
    id: "Kabaddi",
    label: "Kabaddi",
    sub: "Raider & Defender",
    img: "/kabaddi.jpg",
    aiBadge: false,
    iconBg: "bg-orange-50 text-orange-600 border-orange-200",
  },
  {
    id: "Badminton",
    label: "Badminton",
    sub: "Singles & Doubles",
    img: "/badminton.jpg",
    aiBadge: false,
    iconBg: "bg-purple-50 text-purple-600 border-purple-200",
  },
  {
    id: "Hockey",
    label: "Field Hockey",
    sub: "Forward, Mid & Keeper",
    img: "/hockey.jpg",
    aiBadge: false,
    iconBg: "bg-cyan-50 text-cyan-600 border-cyan-200",
  },
];

const ROLES_BY_SPORT = {
  Cricket: ["Batter", "Fast Bowler", "Spin Bowler", "All-rounder", "Wicketkeeper"],
  Football: ["Striker", "Midfielder", "Defender", "Goalkeeper", "Winger"],
  Athletics: ["Sprinter (100m/200m)", "Middle Distance", "Long Jump", "High Jump", "Javelin / Throw"],
  Kabaddi: ["Raider", "Defender (Corner)", "Defender (Cover)", "All-rounder"],
  Badminton: ["Singles Player", "Doubles Player", "Mixed Doubles"],
  Hockey: ["Forward", "Midfielder", "Defender", "Goalkeeper"],
};

const DISTRICTS_BY_STATE = {
  Uttarakhand: ["Nainital", "Haldwani", "Dehradun", "Almora", "Haridwar", "Udham Singh Nagar", "Pauri Garhwal"],
  "Uttar Pradesh": ["Agra", "Lucknow", "Kanpur", "Varanasi", "Noida", "Meerut"],
  Maharashtra: ["Mumbai", "Pune", "Nagpur", "Nashik", "Kolhapur"],
  Punjab: ["Amritsar", "Ludhiana", "Jalandhar", "Patiala", "Chandigarh"],
  Haryana: ["Gurugram", "Hisar", "Rohtak", "Bhiwani", "Sonipat"],
  Delhi: ["New Delhi", "North Delhi", "South Delhi", "East Delhi", "West Delhi"],
};

const CALIBRATION_TIPS = {
  Cricket: {
    "Fast Bowler": "AI Calibration: Selecting 'Fast Bowler' sets up video analysis to measure run-up speed, bowling arm release angle, and delivery stride length.",
    Batter: "AI Calibration: Selecting 'Batter' configures tracking for stance balance, backlift angle, head stability, and shot follow-through.",
    "Spin Bowler": "AI Calibration: Tracks pivot rotation, arm path consistency, and wrist release snap.",
    default: "AI Calibration: Configures camera pose tracking for Cricket biomechanical markers.",
  },
  Football: {
    default: "AI Calibration: Tracks sprint acceleration, directional agility cuts, body posture, and kicking mechanics.",
  },
  Athletics: {
    default: "AI Calibration: Configures high-speed stride length, start reaction time, knee drive, and ground contact.",
  },
  Kabaddi: {
    default: "AI Calibration: Measures explosive footwork, toe-touch reach, low center of gravity, and core stability.",
  },
  Badminton: {
    default: "AI Calibration: Tracks court coverage speed, jump-smash mechanics, and wrist snap angles.",
  },
  Hockey: {
    default: "AI Calibration: Measures low dribbling posture, sprint recovery, and stick-handling agility.",
  },
};

function SportIcon({ id, className }) {
  switch (id) {
    case "Cricket":
      return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M14.5 3.5l6 6L9 21l-6-6L14.5 3.5z" />
          <path d="M6 18l-3 3" />
          <circle cx="19" cy="19" r="2" />
        </svg>
      );
    case "Football":
      return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7l4 3-1.5 5h-5L8 10l4-3z" />
        </svg>
      );
    case "Athletics":
      return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="14" cy="4" r="2" />
          <path d="M6 20l4-5 3 2 4-5" />
          <path d="M9 11l3-3 4 2" />
        </svg>
      );
    case "Kabaddi":
      return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 2L4 6v6c0 5.5 3.5 9.5 8 10 4.5-.5 8-4.5 8-10V6l-8-4z" />
        </svg>
      );
    case "Badminton":
      return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="15" cy="9" r="5" />
          <path d="M11.5 12.5L4 20" />
        </svg>
      );
    default:
      return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M18 4L8 19a2.5 2.5 0 01-4-2.5L5.5 15" />
          <circle cx="15" cy="19" r="2" />
        </svg>
      );
  }
}

export default function Onboarding() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    sport: "Football",
    playingRole: "Striker",
    dominantSide: "Right Hand / Foot",
    dob: "",
    gender: "Male",
    heightCm: "",
    weightkg: "",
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
    let group = "Senior";
    if (age <= 14) group = "U14";
    else if (age <= 16) group = "U16";
    else if (age <= 18) group = "U18";
    return { age, group };
  }, [formData.dob]);

  // Auto BMI
  const bmi = useMemo(() => {
    const h = parseFloat(formData.heightCm) / 100;
    const w = parseFloat(formData.weightkg);
    if (!h || !w || h <= 0) return null;
    return (w / (h * h)).toFixed(1);
  }, [formData.heightCm, formData.weightkg]);

  const activeSport = SPORTS.find((s) => s.id === formData.sport) || SPORTS[0];

  const handleSportSelect = (sportId) => {
    const defaultRole = ROLES_BY_SPORT[sportId]?.[0] || "";
    setFormData((prev) => ({ ...prev, sport: sportId, playingRole: defaultRole }));
  };

  const handleStateChange = (newState) => {
    const firstDistrict = DISTRICTS_BY_STATE[newState]?.[0] || "";
    setFormData((prev) => ({ ...prev, state: newState, district: firstDistrict }));
  };

  const handleComplete = async () => {
    setError("");

    if (
      !formData.sport ||
      !formData.playingRole ||
      !formData.dominantSide ||
      !formData.dob ||
      !formData.gender ||
      !formData.heightCm ||
      !formData.weightkg ||
      !formData.state ||
      !formData.district ||
      !formData.city ||
      !formData.language
    ) {
      setError("Please fill in all required fields before completing your profile.");
      return;
    }

    const token = localStorage.getItem("token");
    if (!token) {
      setError("Session expired. Please log in again.");
      navigate("/login");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("http://localhost:5001/api/player/onboarding", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          primarySport: formData.sport,
          playingRole: formData.playingRole,
          dominantSide: formData.dominantSide,
          dob: formData.dob,
          gender: formData.gender,
          heightCm: Number(formData.heightCm),
          weightkg: Number(formData.weightkg), // Matches backend req.body.weightkg
          state: formData.state,
          district: formData.district,
          cityOrVillage: formData.city,
          preferredLanguage: formData.language,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.message || "Failed to save onboarding details.");
        return;
      }

      localStorage.setItem(
        "onboardingData",
        JSON.stringify({ ...formData, ageGroup: ageInfo?.group || null, bmi })
      );
      alert("Onboarding completed successfully!");
      navigate("/");
    } catch (err) {
      console.error("Onboarding Error:", err);
      setError("Unable to connect to the server. Please make sure the backend is running.");
    } finally {
      setLoading(false);
    }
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
    <div className="min-h-screen w-full flex flex-col lg:flex-row bg-white font-sans">
      {/* LEFT PANEL (Dark Navy Tech-Grid) */}
      <aside
        className="w-full lg:w-[40%] bg-[#070d1a] text-white px-6 py-4 lg:px-8 lg:py-5 flex flex-col justify-between gap-4 relative overflow-hidden"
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

          <div className="mt-3">
            <div className="flex flex-wrap items-center gap-2 mb-1.5">
              <span className="text-[11px] font-medium text-slate-300">
                India&apos;s Grassroots Sports Platform
              </span>
              <span className="px-2 py-0.5 rounded-full text-[9px] font-bold tracking-wider uppercase bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                ● Athlete Verified
              </span>
            </div>

            <h1 className="text-2xl lg:text-[26px] font-extrabold leading-[1.15]">
              Building your Talent Passport.
            </h1>
            <p className="mt-1.5 text-xs text-slate-400 leading-relaxed max-w-sm">
              Select your sport to calibrate your AI motion-tracking and get scouted.
            </p>
          </div>

          {/* Vertical 3-Step Timeline */}
          <div className="mt-4 space-y-2.5 relative">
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
                      className={`text-xs font-semibold leading-tight ${
                        isActive ? "text-white" : isDone ? "text-slate-200" : "text-slate-400"
                      }`}
                    >
                      {item.num}. {item.title}
                    </div>
                    <p className="text-[10px] text-slate-500 mt-0.5">{item.sub}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Dynamic Sport Photo Preview Card (Compact & Zero Crop) */}
        <div className="w-full max-w-[360px] mx-auto lg:mx-0">
          <div className="relative w-full h-[180px] rounded-xl overflow-hidden border border-sky-400/35 bg-[#0a1326] shadow-2xl flex items-center justify-center">
            <img
              key={activeSport.id}
              src={activeSport.img}
              alt={activeSport.label}
              className="w-full h-full object-contain transition-all duration-300"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#070d1a]/85 via-transparent to-[#070d1a]/25 pointer-events-none" />

            <span className="absolute top-2 left-2 bg-[#070d1a]/80 backdrop-blur-sm border border-sky-400/30 text-sky-300 text-[8px] font-bold tracking-wider uppercase px-2 py-0.5 rounded-md">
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
              <div className="bg-[#070d1a]/85 backdrop-blur-sm border border-white/15 rounded-lg px-2 py-0.5 text-right flex-shrink-0">
                <div className="text-[8px] text-slate-400 leading-tight">Connected to</div>
                <div className="text-[10px] font-bold text-white leading-tight">450+ Academies</div>
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* RIGHT PANEL (Clean White Form) */}
      <main className="flex-1 flex flex-col px-6 py-6 lg:px-14 lg:py-8">
        <div className="flex items-center justify-between mb-6">
          <span className="inline-block px-3 py-1 rounded-full bg-blue-50 border border-blue-100 text-[#0066ff] text-[11px] font-bold uppercase tracking-wider">
            Step {step} of 3
          </span>
          <div className="flex items-center gap-3">
            <Link to="/" className="text-xs font-medium text-slate-500 hover:text-slate-800">
              Save &amp; Exit
            </Link>
            <button
              type="button"
              onClick={() =>
                setFormData((p) => ({
                  ...p,
                  language: p.language === "English" ? "Hindi" : "English",
                }))
              }
              className="px-3 py-1 rounded-full border border-slate-200 bg-slate-50 text-[11px] font-semibold text-slate-700 cursor-pointer"
            >
              {formData.language === "English" ? "Eng | हिंदी" : "हिंदी | Eng"}
            </button>
          </div>
        </div>

        <div className="w-full max-w-2xl my-auto">
          {error && (
            <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
              {error}
            </div>
          )}

          {/* STEP 1: SPORT & ROLE */}
          {step === 1 && (
            <div>
              <h2 className="text-2xl font-extrabold text-slate-900">Which sport do you play?</h2>
              <p className="text-sm text-slate-500 mt-1 mb-6">
                Choose your primary sport and playing role so we can customize your assessments.
              </p>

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
                        <div className="text-[13px] font-bold text-slate-900">{sport.label}</div>
                        <div className="text-[10px] text-slate-500 mt-0.5 leading-snug">
                          {sport.sub}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Primary Playing Role
                  </label>
                  <select
                    value={formData.playingRole}
                    onChange={(e) => setFormData({ ...formData, playingRole: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-[#0066ff]"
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
                    {["Right Hand / Foot", "Left Hand / Foot"].map((side) => (
                      <button
                        key={side}
                        type="button"
                        onClick={() => setFormData({ ...formData, dominantSide: side })}
                        className={`py-2.5 px-2 rounded-lg text-xs font-semibold border cursor-pointer transition-colors ${
                          formData.dominantSide === side
                            ? "border-[#0066ff] bg-blue-50 text-[#0066ff]"
                            : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                        }`}
                      >
                        {side === "Right Hand / Foot" ? "Right" : "Left"}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-5 rounded-lg border border-blue-100 bg-blue-50/70 px-3.5 py-2.5 text-xs text-slate-700">
                <span className="text-[#0066ff] font-bold mr-1.5">●</span>
                {tipText}
              </div>

              <div className="flex items-center justify-between mt-7">
                <Link to="/login" className="text-xs font-semibold text-slate-500 hover:text-slate-800">
                  ← Back to Login
                </Link>
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="px-6 py-2.5 rounded-lg bg-[#0066ff] text-white text-xs font-semibold hover:bg-[#0052cc] shadow-sm transition-colors cursor-pointer"
                >
                  Next: Physical Details →
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: PHYSICAL & BIO */}
          {step === 2 && (
            <div>
              <h2 className="text-2xl font-extrabold text-slate-900">Physical &amp; Fitness Bio</h2>
              <p className="text-sm text-slate-500 mt-1 mb-6">
                Your age group and BMI are automatically calculated for fair trial benchmarking.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Date of Birth (DOB)
                  </label>
                  <input
                    type="date"
                    value={formData.dob}
                    onChange={(e) => setFormData({ ...formData, dob: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-[#0066ff]"
                  />
                  {ageInfo && (
                    <span className="inline-block mt-2 px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-bold">
                      Age {ageInfo.age} · Category {ageInfo.group}
                    </span>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Gender
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {["Male", "Female", "Other"].map((g) => (
                      <button
                        key={g}
                        type="button"
                        onClick={() => setFormData({ ...formData, gender: g })}
                        className={`py-2.5 rounded-lg text-xs font-semibold border cursor-pointer transition-colors ${
                          formData.gender === g
                            ? "border-[#0066ff] bg-blue-50 text-[#0066ff]"
                            : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                        }`}
                      >
                        {g}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Height (cm)
                  </label>
                  <input
                    type="number"
                    placeholder="e.g. 172"
                    value={formData.heightCm}
                    onChange={(e) => setFormData({ ...formData, heightCm: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-[#0066ff]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Weight (kg)
                  </label>
                  <input
                    type="number"
                    placeholder="e.g. 64"
                    value={formData.weightkg}
                    onChange={(e) => setFormData({ ...formData, weightkg: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-[#0066ff]"
                  />
                </div>
              </div>

              {bmi && (
                <div className="mt-5 rounded-lg border border-blue-100 bg-blue-50/70 px-3.5 py-2.5 text-xs text-slate-700">
                  Estimated BMI: <strong className="text-[#0066ff]">{bmi}</strong>
                </div>
              )}

              <div className="flex items-center justify-between mt-7">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="text-xs font-semibold text-slate-500 hover:text-slate-800 cursor-pointer"
                >
                  ← Back
                </button>
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className="px-6 py-2.5 rounded-lg bg-[#0066ff] text-white text-xs font-semibold hover:bg-[#0052cc] shadow-sm transition-colors cursor-pointer"
                >
                  Next: Location &amp; Language →
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: LOCATION & LANGUAGE */}
          {step === 3 && (
            <div>
              <h2 className="text-2xl font-extrabold text-slate-900">Location &amp; Language</h2>
              <p className="text-sm text-slate-500 mt-1 mb-6">
                Helps us place you on the right District Rank and Academy leaderboard.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    State
                  </label>
                  <select
                    value={formData.state}
                    onChange={(e) => handleStateChange(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-[#0066ff]"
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
                    onChange={(e) => setFormData({ ...formData, district: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-[#0066ff]"
                  >
                    {(DISTRICTS_BY_STATE[formData.state] || []).map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Village / Town / City
                  </label>
                  <input
                    type="text"
                    placeholder="Enter your village, town, or city"
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-[#0066ff]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Preferred Language
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    {["English", "Hindi"].map((lang) => (
                      <button
                        key={lang}
                        type="button"
                        onClick={() => setFormData({ ...formData, language: lang })}
                        className={`py-2.5 rounded-lg text-xs font-semibold border cursor-pointer transition-colors ${
                          formData.language === lang
                            ? "border-[#0066ff] bg-blue-50 text-[#0066ff]"
                            : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                        }`}
                      >
                        {lang}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between mt-7">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="text-xs font-semibold text-slate-500 hover:text-slate-800 cursor-pointer"
                >
                  ← Back
                </button>
                <button
                  type="button"
                  onClick={handleComplete}
                  disabled={loading}
                  className="px-6 py-2.5 rounded-lg bg-[#0066ff] text-white text-xs font-semibold hover:bg-[#0052cc] shadow-sm transition-colors cursor-pointer disabled:opacity-60"
                >
                  {loading ? "Saving..." : "Complete Profile ✓"}
                </button>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}