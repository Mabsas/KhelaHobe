
import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

import {
  LayoutDashboard,
  Compass,
  ClipboardList,
  Star,
  Trophy,
  LogOut,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

const navigation = [
  {
    label: "Dashboard",
    path: "/customer/dashboard",
    icon: LayoutDashboard,
  },
  {
    label: "Explore Venues",
    path: "/customer/venues",
    icon: Compass,
  },
  {
    label: "My Bookings",
    path: "/customer/bookings",
    icon: ClipboardList,
  },
  {
    label: "My Reviews",
    path: "/customer/reviews",
    icon: Star,
  },
];

const CustomerLayout = () => {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const initials = (user?.name || "Customer")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join("");

  const handleLogout = () => {
    logout();
    navigate("/", { replace: true });
  };

  const toggleSidebar = () => {
    setSidebarCollapsed((prev) => !prev);
  };

  return (
    <div className="h-screen overflow-hidden bg-slate-50">

      {/* Sidebar */}
      <aside
        className={`fixed left-0 top-0 z-40 flex h-screen flex-col overflow-visible bg-[linear-gradient(155deg,#101B3B_0%,#172554_48%,#263B73_100%)] transition-all duration-300 ${
          sidebarCollapsed ? "w-[80px]" : "w-[260px]"
        }`}
      >
        {/* Decorative glow effects */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute -left-20 -top-24 h-64 w-64 rounded-full bg-indigo-500/20 blur-[90px]" />
          <div className="absolute -bottom-24 -right-24 h-64 w-64 rounded-full bg-blue-400/15 blur-[90px]" />
        </div>

        {/* Brand */}
        <div
          className={`relative z-10 flex h-[76px] shrink-0 items-center border-b border-white/10 ${
            sidebarCollapsed ? "justify-center px-2" : "px-5"
          }`}
        >
          <NavLink
            to="/customer/dashboard"
            title="KhelaHobe Customer Portal"
            className={`flex min-w-0 items-center ${
              sidebarCollapsed ? "justify-center" : "gap-3"
            }`}
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/20 bg-white/15 text-white shadow-lg shadow-indigo-950/30 backdrop-blur-xl">
              <Trophy size={21} strokeWidth={2.2} />
            </div>

            {!sidebarCollapsed && (
              <div className="min-w-0">
                <h1 className="whitespace-nowrap text-lg font-extrabold tracking-tight text-white">
                  Khela<span className="text-blue-300">Hobe</span>
                </h1>

                <p className="whitespace-nowrap text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400">
                  Customer Portal
                </p>
              </div>
            )}
          </NavLink>
        </div>

        {/* Sidebar toggle */}
        <button
          type="button"
          onClick={toggleSidebar}
          aria-label={
            sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"
          }
          title={
            sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"
          }
          className="absolute right-0 top-1/2 z-50 flex h-8 w-8 -translate-y-1/2 translate-x-1/2 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 shadow-md transition hover:bg-blue-50 hover:text-indigo-700"
        >
          {sidebarCollapsed ? (
            <ChevronRight size={16} />
          ) : (
            <ChevronLeft size={16} />
          )}
        </button>

        {/* Navigation */}
        <nav className="relative z-10 flex-1 overflow-hidden px-3 py-7">
          <div className="space-y-1">
            {navigation.map((item) => {
              const Icon = item.icon;

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end
                  title={sidebarCollapsed ? item.label : undefined}
                  className={({ isActive }) =>
                    `group flex items-center rounded-xl border py-3 text-[13px] font-semibold backdrop-blur-md transition-all duration-200 ${
                      sidebarCollapsed
                        ? "justify-center px-2"
                        : "gap-3 px-3"
                    } ${
                      isActive
                        ? "border-white/20 bg-white/15 text-white shadow-lg shadow-slate-950/10"
                        : "border-transparent text-slate-300 hover:border-white/10 hover:bg-white/10 hover:text-white"
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <Icon
                        size={19}
                        strokeWidth={isActive ? 2.3 : 1.9}
                        className={
                          isActive
                            ? "shrink-0 text-blue-200"
                            : "shrink-0 text-slate-400 group-hover:text-blue-200"
                        }
                      />

                      {!sidebarCollapsed && (
                        <>
                          <span className="whitespace-nowrap">
                            {item.label}
                          </span>

                          {isActive && (
                            <span className="ml-auto h-1.5 w-1.5 rounded-full bg-blue-300 shadow-[0_0_8px_rgba(147,197,253,0.9)]" />
                          )}
                        </>
                      )}
                    </>
                  )}
                </NavLink>
              );
            })}
          </div>
        </nav>

        {/* Bottom actions */}
        <div className="relative z-10 shrink-0 border-t border-white/10 p-3">

          {/* Customer profile */}
          <div
            title={sidebarCollapsed ? user?.name || "Customer" : undefined}
            className={`mb-3 flex items-center rounded-xl border border-white/10 bg-white/[0.08] p-3 shadow-inner backdrop-blur-xl ${
              sidebarCollapsed ? "justify-center" : "gap-3"
            }`}
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/20 bg-indigo-300/20 text-sm font-bold text-blue-100">
              {initials}
            </div>

            {!sidebarCollapsed && (
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-white">
                  {user?.name || "Customer"}
                </p>

                <p className="text-[11px] font-medium text-slate-300">
                  Customer Account
                </p>
              </div>
            )}
          </div>

          {/* Sign out */}
          <button
            type="button"
            onClick={handleLogout}
            title={sidebarCollapsed ? "Sign out" : undefined}
            className={`flex w-full items-center rounded-xl py-3 text-[13px] font-semibold text-rose-300 transition hover:bg-rose-400/10 hover:text-rose-200 ${
              sidebarCollapsed
                ? "justify-center px-2"
                : "gap-3 px-3"
            }`}
          >
            <LogOut size={19} />
            {!sidebarCollapsed && "Sign out"}
          </button>
        </div>
      </aside>

      {/* Main content */}
      <div
        className={`h-screen overflow-y-auto overflow-x-hidden transition-all duration-300 ${
          sidebarCollapsed ? "ml-[80px]" : "ml-[260px]"
        }`}
      >
        <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-slate-200 bg-white/95 px-8 backdrop-blur-xl">
        </header>

        <main className="min-w-0">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default CustomerLayout;
