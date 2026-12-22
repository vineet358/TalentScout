import React from "react";
import { Link } from "react-router-dom";
import home from "../assets/home.png";

const Home = () => {
  return (
    <main className="bg-[#07111f] text-white min-h-screen overflow-x-hidden">

      <section className="max-w-7xl mx-auto flex flex-col lg:flex-row items-center justify-between gap-10 px-6 md:px-12 py-8 lg:py-0 lg:min-h-[calc(100vh-80px)]">

        {/* LEFT HERO CONTENT */}
        <div className="w-full lg:w-1/2 max-w-2xl">

          <h1 className="text-5xl md:text-6xl xl:text-7xl font-black leading-none tracking-tight">
            TALENT DESERVES
            <br />

            <span className="bg-gradient-to-r from-blue-500 to-cyan-400 bg-clip-text text-transparent">
              A CHANCE.
            </span>
          </h1>

          <p className="mt-6 text-gray-400 text-lg max-w-lg leading-relaxed">
            Get assessed. Prove your potential. Get discovered.
          </p>

          <Link
            to="/signup"
            className="inline-block mt-8 bg-blue-600 px-7 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
          >
            Discover Your Potential →
          </Link>

          <div className="flex flex-wrap items-center gap-6 mt-10 text-sm text-gray-400">
            <span>AI-Powered Analysis</span>

            <span className="w-1 h-1 bg-blue-500 rounded-full"></span>

            <span>Objective Scoring</span>

            <span className="w-1 h-1 bg-blue-500 rounded-full"></span>

            <span>Talent Discovery</span>
          </div>
        </div>


        {/* RIGHT IMAGE SECTION */}
        <div className="relative w-full lg:w-1/2 flex justify-center lg:justify-end">
          <div className="relative w-full max-w-[540px]">
            <div className="absolute inset-0 bg-blue-500/20 blur-[100px] rounded-full"></div>
            <img
              src={home}
              alt="AI athlete assessment"
              className="relative w-full h-auto max-h-[75vh] object-cover object-top rounded-2xl"
            />


            {/* LIVE ANALYSIS */}
            <div className="float-card absolute top-6 left-3 bg-white/10 backdrop-blur-md border border-white/20 px-4 py-2.5 rounded-xl shadow-2xl">
              <p className="text-xs text-blue-400 font-bold tracking-wider">
                ● LIVE ANALYSIS
              </p>

              <p className="text-sm text-white mt-1">
                Tracking Active
              </p>
            </div>


            {/* PERFORMANCE SCORE */}
            <div className="float-card-delay-1 absolute top-1/2 -translate-y-1/2 right-3 bg-white/10 backdrop-blur-md border border-white/20 px-4 py-3 rounded-xl shadow-2xl">
              <p className="text-xs text-gray-300 font-bold tracking-wider">
                PERFORMANCE SCORE
              </p>

              <p className="text-2xl md:text-3xl text-blue-400 font-black mt-1">
                87
                <span className="text-sm text-gray-400">
                  {" "} / 100
                </span>
              </p>
            </div>


            {/* MOTION QUALITY */}
            <div className="float-card-delay-2 absolute bottom-6 left-3 bg-white/10 backdrop-blur-md border border-white/20 px-4 py-3 rounded-xl shadow-2xl">
              <p className="text-xs text-gray-300 font-bold tracking-wider">
                MOTION QUALITY
              </p>

              <p className="text-xl text-white font-bold mt-1">
                82%
              </p>

              <div className="w-28 h-1.5 bg-white/20 rounded-full mt-2">
                <div className="w-[82%] h-full bg-blue-500 rounded-full"></div>
              </div>
            </div>

          </div>
        </div>

      </section>

    </main>
  );
};

export default Home;