
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
    Star,
    MessageSquare,
    RefreshCw,
    AlertCircle,
    ArrowRight,
    Trash2,
    Pencil,
    CheckCircle2,
} from "lucide-react";

import api from "../../services/api";
import reviewService from "../../services/reviewService";

const CustomerReviews = () => {
    const [venues, setVenues] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchReviews = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get("/bookings");
            const bookings = response.data.data || [];

            // Only venues with completed bookings are eligible.
            const completedBookings = bookings.filter(
                (booking) =>
                    booking.status === "COMPLETED" && booking.venueId
            );

            // A customer can review a venue only once.
            const uniqueVenues = [
                ...new Map(
                    completedBookings.map((booking) => [
                        booking.venueId,
                        {
                            id: booking.venueId,
                            name: booking.venueName || "Venue",
                        },
                    ])
                ).values(),
            ];

            const venueReviews = await Promise.all(
                uniqueVenues.map(async (venue) => {
                    try {
                        const result = await reviewService.getMyReview(venue.id);

                        return {
                            ...venue,
                            review: result.data,
                            reviewError: "",
                        };
                    } catch (err) {
                        if (err.response?.status === 404) {
                            return {
                                ...venue,
                                review: null,
                                reviewError: "",
                            };
                        }

                        return {
                            ...venue,
                            review: null,
                            reviewError:
                                err.response?.data?.message ||
                                "Could not load your review.",
                        };
                    }
                })
            );

            setVenues(venueReviews);
        } catch (err) {
            console.error("Failed to load customer reviews:", err);

            setError(
                err.response?.data?.message ||
                "Unable to load your reviews. Please try again."
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchReviews();
    }, [fetchReviews]);

    const handleReviewChange = (venueId, updatedReview) => {
        setVenues((current) =>
            current.map((venue) =>
                venue.id === venueId
                    ? { ...venue, review: updatedReview }
                    : venue
            )
        );
    };

    const reviewedCount = venues.filter((venue) => venue.review).length;

    return (
        <div className="min-h-screen bg-slate-50 px-6 py-8 lg:px-10">
            <section className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <p className="text-xs font-bold tracking-[0.15em] text-indigo-600">
                        YOUR FEEDBACK
                    </p>

                    <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                        My Reviews
                    </h1>

                    <p className="mt-2 text-sm text-slate-500">
                        Share your experience and manage your venue reviews.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={fetchReviews}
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

            <section className="mb-7 grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                    <p className="text-sm font-medium text-slate-500">
                        Eligible Venues
                    </p>
                    <p className="mt-3 text-3xl font-extrabold text-slate-900">
                        {loading ? "—" : venues.length}
                    </p>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                    <p className="text-sm font-medium text-slate-500">
                        Reviews Submitted
                    </p>
                    <p className="mt-3 text-3xl font-extrabold text-slate-900">
                        {loading ? "—" : reviewedCount}
                    </p>
                </div>
            </section>

            {error && (
                <div className="mb-6 flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4">
                    <AlertCircle size={19} className="mt-0.5 text-rose-500" />
                    <div>
                        <p className="text-sm font-semibold text-rose-700">
                            Unable to load reviews
                        </p>
                        <p className="mt-1 text-sm text-rose-600">{error}</p>
                    </div>
                </div>
            )}

            {loading ? (
                <div className="space-y-4">
                    {[1, 2, 3].map((item) => (
                        <div
                            key={item}
                            className="h-52 animate-pulse rounded-2xl bg-white"
                        />
                    ))}
                </div>
            ) : !error && venues.length === 0 ? (
                <div className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center shadow-sm">
                    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-500">
                        <MessageSquare size={28} />
                    </div>

                    <h2 className="mt-5 text-lg font-bold text-slate-900">
                        No eligible venues yet
                    </h2>

                    <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
                        After completing a booking, the venue will appear here
                        and you can share your experience.
                    </p>

                    <Link
                        to="/venues"
                        className="mt-6 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
                    >
                        Explore Venues
                        <ArrowRight size={16} />
                    </Link>
                </div>
            ) : (
                <section className="space-y-5">
                    {venues.map((venue) => (
                        <ReviewCard
                            key={venue.id}
                            venue={venue}
                            onReviewChange={handleReviewChange}
                        />
                    ))}
                </section>
            )}
        </div>
    );
};

