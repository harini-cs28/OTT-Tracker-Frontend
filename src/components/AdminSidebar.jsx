import React, { useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Film,
  Tv,
  Users,
  BarChart3,
  Settings,
  LogOut,
  Menu,
} from "lucide-react";

const navItems = [
  { key: "dashboard", label: "Dashboard", icon: LayoutDashboard, to: "/admin/dashboard" },
  { key: "movies", label: "Movies", icon: Film, to: "/admin/movies" },
  { key: "shows", label: "Shows", icon: Tv, to: "/admin/shows" },
  { key: "users", label: "Users", icon: Users, to: "/admin/users" },
  { key: "analytics", label: "Analytics", icon: BarChart3, to: "/admin/analytics" },
  { key: "settings", label: "Settings", icon: Settings, to: "/admin/analytics" },
  { key: "logout", label: "Logout", icon: LogOut, to: null },
];

export default function AdminSidebar() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const activeKey = useMemo(() => {
    const found = navItems.find((it) => it.to && it.to === pathname);
    return found?.key ?? "dashboard";
  }, [pathname]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setOpen(false);
    navigate("/login");
  };

  return (
    <>
      {/* Mobile trigger */}
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="lg:hidden fixed left-4 top-4 z-50 p-2 rounded-xl bg-[#0f0f0f] border border-white/10 text-white/80 hover:text-white hover:shadow-[0_0_20px_rgba(239,68,68,0.35)] transition"
        aria-label="Open admin menu"
      >
        <Menu size={18} />
      </button>

      {/* Sidebar backdrop */}
      {open ? (
        <div
          className="lg:hidden fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
          onClick={() => setOpen(false)}
        />
      ) : null}

      <aside
        className={
          "fixed z-50 lg:static top-0 left-0 h-screen w-72 lg:w-80 " +
          (open ? "translate-x-0" : "-translate-x-full") +
          " lg:translate-x-0 transition-transform duration-300"
        }
      >
        <div className="h-full bg-[#0b0b0b]/90 border-r border-white/10 backdrop-blur-xl shadow-[0_0_60px_rgba(0,0,0,0.6)]">
          <div className="px-6 pt-6 pb-5 flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-red-600 to-red-500 shadow-[0_0_24px_rgba(239,68,68,0.35)] flex items-center justify-center">
              <span className="text-white font-black">SS</span>
            </div>
            <div>
              <div className="text-white font-bold tracking-wide">StreamSub</div>
              <div className="text-xs text-white/50">Admin Control Center</div>
            </div>
          </div>

          <nav className="px-4 pb-6">
            <ul className="space-y-1">
              {navItems
                .filter((x) => x.key !== "logout")
                .map((item) => {
                  const Icon = item.icon;
                  const isActive = activeKey === item.key;
                  return (
                    <li key={item.key}>
                      <Link
                        to={item.to}
                        onClick={() => setOpen(false)}
                        className={
                          "group flex items-center gap-3 w-full px-4 py-3 rounded-2xl transition-all border border-transparent " +
                          (isActive
                            ? "bg-white/5 border-white/10 text-white shadow-[0_0_28px_rgba(239,68,68,0.25)]"
                            : "text-white/70 hover:text-white hover:bg-white/5 hover:border-white/10")
                        }
                      >
                        <span
                          className={
                            "inline-flex p-2 rounded-xl bg-white/5 border border-white/10 " +
                            (isActive
                              ? "text-red-400 shadow-[0_0_22px_rgba(239,68,68,0.35)]"
                              : "text-white/50 group-hover:text-red-300")
                          }
                        >
                          <Icon size={18} />
                        </span>
                        <span className="text-sm font-semibold">{item.label}</span>
                        {isActive ? (
                          <span className="ml-auto w-2 h-2 rounded-full bg-red-500 shadow-[0_0_18px_rgba(239,68,68,0.45)]" />
                        ) : null}
                      </Link>
                    </li>
                  );
                })}

              <li className="pt-2">
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl transition-all border border-white/10 text-white/70 hover:text-white hover:bg-white/5"
                >
                  <span className="inline-flex p-2 rounded-xl bg-white/5 border border-white/10 text-white/50">
                    <LogOut size={18} />
                  </span>
                  <span className="text-sm font-semibold">Logout</span>
                </button>
              </li>
            </ul>
          </nav>
        </div>
      </aside>
    </>
  );
}