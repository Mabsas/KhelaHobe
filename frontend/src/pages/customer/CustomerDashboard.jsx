
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  CalendarDays,
  Clock3,
  CheckCircle2,
  Wallet,
  ArrowRight,
  MapPin,
  RefreshCw,
  AlertCircle,
  Trophy,
  CalendarCheck,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";

const formatPrice = (price) =>
  `৳${Number(price || 0).toLocaleString("en-BD")}`;

const formatDate = (date) =>
  new Intl.DateTimeFormat("en-BD", {
    day: "numeric",
    month: "short",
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

const getStatusStyle = (status) => {
  const styles = {
    PENDING: "bg-amber-50 text-amber-700",
    CONFIRMED: "bg-emerald-50 text-emerald-700",
    COMPLETED: "bg-blue-50 text-blue-700",
    CANCELLED: "bg-slate-100 text-slate-600",
    REJECTED: "bg-rose-50 text-rose-700",
    EXPIRED: "bg-slate-100 text-slate-500",
  };

  return styles[status] || "bg-slate-100 text-slate-600";
};

const CustomerDashboard = () => {
  const { user } = useAuth();

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchBookings = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/bookings");

      setBookings(response.data.data || []);
    } catch (err) {
      console.error("Failed to load customer bookings:", err);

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

  const now = Date.now();

  const upcomingBookings = bookings.filter(
    (booking) =>
      new Date(booking.startTime).getTime() >= now &&
      ["PENDING", "CONFIRMED"].includes(booking.status)
  );

  const pendingBookings = bookings.filter(
    (booking) => booking.status === "PENDING"
  );

  const completedBookings = bookings.filter(
    (booking) => booking.status === "COMPLETED"
  );

  const recentBookings = [...bookings]
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() -
        new Date(a.createdAt).getTime()
    )
    .slice(0, 5);

  const statistics = [
    {
      label: "Total Bookings",
      value: bookings.length,
      description: "All your reservations",
      icon: CalendarDays,
      iconStyle: "bg-indigo-50 text-indigo-600",
    },
    {
      label: "Upcoming Bookings",
      value: upcomingBookings.length,
      description: "Your upcoming sessions",
      icon: CalendarCheck,
      iconStyle: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "Pending Payments",
      value: pendingBookings.length,
      description: "Awaiting owner verification",
      icon: Wallet,
      iconStyle: "bg-amber-50 text-amber-600",
    },
    {
      label: "Completed Bookings",
      value: completedBookings.length,
      description: "Successfully completed",
      icon: CheckCircle2,
      iconStyle: "bg-blue-50 text-blue-600",
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 px-6 py-8 lg:px-10">

      {/* Welcome section */}
      <section className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-bold tracking-[0.15em] text-indigo-600">
            CUSTOMER OVERVIEW
          </p>

          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Welcome back, {user?.name?.split(" ")[0] || "Player"}!
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Here's an overview of your sports and gaming activities.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={fetchBookings}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 shadow-sm transition hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>

          <Link
            to="/venues"
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
          >
            Explore Venues
            <ArrowRight size={16} />
          </Link>
        </div>
      </section>

      {/* Error state */}
      {error && (
        <div className="mb-6 flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4">
          <AlertCircle className="mt-0.5 text-rose-500" size={19} />
          <div>
            <p className="text-sm font-semibold text-rose-700">
              Unable to load dashboard
            </p>
            <p className="mt-1 text-sm text-rose-600">{error}</p>
          </div>
        </div>
      )}

      {/* Statistics */}
      <section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {statistics.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.label}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-slate-500">
                  {stat.label}
                </p>

                <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${stat.iconStyle}`}>
                  <Icon size={20} />
                </div>
              </div>

              <div className="mt-5">
                <p className="text-3xl font-extrabold tracking-tight text-slate-900">
                  {loading ? "—" : stat.value}
                </p>

                <p className="mt-1 text-xs text-slate-400">
                  {stat.description}
                </p>
              </div>
            </div>
          );
        })}
      </section>

      {/* Upcoming bookings */}
      <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Upcoming Bookings
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Your next scheduled sports and gaming sessions.
            </p>
          </div>

          <Link
            to="/customer/bookings"
            className="inline-flex items-center gap-1 text-sm font-semibold text-indigo-600 hover:text-indigo-700"
          >
            View all bookings
            <ArrowRight size={16} />
          </Link>
        </div>

        {loading ? (
          <div className="mt-6 space-y-3">
            {[1, 2].map((item) => (
              <div
                key={item}
                className="h-20 animate-pulse rounded-xl bg-slate-100"
              />
            ))}
          </div>
        ) : upcomingBookings.length === 0 ? (
          <div className="mt-6 flex flex-col items-center rounded-xl border border-dashed border-slate-200 px-5 py-12 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-500">
              <CalendarDays size={26} />
            </div>

            <h3 className="mt-4 font-semibold text-slate-800">
              No upcoming bookings
            </h3>

            <p className="mt-1 max-w-sm text-sm text-slate-500">
              You haven't scheduled any upcoming sessions yet. Find a venue and book your next game!
            </p>

            <Link
              to="/venues"
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
            >
              Explore Venues
              <ArrowRight size={16} />
            </Link>
          </div>
        ) : (
          <div className="mt-6 space-y-3">
            {upcomingBookings.slice(0, 3).map((booking) => (
              <div
                key={booking.id}
                className="flex flex-col justify-between gap-4 rounded-xl border border-slate-100 p-4 transition hover:border-indigo-100 hover:bg-slate-50/70 sm:flex-row sm:items-center"
              >
                <div className="flex items-start gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                    <Trophy size={20} />
                  </div>

                  <div>
                    <p className="font-bold text-slate-800">
                      {booking.resourceName}
                    </p>

                    <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-500">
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

                <div className="flex items-center justify-between gap-4 sm:justify-end">
                  <div className="text-right">
                    <p className="font-bold text-slate-900">
                      {formatPrice(booking.totalPrice)}
                    </p>

                    <span className={`mt-1 inline-flex rounded-full px-2.5 py-1 text-[10px] font-bold ${getStatusStyle(booking.status)}`}>
                      {booking.status}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Recent activity */}
      <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Recent Booking Activity
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Keep track of your latest reservations.
            </p>
          </div>

          <Link
            to="/customer/bookings"
            className="text-sm font-semibold text-indigo-600 hover:text-indigo-700"
          >
            View all
          </Link>
        </div>

        {loading ? (
          <div className="mt-6 h-28 animate-pulse rounded-xl bg-slate-100" />
        ) : recentBookings.length === 0 ? (
          <div className="mt-6 flex flex-col items-center rounded-xl border border-dashed border-slate-200 px-5 py-10 text-center">
            <CalendarDays size={28} className="text-slate-300" />

            <p className="mt-3 text-sm font-semibold text-slate-700">
              No booking activity yet
            </p>

            <p className="mt-1 text-xs text-slate-400">
              Your reservations will appear here.
            </p>
          </div>
        ) : (
          <div className="mt-5 overflow-x-auto">
            <table className="w-full min-w-[600px] text-left">
              <thead>
                <tr className="border-b border-slate-100 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  <th className="px-3 py-3">Booking</th>
                  <th className="px-3 py-3">Resource</th>
                  <th className="px-3 py-3">Booking date</th>
                  <th className="px-3 py-3">Amount</th>
                  <th className="px-3 py-3">Status</th>
                </tr>
              </thead>

              <tbody>
                {recentBookings.map((booking) => (
                  <tr
                    key={booking.id}
                    className="border-b border-slate-50 last:border-0"
                  >
                    <td className="px-3 py-4 text-sm font-semibold text-slate-700">
                      #KH-{booking.id}
                    </td>

                    <td className="px-3 py-4 text-sm text-slate-600">
                      {booking.resourceName}
                    </td>

                    <td className="px-3 py-4 text-sm text-slate-500">
                      {formatDate(booking.startTime)}
                    </td>

                    <td className="px-3 py-4 text-sm font-semibold text-slate-700">
                      {formatPrice(booking.totalPrice)}
                    </td>

                    <td className="px-3 py-4">
                      <span className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-bold ${getStatusStyle(booking.status)}`}>
                        {booking.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};

export default CustomerDashboard;
