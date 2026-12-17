
import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
    ArrowLeft,
    CalendarDays,
    Clock3,
    Wallet,
    CreditCard,
    Receipt,
    Hash,
    AlertCircle,
    RefreshCw,
    CheckCircle2,
    XCircle,
    Hourglass,
} from "lucide-react";

import api from "../../services/api";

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

const statusStyles = {
    PENDING: "bg-amber-50 text-amber-700",
    CONFIRMED: "bg-emerald-50 text-emerald-700",
    COMPLETED: "bg-blue-50 text-blue-700",
    CANCELLED: "bg-slate-100 text-slate-600",
    REJECTED: "bg-rose-50 text-rose-700",
    EXPIRED: "bg-slate-100 text-slate-500",
};

const paymentStyles = {
    PENDING: "bg-amber-50 text-amber-700",
    PAID: "bg-emerald-50 text-emerald-700",
    REJECTED: "bg-rose-50 text-rose-700",
};

const CustomerBookingDetails = () => {
    const { bookingId } = useParams();

    const [booking, setBooking] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [showCancelModal, setShowCancelModal] = useState(false);
    const [cancelling, setCancelling] = useState(false);
    const [cancelError, setCancelError] = useState("");

    const fetchBooking = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get(`/bookings/${bookingId}`);

            setBooking(response.data.data);
        } catch (err) {
            console.error("Failed to fetch booking details:", err);

            setError(
                err.response?.data?.message ||
                "Unable to load booking details. Please try again."
            );
        } finally {
            setLoading(false);
        }
    }, [bookingId]);

    useEffect(() => {
        fetchBooking();
    }, [fetchBooking]);

    const handleCancelBooking = async () => {
        try {
            setCancelling(true);
            setCancelError("");

            const response = await api.patch(
                `/bookings/${bookingId}/cancel`
            );

            setBooking((current) => ({
                ...current,
                status: response.data.data.status,
                paymentStatus: response.data.data.paymentStatus,
            }));

            setShowCancelModal(false);
        } catch (err) {
            console.error("Booking cancellation failed:", err);

            setCancelError(
                err.response?.data?.message ||
                "Unable to cancel this booking. Please try again."
            );
        } finally {
            setCancelling(false);
        }
    };

    const InfoItem = ({ icon: Icon, label, value }) => (
        <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                <Icon size={18} />
            </div>

            <div className="min-w-0">
                <p className="text-xs font-medium text-slate-400">
                    {label}
                </p>
                <p className="mt-1 break-words text-sm font-semibold text-slate-800">
                    {value || "—"}
                </p>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen min-w-0 bg-slate-50 px-4 py-5 sm:px-6 sm:py-8 lg:px-10">
            {/* Back navigation */}
            <Link
                to="/customer/bookings"
                className="mb-7 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-indigo-600"
            >
                <ArrowLeft size={17} />
                Back to My Bookings
            </Link>

            {/* Page heading */}
            <section className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <p className="text-xs font-bold tracking-[0.15em] text-indigo-600">
                        RESERVATION INFORMATION
                    </p>

                    <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                        Booking Details
                    </h1>

                    <p className="mt-2 text-sm text-slate-500">
                        View your reservation and payment information.
                    </p>
                </div>

                {!loading && !error && booking && (
                    <span
                        className={`w-fit rounded-full px-4 py-2 text-xs font-bold ${statusStyles[booking.status] ||
                            "bg-slate-100 text-slate-600"
                            }`}
                    >
                        {booking.status}
                    </span>
                )}
            </section>

            {/* Loading state */}
            {loading && (
                <div className="space-y-5">
                    <div className="h-36 animate-pulse rounded-2xl bg-slate-200" />
                    <div className="h-64 animate-pulse rounded-2xl bg-slate-200" />
                </div>
            )}

            {/* Error state */}
            {!loading && error && (
                <div className="rounded-2xl border border-rose-200 bg-white p-8 text-center shadow-sm">
                    <AlertCircle
                        size={36}
                        className="mx-auto text-rose-500"
                    />

                    <h2 className="mt-4 font-bold text-slate-900">
                        Unable to load booking
                    </h2>

                    <p className="mt-2 text-sm text-slate-500">
                        {error}
                    </p>

                    <button
                        type="button"
                        onClick={fetchBooking}
                        className="mt-5 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
                    >
                        <RefreshCw size={15} />
                        Try Again
                    </button>
                </div>
            )}

            {/* Booking information */}
            {!loading && !error && booking && (
                <div className="space-y-6">
                    {/* Booking overview */}
                    <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
                        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
                            <div className="flex items-center gap-4">
                                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
                                    <Receipt size={26} />
                                </div>

                                <div>
                                    <p className="text-xs font-medium text-slate-400">
                                        BOOKING REFERENCE
                                    </p>

                                    <h2 className="mt-1 text-xl font-extrabold text-slate-900">
                                        KH-{booking.id}
                                    </h2>

                                    <p className="mt-1 text-sm text-slate-500">
                                        {booking.resourceName || "Booked Resource"}
                                    </p>
                                </div>
                            </div>

                            <div>
                                <p className="text-xs font-medium text-slate-400">
                                    Total booking amount
                                </p>

                                <p className="mt-1 text-2xl font-extrabold text-slate-900">
                                    {formatPrice(booking.totalPrice)}
                                </p>
                            </div>
                        </div>
                    </section>

                    {/* Booking information */}
                    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                        <h2 className="text-lg font-bold text-slate-900">
                            Reservation Information
                        </h2>

                        <p className="mt-1 text-sm text-slate-500">
                            Your selected resource and reservation schedule.
                        </p>

                        <div className="mt-7 grid grid-cols-1 gap-5 min-[420px]:grid-cols-2 sm:gap-7">
                            <InfoItem
                                icon={Hash}
                                label="Booking ID"
                                value={`KH-${booking.id}`}
                            />

                            <InfoItem
                                icon={Receipt}
                                label="Resource"
                                value={booking.resourceName}
                            />

                            <InfoItem
                                icon={CalendarDays}
                                label="Booking Date"
                                value={formatDate(booking.startTime)}
                            />

                            <InfoItem
                                icon={Clock3}
                                label="Booking Time"
                                value={`${formatTime(booking.startTime)} – ${formatTime(booking.endTime)}`}
                            />

                            <InfoItem
                                icon={CalendarDays}
                                label="Reservation Created"
                                value={formatDate(booking.createdAt)}
                            />
                        </div>
                    </section>

                    {/* Payment information */}
                    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                        <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                                <Wallet size={19} />
                            </div>

                            <div>
                                <h2 className="text-lg font-bold text-slate-900">
                                    Payment Information
                                </h2>

                                <p className="text-sm text-slate-500">
                                    Breakdown of your booking payment.
                                </p>
                            </div>
                        </div>

                        <div className="mt-7 space-y-4">
                            <div className="flex justify-between gap-4 text-sm">
                                <span className="text-slate-500">
                                    Total booking amount
                                </span>
                                <span className="font-semibold text-slate-800">
                                    {formatPrice(booking.totalPrice)}
                                </span>
                            </div>

                            <div className="flex justify-between gap-4 text-sm">
                                <span className="text-slate-500">
                                    Required advance payment (50%)
                                </span>
                                <span className="font-semibold text-slate-800">
                                    {formatPrice(booking.advanceAmount)}
                                </span>
                            </div>

                            <div className="border-t border-slate-100 pt-4">
                                <div className="flex justify-between gap-4">
                                    <span className="text-sm font-bold text-slate-800">
                                        Advance payment status
                                    </span>

                                    <span
                                        className={`h-fit rounded-full px-3 py-1 text-xs font-bold ${paymentStyles[booking.paymentStatus] ||
                                            "bg-slate-100 text-slate-600"
                                            }`}
                                    >
                                        {booking.paymentStatus || "—"}
                                    </span>
                                </div>
                            </div>

                            <div className="grid gap-6 border-t border-slate-100 pt-5 sm:grid-cols-2">
                                <InfoItem
                                    icon={CreditCard}
                                    label="Payment Method"
                                    value={booking.paymentMethod}
                                />

                                <InfoItem
                                    icon={Receipt}
                                    label="Transaction ID"
                                    value={booking.transactionId}
                                />
                            </div>
                        </div>
                    </section>

                    {/* Cancel booking action */}
                    {booking.status === "PENDING" && (
                        <section className="rounded-2xl border border-rose-200 bg-white p-6 shadow-sm">
                            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                                <div>
                                    <h2 className="font-bold text-slate-900">
                                        Cancel this booking?
                                    </h2>

                                    <p className="mt-1 text-sm text-slate-500">
                                        You can cancel while your booking is pending verification.
                                    </p>

                                    <p className="mt-2 text-xs font-medium text-rose-600">
                                        Please note: Any advance payment is non-refundable.
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => {
                                        setCancelError("");
                                        setShowCancelModal(true);
                                    }}
                                    className="inline-flex items-center justify-center rounded-xl border border-rose-200 px-5 py-2.5 text-sm font-semibold text-rose-600 transition hover:bg-rose-50"
                                >
                                    Cancel Booking
                                </button>
                            </div>
                        </section>
                    )}

                    {/* Booking status note */}
                    {booking.status === "PENDING" && (
                        <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
                            <Hourglass
                                size={20}
                                className="mt-0.5 shrink-0 text-amber-600"
                            />

                            <div>
                                <p className="text-sm font-bold text-amber-800">
                                    Booking awaiting verification
                                </p>

                                <p className="mt-1 text-sm text-amber-700">
                                    Your booking is pending. The venue owner must verify
                                    your advance payment before confirming the reservation.
                                </p>
                            </div>
                        </div>
                    )}

                    {booking.status === "CONFIRMED" && (
                        <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
                            <CheckCircle2
                                size={20}
                                className="mt-0.5 shrink-0 text-emerald-600"
                            />

                            <div>
                                <p className="text-sm font-bold text-emerald-800">
                                    Booking confirmed
                                </p>

                                <p className="mt-1 text-sm text-emerald-700">
                                    Your reservation has been confirmed. Please arrive
                                    at the venue on your scheduled date and time.
                                </p>
                            </div>
                        </div>
                    )}

                    {["REJECTED", "CANCELLED", "EXPIRED"].includes(booking.status) && (
                        <div className="flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4">
                            <XCircle
                                size={20}
                                className="mt-0.5 shrink-0 text-rose-600"
                            />

                            <div>
                                <p className="text-sm font-bold text-rose-800">
                                    Booking {booking.status.toLowerCase()}
                                </p>

                                <p className="mt-1 text-sm text-rose-700">
                                    This reservation is no longer active.
                                </p>
                            </div>
                        </div>
                    )}

                    {/* Cancellation confirmation modal */}
                    {showCancelModal && (
                        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/50 px-3 py-4 backdrop-blur-sm">
                            <div className="my-auto w-full max-w-md rounded-2xl bg-white p-5 shadow-2xl sm:p-6">
                                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
                                    <XCircle size={28} />
                                </div>

                                <div className="mt-5 text-center">
                                    <h2 className="text-xl font-extrabold text-slate-900">
                                        Cancel this booking?
                                    </h2>

                                    <p className="mt-2 text-sm leading-6 text-slate-500">
                                        Are you sure you want to cancel booking{" "}
                                        <span className="font-bold text-slate-800">
                                            KH-{booking.id}
                                        </span>
                                        ?
                                    </p>
                                </div>

                                <div className="mt-5 rounded-xl border border-rose-100 bg-rose-50 p-4">
                                    <p className="text-sm font-semibold text-rose-800">
                                        Important payment notice
                                    </p>

                                    <p className="mt-1 text-xs leading-5 text-rose-700">
                                        Your advance payment is non-refundable. Cancelling this
                                        booking will not change its payment status.
                                    </p>
                                </div>

                                {cancelError && (
                                    <div className="mt-4 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
                                        {cancelError}
                                    </div>
                                )}

                                <div className="mt-6 flex gap-3">
                                    <button
                                        type="button"
                                        disabled={cancelling}
                                        onClick={() => {
                                            setShowCancelModal(false);
                                            setCancelError("");
                                        }}
                                        className="flex-1 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                                    >
                                        Keep Booking
                                    </button>

                                    <button
                                        type="button"
                                        disabled={cancelling}
                                        onClick={handleCancelBooking}
                                        className="flex-1 rounded-xl bg-rose-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-60"
                                    >
                                        {cancelling ? "Cancelling..." : "Yes, Cancel"}
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}

                </div>
            )}
        </div>
    );
};

export default CustomerBookingDetails;
