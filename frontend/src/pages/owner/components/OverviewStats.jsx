
import { useEffect, useState } from "react";
import {
  Building2,
  Layers3,
  CalendarDays,
  Clock3,
  ArrowUpRight,
  Loader2,
} from "lucide-react";

import ownerService from "../../../services/ownerService";

const statConfig = [
  {
    label: "Total Venues",
    key: "venues",
    description: "Your registered venues",
    icon: Building2,
    iconBg: "bg-indigo-50",
    iconColor: "text-indigo-600",
  },
  {
    label: "Active Resources",
    key: "resources",
    description: "Active courts and spaces",
    icon: Layers3,
    iconBg: "bg-blue-50",
    iconColor: "text-blue-600",
  },
  {
    label: "Total Bookings",
    key: "bookings",
    description: "Bookings across your venues",
    icon: CalendarDays,
    iconBg: "bg-violet-50",
    iconColor: "text-violet-600",
  },
  {
    label: "Pending Bookings",
    key: "pending",
    description: "Require your attention",
    icon: Clock3,
    iconBg: "bg-amber-50",
    iconColor: "text-amber-600",
  },
];

const OverviewStats = () => {
  const [stats, setStats] = useState({
    venues: 0,
    resources: 0,
    bookings: 0,
    pending: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchOverviewStats = async () => {
      try {
        setLoading(true);
        setError("");

        const [venueResponse, bookingResponse] = await Promise.all([
          ownerService.getVenues(),
          ownerService.getBookings(),
        ]);

        const venues = venueResponse.data || [];
        const bookings = bookingResponse.data || [];

        const resourceResponses = await Promise.all(
          venues.map((venue) => ownerService.getResources(venue.id))
        );

        const activeResourceCount = resourceResponses.reduce(
          (total, response) => {
            const resources = response.data || [];

            return (
              total +
              resources.filter(
                (resource) => resource.status === "ACTIVE"
              ).length
            );
          },
          0
        );

        setStats({
          venues: venues.length,
          resources: activeResourceCount,
          bookings: bookings.length,
          pending: bookings.filter(
            (booking) => booking.status === "PENDING"
          ).length,
        });
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Unable to load dashboard statistics."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchOverviewStats();
  }, []);

  return (
    <section>
      <div className="mb-5">
        <h3 className="text-base font-bold text-slate-900">
          Overview
        </h3>
        <p className="mt-1 text-xs text-slate-500">
          A quick look at your venue performance.
        </p>
      </div>

      {error && (
        <p className="mb-4 rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-600">
          {error}
        </p>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statConfig.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.label}
              className="group rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-indigo-200 hover:shadow-lg hover:shadow-indigo-100/40"
            >
              <div className="flex items-start justify-between">
                <div
                  className={`flex h-11 w-11 items-center justify-center rounded-xl ${stat.iconBg}`}
                >
                  <Icon
                    size={21}
                    strokeWidth={1.9}
                    className={stat.iconColor}
                  />
                </div>

                <ArrowUpRight
                  size={17}
                  className="text-slate-300 transition-colors group-hover:text-indigo-500"
                />
              </div>

              <div className="mt-5">
                <p className="text-sm font-medium text-slate-500">
                  {stat.label}
                </p>

                <h4 className="mt-2 flex items-center gap-2 text-3xl font-bold tracking-tight text-slate-900">
                  {loading ? (
                    <Loader2
                      size={23}
                      className="animate-spin text-slate-400"
                    />
                  ) : (
                    stats[stat.key]
                  )}
                </h4>

                <p className="mt-2 text-xs text-slate-400">
                  {stat.description}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default OverviewStats;
