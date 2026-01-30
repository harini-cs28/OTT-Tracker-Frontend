import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router";
import { toast } from "react-toastify";
import { Search, Plus, X } from "lucide-react";

const MoviesPage = () => {
  const [movies, setMovies] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [showModal, setShowModal] = useState(false);

  const [formData, setFormData] = useState({
    title: "",
    platform: "",
    episode: "",
    image: "",
    status: "planned",
  });

  const [preview, setPreview] = useState(null); // Poster preview

  const navigate = useNavigate();

  /* ================= FETCH MOVIES ================= */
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

  useEffect(() => {
    fetchMovies();
  }, []);

  /* ================= ADD MOVIE ================= */
  const handleAddMovie = async () => {
    try {
      const token = localStorage.getItem("token");

      await axios.post("http://localhost:5000/api/movies", formData, {
        headers: { authorization: token },
      });

      toast.success("Movie added successfully!");
      setShowModal(false);
      setPreview(null);

      setFormData({
        title: "",
        platform: "",
        episode: "",
        image: "",
        status: "planned",
      });

      fetchMovies();
    } catch {
      toast.error("Failed to add movie");
    }
  };

  /* ================= FILTER LOGIC ================= */
  const filteredMovies = movies.filter((m) => {
    const matchesSearch = m.title.toLowerCase().includes(search.toLowerCase());
    const matchesFilter = filter === "all" || m.status === filter;
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="pt-28 px-10 pb-20 bg-black min-h-screen text-white">

      {/* ------------ HEADER ------------ */}
      <div className="flex justify-between items-center mb-10">
        <h1 className="text-4xl font-extrabold tracking-wide">
          🎬 Movies Library
        </h1>

        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 bg-red-600 hover:bg-red-700 px-5 py-2 rounded-md font-semibold shadow-lg"
        >
          <Plus size={20} /> Add Movie
        </button>
      </div>

      {/* ------------ SEARCH + FILTER BAR ------------ */}
      <div className="flex flex-wrap gap-4 items-center mb-10 bg-[#0f0f0f]/80 backdrop-blur-xl p-4 rounded-xl border border-white/10 shadow-lg">

        {/* SEARCH BAR */}
        <div className="flex items-center bg-black/60 border border-white/20 px-3 py-2 rounded-md flex-1">
          <Search className="opacity-60 mr-2" size={18} />
          <input
            type="text"
            placeholder="Search movies..."
            className="bg-transparent outline-none flex-1"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {/* FILTER TAGS */}
        <div className="flex gap-3">
          {["all", "planned", "watching", "completed"].map((tab) => (
            <button
              key={tab}
              onClick={() => setFilter(tab)}
              className={`px-4 py-2 rounded-lg text-sm capitalize border border-white/20 transition ${
                filter === tab
                  ? "bg-red-600"
                  : "bg-black hover:bg-white/10"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* ------------ MOVIES GRID ------------ */}
      {filteredMovies.length === 0 ? (
        <p className="text-gray-400 text-lg mt-12 text-center">
          No movies found 🔍
        </p>
      ) : (
        <div className="grid xl:grid-cols-6 lg:grid-cols-5 md:grid-cols-4 sm:grid-cols-3 grid-cols-2 gap-6">
          {filteredMovies.map((movie) => (
            <div
              key={movie._id}
              className="group relative rounded-xl overflow-hidden bg-[#101010] border border-white/10 shadow-lg cursor-pointer hover:shadow-red-900/50 hover:border-red-500/50 transition"
              onClick={() =>
                navigate(`/movie/${movie._id}`, { state: { movie } })
              }
            >
              {/* POSTER */}
              <div className="aspect-[12/14] flex-center bg-black overflow-hidden">
                <img
                  src={movie.image}
                  alt={movie.title}
                  className="max-h-full max-w-full object-contain transition duration-300 group-hover:scale-110"
                />
              </div>

              {/* DETAILS */}
              <div className="p-3">
                <h3 className="font-bold text-sm truncate">{movie.title}</h3>
                <p className="text-xs text-gray-400">{movie.platform}</p>

                <span
                  className={`inline-block mt-2 text-xs px-3 py-1 rounded-full capitalize ${
                    movie.status === "completed"
                      ? "bg-green-600/30 text-green-300"
                      : movie.status === "watching"
                      ? "bg-yellow-600/30 text-yellow-300"
                      : "bg-blue-600/30 text-blue-300"
                  }`}
                >
                  {movie.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ================= ADD MOVIE MODAL ================= */}
      {showModal && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 backdrop-blur-md">
          <div className="bg-[#111] p-6 rounded-xl w-[380px] shadow-xl border border-white/10 relative">

            {/* CLOSE BUTTON */}
            <button
              onClick={() => {
                setShowModal(false);
                setPreview(null);
              }}
              className="absolute top-3 right-3 text-white opacity-70 hover:opacity-100"
            >
              <X size={22} />
            </button>

            <h2 className="text-xl font-semibold mb-4">Add New Movie</h2>

            {/* Poster Preview */}
            {preview && (
              <div className="mb-4 flex justify-center">
                <img
                  src={preview}
                  alt="poster preview"
                  className="h-40 rounded-lg border border-white/20 shadow-md"
                />
              </div>
            )}

            {/* Form Fields */}
            <input
              placeholder="Title"
              value={formData.title}
              onChange={(e) =>
                setFormData({ ...formData, title: e.target.value })
              }
              className="w-full mb-3 p-2 bg-black border border-white/20 rounded"
            />

            <select
              value={formData.platform}
              onChange={(e) =>
                setFormData({ ...formData, platform: e.target.value })
              }
              className="w-full mb-3 p-2 bg-black border border-white/20 rounded"
            >
              <option>Select Platform</option>
              <option>Netflix</option>
              <option>Amazon Prime</option>
              <option>Disney+</option>
              <option>JioCinema</option>
            </select>

            <select
              value={formData.status}
              onChange={(e) =>
                setFormData({ ...formData, status: e.target.value })
              }
              className="w-full mb-3 p-2 bg-black border border-white/20 rounded"
            >
              <option value="planned">Planned</option>
              <option value="watching">Watching</option>
              <option value="completed">Completed</option>
            </select>

            <input
              placeholder="Episode"
              value={formData.episode}
              onChange={(e) =>
                setFormData({ ...formData, episode: e.target.value })
              }
              className="w-full mb-3 p-2 bg-black border border-white/20 rounded"
            />

            <input
              placeholder="Poster Image URL"
              value={formData.image}
              onChange={(e) => {
                setFormData({ ...formData, image: e.target.value });
                setPreview(e.target.value);
              }}
              className="w-full mb-4 p-2 bg-black border border-white/20 rounded"
            />

            <button
              onClick={handleAddMovie}
              className="w-full py-2 rounded-lg bg-red-600 hover:bg-red-700 font-semibold"
            >
              Add Movie
            </button>
          </div>
        </div>
      )}

    </div>
  );
};

export default MoviesPage;
