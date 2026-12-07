
import { useEffect, useState } from "react";
import { Star, Pencil, Trash2, LogIn } from "lucide-react";

import api from "../../../services/api";
import reviewService from "../../../services/reviewService";

function VenueReviews({
    reviewList,
    totalReviews,
    averageRating,
    formatDate,
    venueId,
    user,
    navigate,
    routerLocation,
}) {
    const [eligible, setEligible] = useState(false);
    const [myReview, setMyReview] = useState(null);
    const [loading, setLoading] = useState(false);
    const [editing, setEditing] = useState(false);
    const [rating, setRating] = useState(0);
    const [comment, setComment] = useState("");
    const [saving, setSaving] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    useEffect(() => {
        let active = true;

        const loadCustomerReview = async () => {
            if (!user || user.role !== "CUSTOMER") {
                setEligible(false);
                setMyReview(null);
                return;
            }

            try {
                setLoading(true);
                setError("");

                const bookingsResponse = await api.get("/bookings");
                const bookings = bookingsResponse.data.data || [];

                const hasCompletedBooking = bookings.some(
                    (booking) =>
                        booking.status === "COMPLETED" &&
                        String(booking.venueId) === String(venueId)
                );

                if (!active) return;

                setEligible(hasCompletedBooking);

                try {
                    const response = await reviewService.getMyReview(venueId);

                    if (!active) return;

                    setMyReview(response.data);
                    setRating(response.data.rating);
                    setComment(response.data.comment || "");
                } catch (reviewError) {
                    if (reviewError.response?.status !== 404) {
                        throw reviewError;
                    }

                    if (!active) return;

                    setMyReview(null);
                    setRating(0);
                    setComment("");
                }
            } catch (err) {
                if (active) {
                    setError(
                        err.response?.data?.message ||
                        "Unable to check your review eligibility."
                    );
                }
            } finally {
                if (active) setLoading(false);
            }
        };

        loadCustomerReview();

        return () => {
            active = false;
        };
    }, [venueId, user]);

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

            const response = myReview
                ? await reviewService.updateReview(myReview.id, reviewData)
                : await reviewService.createReview(venueId, reviewData);

            setMyReview(response.data);
            setEditing(false);
            setSuccess("Your review has been saved successfully.");

            // Refresh public reviews so the new review appears immediately.
            window.location.reload();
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
        if (!myReview) return;

        if (!window.confirm("Are you sure you want to delete your review?")) {
            return;
        }

        try {
            setDeleting(true);
            setError("");
            setSuccess("");

            await reviewService.deleteReview(myReview.id);

            setMyReview(null);
            setRating(0);
            setComment("");
            setEditing(true);
            setSuccess("Your review has been deleted.");

            window.location.reload();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to delete your review. Please try again."
            );
        } finally {
            setDeleting(false);
        }
    };

    const handleLogin = () => {
        navigate("/login", {
            state: {
                from: routerLocation,
            },
        });
    };

    return (
        <div className="rounded-3xl border border-blue-100 bg-gradient-to-br from-blue-50 via-slate-50 to-indigo-50 p-6 shadow-sm md:p-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                    <p className="text-sm font-bold uppercase tracking-widest text-blue-600">
                        Player feedback
                    </p>

                    <h2 className="mt-2 text-3xl font-bold text-slate-950">
                        Customer reviews
                    </h2>
                </div>

                {totalReviews > 0 && (
                    <div className="flex items-center gap-2 rounded-xl bg-amber-50 px-4 py-3">
                        <Star
                            size={22}
                            className="fill-amber-400 text-amber-400"
                        />

                        <span className="text-xl font-extrabold text-slate-900">
                            {averageRating.toFixed(1)}
                        </span>

                        <span className="text-xs text-slate-700">
                            / 5 ({totalReviews})
                        </span>
                    </div>
                )}
            </div>

            {/* Customer review form */}
            <div className="mt-6 rounded-2xl border border-blue-200 bg-blue-100/70 p-6 shadow-sm sm:p-7">
                <h3 className="text-lg font-bold text-slate-900">
                    Share your experience
                </h3>

                {!user ? (
                    <>
                        <p className="mt-2 text-sm text-slate-900">
                            Log in with your customer account to write a review.
                        </p>

                        <button
                            type="button"
                            onClick={handleLogin}
                            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
                        >
                            <LogIn size={16} />
                            Log in to review
                        </button>
                    </>
                ) : user.role !== "CUSTOMER" ? (
                    <p className="mt-2 text-sm text-slate-900">
                        Only customers can submit venue reviews.
                    </p>
                ) : loading ? (
                    <p className="mt-3 text-sm text-slate-700">
                        Checking your review eligibility...
                    </p>
                ) : myReview && !editing ? (
                    <div className="mt-4">
                        <div className="flex items-center gap-1">
                            {[1, 2, 3, 4, 5].map((value) => (
                                <Star
                                    key={value}
                                    size={21}
                                    className={
                                        value <= myReview.rating
                                            ? "fill-amber-400 text-amber-400"
                                            : "text-slate-300"
                                    }
                                />
                            ))}
                            <span className="ml-2 text-sm font-bold text-slate-700">
                                {myReview.rating}/5
                            </span>
                        </div>

                        <p className="mt-4 whitespace-pre-wrap text-base leading-8 text-slate-900">
                            {myReview.comment || "You did not add a written comment."}
                        </p>

                        <div className="mt-6 flex flex-wrap gap-3">
                            <button
                                type="button"
                                onClick={() => {
                                    setRating(myReview.rating);
                                    setComment(myReview.comment || "");
                                    setEditing(true);
                                    setError("");
                                    setSuccess("");
                                }}
                                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-900 hover:bg-slate-50"
                            >
                                <Pencil size={15} />
                                Edit review
                            </button>

                            <button
                                type="button"
                                onClick={handleDelete}
                                disabled={deleting}
                                className="inline-flex items-center gap-2 rounded-lg border border-rose-200 bg-white px-4 py-2 text-sm font-semibold text-rose-600 hover:bg-rose-50 disabled:opacity-50"
                            >
                                <Trash2 size={15} />
                                {deleting ? "Deleting..." : "Delete review"}
                            </button>
                        </div>
                    </div>
                ) : eligible ? (
                    <form onSubmit={handleSubmit} className="mt-4">
                        <p className="text-sm text-slate-900">
                            You've completed a booking at this venue. We'd love to hear your feedback.
                        </p>

                        <label className="mt-5 block text-sm font-semibold text-slate-700">
                            Your rating
                        </label>

                        <div className="mt-2 flex items-center gap-2">
                            {[1, 2, 3, 4, 5].map((value) => (
                                <button
                                    key={value}
                                    type="button"
                                    onClick={() => setRating(value)}
                                    aria-label={`Rate ${value} out of 5`}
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
                        </div>

                        <label className="mt-5 block text-sm font-semibold text-slate-700">
                            Your comment (optional)
                        </label>

                        <textarea
                            value={comment}
                            onChange={(event) => setComment(event.target.value)}
                            maxLength={1000}
                            rows={4}
                            placeholder="Tell others about your experience..."
                            className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                        />

                        <p className="mt-1 text-right text-xs text-slate-900">
                            {comment.length}/1000 characters
                        </p>

                        <div className="mt-4 flex flex-wrap gap-3">
                            <button
                                type="submit"
                                disabled={saving}
                                className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                            >
                                {saving ? "Saving..." : myReview ? "Update review" : "Submit review"}
                            </button>

                            {myReview && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        setEditing(false);
                                        setRating(myReview.rating);
                                        setComment(myReview.comment || "");
                                        setError("");
                                    }}
                                    className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-900"
                                >
                                    Cancel
                                </button>
                            )}
                        </div>
                    </form>
                ) : (
                    <p className="mt-2 text-sm leading-6 text-slate-900">
                        You can submit a review after completing at least one booking at this venue.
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
            </div>

            {/* Public reviews */}
            {reviewList.length === 0 ? (
                <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 px-6 py-10 text-center">
                    <Star size={30} className="mx-auto text-amber-400" />

                    <h3 className="mt-3 font-bold text-slate-900">
                        No reviews yet
                    </h3>

                    <p className="mt-2 text-sm text-slate-700">
                        Be among the first players to share your experience.
                    </p>
                </div>
            ) : (
                <div className="mt-6 space-y-4">
                    {reviewList.map((review) => (
                        <article
                            key={review.id}
                            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                        >
                            <div className="flex flex-wrap items-start justify-between gap-3">
                                <div>
                                    <h3 className="text-lg font-bold text-slate-900">
                                        {review.customerName || "Customer"}
                                    </h3>

                                    <p className="mt-1 text-xs text-slate-900">
                                        {formatDate(review.createdAt)}
                                    </p>
                                </div>

                                <div className="flex items-center gap-1 rounded-lg bg-amber-50 px-3 py-1.5">
                                    <Star
                                        size={15}
                                        className="fill-amber-400 text-amber-400"
                                    />

                                    <span className="text-base font-bold text-slate-900">
                                        {review.rating}/5
                                    </span>
                                </div>
                            </div>

                            {review.comment && (
                                <p className="mt-4 text-sm leading-7 text-slate-900">
                                    {review.comment}
                                </p>
                            )}
                        </article>
                    ))}
                </div>
            )}
        </div>
    );
}

export default VenueReviews;
