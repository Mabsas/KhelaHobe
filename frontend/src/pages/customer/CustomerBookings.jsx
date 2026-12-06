
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
    CalendarDays,
    Clock3,
    Wallet,
    RefreshCw,
    AlertCircle,
    ClipboardList,
    ArrowRight,
} from "lucide-react";

import api from "../../services/api";

const filters = [
    "ALL",
    "PENDING",
    "CONFIRMED",
    "COMPLETED",
    "CANCELLED",
    "REJECTED",
];

const statusStyles = {
    PENDING: "bg-amber-50 text-amber-700",
    CONFIRMED: "bg-emerald-50 text-emerald-700",
    COMPLETED: "bg-blue-50 text-blue-700",
    CANCELLED: "bg-slate-100 text-slate-600",
    REJECTED: "bg-rose-50 text-rose-700",
    EXPIRED: "bg-slate-100 text-slate-500",
};

const formatPrice = (amount) =>
    `৳${Number(amount || 0).toLocaleString("en-BD")}`;

const formatDate = (date) =>
    new Intl.DateTimeFormat("en-BD", {
        day: "numeric",
        month: "long",
        year: "numeric",
        timeZone: "Asia/Dhaka",
    }).format(new Date(date));

const formatTime = (date) =>
    new Intl.DateTimeFormat("en-BD", {
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
        timeZone: "Asia/Dhaka",
    }).format(new Date(date));

