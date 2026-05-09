import React, { useEffect, useMemo, useState } from "react";
import { Film, Tv, Wallet } from "lucide-react";
import api from "../api/axios";
import { useNavigate } from "react-router";
import { toast } from "react-toastify";

const Dashboard = () => {
  const [movies, setMovies] = useState([]);
  const [shows, setShows] = useState([]);
  const [subs, setSubs] = useState([]);
  const [progress, setProgress] = useState([]);

  const navigate = useNavigate();

  const fetchMovies = async () => {
    try {
      const res = await api.get("/movies");
      setMovies(res.data || []);
    } catch {
      toast.error("Failed to load movies");
    }
  };

  const fetchShows = async () => {
    try {
      const res = await api.get("/shows");
      setShows(res.data || []);
    } catch {
      toast.error("Failed to load shows");
    }
  };

  const fetchSubscriptions = async () => {
    try {
      const res = await api.get("/subscriptions");
      setSubs(res.data || []);
    } catch {
      toast.error("Failed to load subscriptions");
    }
  };

  const fetchProgress = async () => {
    try {
      const res = await api.get("/progress");
      setProgress(res.data || []);
    } catch {
      toast.error("Failed to load your progress");
    }
  };

  useEffect(() => {
    const run = async () => {
      await Promise.all([fetchMovies(), fetchShows(), fetchSubscriptions(), fetchProgress()]);
    };
    run();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const catalogById = useMemo(() => {
    const byId = new Map();
    for (const m of movies || []) byId.set(`movie:${m._id}`, m);
    for (const s of shows || []) byId.set(`show:${s._id}`, s);
    return byId;
  }, [movies, shows]);

  const posterFallback =
    "https://images.unsplash.com/photo-1524985069026-dd778a71c7b4?auto=format&fit=crop&w=600&q=60";

  const getCatalog = (p) => {
    if (!p) return null;
    return catalogById.get(`${p.contentType}:${p.contentId}`) || null;
  };

  const continueWatching = (progress || []).filter((p) => p?.status === "watching");
  const watchlist = (progress || []).filter((p) => p?.status === "planned");
  const completed = (progress || []).filter((p) => p?.status === "completed");

  const recentUpdates = (progress || [])
    .slice()
    .sort((a, b) => new Date(b.updatedAt || 0) - new Date(a.updatedAt || 0))
    .slice(0, 12);

  // Compact Netflix-style TrackCard for horizontal rails
  const TrackCard = ({ p, index }) => {
    const c = getCatalog(p);
    const title = c?.title || p?.contentId || "Untitled";
    const platform = c?.platform || "Unknown";
    const image = c?.image || posterFallback;

    const isShow = p?.contentType === "show";
    const ep = isShow ? p?.episode : undefined;
    const label = isShow && typeof ep === "number" ? `Episode ${ep}` : `${p?.status || "-"}`;

    return (
      <div
        className="group relative flex flex-col min-w-[145px] max-w-[160px] rounded-lg overflow-hidden bg-[#0f0f0f] transition-all duration-300 cursor-pointer hover:scale-105 hover:z-10"
        onClick={() => {
          if (p?.contentType === "movie") navigate(`/movie/${p.contentId}`);
          else navigate(`/show/${p.contentId}`);
        }}
      >
        {/* Poster Container */}
        <div className="relative w-full h-[220px] overflow-hidden rounded-lg bg-gradient-to-b from-black/20 to-black/80">
          <img 
            src={image} 
            alt={title} 
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
          />
          
          {/* Hover Overlay with Glow */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          
          {/* Progress Badge (optional small indicator) */}
          {p?.status === "watching" && (
            <div className="absolute bottom-2 left-2 right-2 h-1 bg-red-600/60 rounded-full overflow-hidden">
              <div className="h-full w-1/3 bg-red-500 rounded-full" />
            </div>
          )}
        </div>

        {/* Content Info */}
        <div className="mt-2 px-1 pb-2">
          <div className="text-sm font-semibold truncate text-white group-hover:text-red-400 transition-colors">
            {title}
          </div>
          <div className="text-xs text-white/50 mt-0.5">{platform}</div>
          <div className="text-xs text-red-400/90 mt-1 font-medium">
            {label}
          </div>
        </div>

        {/* Hover Glow Shadow Effect */}
        <div className="absolute inset-0 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none shadow-[0_0_15px_rgba(239,68,68,0.3)]" />
      </div>
    );
  };

  // Compact Netflix-style card for Recently Updated grid
  const RecentUpdateCard = ({ p, index }) => {
    const c = getCatalog(p);
    const title = c?.title || p?.contentId || "Untitled";
    const platform = c?.platform || "Unknown";
    const image = c?.image || posterFallback;
    const typeLabel = p?.contentType === "movie" ? "Movie" : "Show";
    const isShow = p?.contentType === "show";
    const ep = isShow ? p?.episode : undefined;
    const label = isShow && typeof ep === "number" ? `Episode ${ep}` : `${p?.status || "-"}`;

    return (
      <div
        className="group relative flex flex-col rounded-lg overflow-hidden bg-[#0f0f0f] transition-all duration-300 cursor-pointer hover:scale-105 hover:z-10"
        onClick={() => {
          if (p?.contentType === "movie") navigate(`/movie/${p.contentId}`);
          else navigate(`/show/${p.contentId}`);
        }}
      >
        {/* Poster Container */}
        <div className="relative w-full h-[220px] overflow-hidden rounded-lg bg-gradient-to-b from-black/20 to-black/80">
          <img 
            src={image} 
            alt={title} 
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
          />
          
          {/* Hover Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          
          {/* Type Badge */}
          <div className="absolute top-2 left-2 px-2 py-0.5 bg-black/70 backdrop-blur-sm rounded-md text-xs font-semibold text-white/90">
            {typeLabel}
          </div>

          {/* Progress Badge */}
          {p?.status === "watching" && (
            <div className="absolute bottom-2 left-2 right-2 h-1 bg-red-600/60 rounded-full overflow-hidden">
              <div className="h-full w-1/3 bg-red-500 rounded-full" />
            </div>
          )}
        </div>

        {/* Content Info */}
        <div className="mt-2 px-2 pb-3">
          <div className="text-sm font-semibold truncate text-white group-hover:text-red-400 transition-colors">
            {title}
          </div>
          <div className="text-xs text-white/50 mt-0.5">{platform}</div>
          <div className="text-xs text-red-400/90 mt-1 font-medium">
            {label}
          </div>
        </div>

        {/* Hover Glow Shadow */}
        <div className="absolute inset-0 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none shadow-[0_0_15px_rgba(239,68,68,0.3)]" />
      </div>
    );
  };

  const EmptyRail = ({ text }) => (
    <div className="text-white/50 min-w-[220px] p-6 border border-white/10 rounded-2xl bg-white/5">{text}</div>
  );

  return (
    <div className="pt-10 px-6 sm:px-10 pb-16 bg-black text-white min-h-screen">
      {/* HERO */}
      <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-[#0f0f0f]/50">
        <div className="absolute inset-0 bg-gradient-to-r from-red-600/25 via-transparent to-purple-600/25" />
        <div className="relative p-6 sm:p-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-600/15 border border-red-500/25 text-red-200 text-xs font-semibold tracking-widest">
            CONTINUE YOUR OTT JOURNEY
          </div>
          <h1 className="mt-4 text-2xl sm:text-3xl font-extrabold tracking-tight">Your personalized homepage</h1>
          <p className="mt-2 text-white/60 max-w-2xl">
            Continue watching, manage your watchlist, and pick up right where you left off.
          </p>
        </div>
      </div>

      {/* Secondary stats row */}
      <div className="mt-6 grid sm:grid-cols-3 gap-4">
        <button
          type="button"
          className="rounded-2xl border border-white/10 bg-[#0f0f0f]/55 backdrop-blur-xl p-4 shadow-[0_0_35px_rgba(0,0,0,0.35)] hover:border-red-500/30 transition"
          onClick={() => navigate("/movies")}
        >
          <div className="flex items-center gap-2">
            <Film size={22} className="text-red-500" />
            <div className="text-xs uppercase tracking-widest text-white/50">Movies</div>
          </div>
          <div className="text-3xl font-bold text-red-400 mt-2">{movies.length}</div>
        </button>

        <button
          type="button"
          className="rounded-2xl border border-white/10 bg-[#0f0f0f]/55 backdrop-blur-xl p-4 shadow-[0_0_35px_rgba(0,0,0,0.35)] hover:border-red-500/30 transition"
          onClick={() => navigate("/shows")}
        >
          <div className="flex items-center gap-2">
            <Tv size={22} className="text-yellow-400" />
            <div className="text-xs uppercase tracking-widest text-white/50">Shows</div>
          </div>
          <div className="text-3xl font-bold text-yellow-300 mt-2">{shows.length}</div>
        </button>

        <button
          type="button"
          className="rounded-2xl border border-white/10 bg-[#0f0f0f]/55 backdrop-blur-xl p-4 shadow-[0_0_35px_rgba(0,0,0,0.35)] hover:border-red-500/30 transition"
          onClick={() => navigate("/subscriptions")}
        >
          <div className="flex items-center gap-2">
            <Wallet size={22} className="text-green-400" />
            <div className="text-xs uppercase tracking-widest text-white/50">Subscriptions</div>
          </div>
          <div className="text-3xl font-bold text-green-400 mt-2">{subs.length}</div>
        </button>
      </div>

      {/* Continue Watching */}
      <div className="mt-10">
        <div className="flex items-end justify-between gap-4">
          <h2 className="text-2xl font-extrabold">Continue Watching</h2>
          <button
            className="text-sm text-white/60 hover:text-white transition"
            type="button"
            onClick={() => navigate("/dashboard")}
          >
            See more
          </button>
        </div>

        <div className="mt-4 flex gap-3 overflow-x-auto pb-4 snap-x snap-mandatory scrollbar-thin scrollbar-thumb-red-600/20 scrollbar-track-transparent">
          {continueWatching.length === 0 ? (
            <EmptyRail text="No items in progress." />
          ) : (
            continueWatching.slice(0, 12).map((p, idx) => (
              <TrackCard key={`${p.contentType}-${p.contentId}-${p.status}-${idx}`} p={p} index={idx} />
            ))
          )}
        </div>
      </div>

      {/* My Watchlist */}
      <div className="mt-10">
        <h2 className="text-2xl font-extrabold">My Watchlist</h2>
        <div className="mt-4 flex gap-3 overflow-x-auto pb-4 snap-x snap-mandatory scrollbar-thin scrollbar-thumb-red-600/20 scrollbar-track-transparent">
          {watchlist.length === 0 ? (
            <EmptyRail text="Nothing planned yet." />
          ) : (
            watchlist.slice(0, 12).map((p, idx) => (
              <TrackCard key={`${p.contentType}-${p.contentId}-${p.status}-${idx}`} p={p} index={idx} />
            ))
          )}
        </div>
      </div>

      {/* Completed */}
      <div className="mt-10">
        <h2 className="text-2xl font-extrabold">Completed</h2>
        <div className="mt-4 flex gap-3 overflow-x-auto pb-4 snap-x snap-mandatory scrollbar-thin scrollbar-thumb-red-600/20 scrollbar-track-transparent">
          {completed.length === 0 ? (
            <EmptyRail text="No completed content yet." />
          ) : (
            completed.slice(0, 12).map((p, idx) => (
              <TrackCard key={`${p.contentType}-${p.contentId}-${p.status}-${idx}`} p={p} index={idx} />
            ))
          )}
        </div>
      </div>

      {/* Recently Updated - Now with compact Netflix-style grid */}
      <div className="mt-10">
        <h2 className="text-2xl font-extrabold">Recently Updated</h2>
        <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
          {recentUpdates.length === 0 ? (
            <div className="text-white/50 p-6 border border-white/10 rounded-2xl bg-white/5 col-span-full">
              No progress updates yet.
            </div>
          ) : (
            recentUpdates.map((p, idx) => (
              <RecentUpdateCard key={`${p.contentType}-${p.contentId}-${p.updatedAt}-${idx}`} p={p} index={idx} />
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;