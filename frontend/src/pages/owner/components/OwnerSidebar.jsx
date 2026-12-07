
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
    ChevronRight,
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

const OwnerSidebar = ({ collapsed, onToggle }) => {
    const [settingsOpen, setSettingsOpen] = useState(false);

    const { logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate("/", { replace: true });
    };

    return (
        <aside
            className={`fixed left-0 top-0 z-40 flex h-screen flex-col overflow-visible border-r border-slate-200 bg-white transition-all duration-300 ${collapsed ? "w-[80px]" : "w-[260px]"
                }`}
        >
            {/* Brand */}
            <div
                className={`relative flex h-[76px] shrink-0 items-center border-b border-slate-100 ${collapsed ? "justify-center px-2" : "px-5"
                    }`}
            >
                <NavLink
                    to="/owner/dashboard"
                    title="KhelaHobe Owner Portal"
                    className={`flex min-w-0 items-center ${collapsed ? "justify-center" : "gap-3"
                        }`}
                >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-lg shadow-indigo-200">
                        <Trophy size={21} strokeWidth={2.2} />
                    </div>

                    {!collapsed && (
                        <div className="min-w-0">
                            <h1 className="whitespace-nowrap text-lg font-extrabold tracking-tight text-slate-900">
                                Khela<span className="text-indigo-600">Hobe</span>
                            </h1>

                            <p className="whitespace-nowrap text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400">
                                Owner Portal
                            </p>
                        </div>
                    )}
                </NavLink>
            </div>

            {/* Sidebar toggle - vertically centered */}
            <button
                type="button"
                onClick={onToggle}
                aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
                title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
                className="absolute right-0 top-1/2 z-50 flex h-8 w-8 -translate-y-1/2 translate-x-1/2 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 shadow-md transition hover:bg-indigo-50 hover:text-indigo-600"
            >
                {collapsed ? (
                    <ChevronRight size={16} />
                ) : (
                    <ChevronLeft size={16} />
                )}
            </button>

            {/* Navigation */}
            <nav className="flex-1 overflow-hidden px-3 py-7">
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
                                            title={collapsed ? item.label : undefined}
                                            className={({ isActive }) =>
                                                `group flex items-center rounded-xl py-3 text-[13px] font-semibold transition-all duration-200 ${collapsed
                                                    ? "justify-center px-2"
                                                    : "gap-3 px-3"
                                                } ${isActive
                                                    ? "bg-indigo-50 text-indigo-700 shadow-sm"
                                                    : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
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
                                                                ? "shrink-0 text-indigo-600"
                                                                : "shrink-0 text-slate-400 group-hover:text-slate-600"
                                                        }
                                                    />

                                                    {!collapsed && (
                                                        <>
                                                            <span className="whitespace-nowrap">
                                                                {item.label}
                                                            </span>

                                                            {isActive && (
                                                                <span className="ml-auto h-1.5 w-1.5 rounded-full bg-indigo-600" />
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

            {/* Bottom actions */}
            <div className="shrink-0 border-t border-slate-100 p-3">
                {/* Settings */}
                <div>
                    <button
                        type="button"
                        onClick={() => setSettingsOpen((prev) => !prev)}
                        aria-expanded={settingsOpen}
                        title={collapsed ? "Settings" : undefined}
                        className={`flex w-full items-center rounded-xl py-3 text-[13px] font-semibold transition ${collapsed
                            ? "justify-center px-2"
                            : "justify-between px-3"
                            } ${settingsOpen
                                ? "bg-indigo-50 text-indigo-700"
                                : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
                            }`}
                    >
                        <span className={`flex items-center ${collapsed ? "" : "gap-3"}`}>
                            <Settings size={19} />
                            {!collapsed && "Settings"}
                        </span>

                        {!collapsed && (
                            <ChevronDown
                                size={16}
                                className={`transition-transform duration-200 ${settingsOpen ? "rotate-180" : ""
                                    }`}
                            />
                        )}
                    </button>

                    {!collapsed && settingsOpen && (
                        <div className="ml-4 mt-1 space-y-1 border-l border-slate-200 pl-3">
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
                    title={collapsed ? "Sign out" : undefined}
                    className={`mt-1 flex w-full items-center rounded-xl py-3 text-[13px] font-semibold text-rose-500 transition hover:bg-rose-50 ${collapsed ? "justify-center px-2" : "gap-3 px-3"
                        }`}
                >
                    <LogOut size={19} />
                    {!collapsed && "Sign out"}
                </button>
            </div>
        </aside>
    );
};

export default OwnerSidebar;
