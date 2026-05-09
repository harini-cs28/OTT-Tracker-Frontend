import React, { useEffect, useMemo, useState } from "react";
import { Film, Tv, Users, CreditCard, Layers, Flame } from "lucide-react";
import { toast } from "react-toastify";
import api from "../api/axios";
import AdminLayout from "./AdminLayout";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

const AdminDashboard = () => {
  const [analytics, setAnalytics] = useState(null);
  const [activity, setActivity] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchAll = async () => {
    try {
      setLoading(true);
      
      const [analyticsRes, activityRes] = await Promise.all([
        api.get("/admin/analytics"),
        api.get("/admin/activity"),
      ]);

      const analyticsData = analyticsRes.data;
      setAnalytics(analyticsData);
      setActivity(activityRes.data?.activity || []);
      
    } catch (err) {
      console.error("AdminDashboard fetch error", {
        hasToken: !!localStorage.getItem("token"),
        error: err,
      });

      const status = err?.response?.status;
      const message = err?.response?.data?.message || err?.message;
      console.error("AdminDashboard error details", { status, message });

      toast.error("Failed to load admin dashboard");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
  }, []);

  const overviewCards = useMemo(() => {
    const a = analytics || {};
    return [
      {
        label: "Total Movies",
        value: a.totalMovies || 0,
        icon: <Film size={20} />,
        accent: "from-red-500/30 to-red-500/0 border-red-500/40",
      },
      {
        label: "Total Shows",
        value: a.totalShows || 0,
        icon: <Tv size={20} />,
        accent: "from-yellow-500/30 to-yellow-500/0 border-yellow-400/40",
      },
      {
        label: "Total Users",
        value: a.totalUsers || 0,
        icon: <Users size={20} />,
        accent: "from-blue-500/30 to-blue-500/0 border-blue-400/40",
      },
      {
        label: "Active Subscriptions",
        value: a.totalSubscriptions || 0,
        icon: <CreditCard size={20} />,
        accent: "from-green-500/30 to-green-500/0 border-green-400/40",
      },
      {
        label: "Most Popular Platform",
        value: a.mostPopularPlatform || "-",
        icon: <Layers size={20} />,
        accent: "from-purple-500/30 to-purple-500/0 border-purple-400/40",
        isString: true,
      },
      {
        label: "Most Watched Genre",
        value: a.mostWatchedGenre || "-",
        icon: <Flame size={20} />,
        accent: "from-pink-500/30 to-pink-500/0 border-pink-400/40",
        isString: true,
      },
    ];
  }, [analytics]);

  // Prepare chart data
  const moviesByGenreData = useMemo(() => {
    const moviesByGenre = analytics?.analytics?.moviesByGenre || [];
    return moviesByGenre.map(item => ({
      name: item.genre || item._id,
      count: item.count
    }));
  }, [analytics]);

  const platformsData = useMemo(() => {
    const platforms = analytics?.analytics?.showsByPlatform || [];
    return platforms.map(item => ({
      name: item.platform || item._id,
      count: item.count
    }));
  }, [analytics]);

  const subscriptionData = useMemo(() => {
    const subscriptions = analytics?.analytics?.subscriptionDistribution || [];
    return subscriptions.map(item => ({
      name: item.platform,
      count: item.count
    }));
  }, [analytics]);

  const chartTheme = {
    gridStroke: "rgba(255,255,255,0.08)",
    tickFill: "#e5e7eb",
  };

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600 mx-auto mb-4"></div>
            <p className="text-white/70">Loading dashboard...</p>
          </div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Hero Section */}
        <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#0f0f0f]/50">
          <div className="absolute inset-0 bg-gradient-to-r from-red-600/20 via-transparent to-purple-600/20" />
          <div className="relative p-6 sm:p-8">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-600/15 border border-red-500/25 text-red-200 text-xs font-semibold tracking-widest">
              OTT PLATFORM CONTROL CENTER
            </div>
            <h1 className="mt-4 text-2xl sm:text-3xl font-extrabold tracking-tight">
              Admin Dashboard — Analytics & Operations
            </h1>
            <p className="mt-2 text-white/60 max-w-2xl">
              Monitor platform health, watch engagement, and manage content across streaming networks.
            </p>
          </div>
        </div>

        {/* Overview cards */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-5">
          {overviewCards.map((c) => (
            <div
              key={c.label}
              className="group relative rounded-2xl p-5 border border-white/10 bg-[#0f0f0f]/55 backdrop-blur-xl shadow-[0_0_40px_rgba(0,0,0,0.45)] overflow-hidden"
            >
              <div className={`absolute -top-10 -right-10 w-32 h-32 rounded-full blur-2xl ${c.accent}`} />
              <div className="relative flex items-start justify-between gap-4">
                <div>
                  <div className="text-xs uppercase tracking-widest text-white/50">{c.label}</div>
                  <div className="mt-2 text-3xl font-bold">
                    {c.isString ? <span className="text-white/90">{c.value || "-"}</span> : c.value}
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-white/5 border border-white/10 group-hover:border-red-500/30 transition">
                  <div className="text-red-400 group-hover:drop-shadow-[0_0_18px_rgba(239,68,68,0.35)]">{c.icon}</div>
                </div>
              </div>

              <div className="mt-4 h-1.5 rounded-full bg-white/5">
                <div className="h-full rounded-full bg-gradient-to-r from-red-500 via-yellow-400 to-purple-400 opacity-0 group-hover:opacity-100 transition" />
              </div>
            </div>
          ))}
        </div>

        {/* Charts Section */}
        <div className="grid lg:grid-cols-2 gap-5">
          {/* Movies by Genre Chart */}
          <div className="rounded-2xl border border-white/10 bg-[#0f0f0f]/55 backdrop-blur-xl p-5">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-2.5 h-2.5 rounded-full bg-red-500" />
              <h3 className="text-lg font-bold">Movies by Genre</h3>
            </div>
            <div className="h-72">
              {moviesByGenreData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={moviesByGenreData} margin={{ top: 10, left: 0, right: 10, bottom: 5 }}>
                    <CartesianGrid stroke={chartTheme.gridStroke} />
                    <XAxis dataKey="name" tick={{ fill: chartTheme.tickFill, fontSize: 11 }} />
                    <YAxis tick={{ fill: chartTheme.tickFill }} />
                    <Tooltip
                      contentStyle={{ background: "#111", border: "1px solid rgba(255,255,255,0.1)" }}
                    />
                    <Bar dataKey="count" fill="#ef4444" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex items-center justify-center h-full text-white/40 text-sm">
                  No genre data available
                </div>
              )}
            </div>
          </div>

          {/* Platform Distribution Chart */}
          <div className="rounded-2xl border border-white/10 bg-[#0f0f0f]/55 backdrop-blur-xl p-5">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-2.5 h-2.5 rounded-full bg-yellow-500" />
              <h3 className="text-lg font-bold">Platform Distribution</h3>
            </div>
            <div className="h-72">
              {platformsData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={platformsData} margin={{ top: 10, left: 0, right: 10, bottom: 5 }}>
                    <CartesianGrid stroke={chartTheme.gridStroke} />
                    <XAxis dataKey="name" tick={{ fill: chartTheme.tickFill, fontSize: 11 }} />
                    <YAxis tick={{ fill: chartTheme.tickFill }} />
                    <Tooltip
                      contentStyle={{ background: "#111", border: "1px solid rgba(255,255,255,0.1)" }}
                    />
                    <Bar dataKey="count" fill="#f59e0b" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex items-center justify-center h-full text-white/40 text-sm">
                  No platform data available
                </div>
              )}
            </div>
          </div>

          {/* Subscription Distribution Chart */}
          <div className="rounded-2xl border border-white/10 bg-[#0f0f0f]/55 backdrop-blur-xl p-5">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-2.5 h-2.5 rounded-full bg-green-500" />
              <h3 className="text-lg font-bold">Subscription Distribution</h3>
            </div>
            <div className="h-72">
              {subscriptionData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={subscriptionData} margin={{ top: 10, left: 0, right: 10, bottom: 5 }}>
                    <CartesianGrid stroke={chartTheme.gridStroke} />
                    <XAxis dataKey="name" tick={{ fill: chartTheme.tickFill, fontSize: 11 }} />
                    <YAxis tick={{ fill: chartTheme.tickFill }} />
                    <Tooltip
                      contentStyle={{ background: "#111", border: "1px solid rgba(255,255,255,0.1)" }}
                    />
                    <Bar dataKey="count" fill="#22c55e" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex items-center justify-center h-full text-white/40 text-sm">
                  No subscription data available
                </div>
              )}
            </div>
          </div>

          {/* Activity Feed - Full width on last row */}
          <div className="lg:col-span-2 rounded-2xl border border-white/10 bg-[#0f0f0f]/55 backdrop-blur-xl p-5">
            <h3 className="text-lg font-bold mb-4">Recent Activity</h3>
            <div className="space-y-3 max-h-[420px] overflow-auto pr-2">
              {(activity || []).slice(0, 15).map((a, idx) => (
                <div key={`${a.type}-${a.createdAt}-${idx}`} className="p-4 rounded-2xl bg-black/20 border border-white/10 hover:border-white/20 transition">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="text-sm font-semibold">{a.title}</div>
                      {a.subtitle ? <div className="text-xs text-white/50 mt-1">{a.subtitle}</div> : null}
                    </div>
                    {a.createdAt ? <div className="text-[11px] text-white/40">{new Date(a.createdAt).toLocaleString()}</div> : null}
                  </div>
                </div>
              ))}
              {!loading && (!activity || activity.length === 0) ? <div className="text-white/50 text-sm">No activity yet.</div> : null}
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};

export default AdminDashboard;