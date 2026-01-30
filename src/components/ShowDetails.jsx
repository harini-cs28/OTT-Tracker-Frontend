import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router";
import axios from "axios";
import { toast } from "react-toastify";

const ShowDetails = () => {
  const { state } = useLocation();
  const navigate = useNavigate();

  if (!state || !state.show) {
    return (
      <div className="pt-28 text-white bg-black min-h-screen text-center">
        No show data found
      </div>
    );
  }

  const { show } = state;
  const [episode, setEpisode] = useState(show.episode || "");

  /* ---------------- FORMAT EPISODE ---------------- */
  const formatEpisode = (input) => {
    let value = input.trim().toUpperCase();

    // Convert: 3x4 → S3 E4
    value = value.replace(/(\d+)[Xx](\d+)/, "S$1 E$2");

    // Convert: S3E4 → S3 E4
    value = value.replace(/(S\d+)\s*(E\d+)/, "$1 $2");

    return value;
  };

  /* ---------------- PARSE EPISODE ---------------- */
  const parseEpisode = (ep) => {
    const match = ep.match(/S(\d+)\s*E(\d+)/i);
    if (!match) return { season: 1, episode: 1 };
    return { season: Number(match[1]), episode: Number(match[2]) };
  };

  /* ---------------- NEXT EPISODE ---------------- */
  const incrementEpisode = () => {
    const { season, episode: ep } = parseEpisode(episode || "S1 E1");
    const newEp = `S${season} E${ep + 1}`;
    setEpisode(newEp);
  };

  /* ---------------- PREVIOUS EPISODE ---------------- */
  const decrementEpisode = () => {
    const { season, episode: ep } = parseEpisode(episode || "S1 E1");
    const newEp = `S${season} E${Math.max(ep - 1, 1)}`;
    setEpisode(newEp);
  };

  /* ---------------- SAVE UPDATE ---------------- */
  const handleUpdate = async () => {
    if (!episode.trim()) {
      toast.error("Episode cannot be empty");
      return;
    }

    const formatted = formatEpisode(episode);

    if (!window.confirm(`Save update: ${formatted}?`)) return;

    try {
      const token = localStorage.getItem("token");

      await axios.put(
        `http://localhost:5000/api/shows/episode/${show._id}`,
        { episode: formatted },
        { headers: { authorization: token } }
      );

      toast.success("Episode updated 🎉");
      navigate("/tracker");
    } catch (err) {
      console.error(err);
      toast.error("Update failed");
    }
  };

  return (
    <div className="pt-28 px-10 min-h-screen bg-black text-white">
      {/* BACK BUTTON */}
      <button
        className="mb-6 text-red-500 hover:underline"
        onClick={() => navigate(-1)}
      >
        ← Back
      </button>

      <div className="grid md:grid-cols-3 gap-10">

        {/* POSTER */}
        <img
          src={show.image}
          alt={show.title}
          className="rounded-lg shadow-xl"
        />

        {/* DETAILS */}
        <div>
          <h1 className="text-3xl font-bold">{show.title}</h1>

          <p className="text-gray-400 mt-2">
            Platform: <span className="text-white">{show.platform}</span>
          </p>

          <p className="text-gray-400 mt-1 capitalize">
            Status: <span className="text-white">{show.status}</span>
          </p>

          <p className="mt-4 text-lg">
            Current Episode:
            <b className="text-red-400 ml-2">
              {show.episode || "Not started"}
            </b>
          </p>

          {/* EPISODE INPUT */}
          <input
            value={episode}
            onChange={(e) => setEpisode(e.target.value)}
            placeholder="Enter new episode (Example: S3 E4)"
            className="w-full mt-3 p-3 rounded bg-[#111] border border-white/20 focus:outline-none"
          />

          {/* NEXT/PREV BUTTONS */}
          <div className="flex gap-4 mt-3">
            <button
              onClick={incrementEpisode}
              className="px-4 py-2 bg-green-600 hover:bg-green-700 rounded"
            >
              Next Episode
            </button>

            <button
              onClick={decrementEpisode}
              className="px-4 py-2 bg-gray-600 hover:bg-gray-700 rounded"
            >
              Previous Episode
            </button>
          </div>

          {/* SAVE BUTTON */}
          <button
            onClick={handleUpdate}
            className="mt-5 bg-red-600 hover:bg-red-700 px-5 py-2 rounded font-semibold"
          >
            Save Update
          </button>
        </div>
      </div>
    </div>
  );
};

export default ShowDetails;
