
import { useEffect, useState } from "react";
import {
  CalendarDays,
  Clock3,
  MapPin,
  ArrowRight,
} from "lucide-react";
import { Link } from "react-router-dom";
import ownerService from "../../../services/ownerService";
import { Skeleton } from "../../../components/LoadingState";

const statusStyles = {
  PENDING: "bg-amber-50 text-amber-700 ring-amber-200",
  CONFIRMED: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  COMPLETED: "bg-blue-50 text-blue-700 ring-blue-200",
  REJECTED: "bg-rose-50 text-rose-700 ring-rose-200",
  CANCELLED: "bg-slate-100 text-slate-600 ring-slate-200",
  EXPIRED: "bg-slate-100 text-slate-600 ring-slate-200",
};

const formatDate = (dateString) => {
  if (!dateString) return "—";

  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Dhaka",
  }).format(new Date(dateString));
};

const formatTime = (dateString) => {
  if (!dateString) return "—";

  return new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone: "Asia/Dhaka",
  }).format(new Date(dateString));
};

const formatAmount = (amount) => {
  const value = Number(amount);

  if (!Number.isFinite(value)) return "৳ —";

  return `৳ ${value.toLocaleString("en-BD")}`;
};

const RecentBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchBookings = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await ownerService.getBookings();

        const bookingData = response.data || [];

        const sortedBookings = [...bookingData].sort(
          (a, b) =>
            new Date(b.createdAt) - new Date(a.createdAt)
        );

        setBookings(sortedBookings.slice(0, 5));
      } catch (err) {
        console.error("Failed to fetch recent bookings:", err);

        setError(
          err.response?.data?.message ||
            "Unable to load recent bookings."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchBookings();
  }, []);

  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white shadow-sm">
      {/* Section heading */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-4 py-4 sm:px-6 sm:py-5">
        <div>
          <h3 className="text-lg font-bold text-slate-900">
            Recent Bookings
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            Keep track of the latest activity across your venues.
          </p>
        </div>

        <Link
          to="/owner/bookings"
          className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-indigo-600 transition hover:bg-indigo-50"
        >
          View all
          <ArrowRight size={16} />
        </Link>
      </div>

      {/* Booking list */}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[700px] text-left">
          <thead>
            <tr className="bg-slate-50/70">
              <th className="px-6 py-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Booking
              </th>
              <th className="px-6 py-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Resource
              </th>
              <th className="px-6 py-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Schedule
              </th>
              <th className="px-6 py-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Amount
              </th>
              <th className="px-6 py-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Status
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {loading ? (
              Array.from({ length: 4 }, (_, index) => (
                <tr key={index}>
                  <td colSpan="5" className="px-6 py-4"><Skeleton className="h-4 w-full" /><Skeleton className="mt-2 h-3 w-2/3" /></td>
                </tr>
              ))
            ) : error ? (
              <tr>
                <td
                  colSpan="5"
                  className="px-6 py-10 text-center text-sm text-rose-500"
                >
                  {error}
                </td>
              </tr>
            ) : bookings.length === 0 ? (
              <tr>
                <td
                  colSpan="5"
                  className="px-6 py-10 text-center text-sm text-slate-400"
                >
                  No bookings yet.
                </td>
              </tr>
            ) : (
              bookings.map((booking) => (
                <tr
                  key={booking.id}
                  className="transition hover:bg-slate-50/70"
                >
                  <td className="px-6 py-4">
                    <p className="text-sm font-bold text-slate-800">
                      #KH-{booking.id}
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      {booking.customerName || "Unknown Customer"}
                      {booking.customerId
                        ? ` · #${booking.customerId}`
                        : ""}
                    </p>
                  </td>

                  <td className="px-6 py-4">
                    <p className="text-sm font-semibold text-slate-700">
                      {booking.resourceName}
                    </p>

                    <p className="mt-1 flex items-center gap-1 text-xs text-slate-400">
                      <MapPin size={12} />
                      {booking.venueName}
                    </p>
                  </td>

                  <td className="px-6 py-4">
                    <p className="flex items-center gap-1.5 text-sm text-slate-600">
                      <CalendarDays
                        size={14}
                        className="text-slate-400"
                      />
                      {formatDate(booking.startTime)}
                    </p>

                    <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-400">
                      <Clock3 size={13} />
                      {formatTime(booking.startTime)} –{" "}
                      {formatTime(booking.endTime)}
                    </p>
                  </td>

                  <td className="px-6 py-4 text-sm font-bold text-slate-800">
                    {formatAmount(booking.totalPrice)}
                  </td>

                  <td className="px-6 py-4">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-bold ring-1 ring-inset ${
                        statusStyles[booking.status] ||
                        "bg-slate-100 text-slate-600 ring-slate-200"
                      }`}
                    >
                      {booking.status}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Footer */}
      <div className="border-t border-slate-100 px-4 py-3 sm:px-6">
        <p className="text-xs text-slate-400">
          {loading
            ? "Loading booking activity..."
            : `Showing ${bookings.length} of your latest bookings.`}
        </p>
      </div>
    </section>
  );
};

export default RecentBookings;
