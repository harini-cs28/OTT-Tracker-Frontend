import api from "../api/axios";
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { toast } from "react-toastify";
import { Search, Plus, X, Tv, Calendar, Tag, MoreVertical, Play, Eye } from "lucide-react";

const Shows = () => {
  const user = JSON.parse(localStorage.getItem("user")) || {};
  const isAdmin = user.role === "admin";

  const [shows, setShows] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedGenre, setSelectedGenre] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [preview, setPreview] = useState(null);
  const [openMenu, setOpenMenu] = useState(null);
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    title: "",
    platform: "",
    image: "",
    genre: "",
    releaseYear: "",
    description: "",
  });

  const navigate = useNavigate();

  // Get unique genres
  const genres = [...new Set(shows.map(s => s.genre).filter(Boolean))];

  const fetchShows = async () => {
    setLoading(true);
    try {
      const res = await api.get("/shows");
      setShows(res.data);
    } catch {
      toast.error("Failed to load shows");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchShows();
  }, []);

  const deleteShow = async (id) => {
    if (!window.confirm("Are you sure you want to delete this show?")) return;
    try {
      await api.delete(`/shows/${id}`);
      toast.success("Show deleted successfully");
      fetchShows();
      setOpenMenu(null);
    } catch {
      toast.error("Deletion failed");
    }
  };

  const handleAddShow = async () => {
    if (!formData.title || !formData.platform || !formData.image) {
      toast.error("Please fill in all required fields");
      return;
    }

    try {
      await api.post("/shows", formData);
      toast.success("Show added successfully!");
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
      fetchShows();
    } catch {
      toast.error("Failed to add show");
    }
  };

  const filteredShows = shows.filter((s) => {
    const matchesSearch = (s.title || "").toLowerCase().includes(search.toLowerCase());
    const matchesGenre = !selectedGenre || s.genre === selectedGenre;
    return matchesSearch && matchesGenre;
  });

  // Loading Skeleton
  const LoadingSkeleton = () => (
    <div className="grid xl:grid-cols-6 lg:grid-cols-5 md:grid-cols-4 sm:grid-cols-3 grid-cols-2 gap-5">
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

  // Enhanced Show Card Component
  const ShowCard = ({ item }) => {
    const [imageError, setImageError] = useState(false);
    const posterFallback = "https://images.unsplash.com/photo-1578020190125-16ec4c1b76b8?auto=format&fit=crop&w=600&q=60";

    return (
      <div
        className="group relative flex flex-col rounded-lg overflow-hidden bg-[#0f0f0f] transition-all duration-300 cursor-pointer hover:scale-105 hover:z-10"
        onClick={() => navigate(`/show/${item._id}`, { state: { show: item } })}
      >
        {/* Poster Container */}
        <div className="relative w-full h-[280px] overflow-hidden rounded-lg bg-gradient-to-b from-black/20 to-black/80">
          <img
            src={imageError ? posterFallback : item.image}
            alt={item.title}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
            onError={() => setImageError(true)}
          />
          
          {/* Hover Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          
          {/* Genre Badge */}
          {item.genre && (
            <div className="absolute top-2 left-2 px-2 py-1 bg-black/70 backdrop-blur-sm rounded-md text-xs font-semibold text-white/90">
              {item.genre}
            </div>
          )}
          
          {/* Year Badge */}
          {item.releaseYear && (
            <div className="absolute top-2 right-2 px-2 py-1 bg-purple-600/80 backdrop-blur-sm rounded-md text-xs font-semibold text-white">
              {item.releaseYear}
            </div>
          )}

          {/* 3-dot Menu Button */}
          <button
            className="absolute bottom-2 right-2 bg-black/70 backdrop-blur-sm p-1.5 rounded-full hover:bg-black transition z-20 opacity-0 group-hover:opacity-100"
            onClick={(e) => {
              e.stopPropagation();
              setOpenMenu(openMenu === item._id ? null : item._id);
            }}
          >
            <MoreVertical size={16} />
          </button>

          {/* Dropdown Menu */}
          {openMenu === item._id && (
            <div
              className="absolute bottom-10 right-2 bg-black/95 backdrop-blur-md border border-white/20 rounded-lg p-2 w-44 z-30 text-sm shadow-xl"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                className="w-full text-left px-3 py-2 hover:bg-white/10 rounded flex items-center gap-2 transition"
                onClick={() => navigate(`/show/${item._id}`, { state: { show: item } })}
              >
                <Eye size={14} />
                View Details
              </button>
              {isAdmin && (
                <button
                  className="w-full text-left px-3 py-2 hover:bg-red-600/30 rounded text-red-400 flex items-center gap-2 transition"
                  onClick={() => deleteShow(item._id)}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M3 6h18"></path>
                    <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"></path>
                    <path d="M8 4h8"></path>
                  </svg>
                  Delete
                </button>
              )}
            </div>
          )}

          {/* Quick Action Button on Hover */}
          <div className="absolute bottom-0 left-0 right-0 p-3 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
            <button 
              className="w-full py-2 bg-purple-600 hover:bg-purple-700 rounded-md text-sm font-semibold transition flex items-center justify-center gap-2"
              onClick={(e) => {
                e.stopPropagation();
                navigate(`/show/${item._id}`, { state: { show: item } });
              }}
            >
              <Play size={14} />
              View Details
            </button>
          </div>
        </div>

        {/* Content Info */}
        <div className="mt-2 px-2 pb-3">
          <h3 className="text-sm font-semibold truncate text-white group-hover:text-purple-400 transition-colors">
            {item.title}
          </h3>
          <div className="flex items-center justify-between mt-1">
            <p className="text-xs text-white/50">{item.platform}</p>
            {item.seasons && (
              <span className="text-xs text-white/40">{item.seasons} Seasons</span>
            )}
          </div>
          {item.description && (
            <p className="text-xs text-white/40 mt-2 line-clamp-2">
              {item.description}
            </p>
          )}
        </div>

        {/* Hover Glow Shadow */}
        <div className="absolute inset-0 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none shadow-[0_0_20px_rgba(168,85,247,0.4)]" />
      </div>
    );
  };

  return (
    <div className="pt-24 px-6 sm:px-10 pb-16 bg-black text-white min-h-screen">
      {/* Hero Section */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-purple-600/20 via-pink-600/20 to-blue-600/20 mb-10 p-8 border border-white/10">
        <div className="relative z-10">
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight mb-3 flex items-center gap-3">
            <Tv size={48} className="text-purple-400" />
            TV Shows
          </h1>
          <p className="text-white/70 text-lg max-w-2xl">
            Discover binge-worthy series, trending shows, and all-time classics
          </p>
          <div className="flex gap-4 mt-6">
            <div className="flex items-center gap-2 text-sm text-white/60">
              <Tv size={16} />
              <span>{shows.length} Shows Available</span>
            </div>
          </div>
        </div>
        <div className="absolute top-0 right-0 w-64 h-64 bg-purple-600/20 rounded-full blur-3xl"></div>
      </div>

      {/* Search and Filter Section */}
      <div className="sticky top-20 z-20 mb-8 bg-black/80 backdrop-blur-xl rounded-xl border border-white/10 p-4">
        <div className="flex flex-wrap gap-4 items-center">
          {/* Search Bar */}
          <div className="flex-1 min-w-[200px]">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40" size={18} />
              <input
                placeholder="Search shows by title..."
                className="w-full bg-[#1a1a1a] border border-white/20 rounded-lg pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:border-purple-500 transition"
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
              className="bg-[#1a1a1a] border border-white/20 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-purple-500 transition"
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
              className="flex items-center gap-2 bg-purple-600 hover:bg-purple-700 px-5 py-2.5 rounded-lg font-semibold transition shadow-lg hover:shadow-purple-600/30"
            >
              <Plus size={18} /> Add Show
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
              <span className="inline-flex items-center gap-1 px-2 py-1 bg-purple-600/20 rounded-md text-xs">
                Search: {search}
                <X size={12} className="cursor-pointer hover:text-purple-400" onClick={() => setSearch("")} />
              </span>
            )}
            {selectedGenre && (
              <span className="inline-flex items-center gap-1 px-2 py-1 bg-purple-600/20 rounded-md text-xs">
                Genre: {selectedGenre}
                <X size={12} className="cursor-pointer hover:text-purple-400" onClick={() => setSelectedGenre("")} />
              </span>
            )}
          </div>
        )}
      </div>

      {/* Results Count */}
      <div className="mb-4 flex justify-between items-center">
        <p className="text-white/60 text-sm">
          Showing {filteredShows.length} of {shows.length} shows
        </p>
      </div>

      {/* Shows Grid */}
      {loading ? (
        <LoadingSkeleton />
      ) : filteredShows.length === 0 ? (
        <div className="text-center py-20">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-white/5 rounded-full mb-4">
            <Tv size={32} className="text-white/40" />
          </div>
          <p className="text-gray-400 text-lg">No shows found 🔍</p>
          <p className="text-white/40 text-sm mt-2">Try adjusting your search or filters</p>
        </div>
      ) : (
        <div className="grid xl:grid-cols-6 lg:grid-cols-5 md:grid-cols-4 sm:grid-cols-3 grid-cols-2 gap-5">
          {filteredShows.map((s) => (
            <ShowCard key={s._id} item={s} />
          ))}
        </div>
      )}

      {/* Add Show Modal */}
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

              <h2 className="text-2xl font-bold mb-2 bg-gradient-to-r from-purple-500 to-purple-300 bg-clip-text text-transparent">
                Add New Show
              </h2>
              <p className="text-white/50 text-sm mb-6">Fill in the details below</p>

              {preview && (
                <div className="mb-4 flex justify-center">
                  <img
                    src={preview}
                    alt="preview"
                    className="h-40 rounded-lg border-2 border-purple-500/30 shadow-lg object-cover"
                  />
                </div>
              )}

              <div className="space-y-3">
                <input
                  placeholder="Show Title *"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full px-4 py-2.5 bg-black/50 border border-white/20 rounded-lg focus:outline-none focus:border-purple-500 transition"
                />

                <select
                  value={formData.platform}
                  onChange={(e) => setFormData({ ...formData, platform: e.target.value })}
                  className="w-full px-4 py-2.5 bg-black/50 border border-white/20 rounded-lg focus:outline-none focus:border-purple-500 transition"
                >
                  <option value="">Select Platform *</option>
                  <option>Netflix</option>
                  <option>Amazon Prime</option>
                  <option>Disney+</option>
                  <option>JioCinema</option>
                  <option>Apple TV+</option>
                  <option>HBO Max</option>
                  <option>Hulu</option>
                </select>

                <input
                  placeholder="Genre"
                  value={formData.genre}
                  onChange={(e) => setFormData({ ...formData, genre: e.target.value })}
                  className="w-full px-4 py-2.5 bg-black/50 border border-white/20 rounded-lg focus:outline-none focus:border-purple-500 transition"
                />

                <input
                  placeholder="Release Year"
                  value={formData.releaseYear}
                  onChange={(e) => setFormData({ ...formData, releaseYear: e.target.value })}
                  className="w-full px-4 py-2.5 bg-black/50 border border-white/20 rounded-lg focus:outline-none focus:border-purple-500 transition"
                />

                <textarea
                  placeholder="Description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows="3"
                  className="w-full px-4 py-2.5 bg-black/50 border border-white/20 rounded-lg focus:outline-none focus:border-purple-500 transition resize-none"
                />

                <input
                  placeholder="Poster Image URL *"
                  value={formData.image}
                  onChange={(e) => {
                    setFormData({ ...formData, image: e.target.value });
                    setPreview(e.target.value);
                  }}
                  className="w-full px-4 py-2.5 bg-black/50 border border-white/20 rounded-lg focus:outline-none focus:border-purple-500 transition"
                />
              </div>

              <button
                onClick={handleAddShow}
                className="w-full mt-6 py-3 rounded-lg bg-purple-600 hover:bg-purple-700 font-semibold transition shadow-lg hover:shadow-purple-600/30"
              >
                Add Show
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Shows;