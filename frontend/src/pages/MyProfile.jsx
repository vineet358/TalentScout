import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  MapPin,
  Globe,
  Trophy,
  Ruler,
  Weight,
  Mail,
  Phone,
  Building2,
  User,
  Footprints,
  Calendar,
  Pencil,
  ShieldCheck,
  LogOut,
  Info,
  AlertTriangle,
  X,
  Check,
} from "lucide-react";
import PlayerNavbar from "../components/PlayerNavbar";

const SPORTS_OPTIONS = [
  "Cricket",
  "Football",
  "Athletics",
  "Kabaddi",
  "Badminton",
  "Hockey",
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

const DOMINANT_SIDES = ["Right Hand / Foot", "Left Hand / Foot"];
const LANGUAGES = ["English", "Hindi"];
const AGE_GROUPS = ["U14", "U16", "U18", "Senior"];

export default function MyProfile() {
  const navigate = useNavigate();

  const initialData = useMemo(() => {
    let u = {};
    let o = {};
    try {
      u = JSON.parse(localStorage.getItem("user")) || {};
      o = JSON.parse(localStorage.getItem("onboardingData")) || {};
    } catch {
      // ignore parse errors
    }

    const defaultSport = SPORTS_OPTIONS.includes(o.sport) ? o.sport : "Football";
    const validRoles = ROLES_BY_SPORT[defaultSport] || [];
    const defaultRole = validRoles.includes(o.playingRole)
      ? o.playingRole
      : validRoles[0] || "Striker";

    const defaultState = DISTRICTS_BY_STATE[o.state] ? o.state : "Uttarakhand";
    const validDistricts = DISTRICTS_BY_STATE[defaultState] || [];
    const defaultDistrict = validDistricts.includes(o.district)
      ? o.district
      : validDistricts[0] || "Nainital";

    return {
      fullName: u.name || "Aman Sharma",
      email: u.email || "aman.sharma@example.com",
      phone: u.phone || "+91 9876543210",
      sport: defaultSport,
      playingRole: defaultRole,
      ageGroup: AGE_GROUPS.includes(o.ageGroup) ? o.ageGroup : "U18",
      dominantSide: DOMINANT_SIDES.includes(o.dominantSide)
        ? o.dominantSide
        : "Right Hand / Foot",
      heightCm: String(o.heightCm || "178"),
      weightKg: String(o.weightkg || o.weightKg || "68"),
      state: defaultState,
      district: defaultDistrict,
      city: o.city || "Haldwani",
      language: LANGUAGES.includes(o.language) ? o.language : "English",
    };
  }, []);

  const [profile, setProfile] = useState(initialData);
  const [formData, setFormData] = useState(initialData);
  const [isEditing, setIsEditing] = useState(false);
  const [showWarningModal, setShowWarningModal] = useState(false);
  const [showSignOutModal, setShowSignOutModal] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  const initials = profile.fullName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  const heightNum = Number(profile.heightCm) || 0;
  const weightNum = Number(profile.weightKg) || 0;
  const bmi =
    heightNum > 0
      ? (weightNum / ((heightNum / 100) * (heightNum / 100))).toFixed(1)
      : "—";

  const fields = [
    profile.fullName,
    profile.email,
    profile.phone,
    profile.sport,
    profile.playingRole,
    profile.ageGroup,
    profile.dominantSide,
    profile.heightCm,
    profile.weightKg,
    profile.state,
    profile.district,
    profile.language,
  ];
  const completeness = Math.round(
    (fields.filter(Boolean).length / fields.length) * 100
  );

  const isSportChanged = formData.sport !== profile.sport;
  const isRoleChanged = formData.playingRole !== profile.playingRole;

  const handleEditStart = () => {
    setFormData(profile);
    setIsEditing(true);
    setSavedNotice(false);
  };

  const handleCancelEdit = () => {
    setFormData(profile);
    setIsEditing(false);
    setShowWarningModal(false);
  };

  const handleFieldChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSportChange = (newSport) => {
    const firstRole = ROLES_BY_SPORT[newSport]?.[0] || "";
    setFormData((prev) => ({
      ...prev,
      sport: newSport,
      playingRole: firstRole,
    }));
  };

  const handleStateChange = (newState) => {
    const firstDistrict = DISTRICTS_BY_STATE[newState]?.[0] || "";
    setFormData((prev) => ({
      ...prev,
      state: newState,
      district: firstDistrict,
    }));
  };

  const commitSave = (resetProgress = false) => {
    setProfile(formData);

    // Sync with localStorage (replace with backend PATCH API when ready)
    try {
      const existingOnboarding =
        JSON.parse(localStorage.getItem("onboardingData")) || {};
      localStorage.setItem(
        "onboardingData",
        JSON.stringify({
          ...existingOnboarding,
          sport: formData.sport,
          playingRole: formData.playingRole,
          ageGroup: formData.ageGroup,
          dominantSide: formData.dominantSide,
          heightCm: formData.heightCm,
          weightkg: formData.weightKg,
          weightKg: formData.weightKg,
          state: formData.state,
          district: formData.district,
          city: formData.city,
          language: formData.language,
          ...(resetProgress ? { overallScore: 0, motionQuality: 0 } : {}),
        })
      );
    } catch {
      // ignore storage errors
    }

    setIsEditing(false);
    setShowWarningModal(false);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 3000);
  };

  const handleSaveClick = () => {
    // Sirf Primary Sport ya Playing Role change hone par popup dikhao
    if (isSportChanged || isRoleChanged) {
      setShowWarningModal(true);
      return;
    }
    commitSave(false);
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  const changedItemsText = () => {
    if (isSportChanged && isRoleChanged) {
      return "Primary Sport and Playing Role";
    }
    if (isSportChanged) return "Primary Sport";
    return "Playing Role";
  };

  const inputClass =
    "w-full mt-1 px-3 py-1.5 text-sm font-semibold text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100 transition-all";

  return (
    <div className="min-h-screen w-full bg-white text-slate-900 font-sans flex flex-col">
      <PlayerNavbar onSignOutClick={() => setShowSignOutModal(true)} />

      {/* Top Subtle Header Bar */}
      <section className="w-full border-b border-slate-200/80 bg-gradient-to-r from-white via-white to-blue-50/50">
        <div className="w-full px-6 md:px-10 py-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-slate-950">
              My Profile
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              Manage your athletic profile, physical bio, and account details.
            </p>
          </div>

          <div className="flex items-center gap-3 self-start sm:self-center">
            {savedNotice && !isEditing && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold">
                <Check className="w-3.5 h-3.5" />
                Profile saved
              </span>
            )}

            {!isEditing ? (
              <button
                type="button"
                onClick={handleEditStart}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-all shadow-sm hover:shadow cursor-pointer border-none"
              >
                <Pencil className="w-4 h-4" />
                Edit Profile
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-sm font-semibold transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSaveClick}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-all shadow-sm hover:shadow cursor-pointer border-none"
                >
                  <Check className="w-4 h-4" />
                  Save Changes
                </button>
              </>
            )}
          </div>
        </div>
      </section>

      {/* Main Two-Column Asymmetric Layout */}
      <main className="w-full flex-1 px-6 md:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-0">
          {/* LEFT: Athlete Identity Sidebar */}
          <aside className="lg:col-span-4 py-10 lg:pr-10 lg:border-r lg:border-slate-200/80 flex flex-col gap-8">
            <div className="flex flex-col items-start">
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-blue-600 via-sky-500 to-cyan-400 text-white text-2xl font-bold flex items-center justify-center shadow-sm">
                {initials}
              </div>
              <h2 className="text-2xl font-bold text-slate-950 mt-5 tracking-tight">
                {profile.fullName}
              </h2>
              <p className="text-sm font-medium text-blue-600 mt-0.5">
                {profile.sport} · {profile.playingRole} · {profile.ageGroup}
              </p>

              <div className="flex flex-wrap items-center gap-2 mt-4 text-xs font-medium text-slate-600">
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-50 border border-slate-200">
                  <MapPin className="w-3.5 h-3.5 text-blue-500" />
                  {profile.district}, {profile.state}
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-50 border border-slate-200">
                  <Globe className="w-3.5 h-3.5 text-blue-500" />
                  {profile.language}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-3 border-y border-slate-200/80 py-5 divide-x divide-slate-200/80 text-center">
              <div className="pr-2">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Height
                </p>
                <p className="text-lg font-bold text-slate-950 mt-1">
                  {profile.heightCm}
                  <span className="text-xs font-medium text-slate-400">
                    {" "}
                    cm
                  </span>
                </p>
              </div>
              <div className="px-2">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Weight
                </p>
                <p className="text-lg font-bold text-slate-950 mt-1">
                  {profile.weightKg}
                  <span className="text-xs font-medium text-slate-400">
                    {" "}
                    kg
                  </span>
                </p>
              </div>
              <div className="pl-2">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  BMI
                </p>
                <p className="text-lg font-bold text-slate-950 mt-1">{bmi}</p>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs font-semibold mb-2">
                <span className="text-slate-700 inline-flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-500" />
                  Profile Completeness
                </span>
                <span className="text-emerald-600">{completeness}%</span>
              </div>
              <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-blue-600 to-sky-400 rounded-full transition-all"
                  style={{ width: `${completeness}%` }}
                />
              </div>
              <p className="text-xs text-slate-400 mt-2">
                All required details for AI drill recommendations are filled.
              </p>
            </div>
          </aside>

          {/* RIGHT: Structured Profile Sections */}
          <div className="lg:col-span-8 py-10 lg:pl-12 space-y-10">
            {/* Section 1: Sport & Playing Profile */}
            <section>
              <div className="mb-5 flex items-end justify-between gap-4">
                <div>
                  <h3 className="text-lg font-bold text-slate-950">
                    Sport & Playing Profile
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Used to tailor your AI evaluations and recommended drills
                  </p>
                </div>
                {isEditing && (
                  <span className="text-[11px] font-medium text-amber-600 bg-amber-50 border border-amber-200 px-2.5 py-1 rounded-full shrink-0">
                    Changing Sport/Role resets assessments
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-6 border-t border-slate-200/80 pt-6">
                {/* Primary Sport Dropdown */}
                <div className="flex items-start gap-3.5">
                  <div className="w-9 h-9 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                    <Trophy className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-slate-400">
                      Primary Sport
                    </p>
                    {isEditing ? (
                      <select
                        value={formData.sport}
                        onChange={(e) => handleSportChange(e.target.value)}
                        className={inputClass}
                      >
                        {SPORTS_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <p className="text-sm font-semibold text-slate-900 mt-0.5">
                        {profile.sport}
                      </p>
                    )}
                  </div>
                </div>

                {/* Playing Role Dynamic Dropdown (linked to Sport) */}
                <div className="flex items-start gap-3.5">
                  <div className="w-9 h-9 rounded-lg bg-sky-50 text-sky-600 flex items-center justify-center shrink-0">
                    <User className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-slate-400">
                      Playing Role
                    </p>
                    {isEditing ? (
                      <select
                        value={formData.playingRole}
                        onChange={(e) =>
                          handleFieldChange("playingRole", e.target.value)
                        }
                        className={inputClass}
                      >
                        {(ROLES_BY_SPORT[formData.sport] || []).map((roleOpt) => (
                          <option key={roleOpt} value={roleOpt}>
                            {roleOpt}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <p className="text-sm font-semibold text-slate-900 mt-0.5">
                        {profile.playingRole}
                      </p>
                    )}
                  </div>
                </div>

                {/* Age Group */}
                <div className="flex items-start gap-3.5">
                  <div className="w-9 h-9 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                    <Calendar className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-slate-400">
                      Age Group
                    </p>
                    {isEditing ? (
                      <select
                        value={formData.ageGroup}
                        onChange={(e) =>
                          handleFieldChange("ageGroup", e.target.value)
                        }
                        className={inputClass}
                      >
                        {AGE_GROUPS.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <p className="text-sm font-semibold text-slate-900 mt-0.5">
                        {profile.ageGroup}
                      </p>
                    )}
                  </div>
                </div>

                {/* Dominant Side Dropdown */}
                <div className="flex items-start gap-3.5">
                  <div className="w-9 h-9 rounded-lg bg-cyan-50 text-cyan-600 flex items-center justify-center shrink-0">
                    <Footprints className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-slate-400">
                      Dominant Side
                    </p>
                    {isEditing ? (
                      <select
                        value={formData.dominantSide}
                        onChange={(e) =>
                          handleFieldChange("dominantSide", e.target.value)
                        }
                        className={inputClass}
                      >
                        {DOMINANT_SIDES.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <p className="text-sm font-semibold text-slate-900 mt-0.5">
                        {profile.dominantSide}
                      </p>
                    )}
                  </div>
                </div>

                {/* Height */}
                <div className="flex items-start gap-3.5">
                  <div className="w-9 h-9 rounded-lg bg-slate-100 text-slate-600 flex items-center justify-center shrink-0">
                    <Ruler className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-slate-400">
                      Height (cm)
                    </p>
                    {isEditing ? (
                      <input
                        type="number"
                        value={formData.heightCm}
                        onChange={(e) =>
                          handleFieldChange("heightCm", e.target.value)
                        }
                        className={inputClass}
                      />
                    ) : (
                      <p className="text-sm font-semibold text-slate-900 mt-0.5">
                        {profile.heightCm} cm
                      </p>
                    )}
                  </div>
                </div>

                {/* Weight */}
                <div className="flex items-start gap-3.5">
                  <div className="w-9 h-9 rounded-lg bg-slate-100 text-slate-600 flex items-center justify-center shrink-0">
                    <Weight className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-slate-400">
                      Weight (kg)
                    </p>
                    {isEditing ? (
                      <input
                        type="number"
                        value={formData.weightKg}
                        onChange={(e) =>
                          handleFieldChange("weightKg", e.target.value)
                        }
                        className={inputClass}
                      />
                    ) : (
                      <p className="text-sm font-semibold text-slate-900 mt-0.5">
                        {profile.weightKg} kg
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </section>

            {/* Section 2: Location & Contact Information */}
            <section>
              <div className="mb-5">
                <h3 className="text-lg font-bold text-slate-950">
                  Location & Contact Information
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Your account credentials and registered region
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-6 border-t border-slate-200/80 pt-6">
                <div className="flex items-start gap-3.5">
                  <div className="w-9 h-9 rounded-lg bg-slate-100 text-slate-600 flex items-center justify-center shrink-0">
                    <Mail className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-slate-400">
                      Email Address
                    </p>
                    <p className="text-sm font-semibold text-slate-900 mt-0.5 truncate">
                      {profile.email}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="w-9 h-9 rounded-lg bg-slate-100 text-slate-600 flex items-center justify-center shrink-0">
                    <Phone className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs font-medium text-slate-400">
                      Mobile Number
                    </p>
                    <p className="text-sm font-semibold text-slate-900 mt-0.5">
                      {profile.phone}
                    </p>
                  </div>
                </div>

                {/* City */}
                <div className="flex items-start gap-3.5">
                  <div className="w-9 h-9 rounded-lg bg-slate-100 text-slate-600 flex items-center justify-center shrink-0">
                    <Building2 className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-slate-400">
                      Village / Town / City
                    </p>
                    {isEditing ? (
                      <input
                        type="text"
                        value={formData.city}
                        onChange={(e) =>
                          handleFieldChange("city", e.target.value)
                        }
                        className={inputClass}
                      />
                    ) : (
                      <p className="text-sm font-semibold text-slate-900 mt-0.5">
                        {profile.city}
                      </p>
                    )}
                  </div>
                </div>

                {/* State & District Cascading Dropdowns */}
                <div className="flex items-start gap-3.5">
                  <div className="w-9 h-9 rounded-lg bg-slate-100 text-slate-600 flex items-center justify-center shrink-0">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-slate-400">
                      District & State
                    </p>
                    {isEditing ? (
                      <div className="grid grid-cols-2 gap-2">
                        <select
                          value={formData.state}
                          onChange={(e) => handleStateChange(e.target.value)}
                          className={inputClass}
                        >
                          {Object.keys(DISTRICTS_BY_STATE).map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                        <select
                          value={formData.district}
                          onChange={(e) =>
                            handleFieldChange("district", e.target.value)
                          }
                          className={inputClass}
                        >
                          {(DISTRICTS_BY_STATE[formData.state] || []).map((d) => (
                            <option key={d} value={d}>
                              {d}
                            </option>
                          ))}
                        </select>
                      </div>
                    ) : (
                      <p className="text-sm font-semibold text-slate-900 mt-0.5">
                        {profile.district}, {profile.state}
                      </p>
                    )}
                  </div>
                </div>

                {/* Preferred Language Dropdown */}
                <div className="flex items-start gap-3.5">
                  <div className="w-9 h-9 rounded-lg bg-slate-100 text-slate-600 flex items-center justify-center shrink-0">
                    <Globe className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-slate-400">
                      Preferred Language
                    </p>
                    {isEditing ? (
                      <select
                        value={formData.language}
                        onChange={(e) =>
                          handleFieldChange("language", e.target.value)
                        }
                        className={inputClass}
                      >
                        {LANGUAGES.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <p className="text-sm font-semibold text-slate-900 mt-0.5">
                        {profile.language}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </section>

            {/* Section 3: Account Note (Sign Out button removed) */}
            <section className="border-t border-slate-200/80 pt-6">
              <p className="text-xs text-slate-500 inline-flex items-start gap-2 max-w-lg leading-relaxed">
                <Info className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
                <span>
                  Updating basic details like height, weight, or location saves
                  instantly. Changing your{" "}
                  <strong className="text-slate-700">Primary Sport</strong> or{" "}
                  <strong className="text-slate-700">Playing Role</strong> will
                  permanently reset your assessments and AI scores.
                </span>
              </p>
            </section>
          </div>
        </div>
      </main>

      {/* Sign Out Confirmation Modal */}
      {showSignOutModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 backdrop-blur-xs px-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="signout-modal-title"
        >
          <div className="w-full max-w-sm bg-white rounded-2xl border border-slate-200 shadow-xl p-6 relative">
            <button
              type="button"
              onClick={() => setShowSignOutModal(false)}
              aria-label="Close modal"
              className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer bg-transparent border-none"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-11 h-11 rounded-xl bg-red-50 text-red-600 flex items-center justify-center mb-4">
              <LogOut className="w-5 h-5" />
            </div>

            <h3
              id="signout-modal-title"
              className="text-lg font-bold text-slate-950"
            >
              Sign out?
            </h3>

            <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
              Are you sure you want to sign out of your TalentScout account?
            </p>

            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowSignOutModal(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-sm font-semibold transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowSignOutModal(false);
                  handleLogout();
                }}
                className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-semibold transition-colors cursor-pointer border-none shadow-sm"
              >
                Yes, Sign Out
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Warning Confirmation Modal — ONLY triggers for Primary Sport or Playing Role changes */}
      {showWarningModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 backdrop-blur-xs px-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="sport-role-warning-title"
        >
          <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-xl p-6 relative">
            <button
              type="button"
              onClick={() => setShowWarningModal(false)}
              aria-label="Close modal"
              className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer bg-transparent border-none"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-xl bg-red-50 text-red-600 flex items-center justify-center mb-4">
              <AlertTriangle className="w-6 h-6" />
            </div>

            <h3
              id="sport-role-warning-title"
              className="text-lg font-bold text-slate-950"
            >
              Change {changedItemsText()}?
            </h3>

            <p className="text-sm text-slate-600 mt-2 leading-relaxed">
              You are changing your{" "}
              <strong className="text-slate-900">{changedItemsText()}</strong>.
              Confirming this change will{" "}
              <strong className="text-red-600">
                permanently reset all your assessments, AI scores, and
                performance history
              </strong>
              . This action cannot be undone and your old data cannot be
              recovered.
            </p>

            {/* Quick Before -> After Preview */}
            <div className="mt-4 p-3 rounded-xl bg-slate-50 border border-slate-200/80 text-xs space-y-1.5">
              {isSportChanged && (
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Primary Sport</span>
                  <span className="font-semibold text-slate-900">
                    {profile.sport} →{" "}
                    <span className="text-blue-600">{formData.sport}</span>
                  </span>
                </div>
              )}
              {isRoleChanged && (
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Playing Role</span>
                  <span className="font-semibold text-slate-900">
                    {profile.playingRole} →{" "}
                    <span className="text-blue-600">
                      {formData.playingRole}
                    </span>
                  </span>
                </div>
              )}
            </div>

            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowWarningModal(false)}
                className="px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-sm font-semibold transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => commitSave(true)}
                className="px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-semibold transition-colors cursor-pointer border-none shadow-sm"
              >
                Yes, Reset & Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}