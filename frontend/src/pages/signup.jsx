import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

export default function Signup() {
  const navigate = useNavigate();
  const [role, setRole] = useState("player");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    mobile: "",
    password: "",
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch("http://localhost:5001/api/auth/signup", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: formData.fullName,
          email: formData.email,
          phone: formData.mobile,
          password: formData.password,
          role: role === "player" ? "PLAYER" : "COACH",
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Signup failed. Please try again.");
        setLoading(false);
        return;
      }

      // Save JWT token and user data
      if (data.token) {
        localStorage.setItem("token", data.token);
      }
      if (data.user) {
        localStorage.setItem("user", JSON.stringify(data.user));
      }

      // Redirect to onboarding for players
      if (role === "player") {
        navigate("/onboarding");
      } else {
        navigate("/dashboard");
      }
    } catch (err) {
      console.error("Signup Error:", err);
      setError("Server se connect nahi ho paya. Backend chal raha hai?");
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
              India&apos;s grassroots platform connecting rural athletes directly
              with coaches and academies.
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
            <img
              src="/sport-1.png"
              alt="Cricket athlete"
              className="w-full h-full object-cover block"
            />
            <span className="absolute bottom-2.5 left-2.5 bg-slate-900/85 backdrop-blur-xs text-white px-2 py-[3px] rounded-md text-[10px] font-bold tracking-[0.4px] border border-white/15">
              U-17 CRICKET
            </span>
          </div>

          <div className="relative w-[162px] h-[214px] rounded-2xl overflow-hidden border-2 border-blue-300 shadow-[0_22px_35px_rgba(0,0,0,0.55),0_0_28px_rgba(56,189,248,0.45)] bg-gradient-to-br from-blue-900 to-slate-900 -translate-y-1.5 z-[3]">
            <img
              src="/sport-2.png"
              alt="Football athlete"
              className="w-full h-full object-cover block"
            />
            <span className="absolute bottom-2.5 left-2.5 bg-slate-900/85 backdrop-blur-xs text-white px-2 py-[3px] rounded-md text-[10px] font-bold tracking-[0.4px] border border-white/15">
              U-14 FOOTBALL
            </span>
          </div>

          <div className="relative w-[140px] h-[190px] rounded-2xl overflow-hidden border-2 border-white/90 shadow-[0_22px_35px_rgba(0,0,0,0.55)] bg-gradient-to-br from-blue-900 to-slate-900 rotate-7 -translate-x-[22px] translate-y-[12px] z-[2]">
            <img
              src="/sport-3.png"
              alt="Athletics runner"
              className="w-full h-full object-cover block"
            />
            <span className="absolute bottom-2.5 left-2.5 bg-slate-900/85 backdrop-blur-xs text-white px-2 py-[3px] rounded-md text-[10px] font-bold tracking-[0.4px] border border-white/15">
              ATHLETICS
            </span>
          </div>
        </div>
      </div>

      {/* RIGHT PANEL */}
      <div className="flex-1 bg-white p-6 lg:px-12 lg:py-7 flex flex-col">
        <div className="w-full max-w-[400px] m-auto py-5">
          <h2 className="text-[26px] font-extrabold text-center text-slate-900 mb-1.5">
            Create your free account
          </h2>
          <p className="text-sm text-slate-500 text-center mb-[22px]">
            Start your assessment and get scouted
          </p>

          {/* Role Toggle */}
          <div className="flex bg-slate-100 p-1 rounded-lg mb-4">
            <button
              type="button"
              className={`flex-1 py-2.5 px-3 border-none rounded-md text-[13px] font-semibold cursor-pointer transition-all duration-200 ${
                role === "player"
                  ? "bg-[#0066ff] text-white shadow-[0_2px_6px_rgba(0,102,255,0.25)]"
                  : "bg-transparent text-slate-700"
              }`}
              onClick={() => setRole("player")}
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
              onClick={() => setRole("coach")}
            >
              Coach / Scout
            </button>
          </div>

          {/* Google Button */}
          <button
            type="button"
            className="w-full py-[11px] px-4 border border-slate-300 rounded-lg bg-white text-slate-900 text-sm font-semibold flex items-center justify-center gap-2.5 cursor-pointer transition-colors hover:bg-slate-50"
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

          {/* Divider */}
          <div className="flex items-center my-[18px] text-xs text-slate-400">
            <div className="flex-1 border-b border-slate-200" />
            <span className="px-3">or register with details</span>
            <div className="flex-1 border-b border-slate-200" />
          </div>

          {error && (
            <div className="mb-4 px-3.5 py-2.5 rounded-lg bg-red-50 border border-red-200 text-red-600 text-[13px] font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="mb-4">
              <label
                htmlFor="fullName"
                className="block text-[13px] font-semibold text-slate-800 mb-1.5"
              >
                Full Name
              </label>
              <div className="flex items-center border border-slate-300 rounded-lg px-3 bg-white transition-colors focus-within:border-[#0066ff] focus-within:ring-3 focus-within:ring-[#0066ff]/10">
                <input
                  id="fullName"
                  name="fullName"
                  type="text"
                  placeholder="Enter your full name"
                  value={formData.fullName}
                  onChange={handleChange}
                  required
                  className="w-full border-none outline-none py-[11px] text-sm text-slate-900 bg-transparent placeholder:text-slate-400"
                />
              </div>
            </div>

            <div className="mb-4">
              <label
                htmlFor="email"
                className="block text-[13px] font-semibold text-slate-800 mb-1.5"
              >
                Email Address
              </label>
              <div className="flex items-center border border-slate-300 rounded-lg px-3 bg-white transition-colors focus-within:border-[#0066ff] focus-within:ring-3 focus-within:ring-[#0066ff]/10">
                <input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="Enter your email address"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  className="w-full border-none outline-none py-[11px] text-sm text-slate-900 bg-transparent placeholder:text-slate-400"
                />
              </div>
            </div>

            <div className="mb-4">
              <label
                htmlFor="mobile"
                className="block text-[13px] font-semibold text-slate-800 mb-1.5"
              >
                Mobile Number
              </label>
              <div className="flex items-center border border-slate-300 rounded-lg px-3 bg-white transition-colors focus-within:border-[#0066ff] focus-within:ring-3 focus-within:ring-[#0066ff]/10">
                <span className="text-[13px] font-semibold text-slate-700 pr-2.5 mr-2.5 border-r border-slate-200">
                  +91
                </span>
                <input
                  id="mobile"
                  name="mobile"
                  type="tel"
                  placeholder="Enter mobile number (for scout contact)"
                  value={formData.mobile}
                  onChange={handleChange}
                  required
                  className="w-full border-none outline-none py-[11px] text-sm text-slate-900 bg-transparent placeholder:text-slate-400"
                />
              </div>
            </div>

            <div className="mb-4">
              <label
                htmlFor="password"
                className="block text-[13px] font-semibold text-slate-800 mb-1.5"
              >
                Password
              </label>
              <div className="flex items-center border border-slate-300 rounded-lg px-3 bg-white transition-colors focus-within:border-[#0066ff] focus-within:ring-3 focus-within:ring-[#0066ff]/10">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Create a strong password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  minLength={6}
                  className="w-full border-none outline-none py-[11px] text-sm text-slate-900 bg-transparent placeholder:text-slate-400"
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

            {/* Verification Badge */}
            <div className="flex items-center justify-between border border-slate-200 rounded-md px-3.5 py-2.5 my-[18px] bg-slate-50 text-[13px] text-slate-700">
              <div className="flex items-center gap-2">
                <span className="w-[18px] h-[18px] rounded-full bg-green-600 text-white inline-flex items-center justify-center text-[11px] font-bold">
                  ✓
                </span>
                <span>Standard verification</span>
              </div>
              <span className="text-[10px] font-bold text-green-600 tracking-[0.5px]">
                PROTECTED
              </span>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 bg-[#0066ff] text-white border-none rounded-lg text-sm font-semibold cursor-pointer transition-colors hover:bg-[#0052cc] disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading
                ? "Creating account..."
                : role === "player"
                ? "Create Player Account →"
                : "Create Coach Account →"}
            </button>
          </form>

          <p className="text-center text-xs text-slate-500 mt-4">
            Already have an account?{" "}
            <Link
              to="/login"
              className="text-blue-600 font-semibold no-underline ml-1 text-sm hover:underline"
            >
              Sign In
            </Link>
          </p>
          <p className="text-center text-xs text-slate-500 mt-4">
            By creating an account, you agree to our{" "}
            <a href="#terms" className="text-blue-600 no-underline hover:underline">
              Terms
            </a>{" "}
            &amp;{" "}
            <a href="#privacy" className="text-blue-600 no-underline hover:underline">
              Privacy Policy
            </a>
            .
          </p>
        </div>
      </div>
    </div>
  );
}