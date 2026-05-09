import React, { useEffect, useMemo, useState } from "react";
import { Bell, Search, UserCircle2, X } from "lucide-react";
import { toast } from "react-toastify";
import api from "../api/axios";

function formatShortDate(iso) {
  try {
    return new Date(iso).toLocaleString(undefined, {
      month: "short",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "";
  }
}

export default function AdminHeader({ onOpenNotifications }) {
  const [q, setQ] = useState("");
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [activity, setActivity] = useState([]);
  const [loading, setLoading] = useState(false);

  const unread = useMemo(() => {
    // lightweight: treat first 5 items as unread
    return Math.min(5, activity.length);
  }, [activity]);

  const fetchActivity = async () => {
    setLoading(true);
    try {
      const res = await api.get("/admin/activity");
      setActivity(res.data?.activity || []);
    } catch {
      toast.error("Failed to load notifications");

    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // lazy-load when dropdown opens first time
  }, []);

  const open = async () => {
    setDropdownOpen(true);
    if (activity.length === 0 && !loading) await fetchActivity();
    if (typeof onOpenNotifications === "function") onOpenNotifications();
  };

  const notifications = useMemo(() => {
    return (activity || []).slice(0, 8);
  }, [activity]);

  return (
    <header className="sticky top-0 z-40">
      <div className="p-4 lg:p-6">
        <div className="bg-[#0f0f0f]/55 backdrop-blur-xl border border-white/10 rounded-2xl shadow-[0_0_50px_rgba(0,0,0,0.55)]">

          <div className="px-4 lg:px-6 py-4 flex items-center justify-between gap-4">
            <div className="min-w-0">
              <div className="text-xs uppercase tracking-widest text-white/50">Welcome Back, Admin</div>
              <div className="text-lg lg:text-xl font-bold text-white truncate">
                Manage your OTT platform and monitor analytics
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="hidden md:flex items-center gap-2 bg-black/30 border border-white/10 rounded-xl px-3 py-2">
                <Search size={16} className="text-white/50" />
                <input
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Quick search (UI)"
                  className="bg-transparent outline-none text-sm text-white/90 placeholder:text-white/30 w-48"
                />
              </div>

              <div className="relative">
                <button
                  type="button"
                  onClick={open}
                  className="relative p-2 rounded-xl bg-black/30 border border-white/10 text-white/80 hover:text-white hover:shadow-[0_0_24px_rgba(239,68,68,0.25)] transition"
                  aria-label="Open notifications"
                >
                  <Bell size={18} />
                  {unread > 0 ? (
                    <span className="absolute -top-1 -right-1 bg-red-600 text-white text-[11px] font-bold rounded-full px-1.5 py-0.5 shadow-[0_0_20px_rgba(239,68,68,0.35)]">
                      {unread}
                    </span>
                  ) : null}
                </button>

                {dropdownOpen ? (
                  <div className="absolute right-0 mt-3 w-[360px] max-w-[92vw] bg-[#0b0b0b] border border-white/10 rounded-2xl shadow-2xl overflow-hidden">
                    <div className="p-4 flex items-center justify-between border-b border-white/10">
                      <div>
                        <div className="text-sm font-bold text-white">Notifications</div>
                        <div className="text-xs text-white/50">Trending spikes, new users, updates</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setDropdownOpen(false)}
                        className="p-2 rounded-xl hover:bg-white/5 text-white/70 hover:text-white transition"
                        aria-label="Close notifications"
                      >
                        <X size={16} />
                      </button>
                    </div>
                    <div className="max-h-[360px] overflow-auto p-3 space-y-2">
                      {loading && notifications.length === 0 ? (
                        <div className="text-sm text-white/60 p-4">Loading...</div>
                      ) : null}
                      {notifications.map((n) => (
                        <div
                          key={`${n.type}-${n.createdAt}`}
                          className="p-3 rounded-xl bg-white/5 border border-white/10 hover:border-white/20 transition"
                        >
                          <div className="text-sm font-semibold text-white">{n.title}</div>
                          {n.subtitle ? <div className="text-xs text-white/60 mt-1">{n.subtitle}</div> : null}
                          {n.createdAt ? (
                            <div className="text-[11px] text-white/40 mt-2">{formatShortDate(n.createdAt)}</div>
                          ) : null}
                        </div>
                      ))}
                      {!loading && notifications.length === 0 ? (
                        <div className="text-sm text-white/60 p-4">No notifications yet.</div>
                      ) : null}
                    </div>
                  </div>
                ) : null}
              </div>

              <button
                type="button"
                className="p-2 rounded-xl bg-black/30 border border-white/10 text-white/80 hover:text-white hover:shadow-[0_0_24px_rgba(239,68,68,0.25)] transition"
                aria-label="Admin profile"
              >
                <UserCircle2 size={18} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}

