import React, { useEffect, useMemo, useState } from "react";
import api from "../api/axios";

const ContinueWatching = () => {
  const [progress, setProgress] = useState([]);
  const [loading, setLoading] = useState(true);

  // token is attached by axios interceptor


  const fetchProgress = async () => {
    try {
      setLoading(true);

      const res = await api.get("/progress");

      setProgress(res.data || []);
    } catch {

      // keep minimal UI changes; no toast dependency here
      setProgress([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProgress();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);


  const watching = useMemo(
    () => (progress || []).filter((p) => p.status === "watching"),
    [progress]
  );

  return (
    <div className="w-full">
      <h2 className="text-xl md:text-2xl font-bold mb-4">Continue Watching</h2>

      {loading ? (
        <div className="text-gray-400">Loading...</div>
      ) : watching.length === 0 ? (
        <div className="text-gray-400">Nothing to continue yet.</div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {watching.map((p) => (
            <ContinueCard key={`${p.contentType}:${p.contentId}`} p={p} />
          ))}
        </div>
      )}
    </div>
  );
};

const ContinueCard = ({ p }) => {
  // We may not have title/poster from this endpoint.
  // Keep UI consistent: show a fallback title and poster placeholder.
  const title = `${p.contentType === "movie" ? "Movie" : "Show"} ${p.contentId}`;

  const progressLabel =
    p.contentType === "show"
      ? `S${p.season ?? 1} E${p.episode ?? 1}`
      : `Episode: ${p.episode ?? "—"}`;

  const seasonEpisodeLine =
    p.contentType === "show"
      ? `Season ${p.season ?? 1} • Episode ${p.episode ?? 1}`
      : null;

  return (
    <div className="bg-[#101010] border border-white/10 rounded-xl overflow-hidden shadow-lg hover:shadow-purple-900/40 transition">
      <div className="aspect-[16/9] bg-black flex items-center justify-center relative">
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-black/10" />
        <div className="relative z-10 text-center">
          <div className="text-white font-bold">{p.contentType === "movie" ? "🎬" : "📺"}</div>
          <div className="text-xs text-gray-300 mt-2">{progressLabel}</div>
        </div>
      </div>

      <div className="p-4">
        <h3 className="font-semibold text-base text-white truncate">{title}</h3>

        <p className="text-sm text-gray-400 mt-1">
          Status: <span className="text-white">{p.status}</span>
        </p>

        {seasonEpisodeLine ? (
          <p className="text-sm text-gray-400 mt-1">{seasonEpisodeLine}</p>
        ) : null}

        <div className="mt-3 flex items-center justify-between gap-3">
          <div className="text-xs text-gray-400">Updated: {new Date(p.updatedAt).toLocaleString()}</div>

          <button
            type="button"
            className="bg-red-600 hover:bg-red-700 text-white text-sm font-semibold px-3 py-2 rounded-md whitespace-nowrap"
            onClick={() => {
              // Minimal integration: only route if the app already has these routes.
              // Movies: /movie/:id , Shows: /show/:id
              const target = p.contentType === "movie" ? `/movie/${p.contentId}` : `/show/${p.contentId}`;
              window.location.href = target;
            }}
          >
            Continue
          </button>
        </div>
      </div>
    </div>
  );
};

export default ContinueWatching;

