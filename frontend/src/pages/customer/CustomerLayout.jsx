import { useAuth } from "../../context/AuthContext";
import { useEffect, useState } from "react";
import PageTransition from "../../components/PageTransition";
import CustomerNotificationBell from "./components/CustomerNotificationBell";
import khelahobeEmblem from "../../assets/khelahobe-emblem.png";
import {
  NavLink,
  Outlet,
  useNavigate,
  useLocation,
} from "react-router-dom";

import {
  LayoutDashboard,
  Compass,
  ClipboardList,
  Star,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Settings,
  UserRound,
  LockKeyhole,
  ChevronDown,
  Menu,
  X,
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
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const location = useLocation();

  useEffect(() => { setMobileSidebarOpen(false); }, [location.pathname]);

  useEffect(() => {
    if (
      location.pathname.startsWith("/customer/settings") ||
      location.pathname.startsWith("/customer/change-password")
    ) {
      setSettingsOpen(true);
    }
  }, [location.pathname]);

  const initials = (user?.name || "Customer")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join("");

  const handleLogout = async () => {
    await logout();
    navigate("/", { replace: true });
  };

  const toggleSidebar = () => {
    setSidebarCollapsed((prev) => !prev);
  };

  return (
    <div className="h-dvh overflow-hidden bg-slate-50">

      {/* Sidebar */}
      <aside
        className={`fixed left-0 top-0 z-50 flex h-dvh flex-col overflow-visible bg-[linear-gradient(155deg,#101B3B_0%,#172554_48%,#263B73_100%)] transition-all duration-300 lg:translate-x-0 ${mobileSidebarOpen ? "translate-x-0" : "-translate-x-full"} ${sidebarCollapsed ? "lg:w-[80px]" : "lg:w-[260px]"} w-[min(280px,85vw)]` }
      >
        {/* Decorative glow effects */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute -left-20 -top-24 h-64 w-64 rounded-full bg-indigo-500/20 blur-[90px]" />
          <div className="absolute -bottom-24 -right-24 h-64 w-64 rounded-full bg-blue-400/15 blur-[90px]" />
        </div>

        {/* Brand */}
        <div
          className={`relative z-10 flex h-[76px] shrink-0 items-center border-b border-white/10 ${sidebarCollapsed ? "justify-center px-2" : "px-5"
            }`}
        >
          <NavLink
            to="/customer/dashboard"
            title="KhelaHobe Customer Portal"
            className={`flex min-w-0 items-center ${sidebarCollapsed ? "justify-center" : "gap-3"
              }`}
          >
            <div className={`flex shrink-0 items-center justify-center ${sidebarCollapsed ? "h-12 w-12" : "h-14 w-14"}`}>
              <img src={khelahobeEmblem} alt="" className="h-full w-full object-contain" />
            </div>
            {!sidebarCollapsed && (
              <div className="min-w-0">
                <p className="whitespace-nowrap text-[19px] font-extrabold tracking-tight text-white">Khela Hobe</p>
                <p className="mt-1 whitespace-nowrap text-[9px] font-bold uppercase tracking-[0.16em] text-cyan-300">Play Beyond Limits</p>
              </div>
            )}
          </NavLink>
        </div>

        {/* Sidebar toggle */}
        <button
          type="button"
          onClick={() => { if (window.matchMedia("(min-width: 1024px)").matches) toggleSidebar(); else setMobileSidebarOpen(false); }}
          aria-label={
            sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"
          }
          title={
            sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"
          }
          className={`absolute right-0 top-1/2 z-50 ${mobileSidebarOpen ? "flex" : "hidden"} h-8 w-8 lg:flex -translate-y-1/2 translate-x-1/2 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 shadow-md transition hover:bg-blue-50 hover:text-indigo-700` }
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
                  onClick={() => setMobileSidebarOpen(false)}
                  title={sidebarCollapsed ? item.label : undefined}
                  className={({ isActive }) =>
                    `group flex items-center rounded-xl border py-3 text-[13px] font-semibold backdrop-blur-md transition-all duration-200 ${sidebarCollapsed
                      ? "justify-center px-2"
                      : "gap-3 px-3"
                    } ${isActive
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
          {/* Settings dropdown */}
          <div className="mb-2">

            <button
              type="button"
              onClick={() => setSettingsOpen((prev) => !prev)}
              title={sidebarCollapsed ? "Settings" : undefined}
              className={`flex w-full items-center rounded-xl border py-3 text-[13px] font-semibold transition-all ${settingsOpen ||
                  location.pathname.startsWith("/customer/settings") ||
                  location.pathname.startsWith("/customer/change-password")
                  ? "border-white/20 bg-white/15 text-white"
                  : "border-transparent text-slate-300 hover:bg-white/10 hover:text-white"
                } ${sidebarCollapsed
                  ? "justify-center px-2"
                  : "gap-3 px-3"
                }`}
            >
              <Settings size={19} />

              {!sidebarCollapsed && (
                <>
                  <span>Settings</span>
                  <ChevronDown
                    size={15}
                    className={`ml-auto transition-transform duration-200 ${settingsOpen ? "rotate-180" : ""
                      }`}
                  />
                </>
              )}
            </button>

            {settingsOpen && (
              <div className="ml-3 mt-2 space-y-1 border-l border-white/20 pl-3">

                <NavLink
                  to="/customer/settings"
                  title={sidebarCollapsed ? "Edit Profile" : undefined}
                  className={({ isActive }) =>
                    `flex items-center rounded-lg py-2.5 text-xs font-medium transition ${sidebarCollapsed
                      ? "justify-center px-1"
                      : "gap-3 px-2"
                    } ${isActive
                      ? "bg-white/10 text-white"
                      : "text-slate-300 hover:bg-white/10 hover:text-white"
                    }`
                  }
                >
                  <UserRound size={16} />
                  {!sidebarCollapsed && "Edit Profile"}
                </NavLink>

                <NavLink
                  to="/customer/change-password"
                  title={sidebarCollapsed ? "Change Password" : undefined}
                  className={({ isActive }) =>
                    `flex items-center rounded-lg py-2.5 text-xs font-medium transition ${sidebarCollapsed
                      ? "justify-center px-1"
                      : "gap-3 px-2"
                    } ${isActive
                      ? "bg-white/10 text-white"
                      : "text-slate-300 hover:bg-white/10 hover:text-white"
                    }`
                  }
                >
                  <LockKeyhole size={16} />
                  {!sidebarCollapsed && "Change Password"}
                </NavLink>

              </div>
            )}
          </div>

          {/* Sign out */}
          <button
            type="button"
            onClick={handleLogout}
            title={sidebarCollapsed ? "Sign out" : undefined}
            className={`flex w-full items-center rounded-xl py-3 text-[13px] font-semibold text-rose-300 transition hover:bg-rose-400/10 hover:text-rose-200 ${sidebarCollapsed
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
      <button type="button" aria-label="Close navigation menu" onClick={() => setMobileSidebarOpen(false)} className={`fixed inset-0 z-40 bg-slate-950/50 backdrop-blur-[2px] lg:hidden ${mobileSidebarOpen ? "block" : "hidden"}`} />
      <div className={`flex h-dvh min-w-0 flex-col overflow-hidden transition-all duration-300 ${sidebarCollapsed ? "lg:ml-[80px]" : "lg:ml-[260px]"}`}>
        <header className="sticky top-0 z-30 flex h-[76px] shrink-0 items-center justify-between border-b border-slate-200 kh-glass-header px-4 sm:px-8 lg:justify-end">
          <button type="button" onClick={() => setMobileSidebarOpen(true)} aria-label="Open navigation menu" className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 lg:hidden"><Menu size={21} /></button>
          <div className="flex items-center gap-3">
            <CustomerNotificationBell />
            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold text-slate-800">
                {user?.name || "Customer"}
              </p>
              <p className="text-xs text-slate-500">
                {user?.role
                  ? `${user.role.charAt(0)}${user.role.slice(1).toLowerCase()} Account`
                  : "User Account"}
              </p>
            </div>

            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-100 text-sm font-bold text-indigo-700">
              {initials}
            </div>
          </div>
        </header>

        <main className="min-h-0 min-w-0 flex-1 overflow-y-auto overflow-x-hidden">
          <PageTransition />
        </main>
      </div>
    </div>
  );
};

export default CustomerLayout;
