
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  MapPin,
  ArrowUpRight,
  Building2,
  Loader2,
  AlertCircle,
} from "lucide-react";

import ownerService from "../../../services/ownerService";

const statusStyles = {
  APPROVED: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  PENDING_APPROVAL: "bg-amber-50 text-amber-700 ring-amber-600/20",
  DRAFT: "bg-slate-100 text-slate-600 ring-slate-500/20",
  REJECTED: "bg-rose-50 text-rose-700 ring-rose-600/20",
  SUSPENDED: "bg-red-50 text-red-700 ring-red-600/20",
};

function VenueOverview() {
  const [venues, setVenues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchVenues = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await ownerService.getVenues();
        setVenues(response.data || []);
      } catch (err) {
        setError(
          err.response?.data?.message || "Failed to load your venues."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchVenues();
  }, []);

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            Your Venues
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Overview of all venues under your account
          </p>
        </div>

        <Link
          to="/owner/venues"
          className="inline-flex items-center gap-2 text-sm font-semibold text-indigo-600 transition hover:text-indigo-700"
        >
          View all
          <ArrowUpRight size={16} />
        </Link>
      </div>

      {loading ? (
        <div className="flex items-center justify-center gap-2 py-12 text-sm text-slate-500">
          <Loader2 size={18} className="animate-spin" />
          Loading venues...
        </div>
      ) : error ? (
        <div className="flex items-center gap-2 rounded-xl bg-rose-50 p-4 text-sm text-rose-700">
          <AlertCircle size={18} />
          {error}
        </div>
      ) : venues.length === 0 ? (
        <div className="py-10 text-center">
          <Building2 className="mx-auto mb-3 text-slate-400" size={32} />
          <p className="font-semibold text-slate-700">
            No venues yet
          </p>
          <p className="mt-1 text-sm text-slate-500">
            Create your first venue to get started.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {venues.slice(0, 4).map((venue) => (
            <div
              key={venue.id}
              className="rounded-xl border border-slate-200 p-5 transition hover:border-indigo-200 hover:shadow-sm"
            >
              <div className="mb-4 flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                    <Building2 size={20} />
                  </div>

                  <div className="min-w-0">
                    <h3 className="truncate font-semibold text-slate-900">
                      {venue.name}
                    </h3>
                    <p className="mt-1 text-xs text-slate-500">
                      Venue #{venue.id}
                    </p>
                  </div>
                </div>

                <span
                  className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ring-inset ${
                    statusStyles[venue.status] ||
                    "bg-slate-100 text-slate-600 ring-slate-500/20"
                  }`}
                >
                  {venue.status.replaceAll("_", " ")}
                </span>
              </div>

              <div className="flex items-start gap-2 text-sm text-slate-500">
                <MapPin size={16} className="mt-0.5 shrink-0" />
                <span className="line-clamp-2">
                  {venue.full_address}
                </span>
              </div>

              <div className="mt-4 border-t border-slate-100 pt-3">
                <p className="text-xs text-slate-500">
                  Slot duration:{" "}
                  <span className="font-semibold text-slate-700">
                    {venue.slot_duration_minutes} minutes
                  </span>
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

export default VenueOverview;
