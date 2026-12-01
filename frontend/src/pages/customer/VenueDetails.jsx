
import { useEffect, useState } from "react";
import {
    Link,
    useLocation,
    useNavigate,
    useParams,
} from "react-router-dom";
import {
    ArrowLeft,
    Clock3,
    AlertCircle,
} from "lucide-react";

import Navbar from "../../components/Navbar";
import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";

import VenueHeader from "./venue-details/VenueHeader";
import VenueGallery from "./venue-details/VenueGallery";
import VenueInfo from "./venue-details/VenueInfo";
import ResourceList from "./venue-details/ResourceList";
import AvailabilityPicker from "./venue-details/AvailabilityPicker";
import BookingSummary from "./venue-details/BookingSummary";
import VenueReviews from "./venue-details/VenueReviews";
import VenueCTA from "./venue-details/VenueCTA";


const formatPrice = (price) => {
    if (price === null || price === undefined) {
        return "Price unavailable";
    }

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
    const [selectedDuration, setSelectedDuration] = useState(60);

    // Fetch venue details and reviews.
    useEffect(() => {
        let isMounted = true;

        const fetchVenueDetails = async () => {
            try {
                setLoading(true);
                setError("");

                // Reset booking and gallery state when the venue changes.
                setSelectedResourceId(null);
                setSelectedSlot(null);
                setSelectedDuration(60);
                setBookingNotice("");
                setActiveImage(0);
                setAvailability(null);
                setAvailabilityLoading(false);
                setAvailabilityError("");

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
                if (isMounted) {
                    setLoading(false);
                }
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

    // Fetch availability whenever the selected resource or date changes.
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
                        params: {
                            date: selectedDate,
                        },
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

    if (loading) {
        return <LoadingPage />;
    }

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
                        {error ||
                            "This venue could not be found or is no longer available."}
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
        setSelectedDuration(60);
        setBookingNotice("");
    };
    const handleContinueBooking = () => {
        if (!selectedResource) {
            document
                .getElementById("available-resources")
                ?.scrollIntoView({
                    behavior: "smooth",
                    block: "center",
                });

            setBookingNotice("Please select a resource first.");
            return;
        }

        if (!user) {
            navigate("/login", {
                state: {
                    from: routerLocation,
                },
            });
            return;
        }

        if (user.role !== "CUSTOMER") {
            setBookingNotice("Only customer accounts can make bookings.");
            return;
        }

        document
            .getElementById("booking-workspace")
            ?.scrollIntoView({
                behavior: "smooth",
                block: "start",
            });

        setBookingNotice("Resource selected successfully.");
    };

    return (
        <div className="kh-page-bg min-h-screen w-full overflow-x-hidden text-slate-900">
            <Navbar />

            {/* Breadcrumb */}
            <div className="bg-white/75 backdrop-blur-xl">
                <div className="mx-auto w-full px-5 py-5 sm:px-8 lg:px-12 2xl:px-16">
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
            <VenueHeader
                venue={venue}
                location={location}
                averageRating={averageRating}
                totalReviews={totalReviews}
            />

            {/* Image gallery */}
            <VenueGallery
                venue={venue}
                venueImages={venueImages}
                currentImage={currentImage}
                activeImage={activeImage}
                changeImage={changeImage}
                setActiveImage={setActiveImage}
            />

            {/* Main content */}
            <section className="mx-auto w-full space-y-12 px-5 py-12 sm:px-8 lg:px-12 2xl:px-16">
                {/* Venue information cards */}
                <VenueInfo
                    venue={venue}
                    location={location}
                />

                {/* Resources */}
                <ResourceList
                    venue={venue}
                    resources={resources}
                    selectedResourceId={selectedResourceId}
                    handleSelectResource={handleSelectResource}
                />

                {/* Full-width booking workspace */}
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
                                <span className="text-blue-600">
                                    Selected resource:{" "}
                                </span>

                                <strong className="text-slate-900">
                                    {selectedResource.name}
                                </strong>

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
                        <AvailabilityPicker
                            selectedResource={selectedResource}
                            user={user}
                            navigate={navigate}
                            routerLocation={routerLocation}
                            selectedDate={selectedDate}
                            setSelectedDate={setSelectedDate}
                            getBangladeshDate={getBangladeshDate}
                            availability={availability}
                            addDaysToDate={addDaysToDate}
                            availabilityLoading={availabilityLoading}
                            availabilityError={availabilityError}
                            selectedSlot={selectedSlot}
                            setSelectedSlot={setSelectedSlot}
                            formatTime={formatTime}
                            selectedDuration={selectedDuration}
                            setSelectedDuration={setSelectedDuration}
                        />

                        <BookingSummary
                            selectedResource={selectedResource}
                            selectedDate={selectedDate}
                            selectedSlot={selectedSlot}
                            selectedDuration={selectedDuration}
                            formatPrice={formatPrice}
                            formatTime={formatTime}
                            handleContinueBooking={handleContinueBooking}
                            bookingNotice={bookingNotice}
                        />
                    </div>
                </section>

                {/* Reviews */}
                <VenueReviews
                    reviewList={reviewList}
                    totalReviews={totalReviews}
                    averageRating={averageRating}
                    formatDate={formatDate}
                />
            </section>

            {/* Bottom CTA */}
            <VenueCTA />
        </div>
    );
}

export default VenueDetails;
