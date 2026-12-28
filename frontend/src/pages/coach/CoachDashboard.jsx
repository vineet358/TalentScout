import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import CoachNavbar from "../../coach/CoachNavbar";
import {
  Users,
  Bookmark,
  Send,
  CheckCircle2,
  ArrowRight,
  Search,
  Calendar,
  MapPin,
} from "lucide-react";

const API_BASE = "http://localhost:5001";

const statusBadge = {
  PENDING: "bg-amber-50 text-amber-700 border-amber-200",
  ACCEPTED: "bg-emerald-50 text-emerald-700 border-emerald-200",
  DECLINED: "bg-red-50 text-red-700 border-red-200",
};

export default function CoachDashboard() {
  const [coachName, setCoachName] = useState("Coach");
  const [academyName, setAcademyName] = useState("");
  const [stats, setStats] = useState({
    totalPlayers: 0,
    shortlistedCount: 0,
    pendingInvites: 0,
    acceptedTrials: 0,
  });
  const [recentInvites, setRecentInvites] = useState([]);
  const [topPlayers, setTopPlayers] = useState([]);

  useEffect(() => {
    try {
      const user = JSON.parse(localStorage.getItem("user")) || {};
      if (user.name) setCoachName(user.name);
      if (user.academyName) setAcademyName(user.academyName);
    } catch {
      // ignore parse errors
    }

    const token = localStorage.getItem("token");
    if (!token) return;

    const headers = { Authorization: `Bearer ${token}` };

    const loadDashboard = async () => {
      try {
        const [statsRes, invitesRes, playersRes] = await Promise.all([
          fetch(`${API_BASE}/api/coach/stats`, { headers }),
          fetch(`${API_BASE}/api/coach/invites`, { headers }),
          fetch(`${API_BASE}/api/coach/players`, { headers }),
        ]);

        if (statsRes.ok) {
          const s = await statsRes.json();
          setStats(s);
        }
        if (invitesRes.ok) {
          const i = await invitesRes.json();
          setRecentInvites((i.invites || []).slice(0, 5));
        }
        if (playersRes.ok) {
          const p = await playersRes.json();
          setTopPlayers((p.players || []).slice(0, 4));
        }
      } catch (err) {
        console.error("Coach Dashboard load error:", err);
      }
    };

    loadDashboard();
  }, []);

  return (
    <div className="min-h-screen w-full bg-white text-slate-900 font-sans flex flex-col">
      <CoachNavbar />

      {/* Hero Section */}
      <section className="w-full border-b border-slate-200/80 bg-gradient-to-r from-white via-white to-blue-50/60">
        <div className="max-w-[1320px] mx-auto px-6 py-9 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-slate-950">
              Welcome back, {coachName}
            </h1>
            <p className="text-sm text-slate-500 mt-1.5">
              {academyName ? `${academyName} · ` : ""}Discover verified grassroots talent and manage your trial invites.
            </p>
          </div>

          <Link
            to="/coach/discover"
            className="inline-flex items-center justify-center gap-2 bg-[#0066ff] hover:bg-[#0052cc] text-white text-sm font-semibold px-6 py-3 rounded-xl transition-all shadow-sm no-underline shrink-0"
          >
            <Search className="w-4 h-4" />
            Discover Players
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      <main className="max-w-[1320px] w-full mx-auto px-6 flex-1">
        {/* KPI Strip */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 py-9 border-b border-slate-200/80 gap-8 lg:gap-0 lg:divide-x divide-slate-200/80">
          <div className="lg:pr-8 flex items-start gap-4">
            <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">
                Total Players
              </p>
              <p className="text-3xl font-bold text-slate-950 mt-1">
                {stats.totalPlayers}
              </p>
              <p className="text-xs text-slate-500 mt-1">Registered on platform</p>
            </div>
          </div>

          <div className="lg:px-8 flex items-start gap-4">
            <div className="w-11 h-11 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
              <Bookmark className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">
                Shortlisted
              </p>
              <p className="text-3xl font-bold text-slate-950 mt-1">
                {stats.shortlistedCount}
              </p>
              <p className="text-xs text-slate-500 mt-1">Saved athletes</p>
            </div>
          </div>

          <div className="lg:px-8 flex items-start gap-4">
            <div className="w-11 h-11 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
              <Send className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">
                Pending Invites
              </p>
              <p className="text-3xl font-bold text-slate-950 mt-1">
                {stats.pendingInvites}
              </p>
              <p className="text-xs text-slate-500 mt-1">Awaiting response</p>
            </div>
          </div>

          <div className="lg:pl-8 flex items-start gap-4">
            <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">
                Confirmed Trials
              </p>
              <p className="text-3xl font-bold text-slate-950 mt-1">
                {stats.acceptedTrials}
              </p>
              <p className="text-xs text-emerald-600 font-medium mt-1">Accepted by players</p>
            </div>
          </div>
        </section>

        {/* Bottom Two-Column Layout */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 py-10">
          {/* Left: Recent Trial Invites */}
          <div className="lg:col-span-8">
            <div className="flex items-end justify-between mb-5">
              <div>
                <h2 className="text-lg font-bold text-slate-950">Recent Trial Invites</h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Latest invitations sent to athletes
                </p>
              </div>
              <Link
                to="/coach/invites"
                className="text-sm font-semibold text-[#0066ff] hover:underline inline-flex items-center gap-1 no-underline"
              >
                View All <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {recentInvites.length === 0 ? (
              <div className="py-12 text-center border border-dashed border-slate-200 rounded-xl">
                <p className="text-sm text-slate-500">
                  No trial invites sent yet. Discover players to send your first invite.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto border border-slate-200/80 rounded-xl">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50/80 border-b border-slate-200/80 text-xs font-medium text-slate-500">
                      <th className="py-3.5 px-5">Player</th>
                      <th className="py-3.5 px-4">Sport</th>
                      <th className="py-3.5 px-4">Trial Date</th>
                      <th className="py-3.5 px-4">Venue</th>
                      <th className="py-3.5 px-5 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    {recentInvites.map((invite) => (
                      <tr key={invite.id} className="hover:bg-blue-50/30 transition-colors">
                        <td className="py-4 px-5 font-semibold text-slate-900">
                          {invite.player?.name || "Player"}
                        </td>
                        <td className="py-4 px-4 text-slate-600">
                          {invite.player?.playerProfile?.sport || "-"}
                        </td>
                        <td className="py-4 px-4 text-slate-500 whitespace-nowrap">
                          <span className="inline-flex items-center gap-1.5">
                            <Calendar className="w-3.5 h-3.5 text-blue-500" />
                            {new Date(invite.trialDate).toLocaleDateString()}
                          </span>
                        </td>
                        <td className="py-4 px-4 text-slate-600">
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="w-3.5 h-3.5 text-slate-400" />
                            {invite.venue}
                          </span>
                        </td>
                        <td className="py-4 px-5 text-right">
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
          </div>

          {/* Right: Recent Athletes */}
          <div className="lg:col-span-4 lg:border-l lg:border-slate-200/80 lg:pl-8">
            <div className="flex items-end justify-between mb-5">
              <div>
                <h2 className="text-lg font-bold text-slate-950">Top Athletes</h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Recently joined players
                </p>
              </div>
              <Link
                to="/coach/discover"
                className="text-xs font-semibold text-[#0066ff] no-underline hover:underline"
              >
                Explore →
              </Link>
            </div>

            {topPlayers.length === 0 ? (
              <div className="py-10 text-center border border-dashed border-slate-200 rounded-xl text-xs text-slate-500">
                No athletes available yet.
              </div>
            ) : (
              <div className="space-y-3">
                {topPlayers.map((p) => (
                  <div
                    key={p.id}
                    className="flex items-center justify-between gap-3 p-3.5 rounded-xl border border-slate-200/80 hover:border-blue-300 transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-slate-900 truncate">{p.name}</p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {p.sport} · {p.ageGroup} · {p.district}
                      </p>
                    </div>
                    <span className="shrink-0 px-2.5 py-1 rounded-full bg-blue-50 text-[#0066ff] text-xs font-bold">
                      {p.overallScore}/100
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}