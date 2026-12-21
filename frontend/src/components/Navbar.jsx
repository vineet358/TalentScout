import { Link } from "react-router-dom";

const Navbar = () => {
  return (
    <nav className="bg-[#07111f] text-white flex items-center justify-between px-8 py-5">

      {/* LEFT LOGO */}
      <Link to="/" className="font-black tracking-[0.25em] text-xl drop-shadow-[0_0_10px_rgba(59,130,246,0.5)]">
        <span className="text-white">TALENT</span>
        <span className="bg-gradient-to-r from-blue-500 to-cyan-400 bg-clip-text text-transparent">
          SCOUT
        </span>
      </Link>

      {/* RIGHT NAVIGATION */}
      <div className="flex items-center gap-10 mr-8">

        <Link to="/">
          How It Works
        </Link>

        <Link to="/">
          Sports
        </Link>

        <Link to="/">
          Contact
        </Link>

        <Link to="/login">
          Sign In
        </Link>

        <Link
          to="/signup"
          className="bg-blue-600 px-5 py-2 rounded-md hover:bg-blue-700 transition-colors"
        >
          Sign Up
        </Link>

      </div>

    </nav>
  );
};

export default Navbar;