import { Gamepad2, ShieldCheck, Users } from "lucide-react";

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

const formatPrice = (price) => {
    if (price === null || price === undefined) {
        return "Price unavailable";
    }

    return `৳${Number(price).toLocaleString("en-BD")}`;
};

function ResourceList({
    venue,
    resources,
    selectedResourceId,
    handleSelectResource,
}) {
    return (
        <div id="available-resources" className="border-t border-slate-100 pt-8">
            <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                    <p className="text-sm font-bold uppercase tracking-widest text-blue-600">
                        What you can book
                    </p>

                    <h2 className="mt-2 text-2xl font-bold text-slate-950">
                        Available resources
                    </h2>
                </div>

                <span className="rounded-full bg-blue-50 px-3 py-1.5 text-sm font-semibold text-blue-700">
                    {resources.length}{" "}
                    {resources.length === 1 ? "resource" : "resources"}
                </span>
            </div>

            {resources.length === 0 ? (
                <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 px-6 py-12 text-center">
                    <Gamepad2 size={32} className="mx-auto text-slate-400" />

                    <h3 className="mt-4 font-bold text-slate-800">
                        No resources available
                    </h3>

                    <p className="mt-2 text-sm text-slate-500">
                        This venue has not added any bookable resources yet.
                    </p>
                </div>
            ) : (
                <div className="mt-6 grid gap-5 sm:grid-cols-2">
                    {resources.map((resource) => (
                        <article
                            key={resource.id}
                            className={`flex h-full flex-col overflow-hidden rounded-2xl border bg-white transition ${
                                String(selectedResourceId) === String(resource.id)
                                    ? "border-blue-500 ring-2 ring-blue-100 shadow-lg shadow-blue-100/40"
                                    : "border-slate-200 hover:-translate-y-1 hover:border-blue-200 hover:shadow-xl hover:shadow-blue-100/40"
                            }`}
                        >
                            <div className="relative h-48 bg-gradient-to-br from-[#071426] to-blue-800">
                                {resource.images?.[0]?.image_url ? (
                                    <img
                                        src={resource.images[0].image_url}
                                        alt={resource.name}
                                        className="h-full w-full object-cover"
                                    />
                                ) : (
                                    <div className="flex h-full items-center justify-center text-5xl">
                                        {getActivityEmoji(venue.activity_name)}
                                    </div>
                                )}

                                <span className="absolute left-4 top-4 rounded-full bg-slate-950/70 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur">
                                    Available resource
                                </span>
                            </div>

                            <div className="flex flex-1 flex-col p-5">
                                <h3 className="text-lg font-bold text-slate-900">
                                    {resource.name}
                                </h3>

                                {resource.description && (
                                    <p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-500">
                                        {resource.description}
                                    </p>
                                )}

                                <div className="mt-4 flex flex-wrap gap-3 text-xs text-slate-500">
                                    {resource.capacity && (
                                        <span className="flex items-center gap-1.5">
                                            <Users size={15} />
                                            Capacity: {resource.capacity}
                                        </span>
                                    )}

                                    {resource.games?.length > 0 && (
                                        <span className="flex items-center gap-1.5">
                                            <Gamepad2 size={15} />
                                            {resource.games.length} games
                                        </span>
                                    )}
                                </div>

                                {resource.games?.length > 0 && (
                                    <div className="mt-4 flex flex-wrap gap-2">
                                        {resource.games.map((game) => (
                                            <span
                                                key={game.id}
                                                className="rounded-lg bg-blue-50 px-2.5 py-1.5 text-xs font-semibold text-blue-700"
                                            >
                                                {game.name}
                                            </span>
                                        ))}
                                    </div>
                                )}

                                <div className="mt-auto border-t border-slate-100 pt-4">
                                    <div className="flex items-end justify-between">
                                        <div>
                                            <p className="text-xs text-slate-400">
                                                Starting from
                                            </p>

                                            <p className="mt-1 text-xl font-extrabold text-slate-950">
                                                {formatPrice(resource.base_price)}

                                                <span className="ml-1 text-xs font-medium text-slate-400">
                                                    / hour
                                                </span>
                                            </p>
                                        </div>

                                        <span className="text-xs font-semibold text-emerald-600">
                                            Active
                                        </span>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={() =>
                                            handleSelectResource(resource.id)
                                        }
                                        className={`mt-5 flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold transition ${
                                            String(selectedResourceId) ===
                                            String(resource.id)
                                                ? "bg-blue-600 text-white hover:bg-blue-700"
                                                : "border border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100"
                                        }`}
                                    >
                                        {String(selectedResourceId) ===
                                        String(resource.id)
                                            ? "Selected"
                                            : "Select this resource"}

                                        {String(selectedResourceId) ===
                                            String(resource.id) && (
                                            <ShieldCheck size={17} />
                                        )}
                                    </button>
                                </div>
                            </div>
                        </article>
                    ))}
                </div>
            )}
        </div>
    );
}

export default ResourceList;