import React, { useEffect, useState } from "react";
import api from "../api/axios";
import { useNavigate } from "react-router";
import { toast } from "react-toastify";
import { Search, Plus, X, Film, Calendar, Tag, Star } from "lucide-react";

const MoviesPage = () => {
  const user = JSON.parse(localStorage.getItem("user")) || {};
  const isAdmin = user.role === "admin";
  const [movies, setMovies] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [selectedGenre, setSelectedGenre] = useState("");

  const [formData, setFormData] = useState({
    title: "",
    platform: "",
    image: "",
    genre: "",
    releaseYear: "",
    description: "",
  });

  const [preview, setPreview] = useState(null);

  const navigate = useNavigate();

  // Get unique genres for filter
  const genres = [...new Set(movies.map(m => m.genre).filter(Boolean))];

  /* ================= FETCH MOVIES ================= */
  const fetchMovies = async () => {
    setLoading(true);
    try {
      const res = await api.get("/movies");
      setMovies(res.data);
    } catch {
      toast.error("Failed to load movies");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMovies();
  }, []);

  /* ================= ADD MOVIE ================= */
  const handleAddMovie = async () => {
    if (!formData.title || !formData.platform || !formData.image) {
      toast.error("Please fill in all required fields");
      return;
    }

    try {
      const payload = {
        title: formData.title,
        platform: formData.platform,
        image: formData.image,
        genre: formData.genre,
        description: formData.description,
        releaseYear: formData.releaseYear,
      };

      await api.post("/movies", payload);

      toast.success("Movie added successfully!");
      setShowModal(false);
      setPreview(null);
      setFormData({
        title: "",
        platform: "",
        image: "",
        genre: "",
        releaseYear: "",
        description: "",
      });
      fetchMovies();
    } catch {
      toast.error("Failed to add movie");
    }
  };

  /* ================= FILTER LOGIC ================= */
  const filteredMovies = movies.filter((m) => {
    const matchesSearch = (m.title || "")
      .toLowerCase()
      .includes(search.toLowerCase());
    
    const matchesGenre = !selectedGenre || m.genre === selectedGenre;
    
    return matchesSearch && matchesGenre;
  });

  // Movie Card Component
  const MovieCard = ({ movie }) => {
    const [imageError, setImageError] = useState(false);
    const posterFallback = "https://images.unsplash.com/photo-1485846234645-a62644f84728?auto=format&fit=crop&w=600&q=60";

    return (
      <div
        className="group relative flex flex-col rounded-lg overflow-hidden bg-[#0f0f0f] transition-all duration-300 cursor-pointer hover:scale-105 hover:z-10"
        onClick={() => navigate(`/movie/${movie._id}`, { state: { movie } })}
      >
        {/* Poster Container */}
        <div className="relative w-full h-[280px] overflow-hidden rounded-lg bg-gradient-to-b from-black/20 to-black/80">
          <img
            src={imageError ? posterFallback : movie.image}
            alt={movie.title}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
            onError={() => setImageError(true)}
          />
          
          {/* Hover Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          
          {/* Genre Badge */}
          {movie.genre && (
            <div className="absolute top-2 left-2 px-2 py-1 bg-black/70 backdrop-blur-sm rounded-md text-xs font-semibold text-white/90">
              {movie.genre}
            </div>
          )}
          
          {/* Year Badge */}
          {movie.releaseYear && (
            <div className="absolute top-2 right-2 px-2 py-1 bg-red-600/80 backdrop-blur-sm rounded-md text-xs font-semibold text-white">
              {movie.releaseYear}
            </div>
          )}

          {/* Quick Actions on Hover */}
          <div className="absolute bottom-0 left-0 right-0 p-3 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
            <button 
              className="w-full py-2 bg-red-600 hover:bg-red-700 rounded-md text-sm font-semibold transition"
              onClick={(e) => {
                e.stopPropagation();
                navigate(`/movie/${movie._id}`, { state: { movie } });
              }}
            >
              Watch Now
            </button>
          </div>
        </div>

        {/* Content Info */}
        <div className="mt-2 px-2 pb-3">
          <h3 className="text-sm font-semibold truncate text-white group-hover:text-red-400 transition-colors">
            {movie.title}
          </h3>
          <div className="flex items-center justify-between mt-1">
            <p className="text-xs text-white/50">{movie.platform}</p>
            {movie.rating && (
              <div className="flex items-center gap-1">
                <Star size={10} className="text-yellow-400 fill-yellow-400" />
                <span className="text-xs text-white/70">{movie.rating}</span>
              </div>
            )}
          </div>
          {movie.description && (
            <p className="text-xs text-white/40 mt-2 line-clamp-2">
              {movie.description}
            </p>
          )}
        </div>

        {/* Hover Glow Shadow */}
        <div className="absolute inset-0 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none shadow-[0_0_20px_rgba(239,68,68,0.4)]" />
      </div>
    );
  };

  // Loading Skeleton
  const LoadingSkeleton = () => (
    <div className="grid xl:grid-cols-6 lg:grid-cols-5 md:grid-cols-4 sm:grid-cols-3 grid-cols-2 gap-6">
      {[...Array(12)].map((_, i) => (
        <div key={i} className="flex flex-col rounded-lg overflow-hidden bg-[#0f0f0f] animate-pulse">
          <div className="w-full h-[280px] bg-gray-800 rounded-lg"></div>
          <div className="mt-2 px-2 pb-3">
            <div className="h-4 bg-gray-800 rounded w-3/4 mb-2"></div>
            <div className="h-3 bg-gray-800 rounded w-1/2"></div>
          </div>
        </div>
      ))}
    </div>
  );

  return (
    <div className="pt-24 px-6 sm:px-10 pb-16 bg-black text-white min-h-screen">
      {/* Hero Section */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-red-600/20 via-purple-600/20 to-blue-600/20 mb-10 p-8 border border-white/10">
        <div className="relative z-10">
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight mb-3">
            Movies Library
          </h1>
          <p className="text-white/70 text-lg max-w-2xl">
            Discover and watch the latest movies, classics, and exclusive content
          </p>
          <div className="flex gap-4 mt-6">
            <div className="flex items-center gap-2 text-sm text-white/60">
              <Film size={16} />
              <span>{movies.length} Movies Available</span>
            </div>
          </div>
        </div>
        <div className="absolute top-0 right-0 w-64 h-64 bg-red-600/20 rounded-full blur-3xl"></div>
      </div>

      {/* Search and Filter Section */}
      <div className="sticky top-20 z-20 mb-8 bg-black/80 backdrop-blur-xl rounded-xl border border-white/10 p-4">
        <div className="flex flex-wrap gap-4 items-center">
          {/* Search Bar */}
          <div className="flex-1 min-w-[200px]">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40" size={18} />
              <input
                type="text"
                placeholder="Search movies by title..."
                className="w-full bg-[#1a1a1a] border border-white/20 rounded-lg pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:border-red-500 transition"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          {/* Genre Filter */}
          {genres.length > 0 && (
            <select
              value={selectedGenre}
              onChange={(e) => setSelectedGenre(e.target.value)}
              className="bg-[#1a1a1a] border border-white/20 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-red-500 transition"
            >
              <option value="">All Genres</option>
              {genres.map(genre => (
                <option key={genre} value={genre}>{genre}</option>
              ))}
            </select>
          )}

          {/* Admin Add Button */}
          {isAdmin && (
            <button
              onClick={() => setShowModal(true)}
              className="flex items-center gap-2 bg-red-600 hover:bg-red-700 px-5 py-2.5 rounded-lg font-semibold transition shadow-lg hover:shadow-red-600/30"
            >
              <Plus size={18} /> Add Movie
            </button>
          )}

          {/* Clear Filters */}
          {(search || selectedGenre) && (
            <button
              onClick={() => {
                setSearch("");
                setSelectedGenre("");
              }}
              className="text-white/60 hover:text-white text-sm transition"
            >
              Clear filters
            </button>
          )}
        </div>

        {/* Active Filters */}
        {(search || selectedGenre) && (
          <div className="flex flex-wrap gap-2 mt-3 pt-3 border-t border-white/10">
            {search && (
              <span className="inline-flex items-center gap-1 px-2 py-1 bg-red-600/20 rounded-md text-xs">
                Search: {search}
                <X size={12} className="cursor-pointer hover:text-red-400" onClick={() => setSearch("")} />
              </span>
            )}
            {selectedGenre && (
              <span className="inline-flex items-center gap-1 px-2 py-1 bg-red-600/20 rounded-md text-xs">
                Genre: {selectedGenre}
                <X size={12} className="cursor-pointer hover:text-red-400" onClick={() => setSelectedGenre("")} />
              </span>
            )}
          </div>
        )}
      </div>

      {/* Results Count */}
      <div className="mb-4 flex justify-between items-center">
        <p className="text-white/60 text-sm">
          Showing {filteredMovies.length} of {movies.length} movies
        </p>
      </div>

      {/* Movies Grid */}
      {loading ? (
        <LoadingSkeleton />
      ) : filteredMovies.length === 0 ? (
        <div className="text-center py-20">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-white/5 rounded-full mb-4">
            <Film size={32} className="text-white/40" />
          </div>
          <p className="text-gray-400 text-lg">No movies found 🔍</p>
          <p className="text-white/40 text-sm mt-2">Try adjusting your search or filters</p>
        </div>
      ) : (
        <div className="grid xl:grid-cols-6 lg:grid-cols-5 md:grid-cols-4 sm:grid-cols-3 grid-cols-2 gap-5">
          {filteredMovies.map((movie) => (
            <MovieCard key={movie._id} movie={movie} />
          ))}
        </div>
      )}

      {/* Add Movie Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 backdrop-blur-md p-4">
          <div className="bg-gradient-to-br from-[#1a1a1a] to-[#0a0a0a] rounded-2xl w-full max-w-md shadow-2xl border border-white/10 relative animate-in fade-in zoom-in duration-200">
            <div className="p-6">
              <button
                onClick={() => {
                  setShowModal(false);
                  setPreview(null);
                }}
                className="absolute top-4 right-4 text-white/60 hover:text-white transition"
              >
                <X size={22} />
              </button>

              <h2 className="text-2xl font-bold mb-2 bg-gradient-to-r from-red-500 to-red-300 bg-clip-text text-transparent">
                Add New Movie
              </h2>
              <p className="text-white/50 text-sm mb-6">Fill in the details below</p>

              {preview && (
                <div className="mb-4 flex justify-center">
                  <img
                    src={preview}
                    alt="preview"
                    className="h-40 rounded-lg border-2 border-red-500/30 shadow-lg object-cover"
                  />
                </div>
              )}

              <div className="space-y-3">
                <input
                  placeholder="Movie Title *"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full px-4 py-2.5 bg-black/50 border border-white/20 rounded-lg focus:outline-none focus:border-red-500 transition"
                />

                <select
                  value={formData.platform}
                  onChange={(e) => setFormData({ ...formData, platform: e.target.value })}
                  className="w-full px-4 py-2.5 bg-black/50 border border-white/20 rounded-lg focus:outline-none focus:border-red-500 transition"
                >
                  <option value="">Select Platform *</option>
                  <option>Netflix</option>
                  <option>Amazon Prime</option>
                  <option>Disney+</option>
                  <option>JioCinema</option>
                  <option>Apple TV+</option>
                  <option>HBO Max</option>
                </select>

                <input
                  placeholder="Genre"
                  value={formData.genre}
                  onChange={(e) => setFormData({ ...formData, genre: e.target.value })}
                  className="w-full px-4 py-2.5 bg-black/50 border border-white/20 rounded-lg focus:outline-none focus:border-red-500 transition"
                />

                <input
                  placeholder="Release Year"
                  value={formData.releaseYear}
                  onChange={(e) => setFormData({ ...formData, releaseYear: e.target.value })}
                  className="w-full px-4 py-2.5 bg-black/50 border border-white/20 rounded-lg focus:outline-none focus:border-red-500 transition"
                />

                <textarea
                  placeholder="Description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows="3"
                  className="w-full px-4 py-2.5 bg-black/50 border border-white/20 rounded-lg focus:outline-none focus:border-red-500 transition resize-none"
                />

                <input
                  placeholder="Poster Image URL *"
                  value={formData.image}
                  onChange={(e) => {
                    setFormData({ ...formData, image: e.target.value });
                    setPreview(e.target.value);
                  }}
                  className="w-full px-4 py-2.5 bg-black/50 border border-white/20 rounded-lg focus:outline-none focus:border-red-500 transition"
                />
              </div>

              <button
                onClick={handleAddMovie}
                className="w-full mt-6 py-3 rounded-lg bg-red-600 hover:bg-red-700 font-semibold transition shadow-lg hover:shadow-red-600/30"
              >
                Add Movie
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MoviesPage;