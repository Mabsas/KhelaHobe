
import { useCallback, useEffect, useState } from "react";
import {
    Star,
    MessageSquare,
    Building2,
    RefreshCw,
    AlertCircle,
    Quote,
} from "lucide-react";
import { motion } from "motion/react";
import ownerService from "../../../services/ownerService";
import { Skeleton } from "../../../components/LoadingState";

const formatDate = (value) => {
    if (!value) return "—";

    return new Intl.DateTimeFormat("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        timeZone: "Asia/Dhaka",
    }).format(new Date(value));
};

const RatingStars = ({ rating, size = 17 }) => (
    <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
            <Star
                key={star}
                size={size}
                className={
                    star <= Number(rating)
                        ? "fill-amber-400 text-amber-400"
                        : "text-slate-200"
                }
            />
        ))}
    </div>
);

const OwnerReviews = () => {
    const [venues, setVenues] = useState([]);
    const [selectedVenueId, setSelectedVenueId] = useState("");
    const [reviewsData, setReviewsData] = useState(null);
    const [loadingVenues, setLoadingVenues] = useState(true);
    const [loadingReviews, setLoadingReviews] = useState(false);
    const [error, setError] = useState("");

    const fetchVenues = useCallback(async () => {
        try {
            setLoadingVenues(true);
            setError("");

            const response = await ownerService.getVenues();
            const venueData = Array.isArray(response?.data)
                ? response.data
                : [];

            setVenues(venueData);

            if (venueData.length > 0) {
                setSelectedVenueId(String(venueData[0].id));
            }
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load your venues."
            );
        } finally {
            setLoadingVenues(false);
        }
    }, []);

    const fetchReviews = useCallback(async (venueId) => {
        if (!venueId) return;

        try {
            setLoadingReviews(true);
            setError("");
            setReviewsData(null);

            const response = await ownerService.getVenueReviews(venueId);

            setReviewsData(response?.data || null);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load venue reviews."
            );
        } finally {
            setLoadingReviews(false);
        }
    }, []);

    useEffect(() => {
        fetchVenues();
    }, [fetchVenues]);

    useEffect(() => {
        if (selectedVenueId) {
            fetchReviews(selectedVenueId);
        }
    }, [selectedVenueId, fetchReviews]);

    const selectedVenue = venues.find(
        (venue) => String(venue.id) === String(selectedVenueId)
    );

    const summary = reviewsData?.summary || {};
    const reviews = reviewsData?.reviews || [];

    if (loadingVenues) {
        return (
            <div className="space-y-7 p-6 lg:p-8" role="status" aria-label="Loading venue reviews">
                <div><Skeleton className="h-8 w-52" /><Skeleton className="mt-2 h-4 w-80 max-w-full" /></div>
                <Skeleton className="h-12 w-full max-w-md rounded-xl" />
                <div className="grid gap-5 lg:grid-cols-2">
                    {[1, 2, 3, 4].map((item) => <div key={item} className="rounded-2xl border border-slate-200 bg-white p-6"><Skeleton className="h-5 w-36" /><Skeleton className="mt-5 h-4 w-full" /><Skeleton className="mt-2 h-4 w-5/6" /><Skeleton className="mt-6 h-20 w-full rounded-xl" /></div>)}
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-7 p-6 lg:p-8">
            {/* Page heading */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                        Customer Reviews
                    </h1>
                    <p className="mt-1 text-sm text-slate-500">
                        See what customers think about your venues.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={() => fetchReviews(selectedVenueId)}
                    disabled={!selectedVenueId || loadingReviews}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                >
                    <RefreshCw
                        size={16}
                        className={loadingReviews ? "animate-spin" : ""}
                    />
                    Refresh
                </button>
            </div>

            {/* Venue selector */}
            {venues.length > 0 && (
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                        Select venue
                    </label>

                    <div className="relative max-w-md">
                        <Building2
                            size={18}
                            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                        />

                        <select
                            value={selectedVenueId}
                            onChange={(e) => setSelectedVenueId(e.target.value)}
                            className="w-full appearance-none rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm font-medium text-slate-700 outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                        >
                            {venues.map((venue) => (
                                <option key={venue.id} value={venue.id}>
                                    {venue.name}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>
            )}

            {/* Error state */}
            {error && (
                <div className="flex items-center gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
                    <AlertCircle size={19} />
                    {error}
                </div>
            )}

            {/* No venues */}
            {venues.length === 0 && !error && (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center">
                    <Building2 className="mx-auto text-slate-300" size={38} />
                    <h3 className="mt-4 font-semibold text-slate-800">
                        No venues found
                    </h3>
                    <p className="mt-1 text-sm text-slate-500">
                        Create a venue to start receiving customer reviews.
                    </p>
                </div>
            )}

            {venues.length > 0 && (
                <>
                    {/* Summary cards */}
                    <div className="grid gap-5 sm:grid-cols-2">
                        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                            <div className="flex items-center justify-between">
                                <p className="text-sm font-semibold text-slate-500">
                                    Average Rating
                                </p>
                                <div className="rounded-xl bg-amber-50 p-3 text-amber-500">
                                    <Star size={21} />
                                </div>
                            </div>

                            <div className="mt-5 flex items-end gap-3">
                                <span className="text-4xl font-bold text-slate-900">
                                    {Number(summary.averageRating || 0).toFixed(1)}
                                </span>
                                <span className="mb-1 text-sm text-slate-400">
                                    out of 5
                                </span>
                            </div>

                            <div className="mt-3">
                                <RatingStars
                                    rating={Math.round(Number(summary.averageRating || 0))}
                                />
                            </div>
                        </div>

                        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                            <div className="flex items-center justify-between">
                                <p className="text-sm font-semibold text-slate-500">
                                    Total Reviews
                                </p>
                                <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
                                    <MessageSquare size={21} />
                                </div>
                            </div>

                            <p className="mt-5 text-4xl font-bold text-slate-900">
                                {summary.totalReviews || 0}
                            </p>

                            <p className="mt-3 text-sm text-slate-400">
                                Customer reviews for {selectedVenue?.name}
                            </p>
                        </div>
                    </div>

                    {/* Reviews list */}
                    <section>
                        <div className="mb-5 flex items-center justify-between">
                            <div>
                                <h2 className="text-lg font-bold text-slate-900">
                                    Customer Feedback
                                </h2>
                                <p className="mt-1 text-sm text-slate-500">
                                    Reviews submitted by your customers.
                                </p>
                            </div>

                            <span className="rounded-full bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700">
                                {reviews.length} reviews
                            </span>
                        </div>

                        {loadingReviews ? (
                            <div className="flex min-h-[220px] items-center justify-center rounded-2xl border border-slate-200 bg-white">
                                <RefreshCw
                                    className="animate-spin text-indigo-600"
                                    size={27}
                                />
                            </div>
                        ) : reviews.length === 0 ? (
                            <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center">
                                <MessageSquare
                                    className="mx-auto text-slate-300"
                                    size={38}
                                />
                                <h3 className="mt-4 font-semibold text-slate-800">
                                    No reviews yet
                                </h3>
                                <p className="mt-1 text-sm text-slate-500">
                                    Customer reviews for this venue will appear here.
                                </p>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {reviews.map((review, index) => (
                                    <motion.div
                                        key={review.id}
                                        initial={{ opacity: 0, y: 15 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: index * 0.05 }}
                                        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md sm:p-6"
                                    >
                                        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                                            <div className="flex items-center gap-3">
                                                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-indigo-50 font-bold text-indigo-600">
                                                    {(review.customerName || "C")
                                                        .charAt(0)
                                                        .toUpperCase()}
                                                </div>

                                                <div>
                                                    <h3 className="font-semibold text-slate-900">
                                                        {review.customerName || "Customer"}
                                                    </h3>
                                                    <p className="mt-0.5 text-xs text-slate-400">
                                                        {formatDate(review.createdAt)}
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-2">
                                                <RatingStars rating={review.rating} size={15} />
                                                <span className="text-sm font-bold text-slate-700">
                                                    {review.rating}/5
                                                </span>
                                            </div>
                                        </div>

                                        {review.comment ? (
                                            <div className="mt-5 flex gap-3 rounded-xl bg-slate-50 p-4">
                                                <Quote
                                                    size={18}
                                                    className="mt-0.5 shrink-0 text-indigo-300"
                                                />
                                                <p className="text-sm leading-6 text-slate-600">
                                                    {review.comment}
                                                </p>
                                            </div>
                                        ) : (
                                            <p className="mt-5 text-sm italic text-slate-400">
                                                No written comment provided.
                                            </p>
                                        )}
                                    </motion.div>
                                ))}
                            </div>
                        )}
                    </section>
                </>
            )}
        </div>
    );
};

export default OwnerReviews;
