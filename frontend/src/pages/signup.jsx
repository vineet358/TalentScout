import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

const API_BASE = "http://localhost:5001/api/auth";

export default function Signup() {
  const navigate = useNavigate();
  const [role, setRole] = useState("player");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [coachSubmitted, setCoachSubmitted] = useState(false);
  const [documentFile, setDocumentFile] = useState(null);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    academyName: "",
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError("");
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setDocumentFile(file);
      setError("");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    // Compulsory document check for Coach
    if (role === "coach" && !documentFile) {
      setError("Please upload your ID card, academy proof, or coaching certificate.");
      return;
    }

    setLoading(true);
    try {
      if (role === "player") {
        // Normal Player Signup (JSON)
        const res = await fetch(`${API_BASE}/signup`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: formData.name,
            email: formData.email,
            phone: formData.phone,
            password: formData.password,
          }),
        });

        const data = await res.json();
        if (!res.ok) {
          setError(data.error || data.message || "Signup failed. Please try again.");
          return;
        }

        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify(data.user));
        navigate("/onboarding");
      } else {
        // Coach Signup: Convert uploaded file to Base64 so Admin can open/view it
        const fileDataUrl = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result);
          reader.onerror = reject;
          reader.readAsDataURL(documentFile);
        });

        const newCoachRequest = {
          id: Date.now(),
          name: formData.name,
          email: formData.email.toLowerCase(),
          mobile: formData.phone,
          password: formData.password,
          academy: formData.academyName,
          sport: "General",
          document: documentFile.name,
          documentData: fileDataUrl, // actual file content for preview
          status: "pending",
        };

        const existingRequests = JSON.parse(
          localStorage.getItem("coachRequests") || "[]"
        );
        localStorage.setItem(
          "coachRequests",
          JSON.stringify([newCoachRequest, ...existingRequests])
        );

        // Also send FormData to backend API (when ready)
        try {
          const payload = new FormData();
          payload.append("name", formData.name);
          payload.append("email", formData.email);
          payload.append("phone", formData.phone);
          payload.append("password", formData.password);
          payload.append("academyName", formData.academyName);
          payload.append("role", "COACH");
          payload.append("document", documentFile);

          await fetch(`${API_BASE}/coach/signup`, {
            method: "POST",
            body: payload, // Do NOT set Content-Type manually for FormData
          });
        } catch (apiErr) {
          console.log(
            "Backend coach signup API not ready yet, saved locally for review."
          );
        }

        setCoachSubmitted(true);
      }
    } catch (err) {
      console.error("Signup Error:", err);
      setError("Unable to connect to the server. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col lg:flex-row min-h-screen w-full font-sans text-slate-900 bg-slate-50">
      {/* LEFT PANEL */}
      <div
        className="flex-[1.05] bg-[#070d1a] text-white px-6 py-7 lg:px-[52px] lg:py-9 flex flex-col justify-between relative overflow-hidden"
        style={{
          backgroundImage: `
            radial-gradient(circle at 20% 15%, rgba(56, 189, 248, 0.35) 0%, transparent 45%),
            radial-gradient(circle at 80% 70%, rgba(37, 99, 235, 0.38) 0%, transparent 48%),
            radial-gradient(circle at 50% 95%, rgba(14, 165, 233, 0.25) 0%, transparent 40%),
            linear-gradient(rgba(96, 165, 250, 0.16) 1px, transparent 1px),
            linear-gradient(90deg, rgba(96, 165, 250, 0.16) 1px, transparent 1px)
          `,
          backgroundSize: "100% 100%, 100% 100%, 100% 100%, 34px 34px, 34px 34px",
        }}
      >
        <div>
          <Link
            to="/"
            className="text-xl font-extrabold tracking-[0.6px] text-white no-underline inline-block"
          >
            TALENT<span className="text-blue-500">SCOUT</span>
          </Link>

          <div className="mt-7 max-w-[460px]">
            <h1 className="text-[30px] lg:text-[40px] leading-[1.15] font-extrabold mb-4">
              Discover &amp; showcase your sports talent.
            </h1>
            <p className="text-[15px] leading-[1.55] text-slate-400 mb-[26px]">
              Connect with verified coaches, scouts, and top academies to accelerate your sports career.
            </p>

            <ul className="list-none flex flex-col gap-[11px]">
              <li className="flex items-center gap-2.5 text-sm text-slate-300">
                <span className="text-sky-400 font-bold">✓</span> AI Fitness &amp; Form Assessment
              </li>
              <li className="flex items-center gap-2.5 text-sm text-slate-300">
                <span className="text-sky-400 font-bold">✓</span> Live Anti-Cheat Camera Verification
              </li>
              <li className="flex items-center gap-2.5 text-sm text-slate-300">
                <span className="text-sky-400 font-bold">✓</span> Verified Talent Passport &amp; District Rank
              </li>
              <li className="flex items-center gap-2.5 text-sm text-slate-300">
                <span className="text-sky-400 font-bold">✓</span> Direct Trial Invites from Certified Coaches
              </li>
            </ul>
          </div>
        </div>

        {/* Angled Athlete Photo Cards */}
        <div className="hidden lg:flex items-end justify-center mt-8 pb-2">
          <div className="relative w-[140px] h-[190px] rounded-2xl overflow-hidden border-2 border-white/90 shadow-[0_22px_35px_rgba(0,0,0,0.55)] bg-gradient-to-br from-blue-900 to-slate-900 -rotate-7 translate-x-[22px] translate-y-[10px] z-[1]">
            <img src="/sport-1.png" alt="Cricket athlete" className="w-full h-full object-cover block" />
            <span className="absolute bottom-2.5 left-2.5 bg-slate-900/85 backdrop-blur-xs text-white px-2 py-[3px] rounded-md text-[10px] font-bold border border-white/15">
              U-17 CRICKET
            </span>
          </div>
          <div className="relative w-[162px] h-[214px] rounded-2xl overflow-hidden border-2 border-blue-300 shadow-[0_22px_35px_rgba(0,0,0,0.55),0_0_28px_rgba(56,189,248,0.45)] bg-gradient-to-br from-blue-900 to-slate-900 -translate-y-1.5 z-[3]">
            <img src="/sport-2.png" alt="Football athlete" className="w-full h-full object-cover block" />
            <span className="absolute bottom-2.5 left-2.5 bg-slate-900/85 backdrop-blur-xs text-white px-2 py-[3px] rounded-md text-[10px] font-bold border border-white/15">
              U-14 FOOTBALL
            </span>
          </div>
          <div className="relative w-[140px] h-[190px] rounded-2xl overflow-hidden border-2 border-white/90 shadow-[0_22px_35px_rgba(0,0,0,0.55)] bg-gradient-to-br from-blue-900 to-slate-900 rotate-7 -translate-x-[22px] translate-y-[12px] z-[2]">
            <img src="/sport-3.png" alt="Athletics runner" className="w-full h-full object-cover block" />
            <span className="absolute bottom-2.5 left-2.5 bg-slate-900/85 backdrop-blur-xs text-white px-2 py-[3px] rounded-md text-[10px] font-bold border border-white/15">
              ATHLETICS
            </span>
          </div>
        </div>
      </div>

      {/* RIGHT PANEL */}
      <div className="flex-1 bg-white p-6 lg:px-12 lg:py-7 flex flex-col">
        <div className="w-full max-w-[420px] m-auto py-5">
          {coachSubmitted ? (
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-7 text-center">
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-amber-100 text-amber-600 text-xl font-bold">
                ⏳
              </div>
              <h2 className="text-xl font-extrabold text-slate-900 mb-2">
                Your account is under review
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                Thank you for submitting your coaching details and verification document.
                Once reviewed and approved by our admin team, we&apos;ll send an email to{" "}
                <strong>{formData.email}</strong> letting you know you can log in.
              </p>
              <Link
                to="/"
                className="inline-block mt-6 px-5 py-2.5 rounded-lg bg-[#0066ff] text-white text-sm font-semibold no-underline hover:bg-[#0052cc]"
              >
                Back to Home
              </Link>
            </div>
          ) : (
            <>
              <h2 className="text-[26px] font-extrabold text-center text-slate-900 mb-1.5">
                Create your account
              </h2>
              <p className="text-sm text-slate-500 text-center mb-[22px]">
                {role === "player"
                  ? "Start your assessment and get scouted"
                  : "Submit your academy proof for admin verification"}
              </p>

              {/* Role Toggle */}
              <div className="flex bg-slate-100 p-1 rounded-lg mb-5">
                <button
                  type="button"
                  className={`flex-1 py-2.5 px-3 border-none rounded-md text-[13px] font-semibold cursor-pointer transition-all duration-200 ${
                    role === "player"
                      ? "bg-[#0066ff] text-white shadow-[0_2px_6px_rgba(0,102,255,0.25)]"
                      : "bg-transparent text-slate-700"
                  }`}
                  onClick={() => {
                    setRole("player");
                    setError("");
                  }}
                >
                  Player (Athlete)
                </button>
                <button
                  type="button"
                  className={`flex-1 py-2.5 px-3 border-none rounded-md text-[13px] font-semibold cursor-pointer transition-all duration-200 ${
                    role === "coach"
                      ? "bg-[#0066ff] text-white shadow-[0_2px_6px_rgba(0,102,255,0.25)]"
                      : "bg-transparent text-slate-700"
                  }`}
                  onClick={() => {
                    setRole("coach");
                    setError("");
                  }}
                >
                  Coach / Scout
                </button>
              </div>

              {error && (
                <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit}>
                <div className="mb-3.5">
                  <label htmlFor="name" className="block text-[13px] font-semibold text-slate-800 mb-1.5">
                    Full Name
                  </label>
                  <div className="flex items-center border border-slate-300 rounded-lg px-3 bg-white focus-within:border-[#0066ff]">
                    <input
                      id="name"
                      name="name"
                      type="text"
                      placeholder="Enter your full name"
                      value={formData.name}
                      onChange={handleChange}
                      required
                      className="w-full border-none outline-none py-[10px] text-sm text-slate-900 bg-transparent"
                    />
                  </div>
                </div>

                <div className="mb-3.5">
                  <label htmlFor="email" className="block text-[13px] font-semibold text-slate-800 mb-1.5">
                    Email Address
                  </label>
                  <div className="flex items-center border border-slate-300 rounded-lg px-3 bg-white focus-within:border-[#0066ff]">
                    <input
                      id="email"
                      name="email"
                      type="email"
                      placeholder="Enter your email address"
                      value={formData.email}
                      onChange={handleChange}
                      required
                      className="w-full border-none outline-none py-[10px] text-sm text-slate-900 bg-transparent"
                    />
                  </div>
                </div>

                <div className="mb-3.5">
                  <label htmlFor="phone" className="block text-[13px] font-semibold text-slate-800 mb-1.5">
                    Mobile Number
                  </label>
                  <div className="flex items-center border border-slate-300 rounded-lg px-3 bg-white focus-within:border-[#0066ff]">
                    <span className="text-[13px] font-semibold text-slate-700 pr-2.5 mr-2.5 border-r border-slate-200">
                      +91
                    </span>
                    <input
                      id="phone"
                      name="phone"
                      type="tel"
                      placeholder="Enter mobile number"
                      value={formData.phone}
                      onChange={handleChange}
                      required
                      className="w-full border-none outline-none py-[10px] text-sm text-slate-900 bg-transparent"
                    />
                  </div>
                </div>

                {role === "coach" && (
                  <>
                    <div className="mb-3.5">
                      <label htmlFor="academyName" className="block text-[13px] font-semibold text-slate-800 mb-1.5">
                        Academy / Organization Name
                      </label>
                      <div className="flex items-center border border-slate-300 rounded-lg px-3 bg-white focus-within:border-[#0066ff]">
                        <input
                          id="academyName"
                          name="academyName"
                          type="text"
                          placeholder="e.g. Nainital Cricket Academy"
                          value={formData.academyName}
                          onChange={handleChange}
                          required
                          className="w-full border-none outline-none py-[10px] text-sm text-slate-900 bg-transparent"
                        />
                      </div>
                    </div>

                    <div className="mb-3.5">
                      <label htmlFor="document" className="block text-[13px] font-semibold text-slate-800 mb-1.5">
                        ID Card / License / Certificate <span className="text-red-500">*</span>
                      </label>
                      <label
                        htmlFor="document"
                        className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-slate-300 bg-slate-50 px-4 py-3.5 text-center cursor-pointer hover:border-[#0066ff] transition-colors"
                      >
                        <span className="text-xs font-semibold text-slate-700">
                          {documentFile
                            ? `Selected: ${documentFile.name}`
                            : "Click to upload PDF, JPG, or PNG"}
                        </span>
                        <span className="text-[11px] text-slate-400 mt-0.5">
                          Compulsory for manual admin verification
                        </span>
                        <input
                          id="document"
                          type="file"
                          accept=".pdf,.jpg,.jpeg,.png"
                          onChange={handleFileChange}
                          required
                          className="hidden"
                        />
                      </label>
                    </div>
                  </>
                )}

                <div className="mb-4">
                  <label htmlFor="password" className="block text-[13px] font-semibold text-slate-800 mb-1.5">
                    Password
                  </label>
                  <div className="flex items-center border border-slate-300 rounded-lg px-3 bg-white focus-within:border-[#0066ff]">
                    <input
                      id="password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      placeholder="Create a password"
                      value={formData.password}
                      onChange={handleChange}
                      required
                      className="w-full border-none outline-none py-[10px] text-sm text-slate-900 bg-transparent"
                    />
                    <button
                      type="button"
                      className="bg-transparent border-none cursor-pointer text-slate-500 text-xs font-semibold pl-2"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? "Hide" : "Show"}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 px-4 bg-[#0066ff] text-white border-none rounded-lg text-sm font-semibold cursor-pointer transition-colors hover:bg-[#0052cc] disabled:opacity-60"
                >
                  {loading
                    ? role === "player"
                      ? "Creating account..."
                      : "Submitting for review..."
                    : role === "player"
                    ? "Create Player Account →"
                    : "Submit for Verification →"}
                </button>
              </form>

              <p className="text-center text-xs text-slate-500 mt-4">
                Already have an account?{" "}
                <Link to="/login" className="text-blue-600 font-semibold no-underline ml-1 text-sm hover:underline">
                  Sign In
                </Link>
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}