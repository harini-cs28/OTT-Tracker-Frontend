import React, { useState, useEffect } from "react";
import { Bell, User, Search } from "lucide-react";
import Dashboard from "./Dashboard";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const Tracker = () => {
  const navigate = useNavigate();

  const [showSearch, setShowSearch] = useState(false);
  const [showNotif, setShowNotif] = useState(false);
  const [showProfile, setShowProfile] = useState(false);

  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState([]);

  const [notifications, setNotifications] = useState([]);

  /* =====================================================
     🔔 FETCH NOTIFICATIONS
     ===================================================== */
  const fetchNotifications = async () => {
    try {
      const token = localStorage.getItem("token");

      const [moviesRes, showsRes, subsRes] = await Promise.all([
        axios.get("http://localhost:5000/api/movies", {
          headers: { authorization: token },
        }),
        axios.get("http://localhost:5000/api/shows", {
          headers: { authorization: token },
        }),
        axios.get("http://localhost:5000/api/subscriptions", {
          headers: { authorization: token },
        }),
      ]);

      const movies = moviesRes.data;
      const shows = showsRes.data;
      const subs = subsRes.data;

      const list = [];

      // Continue watching reminders
      movies
        .filter((m) => m.status === "watching")
        .forEach((m) =>
          list.push({
            type: "Movie",
            message: `Continue watching: ${m.title}`,
          })
        );

      shows
        .filter((s) => s.status === "watching")
        .forEach((s) =>
          list.push({
            type: "Show",
            message: `Continue watching: ${s.title}`,
          })
        );

      // Subscription reminders
      subs.forEach((sub) => {
        const daysLeft =
          (new Date(sub.renewalDate) - new Date()) /
          (1000 * 60 * 60 * 24);

        if (daysLeft <= 7 && daysLeft > 0) {
          list.push({
            type: "Subscription",
            message: `${sub.platform} renews in ${Math.ceil(daysLeft)} days`,
          });
        } else if (daysLeft < 0) {
          list.push({
            type: "Subscription",
            message: `${sub.platform} subscription has expired!`,
          });
        }
      });

      setNotifications(list);
    } catch (err) {
      console.log("Notification Fetch Error");
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  /* =====================================================
     🔎 LIVE SEARCH
     ===================================================== */
  const handleSearch = async (value) => {
    setQuery(value);

    if (!value.trim()) {
      setSuggestions([]);
      return;
    }

    const token = localStorage.getItem("token");

    try {
      const [m, s, p] = await Promise.all([
        axios.get("http://localhost:5000/api/movies", {
          headers: { authorization: token },
        }),
        axios.get("http://localhost:5000/api/shows", {
          headers: { authorization: token },
        }),
        axios.get("http://localhost:5000/api/subscriptions", {
          headers: { authorization: token },
        }),
      ]);

      const items = [
        ...m.data.map((x) => ({ ...x, type: "Movie", label: x.title })),
        ...s.data.map((x) => ({ ...x, type: "Show", label: x.title })),
        ...p.data.map((x) => ({
          ...x,
          type: "Subscription",
          label: x.platform,
        })),
      ];

      const results = items.filter((i) =>
        i.label.toLowerCase().includes(value.toLowerCase())
      );

      setSuggestions(results);
    } catch {
      console.log("Search error");
    }
  };

  const handleSelectSuggestion = (item) => {
    setQuery("");
    setSuggestions([]);
    setShowSearch(false);

    if (item.type === "Movie") {
      navigate(`/movie/${item._id}`, { state: { movie: item } });
    } else if (item.type === "Show") {
      navigate(`/show/${item._id}`, { state: { show: item } });
    } else {
      navigate("/subscriptions");
    }
  };

  return (
    <div className="bg-black text-white min-h-screen w-full">

      {/* ================= NAVBAR ================= */}
      <nav className="flex items-center justify-between px-10 py-4 bg-black/80 backdrop-blur-md fixed w-full z-30 border-b border-white/10">

        {/* LOGO */}
        <h1
          className="text-2xl font-bold text-red-600 cursor-pointer"
          onClick={() => navigate("/shows")}
        >
          StreamSub
        </h1>

        {/* NAV OPTIONS */}
        <div className="flex items-center gap-6 text-gray-300 relative">

          <button onClick={() => navigate("/movies")} className="hover:text-white">
            Movies
          </button>

          <button onClick={() => navigate("/shows")} className="hover:text-white">
            Shows
          </button>

          <button onClick={() => navigate("/subscriptions")} className="hover:text-white">
            Subscriptions
          </button>

          {/* SEARCH ICON */}
          <Search
            className="cursor-pointer hover:text-white"
            onClick={() => {
              setShowSearch(!showSearch);
              setShowNotif(false);
              setShowProfile(false);
            }}
          />

          {/* NOTIFICATION ICON */}
          <Bell
            className="cursor-pointer hover:text-white"
            onClick={() => {
              setShowNotif(!showNotif);
              setShowSearch(false);
              setShowProfile(false);
            }}
          />

          {/* PROFILE ICON */}
          <User
            className="cursor-pointer hover:text-white"
            onClick={() => {
              setShowProfile(!showProfile);
              setShowNotif(false);
              setShowSearch(false);
            }}
          />

          {/* ================= SEARCH DROPDOWN ================= */}
          {showSearch && (
            <div className="absolute top-12 right-0 w-72 bg-[#111] border border-white/10 rounded-xl p-3 shadow-xl">
              <input
                type="text"
                placeholder="Search movies, shows or plan..."
                value={query}
                onChange={(e) => handleSearch(e.target.value)}
                className="w-full px-3 py-2 bg-black border border-white/20 rounded text-sm outline-none"
              />

              {suggestions.length > 0 ? (
                <div className="mt-3 max-h-64 overflow-y-auto space-y-2">
                  {suggestions.map((item) => (
                    <div
                      key={item._id}
                      onClick={() => handleSelectSuggestion(item)}
                      className="p-2 bg-white/5 hover:bg-white/10 cursor-pointer rounded flex justify-between"
                    >
                      <span>{item.label}</span>
                      <span className="text-xs opacity-70">{item.type}</span>
                    </div>
                  ))}
                </div>
              ) : query ? (
                <p className="text-gray-400 text-sm text-center mt-3">
                  No results found
                </p>
              ) : null}
            </div>
          )}

          {/* ================= NOTIFICATION DROPDOWN ================= */}
          {showNotif && (
            <div className="absolute top-12 right-0 w-72 bg-[#111] border border-white/10 rounded-xl p-4 shadow-xl max-h-80 overflow-y-auto">

              <h2 className="text-lg font-semibold mb-3">Notifications</h2>

              {notifications.length === 0 ? (
                <p className="text-gray-400 text-sm">No new notifications</p>
              ) : (
                notifications.map((n, i) => (
                  <div
                    key={i}
                    className="p-3 mb-2 bg-white/5 rounded border border-white/10"
                  >
                    <p>{n.message}</p>
                    <span className="text-xs opacity-60">{n.type}</span>
                  </div>
                ))
              )}
            </div>
          )}

          {/* ================= PROFILE DROPDOWN ================= */}
          {showProfile && (
            <div className="absolute top-12 right-0 w-56 bg-[#0f0f0f] border border-white/20 rounded-md py-3 shadow-xl text-sm flex flex-col">

              <button
                onClick={() => navigate("/profile")}
                className="w-full text-left px-4 py-2 hover:bg-red-600 transition"
              >
                My Profile
              </button>

              <button
                onClick={() => navigate("/tracker")}
                className="w-full text-left px-4 py-2 hover:bg-red-600 transition"
              >
                My Dashboard
              </button>

              <button
                onClick={() => navigate("/subscriptions")}
                className="w-full text-left px-4 py-2 hover:bg-red-600 transition"
              >
                Subscriptions
              </button>

              <button
                className="w-full text-left px-4 py-2 hover:bg-red-600 transition border-t border-white/10"
                onClick={() => {
                  localStorage.removeItem("token");
                  window.location.href = "/login";
                }}
              >
                Logout
              </button>
            </div>
          )}

        </div>
      </nav>

      {/* MAIN CONTENT */}
      <Dashboard />
    </div>
  );
};

export default Tracker;
