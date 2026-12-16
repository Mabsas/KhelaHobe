import { MapPin, Phone } from "lucide-react";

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

function VenueInfo({ venue, location }) {
    return (
        <div className="grid items-stretch gap-5 lg:grid-cols-2">
            {/* About card */}
            <article className="group relative isolate h-full overflow-hidden rounded-3xl border border-blue-100/80 bg-gradient-to-br from-white via-blue-50/70 to-indigo-50/80 p-6 shadow-sm shadow-blue-100/50 transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-blue-100/60 sm:p-8">
                <div className="pointer-events-none absolute -right-12 -top-14 -z-10 h-44 w-44 rounded-full bg-blue-200/30 blur-3xl transition duration-500 group-hover:bg-blue-300/40" />
                <div className="pointer-events-none absolute -bottom-16 -left-10 -z-10 h-40 w-40 rounded-full bg-indigo-200/30 blur-3xl" />

                <div className="flex h-full flex-col">
                    <div className="flex items-center gap-3">
                        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/90 text-2xl shadow-sm ring-1 ring-blue-100">
                            {getActivityEmoji(venue.activities?.[0]?.name || venue.activity_name)}
                        </div>

                        <p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-700">
                            About this venue
                        </p>
                    </div>

                    <h2 className="mt-6 text-2xl font-bold tracking-tight text-slate-950">
                        Play at {venue.name}
                    </h2>

                    <p className="mt-4 max-w-3xl whitespace-pre-line text-sm leading-7 text-slate-600 sm:text-base">
                        {venue.description ||
                            "More information about this venue will be available soon."}
                    </p>

                    <div className="mt-5 flex flex-wrap gap-2">
                        {(venue.activities || (venue.activity_name ? [{ id: venue.activity_id, name: venue.activity_name }] : [])).map((activity) => (
                            <span key={activity.id} className="rounded-full border border-blue-100 bg-white/80 px-3 py-1.5 text-xs font-semibold text-blue-700 shadow-sm">
                                {getActivityEmoji(activity.name)} {activity.name}
                            </span>
                        ))}
                    </div>

                    <div className="mt-auto pt-7">
                        <div className="h-px w-full bg-gradient-to-r from-blue-200 via-indigo-100 to-transparent" />

                        <p className="mt-4 text-xs font-medium text-slate-500">
                            Find your space. Bring your game. Make it memorable.
                        </p>
                    </div>
                </div>
            </article>

            {/* Location and contact card */}
            <article className="group relative isolate h-full overflow-hidden rounded-3xl border border-indigo-100/80 bg-gradient-to-br from-white via-indigo-50/60 to-sky-50/80 p-6 shadow-sm shadow-indigo-100/50 transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-indigo-100/60 sm:p-8">
                <div className="pointer-events-none absolute -right-12 -top-14 -z-10 h-44 w-44 rounded-full bg-indigo-200/30 blur-3xl transition duration-500 group-hover:bg-indigo-300/40" />
                <div className="pointer-events-none absolute -bottom-16 -left-10 -z-10 h-40 w-40 rounded-full bg-sky-200/30 blur-3xl" />

                <div className="relative flex h-full flex-col">
                    <div>
                        <p className="text-xs font-bold uppercase tracking-[0.18em] text-indigo-700">
                            Find us
                        </p>

                        <h2 className="mt-3 text-2xl font-bold tracking-tight text-slate-950">
                            Location & contact
                        </h2>
                    </div>

                    <div className="mt-6 space-y-4">
                        <div className="flex items-start gap-4 rounded-2xl border border-white/80 bg-white/75 p-4 shadow-sm shadow-indigo-100/40 backdrop-blur-sm">
                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-blue-700">
                                <MapPin size={21} />
                            </div>

                            <div className="min-w-0">
                                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                                    Address
                                </p>

                                <p className="mt-2 text-sm font-semibold leading-6 text-slate-800">
                                    {venue.full_address ||
                                        location ||
                                        "Address unavailable"}
                                </p>

                                {location && (
                                    <p className="mt-1 text-xs text-slate-500">
                                        {location}
                                    </p>
                                )}
                            </div>
                        </div>

                        <div className="flex items-center gap-4 rounded-2xl border border-white/80 bg-white/75 p-4 shadow-sm shadow-indigo-100/40 backdrop-blur-sm">
                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-100 text-indigo-700">
                                <Phone size={21} />
                            </div>

                            <div className="min-w-0">
                                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                                    Contact
                                </p>

                                <p className="mt-2 break-all text-sm font-semibold text-slate-800">
                                    {venue.phone ||
                                        "Contact information unavailable"}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </article>
        </div>
    );
}

export default VenueInfo;