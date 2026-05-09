import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import api from "../api/axios";
import { toast } from "react-toastify";

const ShowDetails = () => {
  const { state } = useLocation();
  const navigate = useNavigate();

  const [progress, setProgress] = useState(null);

  // Separate loading states
  const [loadingProgress, setLoadingProgress] = useState(false);
  const [savingProgress, setSavingProgress] = useState(false);

  const [status, setStatus] = useState("planned");
  const [season, setSeason] = useState(1);
  const [episode, setEpisode] = useState(1);

  const show = state?.show;
  const showId = show?._id;

  const posterFallback =
    "https://images.unsplash.com/photo-1524985069026-dd778a71c7b4?auto=format&fit=crop&w=600&q=60";

  /* ======================= FETCH USER PROGRESS ======================= */
  useEffect(() => {
    if (!showId) return;

    const fetchProgress = async () => {
      setLoadingProgress(true);

      try {
        const res = await api.get("/progress");

        const found = (res.data || []).find(
          (p) =>
            p?.contentType === "show" &&
            String(p?.contentId) === String(showId)
        );

        setProgress(found || null);

        if (found) {
          setStatus(found.status || "planned");
          setSeason(
            typeof found.season === "number"
              ? Math.max(1, found.season)
              : 1
          );
          setEpisode(
            typeof found.episode === "number"
              ? Math.max(1, found.episode)
              : 1
          );
        }
      } catch (err) {
        console.error("Failed to fetch progress:", err);
      } finally {
        setLoadingProgress(false);
      }
    };

    fetchProgress();
  }, [showId]);

  /* ======================= UPDATE PROGRESS ======================= */
  const updateProgress = async () => {
    if (!showId) return;

    try {
      setSavingProgress(true);

      const payload = {
        contentType: "show",
        status,
        season: Math.max(1, Number(season) || 1),
        episode: Math.max(1, Number(episode) || 1),
      };

      const res = await api.put(`/progress/${showId}`, payload);

      setProgress(res.data);

      toast.success("Progress Updated");
    } catch (err) {
      console.error(err);
      toast.error("Failed to update progress");
    } finally {
      setSavingProgress(false);
    }
  };

  /* ======================= DELETE SHOW ======================= */
  const handleDelete = async () => {
    if (!window.confirm("Are you sure you want to delete this?")) return;

    try {
      await api.delete(`/shows/${showId}`);

      toast.success("Deleted successfully");

      navigate("/dashboard");
    } catch (err) {
      console.error(err);
      toast.error("Failed to delete");
    }
  };

  /* ======================= FALLBACK IF SHOW MISSING ======================= */
  if (!show) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold">Show not found</h1>
          <button
            onClick={() => navigate(-1)}
            className="mt-4 bg-red-600 px-4 py-2 rounded-lg"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  const derivedStatus = progress?.status || status || "planned";

  return (
    <div className="pt-28 px-6 md:px-10 min-h-screen bg-black text-white">
      {/* BACK BUTTON */}
      <button
        className="mb-6 text-red-500 hover:underline"
        onClick={() => navigate(-1)}
      >
        ← Back
      </button>

      <div className="grid md:grid-cols-3 gap-10">
        {/* POSTER */}
        <div className="flex justify-center">
          <img
            src={show?.image || posterFallback}
            alt={show?.title || "Show"}
            className="rounded-xl shadow-2xl max-h-[520px] object-cover"
          />
        </div>

        {/* DETAILS */}
        <div className="md:col-span-2">
          <h1 className="text-4xl font-bold">{show?.title}</h1>

          <p className="text-gray-400 mt-3">
            Platform:{" "}
            <span className="text-white font-medium">
              {show?.platform || "Unknown"}
            </span>
          </p>

          {show?.genre && (
            <p className="text-gray-400 mt-2">
              Genre:{" "}
              <span className="text-white">{show.genre}</span>
            </p>
          )}

          {show?.releaseYear && (
            <p className="text-gray-400 mt-2">
              Release Year:{" "}
              <span className="text-white">{show.releaseYear}</span>
            </p>
          )}

          {show?.description && (
            <p className="mt-6 text-gray-300 leading-relaxed">
              {show.description}
            </p>
          )}

          {/* PROGRESS PANEL */}
          <div className="mt-8 rounded-2xl border border-white/10 bg-[#0f0f0f]/60 backdrop-blur-xl p-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs uppercase tracking-widest text-white/50">
                  Your Status
                </div>

                <div className="text-2xl font-bold mt-2 capitalize">
                  {derivedStatus}
                </div>
              </div>

              <div className="text-right">
                <div className="text-xs text-white/50">
                  Last Updated
                </div>

                <div className="text-sm text-white/70 mt-2">
                  {progress?.updatedAt
                    ? new Date(progress.updatedAt).toLocaleString()
                    : "No progress yet"}
                </div>
              </div>
            </div>

            {/* FORM */}
            <div className="mt-6 grid md:grid-cols-2 gap-4">
              {/* STATUS */}
              <div>
                <label className="text-sm text-white/60">
                  Status
                </label>

                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  disabled={savingProgress}
                  className="mt-2 w-full bg-black border border-white/10 rounded-xl px-4 py-3 text-white outline-none"
                >
                  <option value="planned">Planned</option>
                  <option value="watching">Watching</option>
                  <option value="completed">Completed</option>
                </select>
              </div>

              {/* SEASON + EPISODE */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm text-white/60">
                    Season
                  </label>

                  <input
                    type="number"
                    min={1}
                    value={season}
                    disabled={savingProgress}
                    onChange={(e) =>
                      setSeason(
                        Math.max(1, Number(e.target.value) || 1)
                      )
                    }
                    className="mt-2 w-full bg-black border border-white/10 rounded-xl px-4 py-3 text-white outline-none"
                  />
                </div>

                <div>
                  <label className="text-sm text-white/60">
                    Episode
                  </label>

                  <input
                    type="number"
                    min={1}
                    value={episode}
                    disabled={savingProgress}
                    onChange={(e) =>
                      setEpisode(
                        Math.max(1, Number(e.target.value) || 1)
                      )
                    }
                    className="mt-2 w-full bg-black border border-white/10 rounded-xl px-4 py-3 text-white outline-none"
                  />
                </div>
              </div>
            </div>

            {/* ACTION BUTTON */}
            <div className="mt-6 flex justify-end">
              <button
                onClick={updateProgress}
                disabled={savingProgress || loadingProgress}
                className="bg-red-600 hover:bg-red-700 transition px-6 py-3 rounded-xl font-semibold disabled:opacity-50"
              >
                {savingProgress ? "Saving..." : "Update Progress"}
              </button>
            </div>
          </div>

          {/* DELETE BUTTON FOR ADMIN */}
          {JSON.parse(localStorage.getItem("user"))?.role === "admin" && (
            <button
              onClick={handleDelete}
              className="mt-6 bg-red-900/40 text-red-400 px-5 py-3 rounded-xl hover:bg-red-900/60 transition"
            >
              Delete Show
            </button>
          )}

          {/* FOOTER NOTE */}
          <div className="mt-8 text-gray-500 text-sm">
            Tip: Keep your episode progress updated for accurate
            Continue Watching recommendations.
          </div>
        </div>
      </div>
    </div>
  );
};

export default ShowDetails;