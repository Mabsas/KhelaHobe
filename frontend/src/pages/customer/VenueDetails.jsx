
import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import {
    ArrowLeft,
    ArrowRight,
    MapPin,
    Phone,
    Clock3,
    ShieldCheck,
    Star,
    Users,
    Gamepad2,
    Image as ImageIcon,
    ChevronLeft,
    ChevronRight,
    AlertCircle,
} from "lucide-react";

import Navbar from "../../components/Navbar";
import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";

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
    if (price === null || price === undefined) return "Price unavailable";

    return `৳${Number(price).toLocaleString("en-BD")}`;
};

const formatDate = (date) => {
    if (!date) return "";

    return new Date(date).toLocaleDateString("en-BD", {
        day: "numeric",
        month: "long",
        year: "numeric",
    });
};

function LoadingPage() {
    return (
        <div className="min-h-screen bg-white">
            <Navbar />
            <div className="mx-auto w-full animate-pulse px-5 py-12 sm:px-8 lg:px-12 2xl:px-16">
                <div className="h-5 w-32 rounded bg-slate-200" />
                <div className="mt-8 h-10 w-2/3 rounded bg-slate-200" />
                <div className="mt-3 h-5 w-1/3 rounded bg-slate-100" />
                <div className="mt-10 grid gap-4 lg:grid-cols-3">
                    <div className="h-96 rounded-3xl bg-slate-200 lg:col-span-2" />
                    <div className="h-96 rounded-3xl bg-slate-100" />
                </div>
                <div className="mt-12 h-48 rounded-3xl bg-slate-100" />
            </div>
        </div>
    );
}

const getBangladeshDate = () => {
    return new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Dhaka",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
    }).format(new Date());
};

const addDaysToDate = (dateString, days) => {
    const [year, month, day] = dateString.split("-").map(Number);
    const date = new Date(Date.UTC(year, month - 1, day + days));

    return date.toISOString().split("T")[0];
};

const formatTime = (dateTime) => {
    return new Date(dateTime).toLocaleTimeString("en-BD", {
        timeZone: "Asia/Dhaka",
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
    });
};

