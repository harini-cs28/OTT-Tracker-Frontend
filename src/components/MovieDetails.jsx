import axios from "axios";
import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { toast } from "react-toastify";

const MovieDetails = () => {
  const navigate = useNavigate();
  const { state } = useLocation();

  if (!state || !state.movie) {
    return (
      <div className="pt-28 text-white text-center bg-black min-h-screen">
        No movie data found.
      </div>
    );
  }

  const { movie } = state;

  const [episode, setEpisode] = useState(movie.episode || "");
  const [status, setStatus] = useState(movie.status || "watching");

  /* ======================= UPDATE EPISODE ======================= */
  const handleSave = async () => {
    if (!episode.trim()) {
      toast.error("Episode cannot be empty");
      return;
    }

    try {
      const token = localStorage.getItem("token");

      await axios.put(
        `http://localhost:5000/api/movies/${movie._id}`,
        { episode, status },
        { headers: { authorization: token } }
      );

      toast.success("Progress updated 🎉");
      navigate("/tracker");
    } catch (err) {
      toast.error("Failed to update episode");
    }
  };

  /* ======================= DELETE MOVIE ======================= */
  const handleDelete = async () => {
    if (!window.confirm("Are you sure you want to delete this?")) return;

    try {
      const token = localStorage.getItem("token");

      await axios.delete(`http://localhost:5000/api/movies/${movie._id}`, {
        headers: { authorization: token },
      });

      toast.success("Deleted successfully");
      navigate("/tracker");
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
            src={movie.image}
            alt={movie.title}
            className="rounded-xl shadow-lg max-h-[500px] object-contain"
          />
        </div>

        {/* MAIN DETAILS */}
        <div className="col-span-2 space-y-6">

          {/* TITLE + PLATFORM */}
          <div>
            <h1 className="text-4xl font-bold">{movie.title}</h1>
            <p className="text-gray-400 mt-1">
              Platform: <span className="text-white">{movie.platform}</span>
            </p>
          </div>

          {/* STATUS SELECTOR */}
          <div>
            <p className="text-sm text-gray-400 mb-1">Status</p>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full p-2 bg-black border border-white/20 rounded"
            >
              <option value="planned">Planned</option>
              <option value="watching">Watching</option>
              <option value="completed">Completed</option>
            </select>
          </div>

          {/* EPISODE FIELD */}
          <div>
            <p className="text-sm text-gray-400 mb-1">Current Episode</p>
            <input
              value={episode}
              onChange={(e) => setEpisode(e.target.value)}
              placeholder="Enter new episode"
              className="w-full p-3 bg-black border border-white/20 rounded"
            />
          </div>

          {/* SAVE BUTTON */}
          <button
            onClick={handleSave}
            className="bg-red-600 px-5 py-2 rounded-md font-semibold hover:bg-red-700"
          >
            Save Update
          </button>

          {/* DELETE BUTTON */}
          <button
            onClick={handleDelete}
            className="bg-red-900/40 text-red-400 mt-3 px-5 py-2 rounded-md hover:bg-red-900/60"
          >
            Delete Movie
          </button>

          {/* HISTORY TIMELINE */}
          <div className="mt-10">
            <h2 className="text-xl font-semibold mb-3">Watch History</h2>

            {movie.history.length === 0 ? (
              <p className="text-gray-400">No history available</p>
            ) : (
              <div className="space-y-3 border-l border-white/20 pl-4 max-h-64 overflow-y-auto">

                {movie.history.map((h, index) => (
                  <div key={index} className="relative">

                    {/* Dot */}
                    <span className="absolute -left-3 top-2 w-2 h-2 bg-red-500 rounded-full"></span>

                    <p className="font-semibold">{h.episode}</p>
                    <p className="text-xs text-gray-400">
                      {new Date(h.date).toLocaleString()}
                    </p>
                  </div>
                ))}

              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MovieDetails;
