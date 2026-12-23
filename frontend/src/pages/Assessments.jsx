import React, { useState } from "react";
import PlayerNavbar from "../components/PlayerNavbar";

const ASSESSMENTS_DATA = [
  {
    id: 1,
    name: "Shooting Accuracy Drill",
    type: "Match Footage",
    date: "20 Dec 2026",
    aiScore: 87,
    motionQuality: 85,
    status: "Verified",
  },
  {
    id: 2,
    name: "30m Sprint & Acceleration",
    type: "Timed Trial",
    date: "14 Dec 2026",
    aiScore: 84,
    motionQuality: 82,
    status: "Verified",
  },
  {
    id: 3,
    name: "Agility & Dribbling Test",
    type: "Guided Drill",
    date: "08 Dec 2026",
    aiScore: 81,
    motionQuality: 79,
    status: "Pending",
  },
];

export default function Assessments() {
  const [filter, setFilter] = useState("All");

  const filtered = ASSESSMENTS_DATA.filter((item) =>
    filter === "All" ? true : item.status === filter
  );

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 font-sans">
      <PlayerNavbar />

      <main className="max-w-[1320px] mx-auto px-6 py-8">
        {/* Header Card */}
        <section className="bg-white rounded-2xl border border-slate-200/80 p-7 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5 mb-6">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Assessments
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              View all your uploaded video tests, AI scores, and form evaluations.
            </p>
          </div>
          <div className="flex flex-col sm:items-end gap-1.5">
            <button
              type="button"
              onClick={() => alert("Video upload modal coming next!")}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0066ff] hover:bg-[#0052cc] text-white text-sm font-semibold shadow-sm transition-colors cursor-pointer border-none"
            >
              <span>↑ Upload Video &amp; Start Test →</span>
            </button>
            <span className="text-[11px] text-slate-400">
              Supports MP4, MOV · Instant AI Form Analysis
            </span>
          </div>
        </section>

        {/* Summary KPI Strip */}
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 flex items-center gap-4">
            <div className="w-11 h-11 rounded-xl bg-blue-50 text-[#0066ff] flex items-center justify-center font-bold">
              84
            </div>
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Average AI Score
              </div>
              <div className="text-xl font-extrabold text-slate-900">
                84 <span className="text-xs font-medium text-slate-400">/100</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 flex items-center gap-4">
            <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
              ✓
            </div>
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Verified Tests
              </div>
              <div className="text-xl font-extrabold text-slate-900">2</div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 flex items-center gap-4">
            <div className="w-11 h-11 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
              •••
            </div>
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Pending Review
              </div>
              <div className="text-xl font-extrabold text-slate-900">1</div>
            </div>
          </div>
        </section>

        {/* Assessments Table Card */}
        <section className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                All Assessments
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Filter and inspect your latest video evaluations
              </p>
            </div>

            <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-lg">
              {["All", "Verified", "Pending"].map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setFilter(tab)}
                  className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer border-none ${
                    filter === tab
                      ? "bg-white text-slate-900 shadow-xs"
                      : "bg-transparent text-slate-500 hover:text-slate-900"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[640px]">
              <thead>
                <tr className="bg-slate-50/70 text-[11px] font-bold uppercase tracking-wider text-slate-400 border-b border-slate-100">
                  <th className="py-3.5 px-6">Assessment</th>
                  <th className="py-3.5 px-4">Date Completed</th>
                  <th className="py-3.5 px-4">AI Score</th>
                  <th className="py-3.5 px-4">Motion Quality</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-6 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filtered.map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-slate-50/60 transition-colors"
                  >
                    <td className="py-4 px-6">
                      <div className="font-semibold text-slate-900">
                        {item.name}
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5">
                        {item.type}
                      </div>
                    </td>
                    <td className="py-4 px-4 text-xs text-slate-600">
                      {item.date}
                    </td>
                    <td className="py-4 px-4 font-extrabold text-slate-900 tabular-nums">
                      {item.aiScore}
                      <span className="text-xs font-normal text-slate-400">
                        /100
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-2.5">
                        <div className="w-20 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-[#0066ff] rounded-full"
                            style={{ width: `${item.motionQuality}%` }}
                          />
                        </div>
                        <span className="text-xs font-semibold text-slate-700 tabular-nums">
                          {item.motionQuality}%
                        </span>
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                          item.status === "Verified"
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                            : "bg-amber-50 text-amber-700 border-amber-200"
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            item.status === "Verified"
                              ? "bg-emerald-500"
                              : "bg-amber-500"
                          }`}
                        />
                        {item.status}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-right">
                      <button
                        type="button"
                        onClick={() =>
                          alert(`Opening AI report for ${item.name}`)
                        }
                        className="px-3.5 py-1.5 rounded-lg bg-blue-50 hover:bg-[#0066ff] text-[#0066ff] hover:text-white border border-blue-200 hover:border-[#0066ff] text-xs font-semibold transition-all cursor-pointer"
                      >
                        View Report
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}