
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Search,
  CalendarDays,
  Clock3,
  MapPin,
  CheckCircle2,
  XCircle,
  RefreshCw,
  Wallet,
  ClipboardList,
  CheckCheck,
  AlertCircle,
  CreditCard,
} from "lucide-react";

import ownerService from "../../../services/ownerService";

const statusStyles = {
  PENDING: "bg-amber-50 text-amber-700 ring-amber-200",
  CONFIRMED: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  COMPLETED: "bg-blue-50 text-blue-700 ring-blue-200",
  REJECTED: "bg-rose-50 text-rose-700 ring-rose-200",
  CANCELLED: "bg-slate-100 text-slate-600 ring-slate-200",
  EXPIRED: "bg-slate-100 text-slate-600 ring-slate-200",
};

const paymentStyles = {
  PENDING: "bg-amber-50 text-amber-700 ring-amber-200",
  PAID: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  REJECTED: "bg-rose-50 text-rose-700 ring-rose-200",
  NOT_REQUIRED: "bg-slate-100 text-slate-600 ring-slate-200",
};

const formatDate = (value) => {
  if (!value) return "—";

  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Dhaka",
  }).format(new Date(value));
};

const formatTime = (value) => {
  if (!value) return "—";

  return new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone: "Asia/Dhaka",
  }).format(new Date(value));
};

const formatAmount = (value) => {
  const amount = Number(value);

  return Number.isFinite(amount)
    ? `৳ ${amount.toLocaleString("en-BD")}`
    : "৳ —";
};

const SummaryCard = ({
  title,
  value,
  icon: Icon,
  color,
  description,
}) => (
  <div className="group relative overflow-hidden rounded-2xl border border-white bg-gradient-to-br from-white via-white to-indigo-50/70 p-6 shadow-[0_4px_20px_rgba(15,23,42,0.04)] transition-all duration-300 hover:-translate-y-1 hover:border-indigo-100 hover:shadow-[0_12px_35px_rgba(79,70,229,0.10)]">
    <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-indigo-100/50 blur-2xl transition-all duration-300 group-hover:bg-indigo-200/60" />

    <div className="relative flex items-start justify-between">
      <div>
        <p className="text-sm font-semibold text-slate-500">
          {title}
        </p>

        <p className="mt-5 text-4xl font-bold tracking-tight text-slate-900">
          {value}
        </p>

        <p className="mt-2 text-sm text-slate-400">
          {description}
        </p>
      </div>

      <div className={`rounded-2xl p-3.5 shadow-sm ${color}`}>
        <Icon size={23} strokeWidth={2} />
      </div>
    </div>

    <div className="absolute bottom-0 left-0 h-1 w-0 rounded-full bg-gradient-to-r from-indigo-500 to-blue-400 transition-all duration-300 group-hover:w-full" />
  </div>
);

const OwnerBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [venues, setVenues] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [venueFilter, setVenueFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionId, setActionId] = useState(null);
  const [notice, setNotice] = useState("");
  const [pendingPaymentAction, setPendingPaymentAction] = useState(null);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [bookingResponse, venueResponse] = await Promise.all([
        ownerService.getBookings(),
        ownerService.getVenues(),
      ]);

      const bookingData = bookingResponse.data || [];
      const venueData = venueResponse.data || [];

      bookingData.sort(
        (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
      );

      setBookings(bookingData);
      setVenues(venueData);
    } catch (err) {
      console.error("Failed to fetch owner bookings:", err);

      setError(
        err.response?.data?.message || "Unable to load bookings."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const summary = useMemo(
    () => ({
      total: bookings.length,

      pending: bookings.filter(
        (booking) =>
          booking.status === "PENDING" &&
          booking.paymentStatus === "PENDING"
      ).length,

      confirmed: bookings.filter(
        (booking) => booking.status === "CONFIRMED"
      ).length,

      completed: bookings.filter(
        (booking) => booking.status === "COMPLETED"
      ).length,
    }),
    [bookings]
  );

  const filteredBookings = useMemo(() => {
    const term = search.trim().toLowerCase();

    return bookings.filter((booking) => {
      const matchesSearch =
        !term ||
        String(booking.id).toLowerCase().includes(term) ||
        (booking.customerName || "").toLowerCase().includes(term) ||
        (booking.resourceName || "").toLowerCase().includes(term) ||
        (booking.venueName || "").toLowerCase().includes(term);

      const matchesStatus =
        statusFilter === "ALL" || booking.status === statusFilter;

      const matchesVenue =
        venueFilter === "ALL" ||
        String(booking.venueId) === venueFilter;

      return matchesSearch && matchesStatus && matchesVenue;
    });
  }, [bookings, search, statusFilter, venueFilter]);

  const handlePaymentAction = (booking, action) => {
    setPendingPaymentAction({ booking, action });
  };

  const confirmPaymentAction = async () => {
    if (!pendingPaymentAction) return;

    const { booking, action } = pendingPaymentAction;
    const isVerify = action === "verify";

    try {
      setActionId(booking.id);
      setNotice("");
      setPendingPaymentAction(null);

      if (isVerify) {
        await ownerService.verifyBookingPayment(booking.id);

        setNotice(
          `Booking #KH-${booking.id} payment verified successfully.`
        );
      } else {
        await ownerService.rejectBookingPayment(booking.id);

        setNotice(
          `Booking #KH-${booking.id} payment rejected.`
        );
      }

      await fetchData();
    } catch (err) {
      console.error("Booking payment action failed:", err);

      setNotice(
        err.response?.data?.message ||
        "The payment action could not be completed."
      );
    } finally {
      setActionId(null);
    }
  };
  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-slate-50 via-white to-indigo-50/40 px-5 py-8 sm:px-8 lg:px-10 xl:px-12">
      {/* Ambient background effects */}
      <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-indigo-200/20 blur-3xl" />

      <div className="pointer-events-none absolute -bottom-40 -left-32 h-96 w-96 rounded-full bg-blue-200/20 blur-3xl" />

      <div className="relative mx-auto max-w-[1800px] space-y-9 pb-8">

        {/* Page heading */}
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-indigo-50 px-3.5 py-2 text-xs font-bold uppercase tracking-wider text-indigo-600">
              <ClipboardList size={14} />
              Booking Management
            </div>

            <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Bookings
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500 sm:text-base">
              Manage reservations, monitor payments, and keep track of
              activity across all your venues.
            </p>
          </div>

          <button
            onClick={fetchData}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 self-start rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-600 shadow-sm transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600 disabled:opacity-50 sm:self-auto"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Refresh bookings
          </button>
        </div>

        {/* Summary cards */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
          <SummaryCard
            title="Total Bookings"
            value={loading ? "—" : summary.total}
            icon={ClipboardList}
            color="bg-indigo-50 text-indigo-600"
            description="Across all your venues"
          />

          <SummaryCard
            title="Pending Payments"
            value={loading ? "—" : summary.pending}
            icon={Wallet}
            color="bg-amber-50 text-amber-600"
            description="Awaiting your verification"
          />

          <SummaryCard
            title="Confirmed Bookings"
            value={loading ? "—" : summary.confirmed}
            icon={CheckCheck}
            color="bg-emerald-50 text-emerald-600"
            description="Successfully confirmed"
          />

          <SummaryCard
            title="Completed Bookings"
            value={loading ? "—" : summary.completed}
            icon={CheckCircle2}
            color="bg-blue-50 text-blue-600"
            description="Successfully completed"
          />
        </div>

        {/* All bookings */}
        <section className="overflow-hidden rounded-3xl border border-white/80 bg-white/90 shadow-[0_8px_35px_rgba(15,23,42,0.05)] backdrop-blur-sm">

          {/* Section heading and filters */}
          <div className="border-b border-slate-100 bg-gradient-to-r from-white via-white to-indigo-50/40 px-6 py-7 sm:px-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  All Bookings
                </h2>

                <p className="mt-1.5 text-sm text-slate-500">
                  Search, filter, and manage your customer reservations.
                </p>
              </div>

              <div className="rounded-lg border border-slate-100 bg-white px-3.5 py-2 text-xs font-semibold text-slate-600 shadow-sm">
                {filteredBookings.length} results
              </div>
            </div>

            {/* Filters */}
            <div className="mt-6 grid grid-cols-1 gap-3 lg:grid-cols-[minmax(0,1fr)_230px_190px]">
              <div className="relative">
                <Search
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  type="text"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search customer, booking, resource or venue..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/60 py-3.5 pl-11 pr-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-indigo-300 focus:bg-white focus:ring-4 focus:ring-indigo-50"
                />
              </div>

              <select
                value={venueFilter}
                onChange={(event) => setVenueFilter(event.target.value)}
                className="rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-sm text-slate-600 outline-none transition focus:border-indigo-300 focus:ring-4 focus:ring-indigo-50"
              >
                <option value="ALL">All Venues</option>

                {venues.map((venue) => (
                  <option key={venue.id} value={venue.id}>
                    {venue.name}
                  </option>
                ))}
              </select>

              <select
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
                className="rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-sm text-slate-600 outline-none transition focus:border-indigo-300 focus:ring-4 focus:ring-indigo-50"
              >
                <option value="ALL">All Statuses</option>
                <option value="PENDING">Pending</option>
                <option value="CONFIRMED">Confirmed</option>
                <option value="COMPLETED">Completed</option>
                <option value="REJECTED">Rejected</option>
                <option value="CANCELLED">Cancelled</option>
                <option value="EXPIRED">Expired</option>
              </select>
            </div>
          </div>

          {/* Notification */}
          {notice && (
            <div className="mx-6 mt-5 flex items-start gap-3 rounded-xl border border-indigo-100 bg-indigo-50 px-4 py-3.5 text-sm text-indigo-700 sm:mx-8">
              <AlertCircle size={18} className="mt-0.5 shrink-0" />

              <p className="flex-1">{notice}</p>

              <button
                onClick={() => setNotice("")}
                className="text-lg font-semibold leading-none text-indigo-400 hover:text-indigo-700"
                aria-label="Dismiss notification"
              >
                ×
              </button>
            </div>
          )}

          {/* Error state */}
          {error ? (
            <div className="px-6 py-20 text-center">
              <AlertCircle
                className="mx-auto text-rose-400"
                size={38}
              />

              <p className="mt-4 text-lg font-semibold text-slate-800">
                Could not load bookings
              </p>

              <p className="mt-2 text-sm text-slate-500">
                {error}
              </p>

              <button
                onClick={fetchData}
                className="mt-5 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
              >
                Try again
              </button>
            </div>
          ) : loading ? (
            <div className="px-6 py-24 text-center">
              <RefreshCw
                size={25}
                className="mx-auto animate-spin text-indigo-500"
              />

              <p className="mt-4 text-sm font-medium text-slate-500">
                Loading your bookings...
              </p>
            </div>
          ) : filteredBookings.length === 0 ? (
            <div className="px-6 py-24 text-center">
              <ClipboardList
                size={42}
                className="mx-auto text-slate-300"
              />

              <p className="mt-4 text-lg font-semibold text-slate-700">
                No bookings found
              </p>

              <p className="mt-2 text-sm text-slate-400">
                Try changing your search or filters.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1150px] text-left">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/80">
                    {[
                      "Booking & Customer",
                      "Resource & Venue",
                      "Schedule",
                      "Payment Details",
                      "Status",
                      "Actions",
                    ].map((heading) => (
                      <th
                        key={heading}
                        className="px-7 py-5 text-xs font-bold uppercase tracking-wider text-slate-500"
                      >
                        {heading}
                      </th>
                    ))}
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {filteredBookings.map((booking) => {
                    const canVerify =
                      booking.status === "PENDING" &&
                      booking.paymentStatus === "PENDING";

                    const busy = actionId === booking.id;

                    return (
                      <tr
                        key={booking.id}
                        className="transition duration-200 hover:bg-indigo-50/30"
                      >
                        {/* Booking and customer */}
                        <td className="px-7 py-8">
                          <p className="text-sm font-bold text-slate-900">
                            #KH-{booking.id}
                          </p>

                          <p className="mt-2 text-sm font-semibold text-slate-700">
                            {booking.customerName || "Unknown Customer"}
                          </p>

                          <p className="mt-1 text-xs text-slate-400">
                            Customer #{booking.customerId}
                          </p>
                        </td>

                        {/* Resource and venue */}
                        <td className="px-7 py-8">
                          <p className="text-sm font-semibold text-slate-800">
                            {booking.resourceName}
                          </p>

                          <p className="mt-2 flex items-center gap-1.5 text-sm text-slate-500">
                            <MapPin
                              size={14}
                              className="shrink-0 text-slate-400"
                            />
                            {booking.venueName}
                          </p>
                        </td>

                        {/* Schedule */}
                        <td className="px-7 py-8">
                          <p className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                            <CalendarDays
                              size={16}
                              className="text-indigo-500"
                            />
                            {formatDate(booking.startTime)}
                          </p>

                          <p className="mt-2 flex items-center gap-2 text-sm text-slate-500">
                            <Clock3
                              size={15}
                              className="text-slate-400"
                            />
                            {formatTime(booking.startTime)} –{" "}
                            {formatTime(booking.endTime)}
                          </p>
                        </td>

                        {/* Payment details */}
                        <td className="px-7 py-8">
                          <p className="text-lg font-bold text-slate-900">
                            {formatAmount(booking.totalPrice)}
                          </p>

                          <p className="mt-2 text-sm text-slate-500">
                            Advance:{" "}
                            <span className="font-semibold text-slate-700">
                              {formatAmount(booking.advanceAmount)}
                            </span>
                          </p>

                          <div className="mt-2 flex items-center gap-1.5 text-sm text-slate-500">
                            <CreditCard size={14} />
                            {booking.paymentMethod || "No payment method"}
                          </div>

                          {booking.transactionId && (
                            <p className="mt-2 max-w-[190px] truncate text-xs text-slate-400">
                              Transaction: {booking.transactionId}
                            </p>
                          )}

                          <span
                            className={`mt-3 inline-flex rounded-full px-3 py-1.5 text-xs font-bold ring-1 ring-inset ${paymentStyles[booking.paymentStatus] ||
                              "bg-slate-100 text-slate-600 ring-slate-200"
                              }`}
                          >
                            {booking.paymentStatus}
                          </span>
                        </td>

                        {/* Booking status */}
                        <td className="px-7 py-8">
                          <span
                            className={`inline-flex rounded-full px-3.5 py-2 text-xs font-bold ring-1 ring-inset ${statusStyles[booking.status] ||
                              "bg-slate-100 text-slate-600 ring-slate-200"
                              }`}
                          >
                            {booking.status}
                          </span>
                        </td>

                        {/* Actions */}
                        <td className="px-7 py-8">
                          {canVerify ? (
                            <div className="flex flex-col items-start gap-3">
                              <button
                                onClick={() =>
                                  handlePaymentAction(booking, "verify")
                                }
                                disabled={busy}
                                className="inline-flex min-w-[120px] items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-50"
                              >
                                <CheckCircle2 size={16} />
                                {busy ? "Processing..." : "Verify"}
                              </button>

                              <button
                                onClick={() =>
                                  handlePaymentAction(booking, "reject")
                                }
                                disabled={busy}
                                className="inline-flex min-w-[120px] items-center justify-center gap-2 rounded-xl border border-rose-200 bg-white px-4 py-3 text-sm font-bold text-rose-600 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-50"
                              >
                                <XCircle size={16} />
                                Reject
                              </button>
                            </div>
                          ) : (
                            <span className="text-sm text-slate-400">
                              No action required
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* Footer */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 bg-gradient-to-r from-slate-50/80 to-indigo-50/30 px-6 py-5 sm:px-8">
            <p className="text-sm text-slate-500">
              Showing{" "}
              <span className="font-bold text-slate-700">
                {filteredBookings.length}
              </span>{" "}
              of{" "}
              <span className="font-bold text-slate-700">
                {bookings.length}
              </span>{" "}
              bookings
            </p>

            <p className="text-xs text-slate-400">
              All times are shown in Bangladesh time (UTC+6).
            </p>
          </div>
        </section>
      </div>

      {pendingPaymentAction && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="p-6">
              <div className="mb-5 flex items-start justify-between">
                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-xl ${pendingPaymentAction.action === "verify"
                      ? "bg-emerald-50 text-emerald-600"
                      : "bg-rose-50 text-rose-600"
                    }`}
                >
                  {pendingPaymentAction.action === "verify" ? (
                    <CheckCircle2 size={24} />
                  ) : (
                    <XCircle size={24} />
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => setPendingPaymentAction(null)}
                  className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                  aria-label="Close confirmation"
                >
                  <XCircle size={19} />
                </button>
              </div>

              <h2 className="text-lg font-bold text-slate-900">
                {pendingPaymentAction.action === "verify"
                  ? "Verify Advance Payment?"
                  : "Reject Advance Payment?"}
              </h2>

              <p className="mt-2 text-sm leading-6 text-slate-600">
                {pendingPaymentAction.action === "verify"
                  ? `Are you sure you want to verify the advance payment for booking #KH-${pendingPaymentAction.booking.id}? This will confirm the booking.`
                  : `Are you sure you want to reject the advance payment for booking #KH-${pendingPaymentAction.booking.id}?`}
              </p>

              <div className="mt-6 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setPendingPaymentAction(null)}
                  className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  onClick={confirmPaymentAction}
                  disabled={actionId !== null}
                  className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-60 ${pendingPaymentAction.action === "verify"
                      ? "bg-emerald-600 hover:bg-emerald-700"
                      : "bg-rose-600 hover:bg-rose-700"
                    }`}
                >
                  {pendingPaymentAction.action === "verify"
                    ? "Yes, Verify"
                    : "Yes, Reject"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default OwnerBookings;
