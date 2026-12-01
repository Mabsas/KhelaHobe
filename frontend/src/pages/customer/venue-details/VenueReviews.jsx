import { Star } from "lucide-react";

function VenueReviews({
    reviewList,
    totalReviews,
    averageRating,
    formatDate,
}) {
    return (
        <div className="border-t border-slate-100 pt-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                    <p className="text-sm font-bold uppercase tracking-widest text-blue-600">
                        Player feedback
                    </p>

                    <h2 className="mt-2 text-2xl font-bold text-slate-950">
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

                        <span className="text-xs text-slate-500">
                            / 5 ({totalReviews})
                        </span>
                    </div>
                )}
            </div>

            {reviewList.length === 0 ? (
                <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 px-6 py-10 text-center">
                    <Star size={30} className="mx-auto text-amber-400" />

                    <h3 className="mt-3 font-bold text-slate-800">
                        No reviews yet
                    </h3>

                    <p className="mt-2 text-sm text-slate-500">
                        Be among the first players to share your experience.
                    </p>
                </div>
            ) : (
                <div className="mt-6 space-y-4">
                    {reviewList.map((review) => (
                        <article
                            key={review.id}
                            className="rounded-2xl border border-slate-200 p-5"
                        >
                            <div className="flex flex-wrap items-start justify-between gap-3">
                                <div>
                                    <h3 className="font-bold text-slate-900">
                                        {review.customerName || "Customer"}
                                    </h3>

                                    <p className="mt-1 text-xs text-slate-400">
                                        {formatDate(review.createdAt)}
                                    </p>
                                </div>

                                <div className="flex items-center gap-1 rounded-lg bg-amber-50 px-3 py-1.5">
                                    <Star
                                        size={15}
                                        className="fill-amber-400 text-amber-400"
                                    />

                                    <span className="text-sm font-bold text-slate-800">
                                        {review.rating}/5
                                    </span>
                                </div>
                            </div>

                            {review.comment && (
                                <p className="mt-4 text-sm leading-7 text-slate-600">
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