function VenueDetails() {
    const { venueId } = useParams();
    const navigate = useNavigate();
    const routerLocation = useLocation();
    const { user } = useAuth();

    const [selectedResourceId, setSelectedResourceId] = useState(null);
    const [bookingNotice, setBookingNotice] = useState("");

    const [venue, setVenue] = useState(null);
    const [reviews, setReviews] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [activeImage, setActiveImage] = useState(0);

    const [selectedDate, setSelectedDate] = useState(getBangladeshDate());
    const [availability, setAvailability] = useState(null);
    const [availabilityLoading, setAvailabilityLoading] = useState(false);
    const [availabilityError, setAvailabilityError] = useState("");
    const [selectedSlot, setSelectedSlot] = useState(null);

    useEffect(() => {
        let isMounted = true;

        const fetchVenueDetails = async () => {
            try {
                setLoading(true);
                setError("");

                const [venueResponse, reviewResponse] = await Promise.all([
                    api.get(`/public/venues/${venueId}`),
                    api.get(`/venues/${venueId}/reviews`).catch((err) => {
                        console.error("Failed to load venue reviews:", err);
                        return null;
                    }),
                ]);

                if (!isMounted) return;

                setVenue(venueResponse.data.data);
                setReviews(reviewResponse?.data?.data || null);
            } catch (err) {
                console.error("Failed to load venue details:", err);

                if (isMounted) {
                    setError(
                        err.response?.data?.message ||
                        "Unable to load this venue. Please try again."
                    );
                }
            } finally {
                if (isMounted) setLoading(false);
            }
        };

        fetchVenueDetails();

        return () => {
            isMounted = false;
        };
    }, [venueId]);

    const resources = venue?.resources || [];

    const selectedResource = resources.find(
        (resource) => String(resource.id) === String(selectedResourceId)
    );

    useEffect(() => {
        if (!selectedResource || !user || user.role !== "CUSTOMER") {
            setAvailability(null);
            setAvailabilityError("");
            setAvailabilityLoading(false);
            return;
        }

        let isMounted = true;

        const fetchAvailability = async () => {
            try {
                setAvailabilityLoading(true);
                setAvailabilityError("");
                setAvailability(null);

                const response = await api.get(
                    `/venues/${venueId}/resources/${selectedResource.id}/availability`,
                    {
                        params: { date: selectedDate },
                    }
                );

                if (isMounted) {
                    setAvailability(response.data.data);
                }
            } catch (err) {
                if (isMounted) {
                    setAvailabilityError(
                        err.response?.data?.message ||
                        "Unable to load availability. Please try again."
                    );
                }
            } finally {
                if (isMounted) {
                    setAvailabilityLoading(false);
                }
            }
        };

        fetchAvailability();

        return () => {
            isMounted = false;
        };
    }, [venueId, selectedResourceId, selectedDate, user]);

    if (loading) return <LoadingPage />;

    if (error || !venue) {
        return (
            <div className="min-h-screen bg-slate-50">
                <Navbar />

                <div className="mx-auto flex min-h-[65vh] max-w-2xl flex-col items-center justify-center px-6 text-center">
                    <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-red-50 text-red-500">
                        <AlertCircle size={36} />
                    </div>

                    <h1 className="mt-6 text-2xl font-bold text-slate-900">
                        Venue unavailable
                    </h1>

                    <p className="mt-3 text-sm leading-6 text-slate-500">
                        {error || "This venue could not be found or is no longer available."}
                    </p>

                    <Link
                        to="/"
                        className="mt-7 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-700"
                    >
                        <ArrowLeft size={18} />
                        Back to home
                    </Link>
                </div>
            </div>
        );
    }

    const venueImages = venue.images || [];
    const reviewList = reviews?.reviews || [];

    const averageRating = Number(reviews?.summary?.averageRating || 0);
    const totalReviews = Number(reviews?.summary?.totalReviews || 0);

    const location = [
        venue.area_name,
        venue.district_name,
        venue.division_name,
    ]
        .filter(Boolean)
        .join(", ");

    const currentImage = venueImages[activeImage]?.image_url;

    const changeImage = (direction) => {
        if (venueImages.length <= 1) return;

        setActiveImage((current) => {
            if (direction === "next") {
                return (current + 1) % venueImages.length;
            }

            return (current - 1 + venueImages.length) % venueImages.length;
        });
    };


    const handleSelectResource = (resourceId) => {
        setSelectedResourceId(resourceId);
        setSelectedSlot(null);
        setBookingNotice("");
    };

    const handleContinueBooking = () => {
        if (!selectedResource) {
            document
                .getElementById("available-resources")
                ?.scrollIntoView({ behavior: "smooth", block: "center" });

            setBookingNotice("Please select a resource first.");
            return;
        }

        if (!user) {
            navigate("/login", {
                state: { from: routerLocation },
            });
            return;
        }

        if (user.role !== "CUSTOMER") {
            setBookingNotice("Only customer accounts can make bookings.");
            return;
        }

        document
            .getElementById("booking-workspace")
            ?.scrollIntoView({ behavior: "smooth", block: "start" });
        setBookingNotice("Resource selected successfully.");
    };

    return (
        <div className="kh-page-bg min-h-screen w-full overflow-x-hidden text-slate-900">
            <Navbar />

            {/* Breadcrumb */}
            <div className="bg-white/75 backdrop-blur-xl">
                <div className="mx-auto w-full px-5 sm:px-8 lg:px-12 2xl:px-16 py-5">
                    <Link
                        to="/venues"
                        className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-blue-600"
                    >
                        <ArrowLeft size={17} />
                        Back to venues
                    </Link>
                </div>
            </div>

            {/* Venue heading */}
            <section className="mx-auto w-full px-5 sm:px-8 lg:px-12 2xl:px-16 pt-8">
                <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
                    <div>
                        <div className="inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-blue-700">
                            <span>{getActivityEmoji(venue.activity_name)}</span>
                            {venue.activity_name}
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

            {/* Image gallery */}
            <section className="mx-auto w-full px-5 sm:px-8 lg:px-12 2xl:px-16 pt-8">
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
                                    className={`relative min-h-0 flex-1 overflow-hidden rounded-2xl ${activeImage === index ? "ring-4 ring-blue-500" : ""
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

            {/* Main content */}
            <section className="mx-auto w-full space-y-12 px-5 py-12 sm:px-8 lg:px-12 2xl:px-16">
                {/* Venue information cards */}
                <div className="grid items-stretch gap-5 lg:grid-cols-2">
                    {/* About card */}
                    <article className="group relative isolate h-full overflow-hidden rounded-3xl border border-blue-100/80 bg-gradient-to-br from-white via-blue-50/70 to-indigo-50/80 p-6 shadow-sm shadow-blue-100/50 transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-blue-100/60 sm:p-8">
                        <div className="pointer-events-none absolute -right-12 -top-14 -z-10 h-44 w-44 rounded-full bg-blue-200/30 blur-3xl transition duration-500 group-hover:bg-blue-300/40" />
                        <div className="pointer-events-none absolute -bottom-16 -left-10 -z-10 h-40 w-40 rounded-full bg-indigo-200/30 blur-3xl" />

                        <div className="flex h-full flex-col">
                            <div className="flex items-center gap-3">
                                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/90 text-2xl shadow-sm ring-1 ring-blue-100">
                                    {getActivityEmoji(venue.activity_name)}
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
                                            {venue.full_address || location || "Address unavailable"}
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
                                            {venue.phone || "Contact information unavailable"}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </article>
                </div>

                {/* Resources */}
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
                            {resources.length} {resources.length === 1 ? "resource" : "resources"}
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
                                    className={`flex h-full flex-col overflow-hidden rounded-2xl border bg-white transition ${String(selectedResourceId) === String(resource.id)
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
                                                    <p className="text-xs text-slate-400">Starting from</p>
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
                                                onClick={() => handleSelectResource(resource.id)}
                                                className={`mt-5 flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold transition ${String(selectedResourceId) === String(resource.id)
                                                    ? "bg-blue-600 text-white hover:bg-blue-700"
                                                    : "border border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100"
                                                    }`}
                                            >
                                                {String(selectedResourceId) === String(resource.id)
                                                    ? "Selected"
                                                    : "Select this resource"}

                                                {String(selectedResourceId) === String(resource.id) && (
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

                {/* Full-width booking workspace. Availability controls will be added next. */}
                <section
                    id="booking-workspace"
                    className="scroll-mt-28 rounded-3xl border border-blue-100 bg-gradient-to-br from-blue-50/90 via-white to-blue-50/70 p-5 shadow-sm sm:p-7 lg:p-8"
                >
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                        <div className="flex items-start gap-3">
                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white shadow-lg shadow-blue-600/20">
                                <Clock3 size={21} />
                            </div>
                            <div>
                                <h2 className="text-2xl font-extrabold tracking-tight text-slate-950">
                                    Ready to play?
                                </h2>
                                <p className="mt-1 text-sm text-slate-500">
                                    Choose your resource, date, time and duration to plan your booking.
                                </p>
                            </div>
                        </div>

                        {selectedResource ? (
                            <div className="rounded-xl border border-blue-100 bg-white px-4 py-3 text-sm shadow-sm">
                                <span className="text-blue-600">Selected resource: </span>
                                <strong className="text-slate-900">{selectedResource.name}</strong>
                                <span className="mx-2 text-slate-300">|</span>
                                <strong className="text-slate-900">
                                    {formatPrice(selectedResource.base_price)} / hour
                                </strong>
                            </div>
                        ) : (
                            <span className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-slate-500 ring-1 ring-slate-200">
                                Select a resource to begin
                            </span>
                        )}
                    </div>

                    <div className="mt-6 grid gap-5 lg:grid-cols-3">
                        <div className="rounded-2xl border border-white bg-white p-5 shadow-sm lg:col-span-2">
                            <p className="text-sm font-bold text-slate-900">
                                Booking availability
                            </p>
                            <div className="mt-4 space-y-5">

                                {!selectedResource ? (
                                    <div className="rounded-xl border border-dashed border-blue-200 bg-blue-50/50 px-5 py-10 text-center">
                                        <Clock3 size={28} className="mx-auto text-blue-500" />
                                        <h3 className="mt-3 font-bold text-slate-800">
                                            Choose a resource first
                                        </h3>
                                        <p className="mt-2 text-sm text-slate-500">
                                            Select a resource above to see its booking availability.
                                        </p>
                                    </div>
                                ) : !user || user.role !== "CUSTOMER" ? (
                                    <div className="rounded-xl border border-dashed border-blue-200 bg-blue-50/50 px-5 py-10 text-center">
                                        <ShieldCheck size={28} className="mx-auto text-blue-500" />
                                        <h3 className="mt-3 font-bold text-slate-800">
                                            Customer login required
                                        </h3>
                                        <p className="mt-2 text-sm text-slate-500">
                                            Log in with a customer account to check live availability.
                                        </p>
                                        <button
                                            type="button"
                                            onClick={() => navigate("/login", {
                                                state: { from: routerLocation },
                                            })}
                                            className="mt-4 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-blue-700"
                                        >
                                            Log in
                                        </button>
                                    </div>
                                ) : (
                                    <>
                                        <div>
                                            <label
                                                htmlFor="booking-date"
                                                className="mb-2 block text-sm font-semibold text-slate-700"
                                            >
                                                Select booking date
                                            </label>

                                            <input
                                                id="booking-date"
                                                type="date"
                                                value={selectedDate}
                                                min={getBangladeshDate()}
                                                max={addDaysToDate(
                                                    getBangladeshDate(),
                                                    availability?.advanceBookingDays ??
                                                    selectedResource.advance_booking_days ??
                                                    7
                                                )}
                                                onChange={(event) => {
                                                    setSelectedDate(event.target.value);
                                                    setSelectedSlot(null);
                                                }}
                                                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-800 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100 sm:max-w-xs"
                                            />
                                        </div>

                                        {availabilityLoading && (
                                            <div className="rounded-xl bg-blue-50 px-5 py-8 text-center">
                                                <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-blue-100 border-t-blue-600" />
                                                <p className="mt-3 text-sm font-medium text-slate-600">
                                                    Checking live availability...
                                                </p>
                                            </div>
                                        )}

                                        {availabilityError && (
                                            <div className="rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-700">
                                                {availabilityError}
                                            </div>
                                        )}

                                        {!availabilityLoading && availability && (
                                            <>
                                                {!availability.isOpen ? (
                                                    <div className="rounded-xl border border-amber-100 bg-amber-50 p-5 text-center">
                                                        <Clock3 className="mx-auto text-amber-600" size={26} />
                                                        <h3 className="mt-2 font-bold text-amber-900">
                                                            Venue closed on this date
                                                        </h3>
                                                        <p className="mt-1 text-sm text-amber-700">
                                                            Please choose another date.
                                                        </p>
                                                    </div>
                                                ) : (
                                                    <>
                                                        <div className="rounded-xl bg-blue-50 px-4 py-3 text-sm text-blue-800">
                                                            Operating hours:{" "}
                                                            <strong>
                                                                {availability.openingTime?.slice(0, 5)}
                                                                {" – "}
                                                                {availability.closingTime?.slice(0, 5)}
                                                            </strong>
                                                        </div>

                                                        <div>
                                                            <h3 className="text-sm font-bold text-slate-900">
                                                                Available starting times
                                                            </h3>

                                                            <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-4">
                                                                {availability.slots.map((slot) => (
                                                                    <button
                                                                        type="button"
                                                                        key={slot.startTime}
                                                                        disabled={!slot.available}
                                                                        onClick={() => setSelectedSlot(slot)}
                                                                        title={
                                                                            slot.unavailableReason ||
                                                                            slot.blockReason ||
                                                                            ""
                                                                        }
                                                                        className={`rounded-xl border px-3 py-3 text-center text-sm font-semibold transition duration-200 ${!slot.available
                                                                            ? "cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400"
                                                                            : selectedSlot?.startTime === slot.startTime
                                                                                ? "border-blue-600 bg-blue-600 text-white shadow-lg shadow-blue-600/20 ring-2 ring-blue-200"
                                                                                : "border-emerald-200 bg-emerald-50 text-emerald-700 hover:border-blue-400 hover:bg-blue-50"
                                                                            }`}
                                                                    >
                                                                        {formatTime(slot.startTime)}

                                                                        <p className={`mt-1 text-[10px] font-medium ${selectedSlot?.startTime === slot.startTime
                                                                            ? "text-blue-100"
                                                                            : ""
                                                                            }`}>
                                                                            {!slot.available
                                                                                ? "Unavailable"
                                                                                : selectedSlot?.startTime === slot.startTime
                                                                                    ? "Selected"
                                                                                    : "Available"}
                                                                        </p>
                                                                    </button>
                                                                ))}
                                                            </div>

                                                            {availability.slots.length === 0 && (
                                                                <p className="mt-4 rounded-xl bg-slate-50 p-4 text-sm text-slate-500">
                                                                    No booking slots are available for this date.
                                                                </p>
                                                            )}
                                                        </div>
                                                    </>
                                                )}
                                            </>
                                        )}
                                    </>
                                )}
                            </div>
                        </div>

                        <div className="rounded-2xl border border-white bg-white p-5 shadow-sm">
                            <p className="text-sm font-bold text-slate-900">Booking summary</p>
                            {selectedResource ? (
                                <>
                                    <div className="mt-4 rounded-xl bg-blue-50 p-4">
                                        <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
                                            Selected resource
                                        </p>
                                        <p className="mt-2 font-bold text-slate-900">
                                            {selectedResource.name}
                                        </p>
                                        <p className="mt-1 text-sm font-semibold text-blue-700">
                                            {formatPrice(selectedResource.base_price)} / hour
                                        </p>
                                    </div>
                                    <p className="mt-4 text-sm leading-6 text-slate-500">
                                        Select a date, time and duration to calculate your booking total and 50% advance payment.
                                    </p>
                                </>
                            ) : (
                                <p className="mt-4 rounded-xl bg-slate-50 p-4 text-sm leading-6 text-slate-500">
                                    Your selected resource, booking duration and price breakdown will appear here.
                                </p>
                            )}
                            <button
                                type="button"
                                onClick={handleContinueBooking}
                                className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700"
                            >
                                {selectedResource ? "Continue to booking" : "Select a resource"}
                                <ArrowRight size={18} />
                            </button>
                            {bookingNotice && (
                                <p className="mt-3 text-center text-sm font-medium text-blue-600">
                                    {bookingNotice}
                                </p>
                            )}
                            <div className="mt-4 flex items-center justify-center gap-2 text-xs font-medium text-slate-400">
                                <ShieldCheck size={15} className="text-emerald-500" />
                                Secure booking experience
                            </div>
                        </div>
                    </div>
                </section>

                {/* Reviews */}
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
            </section>

            {/* Bottom CTA */}
            <section className="bg-[#071426]">
                <div className="mx-auto flex w-full flex-col items-center justify-between gap-6 px-5 py-12 text-center sm:px-8 md:flex-row md:text-left lg:px-12 2xl:px-16">
                    <div>
                        <h2 className="text-2xl font-bold text-white">
                            Make your next match happen.
                        </h2>
                        <p className="mt-2 text-sm text-slate-400">
                            Find your resource and get ready to play.
                        </p>
                    </div>

                    <Link
                        to="/"
                        className="inline-flex items-center gap-2 rounded-xl bg-blue-500 px-6 py-3.5 font-semibold text-white transition hover:bg-blue-400"
                    >
                        Explore more venues
                        <ArrowRight size={18} />
                    </Link>
                </div>
            </section>
        </div>
    );
}

export default VenueDetails;
