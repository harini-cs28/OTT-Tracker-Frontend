import axios from "axios";
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { toast } from "react-toastify";
import { Search, Plus, X } from "lucide-react";

const Shows = () => {
  const [shows, setShows] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [showModal, setShowModal] = useState(false);
  const [preview, setPreview] = useState(null);
  const [openMenu, setOpenMenu] = useState(null);

  const [formData, setFormData] = useState({
    title: "",
    platform: "",
    episode: "",
    image: "",
    status: "planned",
  });

  const navigate = useNavigate();
  const fetchShows = async () => {
    try {
      const token = localStorage.getItem("token");

      const res = await axios.get("http://localhost:5000/api/shows", {
        headers: { authorization: token },
      });

      setShows(res.data);
    } catch {
      toast.error("Failed to load shows");
    }
  };

  useEffect(() => {
    fetchShows();
  }, []);
  const deleteShow = async (id) => {
    if (!window.confirm("Delete this show?")) return;

    try {
      const token = localStorage.getItem("token");

      await axios.delete(`http://localhost:5000/api/shows/${id}`, {
        headers: { authorization: token },
      });

      toast.success("Show deleted");
      fetchShows();
    } catch {
      toast.error("Deletion failed");
    }
  };

  /* ================= STATUS UPDATE ================= */
  const updateStatus = async (id, newStatus) => {
    try {
      const token = localStorage.getItem("token");

      await axios.put(
        `http://localhost:5000/api/shows/${id}`,
        { status: newStatus },
        { headers: { authorization: token } }
      );

      toast.success("Status updated");
      fetchShows();
    } catch {
      toast.error("Failed to update");
    }
  };

  /* ================= ADD SHOW ================= */
  const handleAddShow = async () => {
    try {
      const token = localStorage.getItem("token");

      await axios.post("http://localhost:5000/api/shows", formData, {
        headers: { authorization: token },
      });

      toast.success("Show added!");
      setShowModal(false);
      setPreview(null);

      setFormData({
        title: "",
        platform: "",
        episode: "",
        image: "",
        status: "planned",
      });

      fetchShows();
    } catch {
      toast.error("Failed to add");
    }
  };

  /* ================= FILTER ================= */
  const filteredShows = shows.filter((s) => {
    const matchesSearch = s.title.toLowerCase().includes(search.toLowerCase());
    const matchesFilter = filter === "all" || s.status === filter;
    return matchesSearch && matchesFilter;
  });

  /* ================= SHOW CARD UI ================= */
  const ShowCard = ({ item }) => (
    <div
      className="relative group bg-[#101010] rounded-xl overflow-hidden shadow-lg border border-white/10 
                 hover:shadow-purple-900/50 hover:border-purple-400/40 cursor-pointer transition"
    >
      {/* POSTER */}
      <div className="aspect-[12/14] bg-black flex justify-center items-center overflow-hidden relative">
        <img
          src={item.image}
          alt={item.title}
          className="max-h-full max-w-full object-contain group-hover:scale-110 transition duration-300"
        />

        {/* 3-dot menu */}
        <button
          className="absolute top-3 right-3 bg-black/70 p-1.5 rounded-full hover:bg-black"
          onClick={(e) => {
            e.stopPropagation();
            setOpenMenu(openMenu === item._id ? null : item._id);
          }}
        >
          ⋮
        </button>

        {/* Dropdown */}
        {openMenu === item._id && (
          <div
            className="absolute top-12 right-3 bg-black/95 border border-white/20 rounded-lg p-2 w-44 z-20 text-sm"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="w-full text-left px-3 py-2 hover:bg-white/10 rounded"
              onClick={() =>
                navigate(`/show/${item._id}`, { state: { show: item } })
              }
            >
              Update Episode
            </button>

            <button
              className="w-full text-left px-3 py-2 hover:bg-white/10 rounded"
              onClick={() =>
                updateStatus(
                  item._id,
                  item.status === "planned"
                    ? "watching"
                    : item.status === "watching"
                    ? "completed"
                    : "planned"
                )
              }
            >
              Move to{" "}
              {item.status === "planned"
                ? "Watching"
                : item.status === "watching"
                ? "Completed"
                : "Planned"}
            </button>

            <button
              className="w-full text-left px-3 py-2 hover:bg-red-600/30 rounded text-red-400"
              onClick={() => deleteShow(item._id)}
            >
              Delete
            </button>
          </div>
        )}
      </div>

      {/* DETAILS */}
      <div className="p-3">
        <h3 className="font-bold text-sm truncate">{item.title}</h3>
        <p className="text-xs text-gray-400">{item.platform}</p>

        <p className="text-xs text-purple-300 mt-1">
          Episodes → {item.episode || "Not started"}
        </p>

        <span
          className={`inline-block mt-2 text-xs px-3 py-1 rounded-full capitalize ${
            item.status === "completed"
              ? "bg-green-600/30 text-green-300"
              : item.status === "watching"
              ? "bg-yellow-600/30 text-yellow-300"
              : "bg-blue-600/30 text-blue-300"
          }`}
        >
          {item.status}
        </span>
      </div>
    </div>
  );

  return (
    <div className="pt-28 pb-20 px-10 bg-black min-h-screen text-white">

      {/* HEADER */}
      <div className="flex justify-between items-center mb-10">
        <h1 className="text-4xl font-extrabold tracking-wide">📺 Shows</h1>

        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 bg-purple-600 hover:bg-purple-700 px-5 py-2 rounded-md font-semibold shadow-lg"
        >
          <Plus size={20} /> Add Show
        </button>
      </div>

      {/* SEARCH + FILTER */}
      <div className="flex flex-wrap gap-4 items-center mb-10 bg-[#0f0f0f]/80 backdrop-blur-xl p-4 rounded-xl border border-white/10">

        <div className="flex items-center bg-black/60 border border-white/20 px-3 py-2 rounded-md flex-1">
          <Search size={18} className="opacity-60 mr-2" />
          <input
            placeholder="Search shows..."
            className="bg-transparent outline-none flex-1"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="flex gap-3">
          {["all", "planned", "watching", "completed"].map((tab) => (
            <button
              key={tab}
              onClick={() => setFilter(tab)}
              className={`px-4 py-2 rounded-lg text-sm capitalize border border-white/20 transition ${
                filter === tab
                  ? "bg-purple-600"
                  : "bg-black hover:bg-white/10"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* SHOW GRID */}
      {filteredShows.length === 0 ? (
        <p className="text-gray-400 text-lg mt-12 text-center">
          No shows found 🔍
        </p>
      ) : (
        <div className="grid xl:grid-cols-6 lg:grid-cols-5 md:grid-cols-4 sm:grid-cols-3 grid-cols-2 gap-6">
          {filteredShows.map((s) => (
            <ShowCard key={s._id} item={s} />
          ))}
        </div>
      )}

      {/* ================= ADD SHOW MODAL ================= */}
      {showModal && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 backdrop-blur-md">
          <div className="bg-[#111] p-6 rounded-xl w-[380px] shadow-xl border border-white/10 relative">

            {/* CLOSE */}
            <button
              onClick={() => {
                setShowModal(false);
                setPreview(null);
              }}
              className="absolute top-3 right-3 text-white opacity-70 hover:opacity-100"
            >
              <X size={22} />
            </button>

            <h2 className="text-xl font-semibold mb-4">Add Show</h2>

            {/* Poster Preview */}
            {preview && (
              <div className="mb-4 flex justify-center">
                <img
                  src={preview}
                  alt="preview"
                  className="h-40 rounded-lg border border-white/20 shadow-md"
                />
              </div>
            )}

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
              placeholder="Poster URL"
              value={formData.image}
              onChange={(e) => {
                setFormData({ ...formData, image: e.target.value });
                setPreview(e.target.value);
              }}
              className="w-full mb-4 p-2 bg-black border border-white/20 rounded"
            />

            <button
              onClick={handleAddShow}
              className="w-full py-2 rounded-lg bg-purple-600 hover:bg-purple-700 font-semibold"
            >
              Add Show
            </button>
          </div>
        </div>
      )}

    </div>
  );
};

export default Shows;
