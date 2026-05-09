import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, Trash2, ArrowLeft, X } from "lucide-react";
import { toast } from "react-toastify";
import api from "../api/axios";

const AdminMovies = () => {
  const navigate = useNavigate();
  const [movies, setMovies] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    platform: "",
    genre: "",
    releaseYear: "",
    image: "",
    description: "",
  });
  const [preview, setPreview] = useState(null);

  const fetchMovies = async () => {
    try {
      const res = await api.get("/admin/movies");
      setMovies(res.data);
    } catch {
      toast.error("Failed to load movies");
    }
  };

  useEffect(() => {
    const run = async () => {
      await fetchMovies();
    };
    run();
  }, []);


  const handleAddMovie = async () => {

    if (!formData.title || !formData.platform) {
      toast.error("Title and platform are required");
      return;
    }

    try {
      await api.post("/movies", formData);
      toast.success("Movie added successfully");
      setShowModal(false);
      setFormData({
        title: "",
        platform: "",
        genre: "",
        releaseYear: "",
        image: "",
        description: "",
      });
      setPreview(null);
      fetchMovies();
    } catch {
      toast.error("Failed to add movie");
    }


  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this movie?")) return;
    try {
      await api.delete(`/movies/${id}`);
      toast.success("Movie deleted");
      fetchMovies();
    } catch {
      toast.error("Failed to delete movie");
    }

  };

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Navbar */}
      <nav className="flex items-center justify-between px-8 py-4 bg-[#111] border-b border-white/10 fixed w-full z-30">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate("/admin/dashboard")} className="text-gray-400 hover:text-white">
            <ArrowLeft size={20} />
          </button>
          <h1 className="text-xl font-bold text-red-600">Admin — Movies</h1>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 bg-red-600 hover:bg-red-700 px-4 py-2 rounded-lg font-semibold"
        >
          <Plus size={18} /> Add Movie
        </button>
      </nav>

      {/* Content */}
      <div className="pt-24 px-8 pb-12">
        {movies.length === 0 ? (
          <p className="text-gray-400 text-center mt-20">No movies found</p>
        ) : (
          <div className="grid xl:grid-cols-5 lg:grid-cols-4 md:grid-cols-3 sm:grid-cols-2 gap-6">
            {movies.map((movie) => (
              <div
                key={movie._id}
                className="bg-[#111] rounded-xl overflow-hidden border border-white/10 shadow-lg group"
              >
                <div className="aspect-[12/14] bg-black overflow-hidden relative">
                  <img
                    src={movie.image}
                    alt={movie.title}
                    className="w-full h-full object-cover"
                  />
                  <button
                    onClick={() => handleDelete(movie._id)}
                    className="absolute top-2 right-2 bg-red-600/80 p-2 rounded-full opacity-0 group-hover:opacity-100 transition hover:bg-red-700"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
                <div className="p-3">
                  <h3 className="font-bold text-sm truncate">{movie.title}</h3>
                  <p className="text-xs text-gray-400">{movie.platform}</p>
                  <p className="text-xs text-gray-300 mt-2">
                    <span className="text-purple-300">{movie.genre || ""}</span>
                    {movie.releaseYear ? ` • ${movie.releaseYear}` : ""}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add Movie Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 backdrop-blur-sm">
          <div className="bg-[#111] p-6 rounded-xl w-[400px] border border-white/10 shadow-2xl relative">
            <button
              onClick={() => { setShowModal(false); setPreview(null); }}
              className="absolute top-3 right-3 text-gray-400 hover:text-white"
            >
              <X size={20} />
            </button>
            <h2 className="text-xl font-bold mb-4">Add New Movie</h2>

            {preview && (
              <div className="mb-4 flex justify-center">
                <img src={preview} alt="preview" className="h-32 rounded-lg border border-white/20" />
              </div>
            )}

            <input
              placeholder="Title"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full mb-3 p-2 bg-black border border-white/20 rounded outline-none focus:border-red-600"
            />

            <select
              value={formData.platform}
              onChange={(e) => setFormData({ ...formData, platform: e.target.value })}
              className="w-full mb-3 p-2 bg-black border border-white/20 rounded outline-none focus:border-red-600"
            >
              <option value="">Select Platform</option>
              <option>Netflix</option>
              <option>Amazon Prime</option>
              <option>Disney+</option>
              <option>JioCinema</option>
            </select>

            <input
              placeholder="Genre"
              value={formData.genre}
              onChange={(e) => setFormData({ ...formData, genre: e.target.value })}
              className="w-full mb-3 p-2 bg-black border border-white/20 rounded outline-none focus:border-red-600"
            />

            <input
              placeholder="Release Year"
              value={formData.releaseYear}
              onChange={(e) => setFormData({ ...formData, releaseYear: e.target.value })}
              className="w-full mb-3 p-2 bg-black border border-white/20 rounded outline-none focus:border-red-600"
            />

            <textarea
              placeholder="Description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full mb-3 p-2 bg-black border border-white/20 rounded outline-none focus:border-red-600 h-24 resize-none"
            />

            <input
              placeholder="Poster Image URL"
              value={formData.image}
              onChange={(e) => { setFormData({ ...formData, image: e.target.value }); setPreview(e.target.value); }}
              className="w-full mb-4 p-2 bg-black border border-white/20 rounded outline-none focus:border-red-600"
            />

            <button
              onClick={handleAddMovie}
              className="w-full bg-red-600 hover:bg-red-700 py-2 rounded-lg font-semibold"
            >
              Add Movie
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminMovies;

