import { MapPin, ShieldCheck, Star } from "lucide-react";

const getActivityEmoji = (name = "") => {
    const value = name.toLowerCase();

    if (value.includes("badminton")) return "🏸";
    if (value.includes("football")) return "⚽";
    if (value.includes("cricket")) return "🏏";
    if (value.includes("basketball")) return "🏀";
    if (value.includes("gaming")) return "🎮";
    if (value.includes("table tennis")) return "🏓";
    if (value.includes("swimming")) return "🏊";

    return "🏆";
};

function VenueHeader({ venue, location, averageRating, totalReviews }) {
    return (
        <section className="mx-auto w-full px-5 sm:px-8 lg:px-12 2xl:px-16 pt-8">
            <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
                <div>
                    <div className="inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-blue-700">
                        <span>{getActivityEmoji(venue.activities?.[0]?.name || venue.activity_name)}</span>
                        {venue.activity_names || venue.activities?.map((activity) => activity.name).join(", ") || venue.activity_name}
                    </div>

                    <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl lg:text-5xl">
                        {venue.name}
                    </h1>

                    <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-3 text-sm text-slate-500">
                        <span className="flex items-center gap-2">
                            <MapPin size={17} className="text-blue-600" />
                            {location || venue.full_address}
                        </span>

                        {totalReviews > 0 && (
                            <span className="flex items-center gap-1.5">
                                <Star
                                    size={17}
                                    className="fill-amber-400 text-amber-400"
                                />

                                <strong className="text-slate-800">
                                    {averageRating.toFixed(1)}
                                </strong>

                                ({totalReviews} reviews)
                            </span>
                        )}
                    </div>
                </div>

                <div className="flex items-center gap-2 self-start rounded-xl border border-emerald-100 bg-emerald-50 px-4 py-2.5 text-sm font-semibold text-emerald-700 md:self-auto">
                    <ShieldCheck size={18} />
                    Approved venue
                </div>
            </div>
        </section>
    );
}

export default VenueHeader;