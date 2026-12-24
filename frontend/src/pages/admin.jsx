import React, { useState } from "react";
import { Link } from "react-router-dom";

const initialCoaches = [
  {
    id: 1,
    name: "Rajesh Verma",
    mobile: "+91 9876543210",
    sport: "Cricket",
    academy: "Nainital Cricket Academy",
    document: "NIS_Cert_Rajesh.pdf",
    status: "pending",
  },
  {
    id: 2,
    name: "Sunita Rawat",
    mobile: "+91 9812345678",
    sport: "Football",
    academy: "Haldwani FC Youth",
    document: "AIFF_License_Sunita.pdf",
    status: "pending",
  },
  {
    id: 3,
    name: "Vikram Singh",
    mobile: "+91 9765432109",
    sport: "Athletics",
    academy: "Dehradun Track Club",
    document: "SAI_ID_Vikram.pdf",
    status: "verified",
  },
];

const initialPlayers = [
  {
    id: 1,
    name: "Amit Kumar",
    sport: "Cricket (Fast Bowler)",
    ageGroup: "U-17",
    location: "Nainital, UK",
    score: 86,
  },
  {
    id: 2,
    name: "Rohan Bisht",
    sport: "Football (Striker)",
    ageGroup: "U-14",
    location: "Almora, UK",
    score: 82,
  },
  {
    id: 3,
    name: "Priya Joshi",
    sport: "Athletics (Sprint)",
    ageGroup: "U-19",
    location: "Dehradun, UK",
    score: 91,
  },
];

const statusBadgeClasses = {
  pending: "bg-amber-100 text-amber-700",
  verified: "bg-green-100 text-green-700",
  rejected: "bg-red-100 text-red-700",
};

