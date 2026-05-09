import React from "react";
import { Play } from "lucide-react";
import { useNavigate } from "react-router-dom";

const Home = () => {
  const navigate = useNavigate();

  return (
    <div
      className="bg-black text-white min-h-screen relative"
      style={{
        backgroundImage:
          "url('https://i.pinimg.com/1200x/67/e2/24/67e224ff32ae8872cd3bbca840685ff0.jpg')",
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
      }}
    >

      {/* OVERLAY */}
      <div className="absolute inset-0 bg-black/45" />

      {/* NAVBAR */}
      <nav className="relative z-10 flex justify-between items-center px-6 py-4 fixed top-0 left-0 w-full bg-black/40 backdrop-blur-md border-b border-white/10">
        <h1 className="text-2xl font-bold tracking-wide">StreamSub</h1>

        <div className="flex gap-4">
          <button
            onClick={() => navigate("/login")}
            className="px-4 py-2 bg-white text-black rounded hover:bg-gray-200 transition"
          >
            Login
          </button>

          <button
            onClick={() => navigate("/register")}
            className="px-4 py-2 bg-red-600 rounded hover:bg-red-700 transition"
          >
            Sign Up
          </button>
        </div>
      </nav>

      {/* HERO CONTENT */}
      <section className="relative z-10 h-[85vh] w-full flex flex-col justify-center px-10">
        <h2 className="text-6xl font-extrabold drop-shadow-lg mb-4">
          Watch. Track. Repeat.
        </h2>

        <p className="text-gray-200 text-lg max-w-xl mb-6 drop-shadow-lg">
          Track your OTT shows & movies across all platforms — Netflix, Prime,
          Hotstar, Zee5, SonyLiv and more — in a single dashboard.
        </p>

        {/* BUTTON WRAPPER → Prevents stretch */}
        <div className="inline-block">
          <button
            onClick={() => navigate("/dashboard")}

            className="flex items-center gap-3 bg-red-600 hover:bg-red-700 px-6 py-3 rounded-full text-lg font-semibold shadow-md transition-all duration-200 active:scale-95"
          >
            <Play size={20} />
            Start Tracking
          </button>
        </div>
      </section>
    </div>
  );
};

export default Home;
