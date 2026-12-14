import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext";
import khelahobeLogo from "../../../assets/khelahobe-logo.png";
import {
  LayoutDashboard,
  Users,
  Building2,
  Activity,
  MapPin,
  ClipboardCheck,
  ClipboardList,
  Star,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

const navigation = [
  {
    title: "OVERVIEW",
    items: [
      { label: "Dashboard", path: "/super-admin/dashboard", icon: LayoutDashboard },
    ],
  },
  {
    title: "MANAGEMENT",
    items: [
      { label: "Users", path: "/super-admin/users", icon: Users },
      { label: "Venues", path: "/super-admin/venues", icon: Building2 },
      { label: "Activities", path: "/super-admin/activities", icon: Activity },
      { label: "Areas", path: "/super-admin/areas", icon: MapPin },
    ],
  },
  {
    title: "APPROVALS & MODERATION",
    items: [
      { label: "Area Requests", path: "/super-admin/area-requests", icon: ClipboardCheck },
      { label: "Activity Requests", path: "/super-admin/activity-requests", icon: ClipboardList },
      { label: "Review Moderation", path: "/super-admin/reviews", icon: Star },
    ],
  },
];

const SuperAdminSidebar = ({ collapsed, onToggle, mobileOpen, onClose }) => {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/", { replace: true });
  };

  return (
    <aside
      className={`fixed left-0 top-0 z-50 isolate flex h-dvh flex-col overflow-visible bg-[linear-gradient(155deg,#101B3B_0%,#172554_48%,#263B73_100%)] transition-all duration-300 lg:translate-x-0 ${mobileOpen ? "translate-x-0" : "-translate-x-full"} ${collapsed ? "lg:w-[80px]" : "lg:w-[260px]"} w-[min(280px,85vw)]` }
    >
      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute -left-24 -top-24 h-72 w-72 rounded-full bg-indigo-500/25 blur-[100px]" />
        <div className="absolute -bottom-32 -right-20 h-80 w-80 rounded-full bg-blue-400/20 blur-[110px]" />
        <div className="absolute right-0 top-1/3 h-48 w-48 rounded-full bg-violet-500/10 blur-[90px]" />
      </div>

      <div className={`relative z-10 flex h-[76px] shrink-0 items-center border-b border-white/10 ${
        collapsed ? "justify-center px-2" : "px-5"
      }`}>
        <NavLink
          to="/super-admin/dashboard"
          title="KhelaHobe Super Admin Portal"
          className={`flex min-w-0 items-center ${
            collapsed ? "justify-center" : "gap-3"
          }`}
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/20 bg-white/10 text-white shadow-lg shadow-slate-950/10 backdrop-blur-xl">
            <Trophy size={21} strokeWidth={2.2} />
          </div>
          {!collapsed && (
            <div className="min-w-0">
              <h1 className="whitespace-nowrap text-lg font-extrabold tracking-tight text-white">
                Khela<span className="text-blue-300">Hobe</span>
              </h1>
              <p className="whitespace-nowrap text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-300">
                Super Admin Portal
              </p>
            </div>
          )}
        </NavLink>
      </div>

      <button
        type="button"
        onClick={() => { if (window.matchMedia("(min-width: 1024px)").matches) onToggle(); else onClose(); }}
        aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        className={`absolute right-0 top-1/2 z-50 ${mobileOpen ? "flex" : "hidden"} h-8 w-8 lg:flex -translate-y-1/2 translate-x-1/2 items-center justify-center rounded-full border border-white/20 bg-[#1B2B55] text-slate-200 shadow-lg transition hover:border-white/40 hover:bg-[#30477D] hover:text-white` }
      >
        {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
      </button>

      <nav className="owner-sidebar-nav relative z-10 min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 py-7">
        <div className="space-y-7">
          {navigation.map((group) => (
            <div key={group.title}>
              {!collapsed && (
                <p className="mb-3 px-3 text-[10px] font-bold tracking-[0.16em] text-slate-400">
                  {group.title}
                </p>
              )}
              <div className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      end
                      onClick={onClose}
                      title={collapsed ? item.label : undefined}
                      className={({ isActive }) =>
                        `group flex items-center rounded-xl border py-3 text-[13px] font-semibold transition-all duration-200 ${
                          collapsed ? "justify-center px-2" : "gap-3 px-3"
                        } ${
                          isActive
                            ? "border-white/20 bg-white/15 text-white shadow-lg shadow-slate-950/10 backdrop-blur-xl"
                            : "border-transparent text-slate-300 hover:border-white/10 hover:bg-white/10 hover:text-white"
                        }`
                      }
                    >
                      {({ isActive }) => (
                        <>
                          <Icon
                            size={19}
                            strokeWidth={isActive ? 2.3 : 1.9}
                            className={`shrink-0 transition-colors ${
                              isActive ? "text-blue-300" : "text-slate-400 group-hover:text-white"
                            }`}
                          />
                          {!collapsed && (
                            <>
                              <span className="whitespace-nowrap">{item.label}</span>
                              {isActive && (
                                <span className="ml-auto h-1.5 w-1.5 rounded-full bg-blue-300 shadow-[0_0_8px_rgba(147,197,253,0.8)]" />
                              )}
                            </>
                          )}
                        </>
                      )}
                    </NavLink>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </nav>

      <div className="relative z-10 shrink-0 border-t border-white/10 p-3">
        <NavLink
          to="/super-admin/settings"
          end
          onClick={onClose}
          title={collapsed ? "Settings" : undefined}
          className={({ isActive }) =>
            `group mb-1 flex w-full items-center rounded-xl border py-3 text-[13px] font-semibold transition-all duration-200 ${
              collapsed ? "justify-center px-2" : "gap-3 px-3"
            } ${
              isActive
                ? "border-white/20 bg-white/15 text-white shadow-lg shadow-slate-950/10 backdrop-blur-xl"
                : "border-transparent text-slate-300 hover:border-white/10 hover:bg-white/10 hover:text-white"
            }`
          }
        >
          {({ isActive }) => (
            <>
              <Settings
                size={19}
                strokeWidth={isActive ? 2.3 : 1.9}
                className={`shrink-0 transition-colors ${
                  isActive ? "text-blue-300" : "text-slate-400 group-hover:text-white"
                }`}
              />
              {!collapsed && (
                <>
                  <span className="whitespace-nowrap">Settings</span>
                  {isActive && (
                    <span className="ml-auto h-1.5 w-1.5 rounded-full bg-blue-300 shadow-[0_0_8px_rgba(147,197,253,0.8)]" />
                  )}
                </>
              )}
            </>
          )}
        </NavLink>
        <button
          type="button"
          onClick={handleLogout}
          title={collapsed ? "Sign out" : undefined}
          className={`flex w-full items-center rounded-xl border border-transparent py-3 text-[13px] font-semibold text-rose-300 transition hover:border-rose-300/20 hover:bg-rose-400/10 hover:text-rose-200 ${
            collapsed ? "justify-center px-2" : "gap-3 px-3"
          }`}
        >
          <LogOut size={19} />
          {!collapsed && "Sign out"}
        </button>
      </div>
    </aside>
  );
};

export default SuperAdminSidebar;
