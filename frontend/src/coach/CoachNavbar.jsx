import React, { useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { LogOut, X, ShieldCheck } from "lucide-react";

const NAV_LINKS = [
  { label: "Dashboard", path: "/coach/dashboard" },
  { label: "Discover Players", path: "/coach/discover" },
  { label: "Shortlisted", path: "/coach/shortlisted" },
  { label: "Trial Invites", path: "/coach/invites" },
  { label: "My Profile", path: "/coach/profile" },
];

export default function CoachNavbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const [showSignOutModal, setShowSignOutModal] = useState(false);

  const { fullName, initials, academyName, isVerified } = useMemo(() => {
    let user = {};
    try {
      user = JSON.parse(localStorage.getItem("user")) || {};
    } catch {
      // ignore parse errors
    }
    const name = user.name || "Coach";
    const init = name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
    return {
      fullName: name,
      initials: init,
      academyName: user.academyName || "Verified Academy",
      isVerified: user.verificationStatus === "APPROVED",
    };
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setShowSignOutModal(false);
    navigate("/login");
  };

  return (
    <>
      <header className="sticky top-0 z-30 bg-white border-b border-slate-200">
        <div className="max-w-[1320px] mx-auto px-6 h-16 flex items-center justify-between gap-4">
          {/* Left Logo + Coach Badge */}
          <div className="flex items-center gap-2.5 flex-shrink-0">
            <Link
              to="/coach/dashboard"
              className="text-lg font-black tracking-[0.12em] text-slate-900 no-underline"
            >
              TALENT<span className="text-[#0066ff]">SCOUT</span>
            </Link>
            <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-bold">
              <ShieldCheck className="w-3 h-3" />
              {isVerified ? "Verified Coach" : "Coach"}
            </span>
          </div>

          {/* Center Navigation Links */}
          <nav className="hidden md:flex items-center gap-7 h-full">
            {NAV_LINKS.map((link) => {
              const isActive = location.pathname === link.path;
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`relative h-full flex items-center px-1 text-[14px] font-semibold no-underline transition-colors ${
                    isActive
                      ? "text-[#0066ff]"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {link.label}
                  {isActive && (
                    <span className="absolute bottom-0 left-0 right-0 h-[2.5px] bg-[#0066ff] rounded-t-full" />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Right Profile + Logout */}
          <div className="flex items-center gap-3.5 flex-shrink-0">
            <Link
              to="/coach/profile"
              className="flex items-center gap-2.5 no-underline group"
            >
              <div className="w-9 h-9 rounded-full bg-[#0066ff] text-white text-xs font-bold flex items-center justify-center">
                {initials}
              </div>
              <div className="hidden sm:block leading-tight text-left">
                <div className="text-[13px] font-bold text-slate-900 group-hover:text-[#0066ff] transition-colors">
                  {fullName}
                </div>
                <div className="text-[11px] text-slate-500 max-w-[140px] truncate">
                  {academyName}
                </div>
              </div>
            </Link>

            <button
              type="button"
              onClick={() => setShowSignOutModal(true)}
              title="Sign out"
              className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer bg-transparent border-none"
            >
              <LogOut className="w-[18px] h-[18px]" />
            </button>
          </div>
        </div>
      </header>

      {/* Sign Out Confirmation Modal */}
      {showSignOutModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 backdrop-blur-xs px-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-sm bg-white rounded-2xl border border-slate-200 shadow-xl p-6 relative">
            <button
              type="button"
              onClick={() => setShowSignOutModal(false)}
              aria-label="Close modal"
              className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer bg-transparent border-none"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-11 h-11 rounded-xl bg-red-50 text-red-600 flex items-center justify-center mb-4">
              <LogOut className="w-5 h-5" />
            </div>

            <h3 className="text-lg font-bold text-slate-950">Sign out?</h3>
            <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
              Are you sure you want to sign out of your Coach account?
            </p>

            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowSignOutModal(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-sm font-semibold transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleLogout}
                className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-semibold transition-colors cursor-pointer border-none shadow-sm"
              >
                Yes, Sign Out
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}