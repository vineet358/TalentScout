import React, { useEffect, useState } from "react";
import CoachNavbar from "../../coach/CoachNavbar";
import { ShieldCheck, Mail, Phone, Building2, FileText } from "lucide-react";

const API_BASE = "http://localhost:5001";

export default function CoachProfile() {
  const [coach, setCoach] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await fetch(`${API_BASE}/api/coach/profile`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const data = await res.json();
          setCoach(data.coach);
        }
      } catch (err) {
        console.error("Coach profile error:", err);
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, []);

  const handleViewDocument = () => {
    if (!coach?.documentPath) return;
    window.open(`${API_BASE}${coach.documentPath}`, "_blank", "noopener,noreferrer");
  };

  const initials = (coach?.name || "C")
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 font-sans">
      <CoachNavbar />

      <main className="max-w-3xl mx-auto px-6 py-10">
        {loading ? (
          <div className="py-16 text-center text-sm text-slate-500">
            Loading profile...
          </div>
        ) : !coach ? (
          <div className="py-16 text-center text-sm text-slate-500">
            Unable to load coach profile.
          </div>
        ) : (
          <section className="bg-white rounded-2xl border border-slate-200/80 p-8 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-2xl bg-[#0066ff] text-white text-xl font-extrabold flex items-center justify-center">
                  {initials}
                </div>
                <div>
                  <h1 className="text-2xl font-extrabold text-slate-950">{coach.name}</h1>
                  <p className="text-sm text-slate-500 mt-0.5">{coach.academyName}</p>
                </div>
              </div>

              <span className="inline-flex items-center gap-1.5 self-start sm:self-center px-3.5 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold">
                <ShieldCheck className="w-4 h-4" />
                {coach.verificationStatus === "APPROVED"
                  ? "Verified by Admin"
                  : coach.verificationStatus}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mt-6 text-sm">
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 mb-1">
                  <Mail className="w-3.5 h-3.5 text-blue-500" />
                  Email Address
                </div>
                <div className="font-semibold text-slate-900">{coach.email}</div>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 mb-1">
                  <Phone className="w-3.5 h-3.5 text-blue-500" />
                  Phone Number
                </div>
                <div className="font-semibold text-slate-900">{coach.phone || "-"}</div>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 sm:col-span-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 mb-1">
                  <Building2 className="w-3.5 h-3.5 text-blue-500" />
                  Academy / Organization
                </div>
                <div className="font-semibold text-slate-900">{coach.academyName}</div>
              </div>
            </div>

            <div className="mt-6 pt-6 border-t border-slate-100 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2.5 text-sm text-slate-600">
                <FileText className="w-4 h-4 text-[#0066ff]" />
                <span>Verification Document (ID / License / Certificate)</span>
              </div>
              <button
                type="button"
                onClick={handleViewDocument}
                disabled={!coach.documentPath}
                className="px-4 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-[#0066ff] border border-blue-200 text-xs font-semibold cursor-pointer disabled:opacity-50"
              >
                View Document
              </button>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}