import React, { useState } from "react";
import { X, Calendar, MapPin, MessageSquare, Send } from "lucide-react";

const API_BASE = "http://localhost:5001";

export default function TrialInviteModal({ player, onClose, onSuccess }) {
  const [trialDate, setTrialDate] = useState("");
  const [venue, setVenue] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (!player) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${API_BASE}/api/coach/invites`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          playerId: player.id || player.playerId,
          trialDate,
          venue,
          message,
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Failed to send trial invite");
        setLoading(false);
        return;
      }

      onSuccess?.(data.invite);
      onClose();
    } catch (err) {
      console.error("Invite error:", err);
      setError("Server se connect nahi ho paya.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 backdrop-blur-xs px-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-xl p-6 relative">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer bg-transparent border-none"
        >
          <X className="w-4 h-4" />
        </button>

        <h3 className="text-lg font-bold text-slate-950">Send Trial Invite</h3>
        <p className="text-xs text-slate-500 mt-1">
          Inviting <strong className="text-slate-800">{player.name}</strong> ({player.sport} · {player.playingRole})
        </p>

        {error && (
          <div className="mt-4 px-3.5 py-2.5 rounded-lg bg-red-50 border border-red-200 text-red-600 text-xs font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Trial Date
            </label>
            <div className="flex items-center border border-slate-300 rounded-xl px-3 focus-within:border-[#0066ff] focus-within:ring-2 focus-within:ring-blue-100">
              <Calendar className="w-4 h-4 text-slate-400 mr-2" />
              <input
                type="date"
                value={trialDate}
                onChange={(e) => setTrialDate(e.target.value)}
                required
                className="w-full py-2.5 text-sm outline-none bg-transparent text-slate-900"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Venue / Academy Address
            </label>
            <div className="flex items-center border border-slate-300 rounded-xl px-3 focus-within:border-[#0066ff] focus-within:ring-2 focus-within:ring-blue-100">
              <MapPin className="w-4 h-4 text-slate-400 mr-2" />
              <input
                type="text"
                placeholder="e.g. Haldwani Stadium, Ground 2"
                value={venue}
                onChange={(e) => setVenue(e.target.value)}
                required
                className="w-full py-2.5 text-sm outline-none bg-transparent text-slate-900 placeholder:text-slate-400"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Message / Instructions (Optional)
            </label>
            <div className="flex items-start border border-slate-300 rounded-xl px-3 py-2 focus-within:border-[#0066ff] focus-within:ring-2 focus-within:ring-blue-100">
              <MessageSquare className="w-4 h-4 text-slate-400 mr-2 mt-1" />
              <textarea
                rows={3}
                placeholder="Bring kit and report 15 minutes early."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full text-sm outline-none bg-transparent text-slate-900 resize-none placeholder:text-slate-400"
              />
            </div>
          </div>

          <div className="pt-2 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#0066ff] hover:bg-[#0052cc] text-white text-xs font-semibold border-none cursor-pointer disabled:opacity-60"
            >
              <Send className="w-3.5 h-3.5" />
              {loading ? "Sending..." : "Send Invite"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}