const CustomerBookings = () => {
    const [bookings, setBookings] = useState([]);
    const [activeFilter, setActiveFilter] = useState("ALL");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchBookings = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get("/bookings");

            setBookings(response.data.data || []);
        } catch (err) {
            console.error("Failed to fetch customer bookings:", err);

            setError(
                err.response?.data?.message ||
                "Unable to load your bookings. Please try again."
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchBookings();
    }, [fetchBookings]);

    const filteredBookings = useMemo(() => {
        if (activeFilter === "ALL") return bookings;

        return bookings.filter(
            (booking) => booking.status === activeFilter
        );
    }, [bookings, activeFilter]);

    const filterCounts = useMemo(() => {
        const counts = { ALL: bookings.length };

        filters.forEach((filter) => {
            if (filter !== "ALL") {
                counts[filter] = bookings.filter(
                    (booking) => booking.status === filter
                ).length;
            }
        });

        return counts;
    }, [bookings]);

    return (
        <div className="min-h-screen bg-slate-50 px-6 py-8 lg:px-10">

            {/* Page heading */}
            <section className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <p className="text-xs font-bold tracking-[0.15em] text-indigo-600">
                        RESERVATION MANAGEMENT
                    </p>

                    <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                        My Bookings
                    </h1>

                    <p className="mt-2 text-sm text-slate-500">
                        View and manage all your sports and gaming reservations.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={fetchBookings}
                    disabled={loading}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 shadow-sm transition hover:bg-slate-50 disabled:opacity-50"
                >
                    <RefreshCw
                        size={16}
                        className={loading ? "animate-spin" : ""}
                    />
                    Refresh
                </button>
            </section>

            {/* Summary cards */}
            <section className="mb-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {[
                    {
                        label: "Total Bookings",
                        value: bookings.length,
                        icon: ClipboardList,
                        color: "bg-indigo-50 text-indigo-600",
                    },
                    {
                        label: "Pending",
                        value: filterCounts.PENDING || 0,
                        icon: Clock3,
                        color: "bg-amber-50 text-amber-600",
                    },
                    {
                        label: "Confirmed",
                        value: filterCounts.CONFIRMED || 0,
                        icon: CalendarDays,
                        color: "bg-emerald-50 text-emerald-600",
                    },
                    {
                        label: "Completed",
                        value: filterCounts.COMPLETED || 0,
                        icon: Wallet,
                        color: "bg-blue-50 text-blue-600",
                    },
                ].map((item) => {
                    const Icon = item.icon;

                    return (
                        <div
                            key={item.label}
                            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                        >
                            <div className="flex items-center justify-between">
                                <p className="text-sm font-medium text-slate-500">
                                    {item.label}
                                </p>

                                <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${item.color}`}>
                                    <Icon size={19} />
                                </div>
                            </div>

                            <p className="mt-4 text-3xl font-extrabold text-slate-900">
                                {loading ? "—" : item.value}
                            </p>
                        </div>
                    );
                })}
            </section>

            {/* Booking list */}
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <h2 className="text-lg font-bold text-slate-900">
                            All Reservations
                        </h2>

                        <p className="mt-1 text-sm text-slate-500">
                            Your complete booking history.
                        </p>
                    </div>

                    <span className="w-fit rounded-full bg-indigo-50 px-3 py-1.5 text-xs font-bold text-indigo-700">
                        {loading ? "Loading..." : `${filteredBookings.length} bookings`}
                    </span>
                </div>

                {/* Status filters */}
                <div className="mt-6 flex gap-2 overflow-x-auto border-b border-slate-100 pb-3">
                    {filters.map((filter) => {
                        const isActive = activeFilter === filter;

                        return (
                            <button
                                key={filter}
                                type="button"
                                onClick={() => setActiveFilter(filter)}
                                className={`flex shrink-0 items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition ${isActive
                                        ? "bg-indigo-600 text-white shadow-sm"
                                        : "bg-slate-50 text-slate-500 hover:bg-slate-100 hover:text-slate-800"
                                    }`}
                            >
                                {filter === "ALL"
                                    ? "All"
                                    : filter.charAt(0) + filter.slice(1).toLowerCase()}

                                <span className={`rounded-md px-1.5 py-0.5 text-[10px] ${isActive
                                        ? "bg-white/20 text-white"
                                        : "bg-white text-slate-500"
                                    }`}>
                                    {filterCounts[filter] || 0}
                                </span>
                            </button>
                        );
                    })}
                </div>

                {/* Error state */}
                {error && (
                    <div className="mt-6 flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4">
                        <AlertCircle size={19} className="mt-0.5 text-rose-500" />

                        <div>
                            <p className="text-sm font-semibold text-rose-700">
                                Unable to load bookings
                            </p>

                            <p className="mt-1 text-sm text-rose-600">{error}</p>
                        </div>
                    </div>
                )}

                {/* Loading state */}
                {loading ? (
                    <div className="mt-6 space-y-4">
                        {[1, 2, 3].map((item) => (
                            <div
                                key={item}
                                className="h-36 animate-pulse rounded-xl bg-slate-100"
                            />
                        ))}
                    </div>
                ) : !error && filteredBookings.length === 0 ? (
                    /* Empty state */
                    <div className="flex flex-col items-center px-5 py-16 text-center">
                        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-500">
                            <CalendarDays size={29} />
                        </div>

                        <h3 className="mt-5 text-base font-bold text-slate-800">
                            {activeFilter === "ALL"
                                ? "No bookings yet"
                                : `No ${activeFilter.toLowerCase()} bookings`}
                        </h3>

                        <p className="mt-2 max-w-sm text-sm text-slate-500">
                            {activeFilter === "ALL"
                                ? "Your reservations will appear here once you book a venue."
                                : "There are no bookings with this status right now."}
                        </p>
                    </div>
                ) : (
                    /* Booking cards */
                    <div className="mt-5 space-y-4">
                        {filteredBookings.map((booking) => (
                            <article
                                key={booking.id}
                                className="rounded-xl border border-slate-200 p-5 transition hover:border-indigo-200 hover:shadow-sm"
                            >
                                <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">

                                    <div className="flex items-start gap-4">
                                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                                            <ClipboardList size={22} />
                                        </div>

                                        <div>
                                            <div className="flex flex-wrap items-center gap-2">
                                                <h3 className="font-bold text-slate-900">
                                                    {booking.resourceName || "Booked Resource"}
                                                </h3>

                                                <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${statusStyles[booking.status] || "bg-slate-100 text-slate-600"}`}>
                                                    {booking.status}
                                                </span>
                                            </div>

                                            <p className="mt-1 text-xs font-medium text-slate-400">
                                                Booking #KH-{booking.id}
                                            </p>

                                            <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs text-slate-500">
                                                <span className="inline-flex items-center gap-1.5">
                                                    <CalendarDays size={14} />
                                                    {formatDate(booking.startTime)}
                                                </span>

                                                <span className="inline-flex items-center gap-1.5">
                                                    <Clock3 size={14} />
                                                    {formatTime(booking.startTime)} – {formatTime(booking.endTime)}
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex flex-wrap items-center justify-between gap-5 border-t border-slate-100 pt-4 lg:justify-end lg:border-0 lg:pt-0">
                                        <div>
                                            <p className="text-[11px] font-medium text-slate-400">
                                                Total amount
                                            </p>

                                            <p className="mt-1 text-lg font-extrabold text-slate-900">
                                                {formatPrice(booking.totalPrice)}
                                            </p>
                                        </div>

                                        <div>
                                            <p className="text-[11px] font-medium text-slate-400">
                                                Advance payment
                                            </p>

                                            <p className="mt-1 text-sm font-bold text-slate-700">
                                                {formatPrice(booking.advanceAmount)}
                                            </p>

                                            <p className="mt-1 text-[10px] font-semibold text-slate-400">
                                                {booking.paymentStatus || "—"}
                                            </p>
                                        </div>

                                        <Link
                                            to={`/customer/bookings/${booking.id}`}
                                            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600"
                                        >
                                            Details
                                            <ArrowRight size={14} />
                                        </Link>
                                    </div>
                                </div>
                            </article>
                        ))}
                    </div>
                )}
            </section>
        </div>
    );
};

export default CustomerBookings;
