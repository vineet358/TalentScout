import React, { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import PlayerNavbar from "../components/PlayerNavbar";

export default function MyProfile() {
  const navigate = useNavigate();

  const { user, onboarding } = useMemo(() => {
    let u = {};
    let o = {};
    try {
      u = JSON.parse(localStorage.getItem("user")) || {};
      o = JSON.parse(localStorage.getItem("onboardingData")) || {};
    } catch {
      // ignore parse errors
    }
    return { user: u, onboarding: o };
  }, []);

  const fullName = user.name || "Aman Sharma";
  const email = user.email || "aman.sharma@example.com";
  const phone = user.phone || "+91 9876543210";
  const initials = fullName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  const sport = onboarding.sport || "Football";
  const role = onboarding.playingRole || "Forward";
  const ageGroup = onboarding.ageGroup || "U18";
  const dominantSide = onboarding.dominantSide || "Right Foot";
  const heightCm = onboarding.heightCm || "178";
  const weightKg = onboarding.weightKg || "68";
  const state = onboarding.state || "Uttarakhand";
  const district = onboarding.district || "Haldwani";
  const city = onboarding.city || "Haldwani";
  const language = onboarding.language || "English";

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 font-sans">
      <PlayerNavbar />

      <main className="max-w-[1320px] mx-auto px-6 py-8">
        {/* Top Profile Banner */}
        <section className="bg-white rounded-2xl border border-slate-200/80 p-7 mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5">
          <div className="flex items-center gap-5">
            <div className="w-16 h-16 rounded-full bg-[#0066ff] text-white text-xl font-extrabold flex items-center justify-center flex-shrink-0">
              {initials}
            </div>
            <div>
              <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
                {fullName}
              </h1>
              <p className="text-sm text-slate-500 mt-0.5">
                {sport} · {role} · {ageGroup}
              </p>
              <div className="flex flex-wrap items-center gap-2 mt-2.5">
                <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600 text-xs font-medium">
                  {district}, {state}
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-[#0066ff] text-xs font-semibold">
                  {language}
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => navigate("/onboarding")}
            className="self-start sm:self-center px-5 py-2.5 rounded-xl bg-[#0066ff] hover:bg-[#0052cc] text-white text-sm font-semibold transition-colors cursor-pointer border-none"
          >
            Edit Profile
          </button>
        </section>

        {/* Details Grid */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Sport & Playing Details */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-6">
            <h2 className="text-base font-bold text-slate-900 mb-4">
              Sport &amp; Playing Details
            </h2>
            <div className="space-y-3.5 text-sm">
              <div className="flex justify-between py-2 border-b border-slate-100">
                <span className="text-slate-500">Primary Sport</span>
                <span className="font-semibold text-slate-900">{sport}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-slate-100">
                <span className="text-slate-500">Playing Role</span>
                <span className="font-semibold text-slate-900">{role}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-slate-100">
                <span className="text-slate-500">Age Group</span>
                <span className="font-semibold text-slate-900">{ageGroup}</span>
              </div>
              <div className="flex justify-between py-2">
                <span className="text-slate-500">Dominant Side</span>
                <span className="font-semibold text-slate-900">
                  {dominantSide}
                </span>
              </div>
            </div>
          </div>

          {/* Physical Bio */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-6">
            <h2 className="text-base font-bold text-slate-900 mb-4">
              Physical &amp; Fitness Bio
            </h2>
            <div className="space-y-3.5 text-sm">
              <div className="flex justify-between py-2 border-b border-slate-100">
                <span className="text-slate-500">Height</span>
                <span className="font-semibold text-slate-900">
                  {heightCm} cm
                </span>
              </div>
              <div className="flex justify-between py-2 border-b border-slate-100">
                <span className="text-slate-500">Weight</span>
                <span className="font-semibold text-slate-900">
                  {weightKg} kg
                </span>
              </div>
              <div className="flex justify-between py-2 border-b border-slate-100">
                <span className="text-slate-500">Overall AI Score</span>
                <span className="font-bold text-[#0066ff]">84 / 100</span>
              </div>
              <div className="flex justify-between py-2">
                <span className="text-slate-500">Motion Quality</span>
                <span className="font-semibold text-slate-900">82%</span>
              </div>
            </div>
          </div>

          {/* Contact & Account */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-6 md:col-span-2">
            <h2 className="text-base font-bold text-slate-900 mb-4">
              Location &amp; Contact Information
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
                <div className="text-xs text-slate-500 mb-1">Email</div>
                <div className="font-semibold text-slate-900 truncate">
                  {email}
                </div>
              </div>
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
                <div className="text-xs text-slate-500 mb-1">Mobile</div>
                <div className="font-semibold text-slate-900">{phone}</div>
              </div>
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
                <div className="text-xs text-slate-500 mb-1">
                  Village / City
                </div>
                <div className="font-semibold text-slate-900">{city}</div>
              </div>
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
                <div className="text-xs text-slate-500 mb-1">
                  District &amp; State
                </div>
                <div className="font-semibold text-slate-900">
                  {district}, {state}
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}