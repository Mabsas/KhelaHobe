
import { useState } from "react";
import { useNavigate, NavLink } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext";
import {
    LayoutDashboard,
    Building2,
    CalendarDays,
    Layers3,
    ClipboardList,
    MapPin,
    Settings,
    LogOut,
    Trophy,
    ChevronLeft,
    Gamepad2,
    Clock3,
    ChevronDown,
    UserRound,
    LockKeyhole,
    MessageSquare,
} from "lucide-react";

const navigation = [
    {
        title: "OVERVIEW",
        items: [
            {
                label: "Dashboard",
                path: "/owner/dashboard",
                icon: LayoutDashboard,
            },
        ],
    },
    {
        title: "MANAGEMENT",
        items: [
            {
                label: "My Venues",
                path: "/owner/venues",
                icon: Building2,
            },
            {
                label: "Bookings",
                path: "/owner/bookings",
                icon: CalendarDays,
            },
            {
                label: "Schedule",
                path: "/owner/schedule",
                icon: Clock3,
            },
            {
                label: "Resources",
                path: "/owner/resources",
                icon: Layers3,
            },
            {
                label: "Game Catalogue",
                path: "/owner/games",
                icon: Gamepad2,
            },
            {
                label: "Reviews",
                path: "/owner/reviews",
                icon: MessageSquare,
            },
        ],
    },
    {
        title: "REQUESTS",
        items: [
            {
                label: "Activity Requests",
                path: "/owner/activity-requests",
                icon: ClipboardList,
            },
            {
                label: "Area Requests",
                path: "/owner/area-requests",
                icon: MapPin,
            },
        ],
    },
];

const OwnerSidebar = () => {
    const [settingsOpen, setSettingsOpen] = useState(false);

    const { logout } = useAuth();
    const navigate = useNavigate();


    const handleLogout = () => {
        logout();
        navigate("/", { replace: true });
    };

    return (
        <aside className="fixed left-0 top-0 z-40 flex h-screen w-[260px] flex-col border-r border-slate-200 bg-white">

            {/* Brand */}
            <div className="flex h-[76px] items-center justify-between border-b border-slate-100 px-6">
                <NavLink to="/" className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-lg shadow-indigo-200">
                        <Trophy size={21} strokeWidth={2.2} />
                    </div>

                    <div>
                        <h1 className="text-lg font-extrabold tracking-tight text-slate-900">
                            Khela<span className="text-indigo-600">Hobe</span>
                        </h1>
                        <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400">
                            Owner Portal
                        </p>
                    </div>
                </NavLink>

                <button
                    type="button"
                    className="hidden rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                    aria-label="Collapse sidebar"
                >
                    <ChevronLeft size={18} />
                </button>
            </div>

            {/* Navigation */}
            <nav className="flex-1 space-y-8 overflow-y-auto px-4 py-7">
                {navigation.map((group) => (
                    <div key={group.title}>
                        <p className="mb-3 px-3 text-[10px] font-bold tracking-[0.16em] text-slate-400">
                            {group.title}
                        </p>

                        <div className="space-y-1">
                            {group.items.map((item) => {
                                const Icon = item.icon;

                                return (
                                    <NavLink
                                        key={item.path}
                                        to={item.path}
                                        className={({ isActive }) =>
                                            `group flex items-center gap-3 rounded-xl px-3 py-3 text-[13px] font-semibold transition-all duration-200 ${isActive
                                                ? "bg-indigo-50 text-indigo-700 shadow-sm"
                                                : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
                                            }`
                                        }
                                    >
                                        {({ isActive }) => (
                                            <>
                                                <Icon
                                                    size={18}
                                                    strokeWidth={isActive ? 2.3 : 1.9}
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
                        </div>
                    </div>
                ))}
            </nav>

            {/* Bottom actions */}
            <div className="border-t border-slate-100 p-4">

                {/* Settings expandable menu */}
                <div>
                    <button
                        type="button"
                        onClick={() => setSettingsOpen((prev) => !prev)}
                        aria-expanded={settingsOpen}
                        className={`flex w-full items-center justify-between rounded-xl px-3 py-3 text-[13px] font-semibold transition ${settingsOpen
                            ? "bg-indigo-50 text-indigo-700"
                            : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
                            }`}
                    >
                        <span className="flex items-center gap-3">
                            <Settings size={18} />
                            Settings
                        </span>

                        <ChevronDown
                            size={16}
                            className={`transition-transform duration-200 ${settingsOpen ? "rotate-180" : ""
                                }`}
                        />
                    </button>

                    {settingsOpen && (
                        <div className="ml-4 mt-1 space-y-1 border-l border-slate-200 pl-3">

                            {/* Edit Profile */}
                            <NavLink
                                to="/owner/settings"
                                className={({ isActive }) =>
                                    `flex items-center gap-3 rounded-lg px-3 py-2.5 text-xs font-medium transition ${isActive
                                        ? "bg-indigo-50 text-indigo-700"
                                        : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
                                    }`
                                }
                            >
                                <UserRound size={16} />
                                Edit Profile
                            </NavLink>

                            {/* Change Password */}
                            <NavLink
                                to="/owner/change-password"
                                className={({ isActive }) =>
                                    `flex items-center gap-3 rounded-lg px-3 py-2.5 text-xs font-medium transition ${isActive
                                        ? "bg-indigo-50 text-indigo-700"
                                        : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
                                    }`
                                }
                            >
                                <LockKeyhole size={16} />
                                Change Password
                            </NavLink>
                        </div>
                    )}
                </div>

                {/* Sign out */}
                <button
                    type="button"
                    onClick={handleLogout}
                    className="mt-1 flex w-full items-center gap-3 rounded-xl px-3 py-3 text-[13px] font-semibold text-rose-500 transition hover:bg-rose-50"
                >
                    <LogOut size={18} />
                    Sign out
                </button>
            </div>
        </aside>
    );
};

export default OwnerSidebar;