export default function Admin() {
  const [activeTab, setActiveTab] = useState("overview");
  const [coaches, setCoaches] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("coachRequests") || "[]");
      return [...saved, ...initialCoaches];
    } catch {
      return initialCoaches;
    }
  });
  const [search, setSearch] = useState("");

  const handleStatusChange = (id, newStatus) => {
    setCoaches((prev) => {
      const updated = prev.map((c) =>
        c.id === id ? { ...c, status: newStatus } : c
      );
      // Sync newly signed-up coach requests back to localStorage
      const savedOnly = updated.filter((c) => c.id > 1000);
      localStorage.setItem("coachRequests", JSON.stringify(savedOnly));
      return updated;
    });

    if (newStatus === "verified") {
      alert("Coach approved! They can now log in.");
    } else if (newStatus === "rejected") {
      alert("Coach application rejected.");
    }
  };

  const handleViewDocument = (coach) => {
    if (!coach.documentData) {
      alert(
        `No preview available for "${coach.document}" (uploaded before preview was enabled, or this is a demo entry).`
      );
      return;
    }

    const newWindow = window.open();
    if (newWindow) {
      newWindow.document.write(
        `<iframe src="${coach.documentData}" style="width:100%;height:100vh;border:none;" title="${coach.document}"></iframe>`
      );
      newWindow.document.title = coach.document;
    } else {
      alert("Please allow pop-ups in your browser to view the document.");
    }
  };

  const pendingCoaches = coaches.filter((c) => c.status === "pending");
  const verifiedCoaches = coaches.filter((c) => c.status === "verified");

  const filteredPlayers = initialPlayers.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.sport.toLowerCase().includes(search.toLowerCase()) ||
      p.location.toLowerCase().includes(search.toLowerCase())
  );

  const filteredCoaches = coaches.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.sport.toLowerCase().includes(search.toLowerCase()) ||
      c.academy.toLowerCase().includes(search.toLowerCase())
  );

  const navBtnClass = (tab) =>
    `w-full text-left px-3.5 py-[11px] rounded-lg border-none text-sm cursor-pointer flex justify-between items-center transition-colors ${
      activeTab === tab
        ? "bg-[#0066ff] text-white font-semibold"
        : "bg-transparent text-slate-300 font-medium hover:bg-white/[0.08] hover:text-white"
    }`;

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-slate-100 font-sans text-slate-900">
      {/* SIDEBAR */}
      <aside className="w-full md:w-[245px] bg-[#0b1120] text-white px-5 py-7 flex flex-col justify-between shrink-0">
        <div>
          <Link
            to="/"
            className="text-xl font-extrabold tracking-[0.6px] text-white no-underline block mb-1.5"
          >
            TALENT<span className="text-blue-500">SCOUT</span>
          </Link>
          <span className="inline-block text-[11px] font-bold text-blue-300 bg-blue-600/25 border border-blue-400/35 px-2.5 py-[3px] rounded-full mb-7">
            Admin Panel
          </span>

          <nav className="flex flex-col gap-2">
            <button
              className={navBtnClass("overview")}
              onClick={() => setActiveTab("overview")}
            >
              Dashboard Overview
            </button>
            <button
              className={navBtnClass("requests")}
              onClick={() => setActiveTab("requests")}
            >
              Coach Requests
              {pendingCoaches.length > 0 && (
                <span className="bg-red-500 text-white text-[11px] font-bold px-[7px] py-0.5 rounded-full">
                  {pendingCoaches.length}
                </span>
              )}
            </button>
            <button
              className={navBtnClass("coaches")}
              onClick={() => setActiveTab("coaches")}
            >
              All Coaches
            </button>
            <button
              className={navBtnClass("players")}
              onClick={() => setActiveTab("players")}
            >
              All Players
            </button>
          </nav>
        </div>

        <Link
          to="/"
          className="mt-6 md:mt-0 text-slate-400 text-[13px] no-underline px-3 py-2.5 rounded-lg border border-white/[0.12] text-center hover:text-white hover:border-white/35 transition-colors"
        >
          ← Back to Home
        </Link>
      </aside>

      {/* MAIN CONTENT */}
      <main className="flex-1 py-[30px] px-5 md:px-9 overflow-x-auto">
        <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-3 mb-[26px]">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900">
              {activeTab === "overview" && "Admin Dashboard"}
              {activeTab === "requests" && "Coach Verification Requests"}
              {activeTab === "coaches" && "All Coaches"}
              {activeTab === "players" && "All Registered Players"}
            </h1>
            <p className="text-[13px] text-slate-500 mt-1">
              Manage coach verifications, players, and platform data.
            </p>
          </div>
          <input
            type="text"
            className="px-3.5 py-[9px] border border-slate-300 rounded-lg text-[13px] w-full md:w-[240px] outline-none bg-white focus:border-[#0066ff]"
            placeholder="Search name, sport, location..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {/* STAT CARDS (Overview tab) */}
        {activeTab === "overview" && (
          <div className="grid grid-cols-[repeat(auto-fit,minmax(190px,1fr))] gap-[18px] mb-7">
            <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-[0_2px_6px_rgba(15,23,42,0.04)]">
              <div className="text-[13px] text-slate-500 font-medium mb-2">
                Total Players
              </div>
              <div className="text-[28px] font-extrabold text-[#0066ff]">
                {initialPlayers.length}
              </div>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-[0_2px_6px_rgba(15,23,42,0.04)]">
              <div className="text-[13px] text-slate-500 font-medium mb-2">
                Verified Coaches
              </div>
              <div className="text-[28px] font-extrabold text-green-600">
                {verifiedCoaches.length}
              </div>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-[0_2px_6px_rgba(15,23,42,0.04)]">
              <div className="text-[13px] text-slate-500 font-medium mb-2">
                Pending Requests
              </div>
              <div className="text-[28px] font-extrabold text-amber-600">
                {pendingCoaches.length}
              </div>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-[0_2px_6px_rgba(15,23,42,0.04)]">
              <div className="text-[13px] text-slate-500 font-medium mb-2">
                Total Coaches
              </div>
              <div className="text-[28px] font-extrabold text-slate-900">
                {coaches.length}
              </div>
            </div>
          </div>
        )}

        {/* PENDING COACH REQUESTS */}
        {(activeTab === "overview" || activeTab === "requests") && (
          <section className="bg-white border border-slate-200 rounded-xl p-[22px] mb-6 shadow-[0_2px_6px_rgba(15,23,42,0.04)] overflow-x-auto">
            <h2 className="text-base font-bold mb-4 text-slate-900">
              Pending Coach Verification Requests
            </h2>
            {pendingCoaches.length === 0 ? (
              <div className="text-center text-slate-500 py-7 text-sm">
                No pending requests right now.
              </div>
            ) : (
              <table className="w-full border-collapse text-[13.5px]">
                <thead>
                  <tr>
                    <th className="text-left px-3 py-[11px] bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
                      Coach Name
                    </th>
                    <th className="text-left px-3 py-[11px] bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
                      Sport
                    </th>
                    <th className="text-left px-3 py-[11px] bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
                      Academy / Org
                    </th>
                    <th className="text-left px-3 py-[11px] bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
                      Document
                    </th>
                    <th className="text-left px-3 py-[11px] bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {pendingCoaches.map((coach) => (
                    <tr
                      key={coach.id}
                      className="border-b border-slate-100 last:border-b-0"
                    >
                      <td className="px-3 py-[13px] text-slate-800">
                        <strong>{coach.name}</strong>
                        <div className="text-xs text-slate-500">
                          {coach.mobile}
                        </div>
                      </td>
                      <td className="px-3 py-[13px] text-slate-800">
                        {coach.sport}
                      </td>
                      <td className="px-3 py-[13px] text-slate-800">
                        {coach.academy}
                      </td>
                      <td className="px-3 py-[13px] text-slate-800">
                        <button
                          className="px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer bg-blue-50 text-[#0066ff] border border-blue-200 hover:bg-blue-100"
                          onClick={() => handleViewDocument(coach)}
                        >
                          View ID / Cert
                        </button>
                      </td>
                      <td className="px-3 py-[13px] text-slate-800">
                        <div className="flex gap-2">
                          <button
                            className="px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer border-none bg-green-600 text-white hover:bg-green-700"
                            onClick={() =>
                              handleStatusChange(coach.id, "verified")
                            }
                          >
                            Verify
                          </button>
                          <button
                            className="px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer border-none bg-red-500 text-white hover:bg-red-600"
                            onClick={() =>
                              handleStatusChange(coach.id, "rejected")
                            }
                          >
                            Reject
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </section>
        )}

        {/* ALL COACHES TABLE */}
        {activeTab === "coaches" && (
          <section className="bg-white border border-slate-200 rounded-xl p-[22px] mb-6 shadow-[0_2px_6px_rgba(15,23,42,0.04)] overflow-x-auto">
            <h2 className="text-base font-bold mb-4 text-slate-900">
              All Coaches Directory
            </h2>
            <table className="w-full border-collapse text-[13.5px]">
              <thead>
                <tr>
                  <th className="text-left px-3 py-[11px] bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
                    Name
                  </th>
                  <th className="text-left px-3 py-[11px] bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
                    Mobile
                  </th>
                  <th className="text-left px-3 py-[11px] bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
                    Sport
                  </th>
                  <th className="text-left px-3 py-[11px] bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
                    Academy
                  </th>
                  <th className="text-left px-3 py-[11px] bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredCoaches.map((coach) => (
                  <tr
                    key={coach.id}
                    className="border-b border-slate-100 last:border-b-0"
                  >
                    <td className="px-3 py-[13px] text-slate-800">
                      <strong>{coach.name}</strong>
                    </td>
                    <td className="px-3 py-[13px] text-slate-800">
                      {coach.mobile}
                    </td>
                    <td className="px-3 py-[13px] text-slate-800">
                      {coach.sport}
                    </td>
                    <td className="px-3 py-[13px] text-slate-800">
                      {coach.academy}
                    </td>
                    <td className="px-3 py-[13px] text-slate-800">
                      <span
                        className={`inline-block px-2.5 py-1 rounded-full text-[11.5px] font-semibold ${
                          statusBadgeClasses[coach.status] || ""
                        }`}
                      >
                        {coach.status.toUpperCase()}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )}

        {/* ALL PLAYERS TABLE */}
        {(activeTab === "overview" || activeTab === "players") && (
          <section className="bg-white border border-slate-200 rounded-xl p-[22px] mb-6 shadow-[0_2px_6px_rgba(15,23,42,0.04)] overflow-x-auto">
            <h2 className="text-base font-bold mb-4 text-slate-900">
              Registered Players
            </h2>
            <table className="w-full border-collapse text-[13.5px]">
              <thead>
                <tr>
                  <th className="text-left px-3 py-[11px] bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
                    Player Name
                  </th>
                  <th className="text-left px-3 py-[11px] bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
                    Sport &amp; Role
                  </th>
                  <th className="text-left px-3 py-[11px] bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
                    Age Group
                  </th>
                  <th className="text-left px-3 py-[11px] bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
                    Location
                  </th>
                  <th className="text-left px-3 py-[11px] bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
                    Talent Score
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredPlayers.map((player) => (
                  <tr
                    key={player.id}
                    className="border-b border-slate-100 last:border-b-0"
                  >
                    <td className="px-3 py-[13px] text-slate-800">
                      <strong>{player.name}</strong>
                    </td>
                    <td className="px-3 py-[13px] text-slate-800">
                      {player.sport}
                    </td>
                    <td className="px-3 py-[13px] text-slate-800">
                      {player.ageGroup}
                    </td>
                    <td className="px-3 py-[13px] text-slate-800">
                      {player.location}
                    </td>
                    <td className="px-3 py-[13px] text-slate-800">
                      <span className="inline-block px-2.5 py-1 rounded-full text-[11.5px] font-semibold bg-green-100 text-green-700">
                        {player.score} / 100
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )}
      </main>
    </div>
  );
}