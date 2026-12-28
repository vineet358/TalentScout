import React, { useEffect, useState } from "react";
import CoachNavbar from "../../coach/CoachNavbar";
import { Calendar, MapPin } from "lucide-react";

const API_BASE = "http://localhost:5001";

const statusBadge = {
  PENDING: "bg-amber-50 text-amber-700 border-amber-200",
  ACCEPTED: "bg-emerald-50 text-emerald-700 border-emerald-200",
  DECLINED: "bg-red-50 text-red-700 border-red-200",
};

export default function TrialInvites() {
  const [invites, setInvites] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadInvites = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await fetch(`${API_BASE}/api/coach/invites`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const data = await res.json();
          setInvites(data.invites || []);
        }
      } catch (err) {
        console.error("Load invites error:", err);
      } finally {
        setLoading(false);
      }
    };

    loadInvites();
  }, []);

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 font-sans">
      <CoachNavbar />

      <main className="max-w-[1320px] mx-auto px-6 py-8">
        <section className="mb-6">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-950 tracking-tight">
            Trial Invites
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Track all trial invitations you have sent and player responses.
          </p>
        </section>

        <section className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden">
          {loading ? (
            <div className="py-16 text-center text-sm text-slate-500">
              Loading invites...
            </div>
          ) : invites.length === 0 ? (
            <div className="py-16 text-center text-sm text-slate-500">
              No trial invites sent yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[680px]">
                <thead>
                  <tr className="bg-slate-50/80 border-b border-slate-200/80 text-xs font-semibold text-slate-500">
                    <th className="py-3.5 px-6">Player</th>
                    <th className="py-3.5 px-4">Sport &amp; Role</th>
                    <th className="py-3.5 px-4">Trial Date</th>
                    <th className="py-3.5 px-4">Venue</th>
                    <th className="py-3.5 px-4">Message</th>
                    <th className="py-3.5 px-6 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {invites.map((invite) => (
                    <tr key={invite.id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="py-4 px-6 font-semibold text-slate-900">
                        {invite.player?.name || "Player"}
                      </td>
                      <td className="py-4 px-4 text-slate-600 text-xs">
                        {invite.player?.playerProfile?.sport || "-"} ·{" "}
                        {invite.player?.playerProfile?.playingRole || "-"}
                      </td>
                      <td className="py-4 px-4 text-slate-600 whitespace-nowrap text-xs">
                        <span className="inline-flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-blue-500" />
                          {new Date(invite.trialDate).toLocaleDateString()}
                        </span>
                      </td>
                      <td className="py-4 px-4 text-slate-600 text-xs">
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-slate-400" />
                          {invite.venue}
                        </span>
                      </td>
                      <td className="py-4 px-4 text-slate-500 text-xs max-w-[220px] truncate">
                        {invite.message || "—"}
                      </td>
                      <td className="py-4 px-6 text-right">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                            statusBadge[invite.status] || statusBadge.PENDING
                          }`}
                        >
                          {invite.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}