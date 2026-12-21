import React, { useState } from "react";
import { Link } from "react-router-dom";
import "./Auth.css";

export default function Signup() {
  const [role, setRole] = useState("player");
  const [formData, setFormData] = useState({
    fullName: "",
    mobile: "",
    sport: "",
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const payload = { ...formData, role };
    console.log("Signup Submitted:", payload);
    alert(
      `Account created for ${formData.fullName} as ${
        role === "player" ? "Player (Athlete)" : "Coach / Scout"
      }!`
    );
  };

  return (
    <div className="auth-container">
      {/* LEFT PANEL */}
      <div className="auth-left">
        <div>
          <Link to="/" className="brand-logo">
            TALENT<span>SCOUT</span>
          </Link>

          <div className="hero-content">
           
            <h1 className="hero-title">
              Discover &amp; showcase your sports talent.
            </h1>
            <p className="hero-subtitle">
              India&apos;s grassroots platform connecting rural athletes directly
              with coaches and academies.
            </p>

            <ul className="hero-features">
              <li>
                <span className="check-icon">✓</span> AI Fitness &amp; Form Assessment
              </li>
              <li>
                <span className="check-icon">✓</span> Live Anti-Cheat Camera Verification
              </li>
              <li>
                <span className="check-icon">✓</span> Verified Talent Passport &amp; District Rank
              </li>
              <li>
                <span className="check-icon">✓</span> Direct Trial Invites from Certified Coaches
              </li>
            </ul>
          </div>
        </div>

        <div className="hero-cards">
          <div className="card-wrap left">
            <img src="/sport-1.png" alt="Cricket athlete" />
            <span className="card-label">U-17 CRICKET</span>
          </div>
          <div className="card-wrap center">
            <img src="/sport-2.png" alt="Football athlete" />
            <span className="card-label">U-14 FOOTBALL</span>
          </div>
          <div className="card-wrap right">
            <img src="/sport-3.png" alt="Athletics runner" />
            <span className="card-label">ATHLETICS</span>
          </div>
        </div>
      </div>

      {/* RIGHT PANEL */}
      <div className="auth-right">
        <div className="auth-form-wrapper">
          <h2 className="form-heading">Create your free account</h2>
          <p className="form-subheading">Start your assessment and get scouted</p>

          <div className="role-toggle">
            <button
              type="button"
              className={`role-btn ${role === "player" ? "active" : ""}`}
              onClick={() => setRole("player")}
            >
              Player (Athlete)
            </button>
            <button
              type="button"
              className={`role-btn ${role === "coach" ? "active" : ""}`}
              onClick={() => setRole("coach")}
            >
              Coach / Scout
            </button>
          </div>

          <button
            type="button"
            className="google-btn"
            onClick={() => alert("Google Sign-In coming soon!")}
          >
            <svg width="18" height="18" viewBox="0 0 48 48">
              <path
                fill="#EA4335"
                d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
              />
              <path
                fill="#4285F4"
                d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
              />
              <path
                fill="#FBBC05"
                d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
              />
              <path
                fill="#34A853"
                d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
              />
            </svg>
            Continue with Google
          </button>

          <div className="divider">
            <span>or register with details</span>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="fullName">Full Name</label>
              <div className="input-box">
                <input
                  id="fullName"
                  name="fullName"
                  type="text"
                  placeholder="Enter your full name"
                  value={formData.fullName}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="mobile">Mobile Number</label>
              <div className="input-box">
                <span className="country-code">+91</span>
                <input
                  id="mobile"
                  name="mobile"
                  type="tel"
                  placeholder="Enter mobile number (for scout contact)"
                  value={formData.mobile}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="sport">
                {role === "player" ? "Preferred Sport" : "Primary Sport / Discipline"}
              </label>
              <div className="input-box">
                <select
                  id="sport"
                  name="sport"
                  value={formData.sport}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select Sport (Cricket, Football, Athletics...)</option>
                  <option value="Cricket">Cricket</option>
                  <option value="Football">Football</option>
                  <option value="Athletics">Athletics</option>
                  <option value="Kabaddi">Kabaddi</option>
                  <option value="Badminton">Badminton</option>
                  <option value="Hockey">Hockey</option>
                </select>
              </div>
            </div>

            <div className="verify-box">
              <div className="verify-left">
                <span className="verify-check">✓</span>
                <span>Standard verification</span>
              </div>
              <span className="verify-brand">PROTECTED</span>
            </div>

            <button type="submit" className="submit-btn">
              {role === "player" ? "Create Player Account →" : "Create Coach Account →"}
            </button>
          </form>

          <p className="terms-text">
            Already have an account?{" "}
            <Link to="/login" className="switch-link">
              Sign In
            </Link>
          </p>
          <p className="terms-text">
            By creating an account, you agree to our{" "}
            <a href="#terms">Terms</a> &amp; <a href="#privacy">Privacy Policy</a>.
          </p>
        </div>
      </div>
    </div>
  );
}