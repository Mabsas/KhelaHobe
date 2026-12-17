
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
    CalendarDays,
    Clock3,
    Wallet,
    RefreshCw,
    AlertCircle,
    ClipboardList,
    ArrowRight,
    Ban,
    XCircle,
    MapPin,
    CreditCard,
} from "lucide-react";

import api from "../../services/api";
import Pagination from "../../components/Pagination";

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
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [searchParams] = useSearchParams();
    const highlightedBookingId = searchParams.get("bookingId");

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

    useEffect(() => {
        if (loading || !highlightedBookingId) return;
        const target = document.getElementById(`booking-${highlightedBookingId}`);
        if (target) target.scrollIntoView({ behavior: "smooth", block: "center" });
    }, [loading, bookings, highlightedBookingId, currentPage]);

    const filterCounts = useMemo(() => {
        const counts = {
            ALL: bookings.length,
            PENDING: 0,
            CONFIRMED: 0,
            COMPLETED: 0,
            CANCELLED: 0,
            REJECTED: 0,
        };

        bookings.forEach((booking) => {
            if (counts[booking.status] !== undefined) {
                counts[booking.status]++;
            }
        });

        return counts;
    }, [bookings]);

    const filteredBookings = useMemo(() => {
        if (activeFilter === "ALL") return bookings;

        return bookings.filter(
            (booking) => booking.status === activeFilter
        );
    }, [bookings, activeFilter]);

    const totalPages = Math.max(1, Math.ceil(filteredBookings.length / pageSize));
    const paginatedBookings = useMemo(() => {
        const start = (currentPage - 1) * pageSize;
        return filteredBookings.slice(start, start + pageSize);
    }, [filteredBookings, currentPage, pageSize]);

    useEffect(() => {
        if (currentPage > totalPages) setCurrentPage(totalPages);
    }, [currentPage, totalPages]);

    useEffect(() => {
        setCurrentPage(1);
    }, [activeFilter, pageSize]);

    // Notification links can target any booking, including one on a later page.
    useEffect(() => {
        if (!highlightedBookingId || loading) return;
        const targetIndex = filteredBookings.findIndex(
            (booking) => String(booking.id) === String(highlightedBookingId)
        );
        if (targetIndex >= 0) {
            const targetPage = Math.floor(targetIndex / pageSize) + 1;
            if (targetPage !== currentPage) setCurrentPage(targetPage);
        }
    }, [highlightedBookingId, loading, filteredBookings, pageSize, currentPage]);

    const summaryCards = [
        {
            label: "Total Bookings",
            filter: "ALL",
            value: filterCounts.ALL,
            icon: ClipboardList,
            color: "bg-indigo-50 text-indigo-600",
            active: "border-indigo-400 bg-indigo-50/70 ring-2 ring-indigo-100",
        },
        {
            label: "Pending",
            filter: "PENDING",
            value: filterCounts.PENDING,
            icon: Clock3,
            color: "bg-amber-50 text-amber-600",
            active: "border-amber-400 bg-amber-50/70 ring-2 ring-amber-100",
        },
        {
            label: "Confirmed",
            filter: "CONFIRMED",
            value: filterCounts.CONFIRMED,
            icon: CalendarDays,
            color: "bg-emerald-50 text-emerald-600",
            active: "border-emerald-400 bg-emerald-50/70 ring-2 ring-emerald-100",
        },
        {
            label: "Completed",
            filter: "COMPLETED",
            value: filterCounts.COMPLETED,
            icon: Wallet,
            color: "bg-blue-50 text-blue-600",
            active: "border-blue-400 bg-blue-50/70 ring-2 ring-blue-100",
        },
        {
            label: "Cancelled",
            filter: "CANCELLED",
            value: filterCounts.CANCELLED,
            icon: Ban,
            color: "bg-slate-100 text-slate-600",
            active: "border-slate-400 bg-slate-100 ring-2 ring-slate-200",
        },
        {
            label: "Rejected",
            filter: "REJECTED",
            value: filterCounts.REJECTED,
            icon: XCircle,
            color: "bg-rose-50 text-rose-600",
            active: "border-rose-400 bg-rose-50/70 ring-2 ring-rose-100",
        },
    ];

    return (
        <div className="min-h-screen min-w-0 bg-slate-50 px-4 py-5 sm:px-6 sm:py-8 lg:px-10">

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

            {/* Clickable summary cards */}
            <section className="mb-7 grid grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-3 2xl:grid-cols-6">
                {summaryCards.map((item) => {
                    const Icon = item.icon;
                    const isActive = activeFilter === item.filter;

                    return (
                        <button
                            key={item.filter}
                            type="button"
                            onClick={() => setActiveFilter(item.filter)}
                            aria-pressed={isActive}
                            className={`rounded-2xl border bg-white p-3 text-left shadow-sm transition duration-200 sm:p-5 hover:-translate-y-1 hover:shadow-md ${
                                isActive
                                    ? item.active
                                    : "border-slate-200 hover:border-indigo-200"
                            }`}
                        >
                            <div className="flex items-center justify-between">
                                <p className="text-sm font-medium text-slate-500">
                                    {item.label}
                                </p>

                                <div className={`flex h-8 w-8 items-center justify-center rounded-xl ${item.color} sm:h-10 sm:w-10`}>
                                    <Icon size={19} />
                                </div>
                            </div>

                            <p className="mt-4 text-2xl font-extrabold text-slate-900 sm:text-3xl">
                                {loading ? "—" : item.value}
                            </p>

                            <p className="mt-2 text-xs font-medium text-slate-400">
                                {isActive ? "Currently selected" : "Click to view bookings"}
                            </p>
                        </button>
                    );
                })}
            </section>

            {/* Booking list */}
            <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">

                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <h2 className="text-lg font-bold text-slate-900">
                            {activeFilter === "ALL"
                                ? "All Reservations"
                                : `${activeFilter.charAt(0)}${activeFilter.slice(1).toLowerCase()} Reservations`}
                        </h2>

                        <p className="mt-1 text-sm text-slate-500">
                            {activeFilter === "ALL"
                                ? "Your complete booking history."
                                : `Showing your ${activeFilter.toLowerCase()} bookings.`}
                        </p>
                    </div>

                    <span className="w-fit rounded-full bg-indigo-50 px-3 py-1.5 text-xs font-bold text-indigo-700">
                        {loading ? "Loading..." : `${filteredBookings.length} bookings`}
                    </span>
                </div>

                {/* Error state */}
                {error && (
                    <div className="mt-6 flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4">
                        <AlertCircle size={19} className="mt-0.5 text-rose-500" />

                        <div>
                            <p className="text-sm font-semibold text-rose-700">
                                Unable to load bookings
                            </p>

                            <p className="mt-1 text-sm text-rose-600">
                                {error}
                            </p>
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
                        {paginatedBookings.map((booking, index) => (
                            <article
                                id={`booking-${booking.id}`}
                                key={booking.id}
                                className={`kh-data-enter rounded-xl border p-4 transition hover:border-indigo-200 sm:p-5 hover:shadow-sm ${String(booking.id) === highlightedBookingId ? "border-indigo-400 bg-indigo-50/50 ring-2 ring-indigo-100" : "border-slate-200"}`} style={{ animationDelay: `${Math.min(index * 35, 210)}ms` }}
                            >
                                <div className="flex min-w-0 flex-col justify-between gap-4 lg:flex-row lg:items-start">

                                    <div className="flex min-w-0 items-start gap-3 sm:gap-4">
                                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                                            <ClipboardList size={22} />
                                        </div>

                                        <div className="min-w-0 flex-1">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <h3 className="break-words font-bold text-slate-900">
                                                    {booking.resourceName || "Booked Resource"}
                                                </h3>

                                                <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${statusStyles[booking.status] || "bg-slate-100 text-slate-600"}`}>
                                                    {booking.status}
                                                </span>
                                            </div>

                                            <p className="mt-1 text-xs font-medium text-slate-400">
                                                Booking #KH-{booking.id}
                                            </p>

                                            {booking.venueName && (
                                                <p className="mt-2 flex min-w-0 items-start gap-1.5 break-words text-xs text-slate-500">
                                                    <MapPin size={13} className="mt-0.5 shrink-0 text-indigo-500" />
                                                    {booking.venueName}
                                                </p>
                                            )}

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

                                    <div className="grid min-w-0 grid-cols-2 items-end gap-4 border-t border-slate-100 pt-4 sm:flex sm:flex-wrap sm:items-center sm:justify-between sm:gap-5 lg:justify-end lg:border-0 lg:pt-0">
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
                                            {booking.paymentMethod && (
                                                <p className="mt-1 flex items-center gap-1 text-[10px] text-slate-400">
                                                    <CreditCard size={11} />
                                                    {booking.paymentMethod}
                                                </p>
                                            )}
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
                {!loading && !error && filteredBookings.length > 0 && (
                    <Pagination
                        currentPage={currentPage}
                        totalPages={totalPages}
                        totalItems={filteredBookings.length}
                        pageSize={pageSize}
                        onPageChange={setCurrentPage}
                        onPageSizeChange={setPageSize}
                    />
                )}
            </section>
        </div>
    );
};

export default CustomerBookings;
