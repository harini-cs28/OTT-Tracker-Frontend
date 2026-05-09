import api from "../api/axios";

import React, { useEffect, useState } from "react";

import { useLocation, useNavigate } from "react-router";
import { toast } from "react-toastify";

const MovieDetails = () => {
  const navigate = useNavigate();
  const { state } = useLocation();

  const [progress, setProgress] = useState(null);
  const [loadingProgress, setLoadingProgress] = useState(false);

  const movie = state?.movie;

  const movieId = movie?._id;

  // Never return before hooks: render fallback via JSX.
  const movieMissing = !movie;


  
  const catalogTitle = movie?.title || "Untitled";
  const catalogPlatform = movie?.platform || "Unknown";
  const posterFallback =
    "https://images.unsplash.com/photo-1524985069026-dd778a71c7b4?auto=format&fit=crop&w=600&q=60";

  // Hook safety: always call hooks in the same order.
  const derivedStatus = progress?.status ?? "planned";

  /* ======================= FETCH USER PROGRESS FOR THIS MOVIE ======================= */
  useEffect(() => {
    if (!movieId) return;

    const run = async () => {
      setLoadingProgress(true);
      try {
        const res = await api.get("/progress");
        const list = res.data || [];
        const found = list.find(
          (p) =>
            p?.contentType === "movie" &&
            String(p?.contentId) === String(movieId)
        );
        setProgress(found || null);
      } catch {
        // keep UI alive even if progress fails
        setProgress(null);
      } finally {
        setLoadingProgress(false);
      }
    };

    run();
  }, [movieId]);

  /* ======================= UPDATE PROGRESS ======================= */
  const updateStatus = async (status) => {
    if (!movieId) return;
    setLoadingProgress(true);
    try {
      const res = await api.put(`/progress/${movieId}`, {
        contentType: "movie",
        status,
      });
      setProgress(res.data || { contentType: "movie", contentId: movieId, status });
      toast.success(
        status === "planned"
          ? "Added to Watchlist"
          : status === "watching"
            ? "Marked as Watching"
            : "Marked as Completed"
      );
    } catch {
      toast.error("Failed to update progress");
    } finally {
      setLoadingProgress(false);
    }
  };

  /* ======================= DELETE MOVIE ======================= */
  const handleDelete = async () => {
    if (!window.confirm("Are you sure you want to delete this?")) return;

    try {
      await api.delete(`/movies/${movie._id}`);

      toast.success("Deleted successfully");
      navigate("/dashboard");
    } catch {
      toast.error("Failed to delete");
    }
  };

  return (
    <div className="pt-28 px-10 bg-black text-white min-h-screen">


      {/* BACK BUTTON */}
      <button
        onClick={() => navigate(-1)}
        className="mb-6 text-red-500 hover:underline"
      >
        ← Back
      </button>

      <div className="grid md:grid-cols-3 gap-10">

        {/* POSTER */}
        <div className="flex justify-center">
          <img
            src={movie?.image || posterFallback}
            alt={movie?.title || "Movie"}
            className="rounded-xl shadow-lg max-h-[500px] object-contain"
          />
        </div>

        {/* MAIN DETAILS */}
        <div className="col-span-2 space-y-6">

          {/* TITLE + PLATFORM */}
          <div>
            <h1 className="text-4xl font-bold">{catalogTitle}</h1>
            <p className="text-gray-400 mt-1">
              Platform: <span className="text-white">{catalogPlatform}</span>
            </p>
          </div>

          {/* PROGRESS PANEL */}
          <div className="mt-6 rounded-2xl border border-white/10 bg-[#0f0f0f]/50 backdrop-blur-xl p-4">
            <div className="flex items-center justify-between gap-4">
              <div>
                <div className="text-xs uppercase tracking-widest text-white/50">Your Status</div>
                <div className="text-lg font-bold text-white mt-1">
                  {derivedStatus || "planned"}
                </div>
              </div>
              <div className="text-right">
                <div className="text-xs text-white/50">Updated</div>
                <div className="text-sm text-white/70 mt-1">
                  {progress?.updatedAt ? new Date(progress.updatedAt).toLocaleString() : "—"}
                </div>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-3">
              <button
                type="button"
                disabled={loadingProgress}
                onClick={() => updateStatus("planned")}
                className="rounded-xl py-3 text-sm font-semibold border border-white/10 bg-white/5 hover:bg-white/10 transition disabled:opacity-60"
              >
                + Watchlist
              </button>
              <button
                type="button"
                disabled={loadingProgress}
                onClick={() => updateStatus("watching")}
                className="rounded-xl py-3 text-sm font-semibold border border-red-500/30 bg-red-600/15 text-red-200 hover:bg-red-600/25 transition disabled:opacity-60"
              >
                Watching
              </button>
              <button
                type="button"
                disabled={loadingProgress}
                onClick={() => updateStatus("completed")}
                className="rounded-xl py-3 text-sm font-semibold border border-green-500/30 bg-green-600/15 text-green-200 hover:bg-green-600/25 transition disabled:opacity-60"
              >
                Completed
              </button>
            </div>
          </div>

          {/* DELETE BUTTON (Admin only) */}
          {JSON.parse(localStorage.getItem("user"))?.role === "admin" && (
            <button
              onClick={handleDelete}
              className="bg-red-900/40 text-red-400 mt-4 px-5 py-2 rounded-md hover:bg-red-900/60"
            >
              Delete Movie
            </button>
          )}

          {/* HISTORY TIMELINE */}
          <div className="mt-10 text-gray-400 text-sm">
            Tip: Your watch progress is saved automatically in <span className="text-white">UserProgress</span>.
          </div>


        </div>
      </div>
    </div>
  );
};

export default MovieDetails;
