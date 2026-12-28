import React, { useEffect, useState } from "react";
import CoachNavbar from "../../coach/CoachNavbar";
import TrialInviteModal from "../../coach/TrialInviteModal";
import { Trash2, Send, Save, MapPin } from "lucide-react";

const API_BASE = "http://localhost:5001";

export default function Shortlisted() {
  const [items, setItems] = useState([]);
  const [notes, setNotes] = useState({});
  const [loading, setLoading] = useState(true);
  const [selectedPlayer, setSelectedPlayer] = useState(null);

  const loadShortlist = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${API_BASE}/api/coach/shortlist`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        const list = data.shortlist || [];
        setItems(list);
        const noteMap = {};
        list.forEach((item) => {
          noteMap[item.playerId] = item.note || "";
        });
        setNotes(noteMap);
      }
    } catch (err) {
      console.error("Load shortlist error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadShortlist();
  }, []);

  const handleSaveNote = async (playerId) => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${API_BASE}/api/coach/shortlist/${playerId}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ note: notes[playerId] || "" }),
      });
      if (res.ok) {
        alert("Note saved!");
      }
    } catch (err) {
      console.error("Save note error:", err);
    }
  };

  const handleRemove = async (playerId) => {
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
        setItems((prev) => prev.filter((item) => item.playerId !== playerId));
      }
    } catch (err) {
      console.error("Remove shortlist error:", err);
    }
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 font-sans">
      <CoachNavbar />

      <main className="max-w-[1320px] mx-auto px-6 py-8">
        <section className="mb-6">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-950 tracking-tight">
            Shortlisted Athletes
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Add scouting notes and invite your top prospects for trials.
          </p>
        </section>

        {loading ? (
          <div className="py-16 text-center text-sm text-slate-500">
            Loading shortlisted players...
          </div>
        ) : items.length === 0 ? (
          <div className="py-16 text-center bg-white rounded-2xl border border-dashed border-slate-200 text-sm text-slate-500">
            You have not shortlisted any players yet.
          </div>
        ) : (
          <div className="space-y-4">
            {items.map((item) => (
              <div
                key={item.shortlistId}
                className="bg-white rounded-2xl border border-slate-200/80 p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-5"
              >
                <div className="min-w-0 lg:w-1/3">
                  <div className="flex items-center gap-2.5">
                    <h2 className="text-base font-bold text-slate-950">{item.name}</h2>
                    <span className="px-2 py-0.5 rounded-full bg-blue-50 text-[#0066ff] text-xs font-bold">
                      {item.overallScore}/100
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    {item.sport} · {item.playingRole} · {item.ageGroup}
                  </p>
                  <p className="inline-flex items-center gap-1 text-xs text-slate-500 mt-1">
                    <MapPin className="w-3 h-3 text-slate-400" />
                    {item.district}, {item.state}
                  </p>
                </div>

                {/* Personal Note */}
                <div className="flex-1 flex items-center gap-2">
                  <input
                    type="text"
                    placeholder="Add personal scouting note..."
                    value={notes[item.playerId] || ""}
                    onChange={(e) =>
                      setNotes((prev) => ({ ...prev, [item.playerId]: e.target.value }))
                    }
                    className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/70 text-sm outline-none focus:border-[#0066ff] focus:bg-white"
                  />
                  <button
                    type="button"
                    onClick={() => handleSaveNote(item.playerId)}
                    title="Save note"
                    className="inline-flex items-center gap-1 px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold cursor-pointer"
                  >
                    <Save className="w-3.5 h-3.5" />
                    Save
                  </button>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setSelectedPlayer(item)}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0066ff] hover:bg-[#0052cc] text-white text-xs font-semibold border-none cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    Invite Trial
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRemove(item.playerId)}
                    title="Remove from shortlist"
                    className="p-2.5 rounded-xl border border-red-200 bg-red-50 hover:bg-red-100 text-red-600 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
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