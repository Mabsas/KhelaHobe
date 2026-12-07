
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import {
  LayoutDashboard,
  Compass,
  CalendarDays,
  UserRound,
  Trophy,
  LogOut,
  Settings,
  ClipboardList,
  Star,
} from "lucide-react";

const navigation = [
  {
    label: "Dashboard",
    path: "/customer/dashboard",
    icon: LayoutDashboard,
  },
  {
    label: "Explore Venues",
    path: "/venues",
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

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 flex w-[250px] flex-col border-r border-slate-200 bg-white">
        <div className="flex h-[76px] items-center gap-3 border-b border-slate-100 px-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-lg shadow-indigo-200">
            <Trophy size={21} />
          </div>

          <div>
            <h1 className="text-lg font-extrabold tracking-tight text-slate-900">
              Khela<span className="text-indigo-600">Hobe</span>
            </h1>
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400">
              Customer Portal
            </p>
          </div>
        </div>

        <nav className="flex-1 space-y-2 px-4 py-7">
          <p className="mb-4 px-3 text-[10px] font-bold tracking-[0.16em] text-slate-400">
            MENU
          </p>

          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end
                className={({ isActive }) =>
                  `group flex items-center gap-3 rounded-xl px-3 py-3 text-[13px] font-semibold transition-all ${
                    isActive
                      ? "bg-indigo-50 text-indigo-700"
                      : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon
                      size={18}
                      className={
                        isActive
                          ? "text-indigo-600"
                          : "text-slate-400 group-hover:text-slate-600"
                      }
                    />
                    <span>{item.label}</span>

                    {isActive && (
                      <span className="ml-auto h-1.5 w-1.5 rounded-full bg-indigo-600" />
                    )}
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>

        <div className="border-t border-slate-100 p-4">
          <div className="mb-3 flex items-center gap-3 rounded-xl bg-slate-50 p-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-sm font-bold text-indigo-700">
              {initials}
            </div>

            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-slate-800">
                {user?.name || "Customer"}
              </p>
              <p className="text-[11px] font-medium text-slate-400">
                Customer Account
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-[13px] font-semibold text-rose-500 transition hover:bg-rose-50"
          >
            <LogOut size={18} />
            Sign out
          </button>
        </div>
      </aside>

      {/* Main content */}
      <div className="ml-[250px] min-h-screen">
        <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-slate-200 bg-white/95 px-8 backdrop-blur-xl">
          <div>
            <p className="text-sm font-semibold text-slate-800">
              Welcome to KhelaHobe
            </p>
            <p className="mt-0.5 text-xs text-slate-400">
              Your sports and gaming bookings, all in one place.
            </p>
          </div>

          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-500">
            <UserRound size={19} />
          </div>
        </header>

        <main className="min-w-0">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default CustomerLayout;