const ReviewCard = ({ venue, onReviewChange }) => {
    const [rating, setRating] = useState(venue.review?.rating || 0);
    const [comment, setComment] = useState(venue.review?.comment || "");
    const [editing, setEditing] = useState(!venue.review);
    const [saving, setSaving] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const existingReview = venue.review;

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (rating < 1 || rating > 5) {
            setError("Please select a rating from 1 to 5 stars.");
            return;
        }

        try {
            setSaving(true);
            setError("");
            setSuccess("");

            const reviewData = {
                rating,
                comment: comment.trim(),
            };

            const response = existingReview
                ? await reviewService.updateReview(
                    existingReview.id,
                    reviewData
                )
                : await reviewService.createReview(
                    venue.id,
                    reviewData
                );

            onReviewChange(venue.id, response.data);
            setEditing(false);
            setSuccess("Your review has been saved successfully.");
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to save your review. Please try again."
            );
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async () => {
        if (!existingReview) return;

        const confirmed = window.confirm(
            "Are you sure you want to delete your review?"
        );

        if (!confirmed) return;

        try {
            setDeleting(true);
            setError("");
            setSuccess("");

            await reviewService.deleteReview(existingReview.id);

            onReviewChange(venue.id, null);
            setRating(0);
            setComment("");
            setEditing(true);
            setSuccess("Your review has been deleted.");
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to delete your review. Please try again."
            );
        } finally {
            setDeleting(false);
        }
    };

    return (
        <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                <div>
                    <h2 className="text-lg font-bold text-slate-900">
                        {venue.name}
                    </h2>

                    <p className="mt-1 text-xs text-slate-400">
                        Venue ID: #{venue.id}
                    </p>
                </div>

                {existingReview && !editing && (
                    <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700">
                        <CheckCircle2 size={14} />
                        Review submitted
                    </span>
                )}

                {!existingReview && (
                    <span className="w-fit rounded-full bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-700">
                        Not reviewed yet
                    </span>
                )}
            </div>

            {venue.reviewError && (
                <p className="mt-4 text-sm text-rose-600">
                    {venue.reviewError}
                </p>
            )}

            {error && (
                <p className="mt-4 rounded-lg bg-rose-50 p-3 text-sm text-rose-600">
                    {error}
                </p>
            )}

            {success && (
                <p className="mt-4 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-700">
                    {success}
                </p>
            )}

            {existingReview && !editing ? (
                <div className="mt-5">
                    <div className="flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((value) => (
                            <Star
                                key={value}
                                size={19}
                                className={
                                    value <= existingReview.rating
                                        ? "fill-amber-400 text-amber-400"
                                        : "text-slate-200"
                                }
                            />
                        ))}
                        <span className="ml-2 text-sm font-bold text-slate-700">
                            {existingReview.rating}/5
                        </span>
                    </div>

                    <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-slate-600">
                        {existingReview.comment || "No written comment."}
                    </p>

                    <div className="mt-5 flex flex-wrap gap-3">
                        <button
                            type="button"
                            onClick={() => {
                                setRating(existingReview.rating);
                                setComment(existingReview.comment || "");
                                setEditing(true);
                                setError("");
                                setSuccess("");
                            }}
                            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
                        >
                            <Pencil size={15} />
                            Edit Review
                        </button>

                        <button
                            type="button"
                            onClick={handleDelete}
                            disabled={deleting}
                            className="inline-flex items-center gap-2 rounded-lg border border-rose-200 px-4 py-2 text-sm font-semibold text-rose-600 transition hover:bg-rose-50 disabled:opacity-50"
                        >
                            <Trash2 size={15} />
                            {deleting ? "Deleting..." : "Delete Review"}
                        </button>
                    </div>
                </div>
            ) : (
                <form onSubmit={handleSubmit} className="mt-6">
                    <label className="text-sm font-semibold text-slate-700">
                        Your Rating
                    </label>

                    <div className="mt-3 flex items-center gap-2">
                        {[1, 2, 3, 4, 5].map((value) => (
                            <button
                                key={value}
                                type="button"
                                onClick={() => setRating(value)}
                                aria-label={`Rate ${value} out of 5`}
                                className="transition hover:scale-110"
                            >
                                <Star
                                    size={29}
                                    className={
                                        value <= rating
                                            ? "fill-amber-400 text-amber-400"
                                            : "text-slate-300"
                                    }
                                />
                            </button>
                        ))}

                        <span className="ml-2 text-sm font-medium text-slate-500">
                            {rating ? `${rating}/5` : "Select a rating"}
                        </span>
                    </div>

                    <label
                        htmlFor={`comment-${venue.id}`}
                        className="mt-6 block text-sm font-semibold text-slate-700"
                    >
                        Your Experience
                        <span className="ml-1 font-normal text-slate-400">
                            (Optional)
                        </span>
                    </label>

                    <textarea
                        id={`comment-${venue.id}`}
                        value={comment}
                        onChange={(event) => setComment(event.target.value)}
                        maxLength={1000}
                        rows={4}
                        placeholder="Tell others about your experience at this venue..."
                        className="mt-2 w-full resize-y rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                    />

                    <p className="mt-1 text-right text-xs text-slate-400">
                        {comment.length}/1000 characters
                    </p>

                    <div className="mt-4 flex flex-wrap gap-3">
                        <button
                            type="submit"
                            disabled={saving}
                            className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-50"
                        >
                            {saving
                                ? "Saving..."
                                : existingReview
                                    ? "Update Review"
                                    : "Submit Review"}
                        </button>

                        {existingReview && (
                            <button
                                type="button"
                                onClick={() => {
                                    setRating(existingReview.rating);
                                    setComment(existingReview.comment || "");
                                    setEditing(false);
                                    setError("");
                                    setSuccess("");
                                }}
                                className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
                            >
                                Cancel
                            </button>
                        )}
                    </div>
                </form>
            )}
        </article>
    );
};

export default CustomerReviews;
