import React, { useEffect, useState } from "react";
import CoachNavbar from "../../coach/CoachNavbar";
import TrialInviteModal from "../../coach/TrialInviteModal";
import { Search, Bookmark, Send, MapPin, Ruler, Weight } from "lucide-react";

const API_BASE = "http://localhost:5001";
const SPORTS = ["", "Cricket", "Football", "Athletics", "Kabaddi", "Badminton", "Hockey"];

export default function DiscoverPlayers() {
  const [players, setPlayers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    search: "",
    sport: "",
    district: "",
    minScore: "",
  });
  const [selectedPlayer, setSelectedPlayer] = useState(null);

  const fetchPlayers = async (activeFilters = filters) => {
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      const params = new URLSearchParams();
      if (activeFilters.search) params.append("search", activeFilters.search);
      if (activeFilters.sport) params.append("sport", activeFilters.sport);
      if (activeFilters.district) params.append("district", activeFilters.district);
      if (activeFilters.minScore) params.append("minScore", activeFilters.minScore);

      const res = await fetch(`${API_BASE}/api/coach/players?${params.toString()}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setPlayers(data.players || []);
      }
    } catch (err) {
      console.error("Fetch players error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPlayers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleToggleShortlist = async (playerId) => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${API_BASE}/api/coach/shortlist/${playerId}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({}),
      });
      if (res.ok) {
        const data = await res.json();
        setPlayers((prev) =>
          prev.map((p) =>
            p.id === playerId ? { ...p, isShortlisted: data.shortlisted } : p
          )
        );
      }
    } catch (err) {
      console.error("Shortlist toggle error:", err);
    }
  };

  const handleFilterChange = (field, value) => {
    const next = { ...filters, [field]: value };
    setFilters(next);
    fetchPlayers(next);
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 font-sans">
      <CoachNavbar />

      <main className="max-w-[1320px] mx-auto px-6 py-8">
        {/* Header */}
        <section className="mb-6">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-950 tracking-tight">
            Discover Players
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Filter verified grassroots athletes by sport, location, and AI score.
          </p>
        </section>

        {/* Filter Bar */}
        <section className="bg-white rounded-2xl border border-slate-200/80 p-4 mb-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          <div className="flex items-center border border-slate-200 rounded-xl px-3 bg-slate-50/70 focus-within:border-[#0066ff] focus-within:bg-white">
            <Search className="w-4 h-4 text-slate-400 mr-2" />
            <input
              type="text"
              placeholder="Search player name..."
              value={filters.search}
              onChange={(e) => handleFilterChange("search", e.target.value)}
              className="w-full py-2.5 text-sm outline-none bg-transparent text-slate-900 placeholder:text-slate-400"
            />
          </div>

          <select
            value={filters.sport}
            onChange={(e) => handleFilterChange("sport", e.target.value)}
            className="px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/70 text-sm text-slate-800 outline-none focus:border-[#0066ff] focus:bg-white"
          >
            {SPORTS.map((s) => (
              <option key={s || "all"} value={s}>
                {s || "All Sports"}
              </option>
            ))}
          </select>

          <input
            type="text"
            placeholder="Filter by district (e.g. Nainital)"
            value={filters.district}
            onChange={(e) => handleFilterChange("district", e.target.value)}
            className="px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/70 text-sm text-slate-900 outline-none focus:border-[#0066ff] focus:bg-white placeholder:text-slate-400"
          />

          <input
            type="number"
            min="0"
            max="100"
            placeholder="Min AI Score (0 - 100)"
            value={filters.minScore}
            onChange={(e) => handleFilterChange("minScore", e.target.value)}
            className="px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/70 text-sm text-slate-900 outline-none focus:border-[#0066ff] focus:bg-white placeholder:text-slate-400"
          />
        </section>

        {/* Players Grid */}
        {loading ? (
          <div className="py-16 text-center text-sm text-slate-500">
            Loading players...
          </div>
        ) : players.length === 0 ? (
          <div className="py-16 text-center bg-white rounded-2xl border border-dashed border-slate-200 text-sm text-slate-500">
            No players matched your filters.
          </div>
        ) : (
          <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {players.map((player) => (
              <div
                key={player.id}
                className="bg-white rounded-2xl border border-slate-200/80 p-5 flex flex-col justify-between hover:shadow-md transition-shadow"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h2 className="text-base font-bold text-slate-950">{player.name}</h2>
                      <p className="text-xs font-medium text-[#0066ff] mt-0.5">
                        {player.sport} · {player.playingRole}
                      </p>
                    </div>
                    <span className="shrink-0 px-2.5 py-1 rounded-full bg-blue-50 text-[#0066ff] text-xs font-extrabold border border-blue-100">
                      {player.overallScore}/100
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-2 mt-4 text-xs text-slate-600">
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-100">
                      {player.ageGroup}
                    </span>
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-100">
                      <MapPin className="w-3 h-3 text-slate-400" />
                      {player.district}, {player.state}
                    </span>
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-100">
                      <Ruler className="w-3 h-3 text-slate-400" />
                      {player.heightCm} cm
                    </span>
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-100">
                      <Weight className="w-3 h-3 text-slate-400" />
                      {player.weightKg} kg
                    </span>
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-100 flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => handleToggleShortlist(player.id)}
                    className={`flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                      player.isShortlisted
                        ? "bg-indigo-50 border-indigo-200 text-indigo-700"
                        : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    <Bookmark className="w-3.5 h-3.5" />
                    {player.isShortlisted ? "Shortlisted" : "Shortlist"}
                  </button>

                  <button
                    type="button"
                    onClick={() => setSelectedPlayer(player)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-[#0066ff] hover:bg-[#0052cc] text-white text-xs font-semibold border-none transition-colors cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    Invite Trial
                  </button>
                </div>
              </div>
            ))}
          </section>
        )}
      </main>

      {selectedPlayer && (
        <TrialInviteModal
          player={selectedPlayer}
          onClose={() => setSelectedPlayer(null)}
          onSuccess={() => alert(`Trial invite sent to ${selectedPlayer.name}!`)}
        />
      )}
    </div>
  );
}