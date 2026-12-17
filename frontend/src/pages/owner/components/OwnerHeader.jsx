
import { useCallback, useEffect, useMemo, useState } from "react";
import { useAuth } from "../../../context/AuthContext";
import { useNavigate } from "react-router-dom";
import {
    Bell,
    Menu,
    CheckCircle2,
    Clock3,
    MapPin,
    ClipboardList,
    RefreshCw,
    X,
} from "lucide-react";

import api from "../../../services/api";

const READ_KEY = "khelahobe_owner_read_notifications";

const OwnerHeader = ({ userName = "Venue Owner", onMenuClick }) => {
    const [notifications, setNotifications] = useState([]);
    const [isOpen, setIsOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const { user } = useAuth();
    const navigate = useNavigate();
    const [readIds, setReadIds] = useState(() => {
        try {
            return JSON.parse(localStorage.getItem(READ_KEY) || "[]");
        } catch {
            return [];
        }
    });

    const initials = userName
        .split(" ")
        .filter(Boolean)
        .slice(0, 2)
        .map((word) => word[0].toUpperCase())
        .join("");

    const fetchNotifications = useCallback(async () => {
        try {
            setLoading(true);

            const [activityResponse, areaResponse, notificationResponse] = await Promise.all([
                api.get("/owner/activity-requests"),
                api.get("/owner/area-requests"),
                api.get("/notifications"),
            ]);

            const activities =
                activityResponse.data.activityRequests ||
                activityResponse.data.data ||
                [];

            const areas =
                areaResponse.data.areaRequests ||
                areaResponse.data.data ||
                [];

            const systemNotifications = notificationResponse.data.data || [];

            const activityNotifications = activities.map((request) => ({
                id: `activity-${request.id}-${request.status}-${request.updated_at}`,
                requestId: request.id,
                type: "Activity Request",
                name: request.requested_name,
                status: request.status,
                date: request.updated_at || request.created_at,
                icon: ClipboardList,
                path: "/owner/activity-requests",
            }));

            const areaNotifications = areas.map((request) => ({
                id: `area-${request.id}-${request.status}-${request.updated_at}`,
                requestId: request.id,
                type: "Area Request",
                name: request.requested_name,
                status: request.status,
                date: request.updated_at || request.created_at,
                icon: MapPin,
                path: "/owner/area-requests",
            }));

            const persistentNotifications = systemNotifications.map((notification) => ({
                id: `server-${notification.id}`,
                serverId: notification.id,
                type: notification.title,
                name: notification.message,
                status: notification.type === "NEW_BOOKING" ? "NEW_BOOKING" : notification.type.endsWith("REJECTED") ? "REJECTED" : "APPROVED",
                date: notification.createdAt,
                isRead: notification.isRead,
                icon: ClipboardList,
                path: notification.relatedEntityType === "BOOKING" ? "/owner/bookings" : "/owner/venues",
            }));

            const allNotifications = [
                ...activityNotifications,
                ...areaNotifications,
                ...persistentNotifications,
            ].sort(
                (a, b) =>
                    new Date(b.date).getTime() -
                    new Date(a.date).getTime()
            );

            setNotifications(allNotifications);
        } catch (error) {
            console.error("Failed to load owner notifications:", error);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchNotifications();
    }, [fetchNotifications]);

    const unreadCount = useMemo(
        () =>
            notifications.filter(
                (notification) => notification.isRead === false || (notification.isRead === undefined && !readIds.includes(notification.id))
            ).length,
        [notifications, readIds]
    );

    const markAllAsRead = () => {
        const allIds = notifications.map((notification) => notification.id);
        const updatedReadIds = [...new Set([...readIds, ...allIds])];

        setReadIds(updatedReadIds);
        localStorage.setItem(READ_KEY, JSON.stringify(updatedReadIds));
        api.patch("/notifications/read-all").catch((error) => console.error("Failed to mark persistent notifications as read:", error));
        setNotifications((current) => current.map((item) => ({ ...item, isRead: true })));
    };

    const handleNotificationClick = (notification) => {
        if (notification.serverId && !notification.isRead) {
            api.patch(`/notifications/${notification.serverId}/read`).catch((error) => console.error("Failed to mark notification as read:", error));
            setNotifications((current) => current.map((item) => item.id === notification.id ? { ...item, isRead: true } : item));
        } else if (!notification.serverId && !readIds.includes(notification.id)) {
            const updatedReadIds = [...new Set([...readIds, notification.id])];
            setReadIds(updatedReadIds);
            localStorage.setItem(READ_KEY, JSON.stringify(updatedReadIds));
        }
        setIsOpen(false);
        navigate(notification.path);
    };

    const formatDate = (date) => {
        if (!date) return "";

        return new Intl.DateTimeFormat("en-GB", {
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
            timeZone: "Asia/Dhaka",
        }).format(new Date(date));
    };

    const getStatusDetails = (status) => {
        if (status === "NEW_BOOKING") {
            return {
                label: "New booking",
                message: "A new booking is waiting for your review.",
                color: "text-amber-600",
                bg: "bg-amber-50",
                icon: Clock3,
            };
        }

        if (status === "APPROVED") {
            return {
                label: "Approved",
                message: "Your request has been approved.",
                color: "text-emerald-600",
                bg: "bg-emerald-50",
                icon: CheckCircle2,
            };
        }

        if (status === "REJECTED") {
            return {
                label: "Rejected",
                message: "Your request was not approved.",
                color: "text-rose-600",
                bg: "bg-rose-50",
                icon: X,
            };
        }

        return {
            label: "Pending",
            message: "Your request is awaiting review.",
            color: "text-amber-600",
            bg: "bg-amber-50",
            icon: Clock3,
        };
    };

    return (
        <header className="sticky top-0 z-30 flex h-[76px] shrink-0 items-center justify-between border-b border-slate-200 kh-glass-header px-4 sm:px-6 lg:justify-end lg:px-10">
            <button type="button" onClick={onMenuClick} aria-label="Open navigation menu" className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 lg:hidden"><Menu size={21} /></button>
            <div className="flex items-center gap-3">

                {/* Notification button and panel */}
                <div className="relative">
                    <button
                        type="button"
                        aria-label="Notifications"
                        aria-expanded={isOpen}
                        onClick={() => setIsOpen((previous) => !previous)}
                        className="relative flex h-10 w-10 items-center justify-center rounded-xl text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
                    >
                        <Bell size={21} />

                        {unreadCount > 0 && (
                            <>
                                <span className="absolute right-2 top-2 h-2 w-2 rounded-full border-2 border-white bg-rose-500" />
                                <span className="absolute -right-1 -top-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">
                                    {unreadCount > 9 ? "9+" : unreadCount}
                                </span>
                            </>
                        )}
                    </button>

                    {isOpen && (
                        <>
                            <button
                                type="button"
                                aria-label="Close notifications"
                                className="fixed inset-0 z-40 cursor-default"
                                onClick={() => setIsOpen(false)}
                            />

                            <div className="fixed left-3 right-3 top-[88px] z-50 mx-auto w-auto max-w-[420px] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl sm:absolute sm:left-auto sm:right-0 sm:top-14 sm:mx-0 sm:w-[400px] sm:max-w-[calc(100vw-24px)]">
                                {/* Panel header */}
                                <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                                    <div>
                                        <h3 className="font-bold text-slate-900">
                                            Notifications
                                        </h3>
                                        <p className="mt-0.5 text-xs text-slate-500">
                                            {unreadCount > 0
                                                ? `${unreadCount} unread notifications`
                                                : "You're all caught up"}
                                        </p>
                                    </div>

                                    <div className="flex items-center gap-2">
                                        <button
                                            type="button"
                                            onClick={fetchNotifications}
                                            disabled={loading}
                                            aria-label="Refresh notifications"
                                            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-indigo-600"
                                        >
                                            <RefreshCw
                                                size={16}
                                                className={loading ? "animate-spin" : ""}
                                            />
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() => setIsOpen(false)}
                                            aria-label="Close"
                                            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                                        >
                                            <X size={17} />
                                        </button>
                                    </div>
                                </div>

                                {unreadCount > 0 && (
                                    <div className="flex justify-end border-b border-slate-100 px-5 py-2">
                                        <button
                                            type="button"
                                            onClick={markAllAsRead}
                                            className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
                                        >
                                            Mark all as read
                                        </button>
                                    </div>
                                )}

                                {/* Notification list */}
                                <div className="max-h-[420px] overflow-y-auto">
                                    {loading && notifications.length === 0 ? (
                                        <div className="px-5 py-12 text-center text-sm text-slate-500">
                                            Loading notifications...
                                        </div>
                                    ) : notifications.length === 0 ? (
                                        <div className="px-5 py-12 text-center">
                                            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-50 text-slate-400">
                                                <Bell size={21} />
                                            </div>
                                            <p className="mt-3 text-sm font-semibold text-slate-700">
                                                No notifications yet
                                            </p>
                                            <p className="mt-1 text-xs text-slate-400">
                                                Your booking and request updates will appear here.
                                            </p>
                                        </div>
                                    ) : (
                                        notifications.map((notification) => {
                                            const details = getStatusDetails(
                                                notification.status
                                            );
                                            const StatusIcon = details.icon;
                                            const isRead = notification.isRead !== undefined
                                                ? notification.isRead
                                                : readIds.includes(notification.id);

                                            return (
                                                <button
                                                    key={notification.id}
                                                    type="button"
                                                    onClick={() =>
                                                        handleNotificationClick(notification)
                                                    }
                                                    className={`flex w-full gap-3 border-b border-slate-50 px-5 py-4 text-left transition hover:bg-slate-50 ${!isRead ? "bg-indigo-50/30" : "bg-white"
                                                        }`}
                                                >
                                                    <div className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${details.bg} ${details.color}`}>
                                                        <StatusIcon size={18} />
                                                    </div>

                                                    <div className="min-w-0 flex-1">
                                                        <div className="flex items-start justify-between gap-2">
                                                            <p className="text-sm font-semibold text-slate-800">
                                                                {notification.type}
                                                            </p>

                                                            {!isRead && (
                                                                <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-indigo-600" />
                                                            )}
                                                        </div>

                                                        <p className="mt-1 truncate text-sm text-slate-600">
                                                            {notification.name}
                                                        </p>

                                                        <p className={`mt-1 text-xs font-medium ${details.color}`}>
                                                            {details.message}
                                                        </p>

                                                        <p className="mt-2 text-[11px] text-slate-400">
                                                            {formatDate(notification.date)}
                                                        </p>
                                                    </div>
                                                </button>
                                            );
                                        })
                                    )}
                                </div>

                                <div className="border-t border-slate-100 bg-slate-50/70 px-5 py-3">
                                    <p className="text-center text-[11px] text-slate-400">
                                        Booking, venue, activity and area request updates
                                    </p>
                                </div>
                            </div>
                        </>
                    )}
                </div>

                <div className="mx-1 hidden h-8 w-px bg-slate-200 sm:block" />

                {/* Owner profile - no dropdown */}
                <div className="flex items-center gap-3 rounded-xl px-2 py-1.5">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-blue-600 text-sm font-bold text-white shadow-sm">
                        {initials || "VO"}
                    </div>

                    <div className="hidden text-left sm:block">
                        <p className="text-sm font-bold text-slate-800">
                            {userName}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-500">
                            {user?.role
                                ? user.role.replaceAll("_", " ")
                                : "User"}
                        </p>
                    </div>
                </div>
            </div>
        </header>
    );
};

export default OwnerHeader;