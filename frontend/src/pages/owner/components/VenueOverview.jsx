
import { useEffect, useState } from "react";
import { MapPin, Clock3, ArrowRight, Building2 } from "lucide-react";
import { Link } from "react-router-dom";
import ownerService from "../../../services/ownerService";
import { Skeleton } from "../../../components/LoadingState";

const VenueOverview = () => {
    const [venues, setVenues] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchVenues = async () => {
            try {
                setLoading(true);
                setError("");

                const response = await ownerService.getVenues();
                const venueData = response?.data || [];

                setVenues(venueData.slice(0, 4));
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

    const getStatusStyle = (status) => {
        switch (status?.toUpperCase()) {
            case "APPROVED":
                return "bg-emerald-50 text-emerald-700 ring-emerald-600/20";
            case "PENDING":
                return "bg-amber-50 text-amber-700 ring-amber-600/20";
            case "REJECTED":
                return "bg-red-50 text-red-700 ring-red-600/20";
            default:
                return "bg-slate-100 text-slate-600 ring-slate-500/20";
        }
    };

    return (
        <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
            {/* Section Header */}
            <div className="flex items-center justify-between gap-4 border-b border-slate-100 px-4 py-4 sm:px-6 sm:py-5">
                <div>
                    <h3 className="text-lg font-semibold tracking-tight text-slate-900">
                        My Venues
                    </h3>
                    <p className="mt-1 text-sm text-slate-500">
                        Overview of your registered venues.
                    </p>
                </div>

                <Link
                    to="/owner/venues"
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 transition hover:text-indigo-700"
                >
                    View all
                    <ArrowRight size={16} />
                </Link>
            </div>

            {/* Venue List */}
            <div className="space-y-4 p-4 sm:p-6">
                {loading ? (
                    <div className="space-y-4" aria-label="Loading venues">
                        {[1, 2, 3].map((item) => <div key={item} className="rounded-xl border border-slate-100 p-5"><Skeleton className="h-5 w-1/3" /><Skeleton className="mt-3 h-3 w-2/3" /><Skeleton className="mt-3 h-3 w-1/2" /></div>)}
                    </div>
                ) : error ? (
                    <p className="py-8 text-center text-sm text-red-500">
                        {error}
                    </p>
                ) : venues.length === 0 ? (
                    <div className="py-8 text-center">
                        <Building2
                            size={32}
                            className="mx-auto mb-3 text-slate-300"
                        />
                        <p className="text-sm font-medium text-slate-700">
                            No venues yet
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                            Your registered venues will appear here.
                        </p>
                    </div>
                ) : (
                    venues.map((venue) => (
                        <div
                            key={venue.id}
                            className="rounded-xl border border-slate-200 p-4 transition sm:p-5 hover:border-indigo-200 hover:shadow-sm"
                        >
                            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                                <div className="min-w-0">
                                    <h4 className="text-base font-semibold text-slate-900">
                                        {venue.name}
                                    </h4>

                                    <div className="mt-2 flex items-start gap-2 text-sm text-slate-500">
                                        <MapPin
                                            size={16}
                                            className="mt-0.5 shrink-0 text-slate-400"
                                        />
                                        <span>{venue.full_address || "Address not available"}</span>
                                    </div>

                                    <div className="mt-2 flex items-center gap-2 text-xs text-slate-500">
                                        <Clock3 size={14} className="text-slate-400" />
                                        <span>
                                            {venue.slot_duration_minutes
                                                ? `${venue.slot_duration_minutes}-minute slots`
                                                : "Slot duration not specified"}
                                        </span>
                                    </div>
                                </div>

                                <span
                                    className={`inline-flex w-fit shrink-0 items-center rounded-full px-3 py-1 text-[11px] font-semibold ring-1 ring-inset ${getStatusStyle(
                                        venue.status
                                    )}`}
                                >
                                    {venue.status || "UNKNOWN"}
                                </span>
                            </div>
                        </div>
                    ))
                )}
            </div>

            {/* Footer */}
            {!loading && !error && venues.length > 0 && (
                <div className="border-t border-slate-100 px-6 py-4">
                    <Link
                        to="/owner/venues"
                        className="text-xs font-medium text-slate-500 transition hover:text-indigo-600"
                    >
                        Manage your venues
                    </Link>
                </div>
            )}
        </section>
    );
};

export default VenueOverview;
