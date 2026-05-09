import api from "../api/axios";
import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { CalendarDays, Clock, XCircle, Plus, Wallet, CreditCard, AlertCircle, CheckCircle, Edit2, DollarSign } from "lucide-react";

const Subscriptions = () => {
  const [subs, setSubs] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [totalSpending, setTotalSpending] = useState(0);
  const [activeCount, setActiveCount] = useState(0);

  const [formData, setFormData] = useState({
    platform: "",
    amount: "",
    renewalDate: "",
    status: "active",
    notes: "",
  });

  /* ------------------ PLATFORM COLORS & ICONS ------------------ */
  const platformConfig = {
    Netflix: {
      gradient: "from-red-600 to-red-800",
      border: "border-red-500/30",
      icon: "🎬",
      bgLight: "bg-red-600/10",
    },
    "Amazon Prime": {
      gradient: "from-blue-500 to-blue-700",
      border: "border-blue-500/30",
      icon: "📦",
      bgLight: "bg-blue-600/10",
    },
    "Disney+": {
      gradient: "from-indigo-500 to-indigo-800",
      border: "border-indigo-500/30",
      icon: "✨",
      bgLight: "bg-indigo-600/10",
    },
    JioCinema: {
      gradient: "from-purple-600 to-purple-800",
      border: "border-purple-500/30",
      icon: "📱",
      bgLight: "bg-purple-600/10",
    },
    "Apple TV+": {
      gradient: "from-gray-600 to-gray-800",
      border: "border-gray-500/30",
      icon: "🍎",
      bgLight: "bg-gray-600/10",
    },
    "HBO Max": {
      gradient: "from-sky-600 to-sky-800",
      border: "border-sky-500/30",
      icon: "🎭",
      bgLight: "bg-sky-600/10",
    },
  };

  const defaultConfig = {
    gradient: "from-gray-700 to-gray-900",
    border: "border-gray-500/30",
    icon: "📺",
    bgLight: "bg-gray-600/10",
  };

  /* ------------------ DATE VALIDATION ------------------ */
  const validateDate = (date) => {
    const today = new Date();
    const selectedDate = new Date(date);
    today.setHours(0, 0, 0, 0);
    selectedDate.setHours(0, 0, 0, 0);
    return selectedDate >= today;
  };

  /* ------------------ FETCH SUBSCRIPTIONS ------------------ */
  const fetchSubs = async () => {
    setLoading(true);
    try {
      const res = await api.get("/subscriptions");
      setSubs(res.data);
      
      // Calculate total monthly spending and active count
      const total = res.data.reduce((sum, sub) => sum + (parseFloat(sub.amount) || 0), 0);
      const active = res.data.filter(sub => {
        const daysLeft = Math.ceil((new Date(sub.renewalDate) - new Date()) / (1000 * 60 * 60 * 24));
        return daysLeft > 0;
      }).length;
      
      setTotalSpending(total);
      setActiveCount(active);
    } catch {
      toast.error("Failed to load subscriptions");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubs();
  }, []);

  /* ------------------ DELETE SUBSCRIPTION ------------------ */
  const deleteSub = async (id) => {
    if (!window.confirm("Are you sure you want to delete this subscription?")) return;
    try {
      await api.delete(`/subscriptions/${id}`);
      toast.success("Subscription deleted");
      fetchSubs();
    } catch {
      toast.error("Delete failed");
    }
  };

  /* ------------------ ADD SUBSCRIPTION ------------------ */
  const addSubscription = async () => {
    if (!formData.platform || !formData.amount || !formData.renewalDate) {
      toast.error("Please fill all required fields");
      return;
    }

    const year = formData.renewalDate.split("-")[0];
    if (year.length !== 4) {
      toast.error("Year must be exactly 4 digits");
      return;
    }

    if (!validateDate(formData.renewalDate)) {
      toast.error("Renewal date cannot be in the past");
      return;
    }

    try {
      await api.post("/subscriptions", formData);
      toast.success("Subscription added successfully 🎉");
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

  /* ------------------ GET DAYS LEFT WITH COLOR ------------------ */
  const getDaysLeftInfo = (renewalDate) => {
    const daysLeft = Math.ceil((new Date(renewalDate) - new Date()) / (1000 * 60 * 60 * 24));
    
    if (daysLeft > 14) {
      return { text: `${daysLeft} days left`, color: "text-green-400", icon: "✅", urgent: false };
    } else if (daysLeft > 7) {
      return { text: `${daysLeft} days left`, color: "text-yellow-400", icon: "⚠️", urgent: false };
    } else if (daysLeft > 3) {
      return { text: `${daysLeft} days left`, color: "text-orange-400", icon: "⚠️", urgent: true };
    } else if (daysLeft > 0) {
      return { text: `${daysLeft} days left`, color: "text-red-400", icon: "🔴", urgent: true };
    } else {
      return { text: "Expired", color: "text-red-400 line-through", icon: "❌", urgent: true };
    }
  };

  /* ------------------ LOADING SKELETON ------------------ */
  const LoadingSkeleton = () => (
    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
      {[...Array(3)].map((_, i) => (
        <div key={i} className="rounded-2xl p-6 bg-[#0f0f0f] border border-white/10 animate-pulse">
          <div className="flex justify-between items-start">
            <div className="h-8 bg-gray-800 rounded w-32"></div>
            <div className="h-6 w-6 bg-gray-800 rounded"></div>
          </div>
          <div className="mt-4 h-6 bg-gray-800 rounded w-24"></div>
          <div className="mt-3 h-4 bg-gray-800 rounded w-40"></div>
          <div className="mt-2 h-4 bg-gray-800 rounded w-36"></div>
        </div>
      ))}
    </div>
  );

  /* ------------------ SUBSCRIPTION CARD ------------------ */
  const SubscriptionCard = ({ item }) => {
    const config = platformConfig[item.platform] || defaultConfig;
    const daysInfo = getDaysLeftInfo(item.renewalDate);
    const renewalDate = new Date(item.renewalDate);
    const isExpired = daysInfo.text === "Expired";

    return (
      <div className={`group relative rounded-2xl overflow-hidden bg-gradient-to-br ${config.gradient} shadow-xl transition-all duration-300 hover:scale-105 hover:shadow-2xl`}>
        <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full blur-2xl"></div>
        
        <div className="relative p-6">
          {/* Header */}
          <div className="flex justify-between items-start mb-4">
            <div className="flex items-center gap-3">
              <span className="text-3xl">{config.icon}</span>
              <h2 className="text-2xl font-bold">{item.platform}</h2>
            </div>
            <button
              onClick={() => deleteSub(item._id)}
              className="text-white/60 hover:text-red-400 transition p-1 rounded-full hover:bg-white/10"
            >
              <XCircle size={22} />
            </button>
          </div>

          {/* Amount */}
          <div className="mb-4">
            <p className="text-3xl font-bold flex items-baseline gap-1">
              ₹{parseFloat(item.amount).toLocaleString()}
              <span className="text-sm font-normal text-white/70">/month</span>
            </p>
          </div>

          {/* Renewal Info */}
          <div className="space-y-2 mb-4">
            <div className="flex items-center gap-2 text-sm text-white/80">
              <CalendarDays size={16} />
              <span>Renews on <span className="font-semibold">{renewalDate.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</span></span>
            </div>
            
            <div className="flex items-center gap-2 text-sm">
              <Clock size={16} />
              <span className={`font-semibold ${daysInfo.color} flex items-center gap-1`}>
                <span>{daysInfo.icon}</span>
                {daysInfo.text}
              </span>
            </div>
          </div>

          {/* Notes */}
          {item.notes && (
            <div className="mt-4 pt-4 border-t border-white/20">
              <p className="text-sm text-white/70 italic">
                💭 {item.notes}
              </p>
            </div>
          )}

          {/* Status Badge */}
          <div className={`absolute bottom-3 right-3 px-2 py-1 rounded-full text-xs font-semibold ${
            isExpired ? 'bg-red-600/80' : 'bg-green-600/80'
          } backdrop-blur-sm`}>
            {isExpired ? 'Expired' : 'Active'}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="pt-24 px-6 sm:px-10 pb-16 bg-black text-white min-h-screen">
      {/* Hero Section */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-green-600/20 via-emerald-600/20 to-teal-600/20 mb-10 p-8 border border-white/10">
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-3">
            <Wallet size={40} className="text-green-400" />
            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight">
              Subscriptions
            </h1>
          </div>
          <p className="text-white/70 text-lg max-w-2xl">
            Manage all your streaming subscriptions in one place
          </p>
        </div>
        <div className="absolute top-0 right-0 w-64 h-64 bg-green-600/20 rounded-full blur-3xl"></div>
      </div>

      {/* Stats Cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
        <div className="bg-gradient-to-br from-green-600/20 to-emerald-600/20 rounded-2xl p-6 border border-green-500/30">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-white/60 mb-1">Total Monthly Spend</p>
              <p className="text-3xl font-bold">₹{totalSpending.toLocaleString()}</p>
            </div>
            <DollarSign size={40} className="text-green-400 opacity-50" />
          </div>
        </div>
        
        <div className="bg-gradient-to-br from-blue-600/20 to-cyan-600/20 rounded-2xl p-6 border border-blue-500/30">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-white/60 mb-1">Active Subscriptions</p>
              <p className="text-3xl font-bold">{activeCount}</p>
            </div>
            <CheckCircle size={40} className="text-blue-400 opacity-50" />
          </div>
        </div>
        
        <div className="bg-gradient-to-br from-purple-600/20 to-pink-600/20 rounded-2xl p-6 border border-purple-500/30">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-white/60 mb-1">Total Subscriptions</p>
              <p className="text-3xl font-bold">{subs.length}</p>
            </div>
            <CreditCard size={40} className="text-purple-400 opacity-50" />
          </div>
        </div>
      </div>

      {/* Header with Add Button */}
      <div className="flex flex-wrap justify-between items-center gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-bold">Your Subscriptions</h2>
          <p className="text-white/50 text-sm mt-1">Keep track of your renewals and spending</p>
        </div>
        
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 px-5 py-2.5 rounded-xl font-semibold transition shadow-lg hover:shadow-green-600/30"
        >
          <Plus size={18} /> Add Subscription
        </button>
      </div>

      {/* Subscriptions Grid */}
      {loading ? (
        <LoadingSkeleton />
      ) : subs.length === 0 ? (
        <div className="text-center py-20">
          <div className="inline-flex items-center justify-center w-24 h-24 bg-white/5 rounded-full mb-6">
            <Wallet size={48} className="text-white/40" />
          </div>
          <p className="text-gray-400 text-lg">No subscriptions added yet</p>
          <p className="text-white/40 text-sm mt-2">Click "Add Subscription" to start tracking</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {subs.map((item) => (
            <SubscriptionCard key={item._id} item={item} />
          ))}
        </div>
      )}

      {/* Tip Section */}
      {subs.length > 0 && (
        <div className="mt-10 bg-yellow-600/10 rounded-xl p-4 border border-yellow-500/20">
          <div className="flex items-start gap-3">
            <AlertCircle size={20} className="text-yellow-400 mt-0.5" />
            <div>
              <p className="text-sm text-yellow-300 font-semibold mb-1">Pro Tip</p>
              <p className="text-sm text-yellow-300/80">
                Set reminders for renewals 3 days before expiry to avoid interruptions in your entertainment!
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Add Subscription Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 backdrop-blur-md p-4">
          <div className="bg-gradient-to-br from-[#1a1a1a] to-[#0a0a0a] rounded-2xl w-full max-w-md shadow-2xl border border-white/10 relative animate-in fade-in zoom-in duration-200">
            <div className="p-6">
              <button
                onClick={() => setShowModal(false)}
                className="absolute top-4 right-4 text-white/60 hover:text-white transition"
              >
                <XCircle size={22} />
              </button>

              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-full bg-green-600/20 flex items-center justify-center">
                  <Plus size={20} className="text-green-400" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold">Add Subscription</h2>
                  <p className="text-white/50 text-sm">Enter your streaming service details</p>
                </div>
              </div>

              <div className="space-y-4">
                {/* Platform Selection */}
                <div>
                  <label className="text-sm text-white/70 mb-2 block">Platform *</label>
                  <select
                    className="w-full px-4 py-2.5 bg-black/50 border border-white/20 rounded-xl focus:outline-none focus:border-green-500 transition"
                    value={formData.platform}
                    onChange={(e) => setFormData({ ...formData, platform: e.target.value })}
                  >
                    <option value="">Select Platform</option>
                    <option>Netflix</option>
                    <option>Amazon Prime</option>
                    <option>Disney+</option>
                    <option>JioCinema</option>
                    <option>Apple TV+</option>
                    <option>HBO Max</option>
                  </select>
                </div>

                {/* Amount */}
                <div>
                  <label className="text-sm text-white/70 mb-2 block">Monthly Amount (₹) *</label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40">₹</span>
                    <input
                      type="number"
                      placeholder="599"
                      value={formData.amount}
                      onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                      className="w-full pl-8 pr-4 py-2.5 bg-black/50 border border-white/20 rounded-xl focus:outline-none focus:border-green-500 transition"
                    />
                  </div>
                </div>

                {/* Renewal Date */}
                <div>
                  <label className="text-sm text-white/70 mb-2 block">Renewal Date *</label>
                  <input
                    type="date"
                    min={new Date().toISOString().split("T")[0]}
                    value={formData.renewalDate}
                    onChange={(e) => {
                      const value = e.target.value;
                      const year = value.split("-")[0];
                      if (year.length > 4) {
                        toast.error("Year must be 4 digits only");
                        return;
                      }
                      setFormData({ ...formData, renewalDate: value });
                    }}
                    className="w-full px-4 py-2.5 bg-black/50 border border-white/20 rounded-xl focus:outline-none focus:border-green-500 transition"
                  />
                </div>

                {/* Notes */}
                <div>
                  <label className="text-sm text-white/70 mb-2 block">Notes (Optional)</label>
                  <textarea
                    placeholder="Add any notes about this subscription..."
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    rows="3"
                    className="w-full px-4 py-2.5 bg-black/50 border border-white/20 rounded-xl focus:outline-none focus:border-green-500 transition resize-none"
                  />
                </div>
              </div>

              <div className="flex gap-3 mt-6">
                <button
                  onClick={() => setShowModal(false)}
                  className="flex-1 py-3 rounded-xl bg-white/10 hover:bg-white/20 transition font-semibold"
                >
                  Cancel
                </button>
                <button
                  onClick={addSubscription}
                  className="flex-1 py-3 rounded-xl bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 transition font-semibold shadow-lg"
                >
                  Add Subscription
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Subscriptions;