import React, { useState } from "react";
import { Link } from "react-router-dom";
import "./Admin.css";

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

export default function Admin() {
  const [activeTab, setActiveTab] = useState("overview");
  const [coaches, setCoaches] = useState(initialCoaches);
  const [search, setSearch] = useState("");

  const handleStatusChange = (id, newStatus) => {
    setCoaches((prev) =>
      prev.map((c) => (c.id === id ? { ...c, status: newStatus } : c))
    );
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

  return (
    <div className="admin-layout">
      {/* SIDEBAR */}
      <aside className="admin-sidebar">
        <div>
          <Link to="/" className="admin-brand">
            TALENT<span>SCOUT</span>
          </Link>
          <span className="admin-role-tag">Admin Panel</span>

          <nav className="admin-nav">
            <button
              className={`admin-nav-btn ${activeTab === "overview" ? "active" : ""}`}
              onClick={() => setActiveTab("overview")}
            >
              Dashboard Overview
            </button>
            <button
              className={`admin-nav-btn ${activeTab === "requests" ? "active" : ""}`}
              onClick={() => setActiveTab("requests")}
            >
              Coach Requests
              {pendingCoaches.length > 0 && (
                <span className="nav-count">{pendingCoaches.length}</span>
              )}
            </button>
            <button
              className={`admin-nav-btn ${activeTab === "coaches" ? "active" : ""}`}
              onClick={() => setActiveTab("coaches")}
            >
              All Coaches
            </button>
            <button
              className={`admin-nav-btn ${activeTab === "players" ? "active" : ""}`}
              onClick={() => setActiveTab("players")}
            >
              All Players
            </button>
          </nav>
        </div>

        <Link to="/" className="admin-back-link">
          ← Back to Home
        </Link>
      </aside>

      {/* MAIN CONTENT */}
      <main className="admin-main">
        <div className="admin-header">
          <div>
            <h1>
              {activeTab === "overview" && "Admin Dashboard"}
              {activeTab === "requests" && "Coach Verification Requests"}
              {activeTab === "coaches" && "All Coaches"}
              {activeTab === "players" && "All Registered Players"}
            </h1>
            <p>Manage coach verifications, players, and platform data.</p>
          </div>
          <input
            type="text"
            className="admin-search"
            placeholder="Search name, sport, location..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {/* STAT CARDS (Overview tab) */}
        {activeTab === "overview" && (
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-label">Total Players</div>
              <div className="stat-value blue">{initialPlayers.length}</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Verified Coaches</div>
              <div className="stat-value green">{verifiedCoaches.length}</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Pending Requests</div>
              <div className="stat-value amber">{pendingCoaches.length}</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Total Coaches</div>
              <div className="stat-value">{coaches.length}</div>
            </div>
          </div>
        )}

        {/* PENDING COACH REQUESTS */}
        {(activeTab === "overview" || activeTab === "requests") && (
          <section className="admin-panel">
            <h2 className="panel-title">Pending Coach Verification Requests</h2>
            {pendingCoaches.length === 0 ? (
              <div className="empty-state">No pending requests right now.</div>
            ) : (
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Coach Name</th>
                    <th>Sport</th>
                    <th>Academy / Org</th>
                    <th>Document</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {pendingCoaches.map((coach) => (
                    <tr key={coach.id}>
                      <td>
                        <strong>{coach.name}</strong>
                        <div style={{ fontSize: 12, color: "#64748b" }}>
                          {coach.mobile}
                        </div>
                      </td>
                      <td>{coach.sport}</td>
                      <td>{coach.academy}</td>
                      <td>
                        <button
                          className="btn-view"
                          onClick={() =>
                            alert(`Viewing document: ${coach.document}`)
                          }
                        >
                          View ID / Cert
                        </button>
                      </td>
                      <td>
                        <div className="action-group">
                          <button
                            className="btn-approve"
                            onClick={() => handleStatusChange(coach.id, "verified")}
                          >
                            Verify
                          </button>
                          <button
                            className="btn-reject"
                            onClick={() => handleStatusChange(coach.id, "rejected")}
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
          <section className="admin-panel">
            <h2 className="panel-title">All Coaches Directory</h2>
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Mobile</th>
                  <th>Sport</th>
                  <th>Academy</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredCoaches.map((coach) => (
                  <tr key={coach.id}>
                    <td><strong>{coach.name}</strong></td>
                    <td>{coach.mobile}</td>
                    <td>{coach.sport}</td>
                    <td>{coach.academy}</td>
                    <td>
                      <span className={`status-badge ${coach.status}`}>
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
          <section className="admin-panel">
            <h2 className="panel-title">Registered Players</h2>
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Player Name</th>
                  <th>Sport &amp; Role</th>
                  <th>Age Group</th>
                  <th>Location</th>
                  <th>Talent Score</th>
                </tr>
              </thead>
              <tbody>
                {filteredPlayers.map((player) => (
                  <tr key={player.id}>
                    <td><strong>{player.name}</strong></td>
                    <td>{player.sport}</td>
                    <td>{player.ageGroup}</td>
                    <td>{player.location}</td>
                    <td>
                      <span className="status-badge verified">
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