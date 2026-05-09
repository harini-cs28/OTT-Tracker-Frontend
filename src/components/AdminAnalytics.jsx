import React, { useEffect, useMemo, useState } from "react";
import { Film, Tv, Users, CreditCard, Flame, Layers, PieChart } from "lucide-react";
import { toast } from "react-toastify";
import api from "../api/axios";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  BarChart,
  Bar,
  Legend,
} from "recharts";

const DarkGlassCard = ({ children, className = "" }) => {
  return (
    <div
      className={`bg-[#111]/70 border border-white/10 rounded-2xl p-5 shadow-xl backdrop-blur-md ${className}`}
    >
      {children}
    </div>
  );
};

const AnimatedCounter = ({ value }) => {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    const target = Number(value) || 0;
    let start = 0;
    const duration = 900;
    const startTime = performance.now();

    const tick = (now) => {
      const t = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const next = Math.round(start + (target - start) * eased);
      setDisplay(next);
      if (t < 1) requestAnimationFrame(tick);
    };

    requestAnimationFrame(tick);
  }, [value]);

  return <span className="text-3xl font-bold tracking-tight">{display}</span>;
};

const AdminAnalytics = () => {
  const [analytics, setAnalytics] = useState(null);
  const [activity, setActivity] = useState([]);
  const [trending, setTrending] = useState({ trendingMovies: [], trendingShows: [] });
  const [platforms, setPlatforms] = useState([]);
  const [genres, setGenres] = useState([]);
  const [userTrends, setUserTrends] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchAll = async () => {
    try {
      setLoading(true);
      
      // FIXED: Changed from "/admin/user-trends" to "/admin/user-activity-trends"
      const [analyticsRes, activityRes, trendingRes, genresRes, platformsRes, userTrendsRes] =
        await Promise.all([
          api.get("/admin/analytics"),
          api.get("/admin/activity"),
          api.get("/admin/trending"),
          api.get("/admin/genres"),
          api.get("/admin/platforms"),
          api.get("/admin/user-activity-trends"), // ✅ FIXED: Correct endpoint
        ]);

      setAnalytics(analyticsRes.data);
      setActivity(activityRes.data?.activity || []);
      setTrending({
        trendingMovies: trendingRes.data?.trendingMovies || [],
        trendingShows: trendingRes.data?.trendingShows || [],
      });
      setGenres(genresRes.data?.genres || []);
      setPlatforms(platformsRes.data?.platforms || []);
      setUserTrends(userTrendsRes.data?.trends || []);
    } catch (err) {
      toast.error("Failed to load admin analytics");
      console.error("Error fetching admin data:", err);
      
      // Log more details about which endpoint failed
      if (err.response) {
        console.error("Status:", err.response.status);
        console.error("Data:", err.response.data);
        console.error("URL:", err.config?.url);
      }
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
        value: a.totalMovies,
        icon: <Film size={22} className="text-red-400" />,
        accent: "border-red-500",
      },
      {
        label: "Total Shows",
        value: a.totalShows,
        icon: <Tv size={22} className="text-yellow-400" />,
        accent: "border-yellow-400",
      },
      {
        label: "Total Users",
        value: a.totalUsers,
        icon: <Users size={22} className="text-blue-400" />,
        accent: "border-blue-400",
      },
      {
        label: "Active Subscriptions",
        value: a.activeSubscriptions,
        icon: <CreditCard size={22} className="text-green-400" />,
        accent: "border-green-400",
      },
      {
        label: "Most Popular Platform",
        value: a.mostPopularPlatform || (a.analytics?.mostPopularPlatform ?? "-"),
        icon: <Layers size={22} className="text-purple-400" />,
        accent: "border-purple-400",
        isString: true,
      },
      {
        label: "Most Watched Genre",
        value: a.mostWatchedGenre || (a.analytics?.mostWatchedGenre ?? "-"),
        icon: <Flame size={22} className="text-pink-400" />,
        accent: "border-pink-400",
        isString: true,
      },
    ];
  }, [analytics]);

  const userTrendsData = useMemo(() => {
    return (userTrends || []).map((d) => ({
      date: d.date,
      activeUsers: d.activeUsers,
      totalActivityCount: d.totalActivityCount,
    }));
  }, [userTrends]);

  const chartTheme = {
    stroke: "#e5e7eb",
    tickFill: "#e5e7eb",
    gridStroke: "rgba(255,255,255,0.08)",
  };

  const moviesByGenreData = useMemo(() => {
    // backend: {genres:[{genre,count}]}
    return (genres || []).slice().sort((a, b) => b.count - a.count).map((d) => ({
      name: d.genre,
      value: d.count,
    }));
  }, [genres]);

  const platformsData = useMemo(() => {
    return (platforms || []).slice().sort((a, b) => b.count - a.count).map((d) => ({
      name: d.platform,
      value: d.count,
    }));
  }, [platforms]);

  const subscriptionDistributionData = useMemo(() => {
    // Prefer from analytics endpoint if present
    const sub = analytics?.analytics?.subscriptionDistribution;
    if (Array.isArray(sub)) {
      return sub
        .slice()
        .sort((a, b) => b.count - a.count)
        .map((d) => ({ name: d.platform, value: d.count }));
    }
    return [];
  }, [analytics]);

  const trendingMovies = trending.trendingMovies || [];
  const trendingShows = trending.trendingShows || [];

  const BellIcon = ({ count }) => (
    <div className="relative">
      <span className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-[#111] border border-white/10 text-white/90">
        <PieChart size={18} className="text-red-400" />
      </span>
      {typeof count === "number" && count > 0 ? (
        <span className="absolute -top-1 -right-1 text-xs bg-red-600 text-white rounded-full px-1.5 py-0.5">
          {count}
        </span>
      ) : null}
    </div>
  );

  const notifications = useMemo(() => {
    // Minimal notification model built from activity feed
    const items = (activity || []).slice(0, 10);
    return items.map((x) => ({
      id: `${x.type}-${x.createdAt}`,
      type: x.type,
      title: x.title,
      subtitle: x.subtitle,
      createdAt: x.createdAt,
    }));
  }, [activity]);

  if (loading) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <div className="text-gray-400">Loading admin analytics...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="pt-24 px-6 pb-12">
        <h2 className="text-3xl font-bold mb-8">Admin Analytics Dashboard</h2>

        {/* Overview */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-5 mb-10">
          {overviewCards.map((c) => (
            <DarkGlassCard
              key={c.label}
              className={`transition hover:-translate-y-0.5 hover:bg-[#181818] border-l-4 ${c.accent}`}
            >
              <div className="flex items-center justify-between mb-3">
                <div className="text-sm text-gray-400">{c.label}</div>
                {c.icon}
              </div>
              {c.isString ? (
                <div className="text-lg font-semibold text-white/90">{c.value || "-"}</div>
              ) : (
                <AnimatedCounter value={c.value} />
              )}
            </DarkGlassCard>
          ))}
        </div>

        {/* Charts */}
        <div className="grid xl:grid-cols-2 gap-5 mb-10">
          <DarkGlassCard>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-2.5 h-2.5 rounded-full bg-red-500" />
              <h3 className="text-lg font-bold">Movies by Genre</h3>
            </div>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={moviesByGenreData} margin={{ top: 10, left: 0, right: 10, bottom: 5 }}>
                  <CartesianGrid stroke={chartTheme.gridStroke} />
                  <XAxis dataKey="name" tick={{ fill: chartTheme.tickFill, fontSize: 11 }} interval={0} />
                  <YAxis tick={{ fill: chartTheme.tickFill }} />
                  <Tooltip
                    contentStyle={{ background: "#111", border: "1px solid rgba(255,255,255,0.1)" }}
                  />
                  <Bar dataKey="value" fill="#ef4444" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </DarkGlassCard>

          <DarkGlassCard>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-2.5 h-2.5 rounded-full bg-red-500" />
              <h3 className="text-lg font-bold">Platforms Distribution</h3>
            </div>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={platformsData} margin={{ top: 10, left: 0, right: 10, bottom: 5 }}>
                  <CartesianGrid stroke={chartTheme.gridStroke} />
                  <XAxis dataKey="name" tick={{ fill: chartTheme.tickFill, fontSize: 11 }} />
                  <YAxis tick={{ fill: chartTheme.tickFill }} />
                  <Tooltip
                    contentStyle={{ background: "#111", border: "1px solid rgba(255,255,255,0.1)" }}
                  />
                  <Bar dataKey="value" fill="#f59e0b" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </DarkGlassCard>

          <DarkGlassCard>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-2.5 h-2.5 rounded-full bg-red-500" />
              <h3 className="text-lg font-bold">User Activity Trends</h3>
            </div>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={userTrendsData} margin={{ top: 10, left: 0, right: 15, bottom: 5 }}>
                  <CartesianGrid stroke={chartTheme.gridStroke} />
                  <XAxis dataKey="date" tick={{ fill: chartTheme.tickFill, fontSize: 11 }} />
                  <YAxis tick={{ fill: chartTheme.tickFill }} />
                  <Tooltip
                    contentStyle={{ background: "#111", border: "1px solid rgba(255,255,255,0.1)" }}
                  />
                  <Legend />
                  <Line type="monotone" dataKey="activeUsers" stroke="#ef4444" strokeWidth={3} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </DarkGlassCard>

          <DarkGlassCard>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-2.5 h-2.5 rounded-full bg-red-500" />
              <h3 className="text-lg font-bold">Subscription Distribution</h3>
            </div>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={subscriptionDistributionData} margin={{ top: 10, left: 0, right: 10, bottom: 5 }}>
                  <CartesianGrid stroke={chartTheme.gridStroke} />
                  <XAxis dataKey="name" tick={{ fill: chartTheme.tickFill, fontSize: 11 }} />
                  <YAxis tick={{ fill: chartTheme.tickFill }} />
                  <Tooltip
                    contentStyle={{ background: "#111", border: "1px solid rgba(255,255,255,0.1)" }}
                  />
                  <Bar dataKey="value" fill="#22c55e" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </DarkGlassCard>
        </div>

        {/* Trending + Activity + Notifications */}
        <div className="grid xl:grid-cols-3 gap-5">
          <DarkGlassCard className="xl:col-span-1">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-lg font-bold">Notifications</h3>
              <BellIcon count={Math.min(notifications.length, 9)} />
            </div>
            <div className="space-y-3 max-h-[420px] overflow-auto pr-2">
              {(notifications || []).slice(0, 10).map((n) => (
                <div key={n.id} className="p-3 rounded-xl bg-[#0b0b0b] border border-white/10">
                  <div className="text-sm font-semibold">{n.title}</div>
                  {n.subtitle ? <div className="text-xs text-gray-400 mt-1">{n.subtitle}</div> : null}
                  {n.createdAt ? (
                    <div className="text-[11px] text-gray-500 mt-2">
                      {new Date(n.createdAt).toLocaleString()}
                    </div>
                  ) : null}
                </div>
              ))}
              {notifications.length === 0 ? (
                <div className="text-gray-500">No notifications yet.</div>
              ) : null}
            </div>
          </DarkGlassCard>

          <DarkGlassCard className="xl:col-span-1">
            <h3 className="text-lg font-bold mb-4">Trending Content</h3>

            <div className="space-y-5">
              <div>
                <div className="text-sm text-gray-400 font-semibold mb-2">Trending Movies</div>
                <div className="space-y-3">
                  {trendingMovies.slice(0, 5).map((m) => (
                    <div key={m.contentId} className="flex items-center gap-3 p-3 rounded-xl bg-[#0b0b0b] border border-white/10">
                      <div className="w-10 h-14 bg-gradient-to-b from-red-500/30 to-transparent rounded">
                        <div className="w-full h-full flex items-center justify-center text-red-400 text-xs font-bold">M</div>
                      </div>
                      <div className="flex-1">
                        <div className="text-sm font-semibold truncate">{m.title || m.contentId}</div>
                        <div className="text-xs text-gray-400 mt-1">Views: {m.views ?? 0}</div>
                      </div>
                    </div>
                  ))}
                  {trendingMovies.length === 0 ? <div className="text-gray-500">No trending movies.</div> : null}
                </div>
              </div>

              <div>
                <div className="text-sm text-gray-400 font-semibold mb-2">Trending Shows</div>
                <div className="space-y-3">
                  {trendingShows.slice(0, 5).map((s) => (
                    <div key={s.contentId} className="flex items-center gap-3 p-3 rounded-xl bg-[#0b0b0b] border border-white/10">
                      <div className="w-10 h-14 bg-gradient-to-b from-yellow-500/30 to-transparent rounded">
                        <div className="w-full h-full flex items-center justify-center text-yellow-300 text-xs font-bold">S</div>
                      </div>
                      <div className="flex-1">
                        <div className="text-sm font-semibold truncate">{s.title || s.contentId}</div>
                        <div className="text-xs text-gray-400 mt-1">Views: {s.views ?? 0}</div>
                      </div>
                    </div>
                  ))}
                  {trendingShows.length === 0 ? <div className="text-gray-500">No trending shows.</div> : null}
                </div>
              </div>
            </div>
          </DarkGlassCard>

          <DarkGlassCard className="xl:col-span-1">
            <h3 className="text-lg font-bold mb-4">Recent Activity</h3>
            <div className="space-y-3 max-h-[420px] overflow-auto pr-2">
              {(activity || []).slice(0, 12).map((a) => (
                <div key={`${a.type}-${a.createdAt}`} className="p-3 rounded-xl bg-[#0b0b0b] border border-white/10">
                  <div className="text-sm font-semibold">{a.title}</div>
                  {a.subtitle ? <div className="text-xs text-gray-400 mt-1">{a.subtitle}</div> : null}
                  {a.createdAt ? (
                    <div className="text-[11px] text-gray-500 mt-2">
                      {new Date(a.createdAt).toLocaleString()}
                    </div>
                  ) : null}
                </div>
              ))}
              {activity.length === 0 ? <div className="text-gray-500">No activity yet.</div> : null}
            </div>
          </DarkGlassCard>
        </div>
      </div>
    </div>
  );
};

export default AdminAnalytics;