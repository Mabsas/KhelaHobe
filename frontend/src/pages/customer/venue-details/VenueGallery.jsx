import { ChevronLeft, ChevronRight, Image as ImageIcon } from "lucide-react";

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

function VenueGallery({
    venue,
    venueImages,
    currentImage,
    activeImage,
    changeImage,
    setActiveImage,
}) {
    return (
        <section className="mx-auto w-full px-5 pt-8 sm:px-8 lg:px-12 2xl:px-16">
            {venueImages.length > 0 ? (
                <div className="grid gap-3 overflow-hidden rounded-3xl lg:grid-cols-4">
                    <div className="group relative h-[300px] overflow-hidden bg-slate-100 sm:h-[420px] lg:col-span-3">
                        <img
                            src={currentImage}
                            alt={venue.name}
                            className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.02]"
                        />

                        {venueImages.length > 1 && (
                            <>
                                <button
                                    type="button"
                                    onClick={() => changeImage("previous")}
                                    aria-label="Previous image"
                                    className="absolute left-4 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-slate-900 shadow-lg transition hover:bg-white"
                                >
                                    <ChevronLeft size={22} />
                                </button>

                                <button
                                    type="button"
                                    onClick={() => changeImage("next")}
                                    aria-label="Next image"
                                    className="absolute right-4 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-slate-900 shadow-lg transition hover:bg-white"
                                >
                                    <ChevronRight size={22} />
                                </button>
                            </>
                        )}

                        <div className="absolute bottom-4 right-4 rounded-full bg-slate-950/70 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur">
                            {activeImage + 1} / {venueImages.length}
                        </div>
                    </div>

                    <div className="hidden flex-col gap-3 lg:flex">
                        {venueImages.slice(0, 2).map((image, index) => (
                            <button
                                type="button"
                                key={image.id}
                                onClick={() => setActiveImage(index)}
                                className={`relative min-h-0 flex-1 overflow-hidden rounded-2xl ${
                                    activeImage === index
                                        ? "ring-4 ring-blue-500"
                                        : ""
                                }`}
                            >
                                <img
                                    src={image.image_url}
                                    alt={`${venue.name} ${index + 1}`}
                                    className="h-full w-full object-cover transition hover:scale-105"
                                />
                            </button>
                        ))}

                        {venueImages.length > 2 && (
                            <button
                                type="button"
                                onClick={() => setActiveImage(2)}
                                className="relative min-h-0 flex-1 overflow-hidden rounded-2xl bg-slate-900"
                            >
                                <img
                                    src={venueImages[2].image_url}
                                    alt={`${venue.name} gallery`}
                                    className="h-full w-full object-cover opacity-50"
                                />

                                <span className="absolute inset-0 flex items-center justify-center gap-2 font-bold text-white">
                                    <ImageIcon size={20} />
                                    View photos
                                </span>
                            </button>
                        )}
                    </div>
                </div>
            ) : (
                <div className="kh-ambient relative flex h-[300px] flex-col items-center justify-center overflow-hidden rounded-3xl bg-gradient-to-br from-[#071426] via-blue-900 to-blue-600 text-white shadow-2xl shadow-blue-900/20 sm:h-[420px]">
                    {/* Ambient light effects */}
                    <div className="kh-glow absolute -left-20 -top-24 h-72 w-72 rounded-full bg-blue-400/30 blur-3xl" />
                    <div className="kh-glow absolute -bottom-28 -right-16 h-80 w-80 rounded-full bg-cyan-400/25 blur-3xl" />
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(255,255,255,0.10),transparent_55%)]" />

                    {/* Floating decorative circles */}
                    <div className="kh-float absolute left-[18%] top-[22%] h-3 w-3 rounded-full bg-cyan-300/70 blur-[1px]" />

                    <div
                        className="kh-float absolute right-[20%] top-[30%] h-2 w-2 rounded-full bg-blue-200/80"
                        style={{ animationDelay: "1s" }}
                    />

                    <div
                        className="kh-float absolute bottom-[22%] left-[30%] h-2 w-2 rounded-full bg-white/50"
                        style={{ animationDelay: "2s" }}
                    />

                    {/* Main content */}
                    <div className="kh-fade-up relative z-10 flex flex-col items-center text-center">
                        <div className="kh-float flex h-24 w-24 items-center justify-center rounded-3xl border border-white/20 bg-white/10 text-6xl shadow-2xl shadow-blue-950/30 backdrop-blur-md">
                            {getActivityEmoji(venue.activity_name)}
                        </div>

                        <p className="mt-6 text-xl font-extrabold tracking-wide">
                            {venue.name}
                        </p>

                        <p className="mt-2 text-sm text-blue-100">
                            Venue photos coming soon
                        </p>
                    </div>
                </div>
            )}
        </section>
    );
}

export default VenueGallery;