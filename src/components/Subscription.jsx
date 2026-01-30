import axios from "axios";
import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { CalendarDays, Clock, XCircle, Plus } from "lucide-react";

const Subscriptions = () => {
  const [subs, setSubs] = useState([]);
  const [showModal, setShowModal] = useState(false);

  const [formData, setFormData] = useState({
    platform: "",
    amount: "",
    renewalDate: "",
    status: "active",
    notes: "",
  });

  /* ------------------ FRONTEND-ONLY OFFERS ------------------ */
  const platformOffers = {
    Netflix: ["Flat 20% off for new users", "₹50 cashback via UPI"],
    "Amazon Prime": ["3 months for ₹399", "Free delivery benefits"],
    "Disney+": ["Student discount available", "Bundle with Hotstar Sports"],
    JioCinema: ["₹29 Plan available", "IPL Season Pass discount"],
  };

  /* ------------------ PLATFORM COLORS ------------------ */
  const platformColors = {
    Netflix: "from-red-600 to-red-800",
    "Amazon Prime": "from-blue-500 to-blue-700",
    "Disney+": "from-indigo-500 to-indigo-800",
    JioCinema: "from-purple-600 to-purple-800",
  };

  /* ------------------ FETCH SUBSCRIPTIONS ------------------ */
  const fetchSubs = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get("http://localhost:5000/api/subscriptions", {
        headers: { authorization: token },
      });
      setSubs(res.data);
    } catch {
      toast.error("Failed to load subscriptions");
    }
  };

  useEffect(() => {
    fetchSubs();
  }, []);

  /* ------------------ DELETE SUB ------------------ */
  const deleteSub = async (id) => {
    if (!window.confirm("Delete subscription?")) return;

    try {
      const token = localStorage.getItem("token");
      await axios.delete(`http://localhost:5000/api/subscriptions/${id}`, {
        headers: { authorization: token },
      });
      toast.success("Subscription deleted");
      fetchSubs();
    } catch {
      toast.error("Delete failed");
    }
  };

  /* ------------------ ADD SUB ------------------ */
  const addSubscription = async () => {
    try {
      const token = localStorage.getItem("token");

      await axios.post("http://localhost:5000/api/subscriptions", formData, {
        headers: { authorization: token },
      });

      toast.success("Subscription added");
      setShowModal(false);

      setFormData({
        platform: "",
        amount: "",
        renewalDate: "",
        status: "active",
        notes: "",
      });

      fetchSubs();
    } catch {
      toast.error("Failed to add subscription");
    }
  };

  /* ------------------ UI ------------------ */
  return (
    <div className="pt-28 px-10 pb-14 min-h-screen text-white bg-black">

      {/* HEADER */}
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">My Subscriptions</h1>

        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 bg-red-600 hover:bg-red-700 px-4 py-2 rounded-lg font-semibold"
        >
          <Plus size={20} /> Add Subscription
        </button>
      </div>

      {/* GRID */}
      <div className="grid md:grid-cols-3 gap-8">
        {subs.map((item) => {
          const daysLeft = Math.ceil(
            (new Date(item.renewalDate) - new Date()) / (1000 * 60 * 60 * 24)
          );

          return (
            <div
              key={item._id}
              className={`rounded-xl p-5 shadow-lg bg-gradient-to-br ${
                platformColors[item.platform] || "from-gray-700 to-gray-900"
              }`}
            >
              {/* HEADER */}
              <div className="flex justify-between">
                <h2 className="text-2xl font-bold">{item.platform}</h2>

                <button
                  onClick={() => deleteSub(item._id)}
                  className="text-white/80 hover:text-red-300"
                >
                  <XCircle size={26} />
                </button>
              </div>

              {/* AMOUNT */}
              <p className="mt-2 text-lg font-semibold">₹{item.amount}/month</p>

              {/* RENEWAL */}
              <div className="flex items-center gap-2 mt-3 text-sm opacity-90">
                <CalendarDays size={16} />
                <p>
                  Renews on:{" "}
                  <span className="font-semibold">
                    {new Date(item.renewalDate).toLocaleDateString()}
                  </span>
                </p>
              </div>

              {/* COUNTDOWN */}
              <div className="flex items-center gap-2 mt-2 text-sm">
                <Clock size={16} />
                <p>
                  {daysLeft > 0 ? (
                    <span className="text-yellow-300 font-semibold">
                      {daysLeft} days left
                    </span>
                  ) : (
                    <span className="text-red-300 font-semibold">Expired</span>
                  )}
                </p>
              </div>

              {/* OFFERS */}
              <div className="mt-4">
                <h3 className="font-semibold mb-2">Offers</h3>
                {platformOffers[item.platform]?.map((offer, index) => (
                  <p
                    key={index}
                    className="text-sm bg-white/20 px-2 py-1 rounded-md mb-1"
                  >
                    🎁 {offer}
                  </p>
                ))}
              </div>

              {/* NOTES */}
              {item.notes && (
                <p className="mt-4 text-sm italic opacity-90">
                  Note: {item.notes}
                </p>
              )}
            </div>
          );
        })}
      </div>

      {/* ---------------- MODAL ---------------- */}
      {showModal && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
          <div className="bg-[#111] p-6 w-[380px] rounded-xl shadow-2xl">

            <h2 className="text-xl font-bold mb-4">Add Subscription</h2>

            <select
              className="w-full mb-3 p-2 bg-black border border-white/20 rounded"
              value={formData.platform}
              onChange={(e) =>
                setFormData({ ...formData, platform: e.target.value })
              }
            >
              <option value="">Select Platform</option>
              <option>Netflix</option>
              <option>Amazon Prime</option>
              <option>Disney+</option>
              <option>JioCinema</option>
            </select>

            <input
              type="number"
              placeholder="Amount (₹)"
              value={formData.amount}
              onChange={(e) =>
                setFormData({ ...formData, amount: e.target.value })
              }
              className="w-full mb-3 p-2 bg-black border border-white/20 rounded"
            />

            <input
              type="date"
              value={formData.renewalDate}
              onChange={(e) =>
                setFormData({ ...formData, renewalDate: e.target.value })
              }
              className="w-full mb-3 p-2 bg-black border border-white/20 rounded"
            />

            <textarea
              placeholder="Notes (optional)"
              value={formData.notes}
              onChange={(e) =>
                setFormData({ ...formData, notes: e.target.value })
              }
              className="w-full mb-4 p-2 bg-black border border-white/20 rounded"
            />

            {/* BUTTONS */}
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setShowModal(false)}
                className="bg-gray-600 px-4 py-2 rounded"
              >
                Cancel
              </button>
              <button
                onClick={addSubscription}
                className="bg-red-600 px-4 py-2 rounded font-semibold"
              >
                Add
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default Subscriptions;