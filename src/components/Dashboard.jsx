import React, { useEffect, useState } from "react";
import { Film, Tv, Wallet, ArrowRight } from "lucide-react";
import axios from "axios";
import { useNavigate } from "react-router";
import { toast } from "react-toastify";

const Dashboard = () => {
  const [movies, setMovies] = useState([]);
  const [shows, setShows] = useState([]);
  const [subs, setSubs] = useState([]);
  const navigate = useNavigate();

  /* =============== FETCH MOVIES =============== */
  const fetchMovies = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get("http://localhost:5000/api/movies", {
        headers: { authorization: token },
      });
      setMovies(res.data);
    } catch {
      toast.error("Failed to load movies");
    }
  };

  /* =============== FETCH SHOWS =============== */
  const fetchShows = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get("http://localhost:5000/api/shows", {
        headers: { authorization: token },
      });
      setShows(res.data);
    } catch {
      toast.error("Failed to load shows");
    }
  };

  /* =============== FETCH SUBSCRIPTIONS =============== */
  const fetchSubscriptions = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get("http://localhost:5000/api/subscriptions", {
        headers: { authorization: token },
      });
      setSubs(res.data);
    } catch {
      toast.error("Failed to load subscriptions");
    }
  };

  useEffect(() => {
    fetchMovies();
    fetchShows();
    fetchSubscriptions();
  }, []);

  return (
    <div className="pt-28 px-10 pb-16 bg-black text-white min-h-screen">

      {/* PAGE TITLE */}
      <h1 className="text-3xl font-extrabold mb-10 tracking-wide">
        Dashboard Overview
      </h1>

      {/* MAIN GRID */}
      <div className="grid md:grid-cols-3 gap-8">

        {/* MOVIES */}
        <div
          className="bg-[#111] p-6 rounded-xl shadow-lg border border-white/10 hover:bg-[#181818] transition cursor-pointer"
          onClick={() => navigate("/movies")}
        >
          <div className="flex items-center justify-between">
            <Film size={40} className="text-red-500" />
            <ArrowRight size={28} />
          </div>

          <h2 className="text-xl mt-4 font-semibold">Movies</h2>
          <p className="text-gray-400 mt-1">Your movie watchlist</p>

          <p className="text-4xl font-bold text-red-400 mt-4">
            {movies.length}
          </p>
        </div>

        {/* SHOWS */}
        <div
          className="bg-[#111] p-6 rounded-xl shadow-lg border border-white/10 hover:bg-[#181818] transition cursor-pointer"
          onClick={() => navigate("/shows")}
        >
          <div className="flex items-center justify-between">
            <Tv size={40} className="text-yellow-400" />
            <ArrowRight size={28} />
          </div>

          <h2 className="text-xl mt-4 font-semibold">Shows</h2>
          <p className="text-gray-400 mt-1">Your series tracker</p>

          <p className="text-4xl font-bold text-yellow-300 mt-4">
            {shows.length}
          </p>
        </div>

        {/* SUBSCRIPTIONS */}
        <div
          className="bg-[#111] p-6 rounded-xl shadow-lg border border-white/10 hover:bg-[#181818] transition cursor-pointer"
          onClick={() => navigate("/subscriptions")}
        >
          <div className="flex items-center justify-between">
            <Wallet size={40} className="text-green-400" />
            <ArrowRight size={28} />
          </div>

          <h2 className="text-xl mt-4 font-semibold">Subscriptions</h2>
          <p className="text-gray-400 mt-1">Your OTT plans</p>

          <p className="text-4xl font-bold text-green-400 mt-4">
            {subs.length}
          </p>
        </div>
      </div>

      {/* RECENT ACTIVITY */}
      <div className="mt-16">
        <h2 className="text-2xl font-bold mb-4">Recent Updates</h2>

        <div className="bg-[#111] p-6 rounded-xl border border-white/10">
          {movies.length === 0 && shows.length === 0 ? (
            <p className="text-gray-400">No recent activity</p>
          ) : (
            <ul className="space-y-4">
              {movies.slice(0, 3).map((m) => (
                <li
                  key={m._id}
                  className="flex justify-between border-b border-white/10 pb-2"
                >
                  <span>{m.title}</span>
                  <span className="text-sm opacity-60">Movie</span>
                </li>
              ))}

              {shows.slice(0, 3).map((s) => (
                <li
                  key={s._id}
                  className="flex justify-between border-b border-white/10 pb-2"
                >
                  <span>{s.title}</span>
                  <span className="text-sm opacity-60">Show</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
