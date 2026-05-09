import React, { useEffect, useState } from "react";
import api from "../api/axios";

import { toast } from "react-toastify";
import { User, Trophy, Film, Tv, CreditCard } from "lucide-react";

const Myprofile = () => {
  const [movies, setMovies] = useState([]);
  const [shows, setShows] = useState([]);
  const [subs, setSubs] = useState([]);
  const [progress, setProgress] = useState([]);

  const user = JSON.parse(localStorage.getItem("user"));

  /* ================= FETCH DATA ================= */
  const fetchData = async () => {
    try {
      const token = localStorage.getItem("token");

      const [m, s, sub] = await Promise.all([
        api.get("/movies"),
        api.get("/shows"),
        api.get("/subscriptions"),
      ]);

      setMovies(m.data);
      setShows(s.data);
      setSubs(sub.data);
    } catch {
      toast.error("Failed to load profile data");
    }
  };

  const fetchProgress = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await api.get("/progress");
      setProgress(res.data || []);
    } catch {
      setProgress([]);
    }
  };

  useEffect(() => {
    const run = async () => {
      await Promise.all([fetchData(), fetchProgress()]);
    };
    run();
  }, []);


  /* ================= CALCULATIONS ================= */
  const totalMovies = movies.length;
  const totalShows = shows.length;

  const completedMovies = progress.filter(
    (p) => p.contentType === "movie" && p.status === "completed"
  ).length;
  const completedShows = progress.filter(
    (p) => p.contentType === "show" && p.status === "completed"
  ).length;

  const totalSpending = subs.reduce((acc, s) => acc + Number(s.amount), 0);

  /* ================= BADGES ================= */
  const badges = [];

  if (completedMovies >= 5) badges.push("🎬 Movie Lover");
  if (completedShows >= 10) badges.push("📺 Binge Master");
  if (totalSpending >= 1000) badges.push("💎 OTT Investor");

  return (
    <div className="pt-28 px-10 pb-20 min-h-screen bg-black text-white">
      {/* HEADER */}
      <h1 className="text-3xl font-bold mb-10">My Profile</h1>

      {/* PROFILE CARD */}
      <div className="bg-[#111] p-6 rounded-xl border border-white/10 shadow-lg mb-10">
        <div className="flex items-center gap-6">
          <div className="bg-red-600 p-5 rounded-full">
            <User size={40} />
          </div>

          <div>
            <h2 className="text-2xl font-bold">{user?.name || "User"}</h2>
            <p className="text-gray-400">{user?.email}</p>
          </div>
        </div>
      </div>

      {/* STATS GRID */}
      <div className="grid md:grid-cols-3 gap-6 mb-10">
        <div className="bg-[#111] p-6 rounded-xl border border-white/10">
          <Film size={28} className="mb-3 text-red-500" />
          <h3 className="text-xl font-semibold">Movies</h3>
          <p className="text-3xl font-bold mt-2">{totalMovies}</p>
        </div>

        <div className="bg-[#111] p-6 rounded-xl border border-white/10">
          <Tv size={28} className="mb-3 text-blue-500" />
          <h3 className="text-xl font-semibold">Shows</h3>
          <p className="text-3xl font-bold mt-2">{totalShows}</p>
        </div>

        <div className="bg-[#111] p-6 rounded-xl border border-white/10">
          <CreditCard size={28} className="mb-3 text-green-500" />
          <h3 className="text-xl font-semibold">Monthly Spending</h3>
          <p className="text-3xl font-bold mt-2">₹{totalSpending}</p>
        </div>
      </div>

      {/* BADGES */}
      <div className="bg-[#111] p-6 rounded-xl border border-white/10">
        <div className="flex items-center gap-3 mb-4">
          <Trophy className="text-yellow-400" />
          <h2 className="text-xl font-semibold">Achievements</h2>
        </div>

        {badges.length === 0 ? (
          <p className="text-gray-400">No badges earned yet</p>
        ) : (
          <div className="flex flex-wrap gap-4">
            {badges.map((badge, index) => (
              <span
                key={index}
                className="px-4 py-2 bg-red-600/20 border border-red-600 rounded-lg"
              >
                {badge}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Myprofile;

