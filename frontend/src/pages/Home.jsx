
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import api from "../services/api";
import LocationSelector from "../components/LocationSelector";

import {
  ArrowRight,
  MapPin,
  Search,
  Trophy,
  ShieldCheck,
  Zap,
  SlidersHorizontal,
  Building2,
  ChevronRight,
} from "lucide-react";

// Choose an icon based on the activity name.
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

  return `৳${Number(price).toLocaleString("en-BD")} / hour`;
};

function Home() {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedActivityId, setSelectedActivityId] = useState("");
  const [selectedLocation, setSelectedLocation] = useState({
    divisionId: "",
    districtId: "",
    areaId: "",
  });
  const [searchText, setSearchText] = useState("");

  const [venues, setVenues] = useState([]);
  const [venueLoading, setVenueLoading] = useState(false);
  const [venueError, setVenueError] = useState("");
  const [hasSearched, setHasSearched] = useState(false);

  useEffect(() => {
    const fetchActivities = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get("/activities");
        setActivities(response.data.activities || []);
      } catch (err) {
        console.error("Failed to fetch activities:", err);
        setError(
          err.response?.data?.message ||
            "Unable to load activities. Please try again."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchActivities();
  }, []);

  const handleVenueSearch = async (event) => {
    event.preventDefault();

    try {
      setVenueLoading(true);
      setVenueError("");
      setHasSearched(true);

      const params = {};

      if (selectedActivityId) {
        params.activityId = selectedActivityId;
      }

      if (selectedLocation.divisionId) {
        params.divisionId = selectedLocation.divisionId;
      }

      if (selectedLocation.districtId) {
        params.districtId = selectedLocation.districtId;
      }

      if (selectedLocation.areaId) {
        params.areaId = selectedLocation.areaId;
      }

      if (searchText.trim()) {
        params.search = searchText.trim();
      }

      const response = await api.get("/public/venues", { params });

      setVenues(response.data.data || []);
    } catch (err) {
      console.error("Failed to search venues:", err);

      setVenues([]);
      setVenueError(
        err.response?.data?.message ||
          "Unable to find venues right now. Please try again."
      );
    } finally {
      setVenueLoading(false);
    }
  };

  const selectActivityAndExplore = (activityId) => {
    setSelectedActivityId(String(activityId));

    document
      .getElementById("venue-search")
      ?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  return (
    <div className="kh-page-bg min-h-screen text-slate-900">
      <Navbar />

      {/* Hero */}
      <section className="relative overflow-hidden bg-[#071426]">
        <div className="absolute -right-32 -top-32 h-[500px] w-[500px] rounded-full bg-blue-600/20 blur-[120px]" />
        <div className="absolute -bottom-40 -left-20 h-[400px] w-[400px] rounded-full bg-cyan-500/10 blur-[100px]" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-6 py-20 lg:grid-cols-2 lg:px-8 lg:py-28">
          <div>
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-blue-400/20 bg-blue-400/10 px-4 py-2 text-sm font-medium text-blue-300">
              <Zap size={15} />
              Bangladesh's sports venue marketplace
            </div>

            <h1 className="max-w-2xl text-5xl font-extrabold leading-[1.12] tracking-tight text-white sm:text-6xl lg:text-7xl">
              Your game.
              <br />
              Your place.
              <br />
              <span className="text-blue-400">Your moment.</span>
            </h1>

            <p className="mt-7 max-w-lg text-lg leading-8 text-slate-300">
              Discover and book sports venues around you. Find your perfect
              court, field, or gaming space — and get in the game.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-4">
              <a
                href="#explore"
                className="inline-flex items-center gap-2 rounded-xl bg-blue-500 px-6 py-3.5 font-semibold text-white shadow-lg shadow-blue-500/25 transition hover:-translate-y-0.5 hover:bg-blue-400"
              >
                Explore venues <ArrowRight size={18} />
              </a>

              <div className="flex items-center gap-2 text-sm text-slate-400">
                <ShieldCheck size={18} className="text-emerald-400" />
                Easy and secure booking
              </div>
            </div>

            <div className="mt-12 flex flex-wrap gap-10 border-t border-white/10 pt-8">
              <div>
                <p className="text-3xl font-bold text-white">
                  {loading ? "..." : activities.length}
                </p>
                <p className="mt-1 text-sm text-slate-400">
                  Available activities
                </p>
              </div>

              <div>
                <p className="text-3xl font-bold text-white">24/7</p>
                <p className="mt-1 text-sm text-slate-400">
                  Explore anytime
                </p>
              </div>
            </div>
          </div>

          {/* Hero visual */}
          <div className="relative mx-auto w-full max-w-xl">
            <div className="absolute -inset-4 rounded-[2rem] bg-blue-500/20 blur-2xl" />

            <div className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-gradient-to-br from-slate-800 to-slate-950 p-3 shadow-2xl">
              <div className="relative flex min-h-[420px] flex-col justify-between overflow-hidden rounded-[1.5rem] bg-gradient-to-br from-blue-600 via-blue-800 to-[#071426] p-7 sm:p-9">
                <div className="absolute -right-16 -top-16 h-72 w-72 rounded-full border-[35px] border-white/10" />
                <div className="absolute -bottom-24 -left-20 h-72 w-72 rounded-full border-[35px] border-white/10" />

                <div className="relative">
                  <span className="rounded-full bg-white/15 px-3 py-1.5 text-xs font-semibold uppercase tracking-widest text-blue-100">
                    Find your next game
                  </span>

                  <h2 className="mt-6 max-w-sm text-4xl font-bold leading-tight text-white sm:text-5xl">
                    Make time for the game.
                  </h2>
                </div>

                <div className="relative mt-12 grid grid-cols-2 gap-3">
                  {loading ? (
                    <div className="col-span-2 rounded-2xl border border-white/15 bg-white/10 p-6 text-center text-sm text-blue-100">
                      Loading activities...
                    </div>
                  ) : activities.length > 0 ? (
                    activities.slice(0, 4).map((activity) => (
                      <div
                        key={activity.id}
                        className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-md"
                      >
                        <span className="text-3xl">
                          {getActivityEmoji(activity.name)}
                        </span>

                        <p className="mt-3 font-semibold text-white">
                          {activity.name}
                        </p>

                        <p className="mt-1 text-xs text-blue-100/70">
                          {activity.category_name}
                        </p>
                      </div>
                    ))
                  ) : (
                    <div className="col-span-2 rounded-2xl border border-white/15 bg-white/10 p-6 text-center text-sm text-blue-100">
                      {error
                        ? "Activities are temporarily unavailable."
                        : "No activities available yet."}
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="absolute -bottom-6 -left-5 hidden items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xl sm:flex">
              <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
                <Trophy size={22} />
              </div>

              <div>
                <p className="text-sm font-bold text-slate-900">Game on!</p>
                <p className="text-xs text-slate-500">
                  Your next match starts here
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Venue Search */}
      <section
        id="venue-search"
        className="relative z-10 mx-auto mt-10 max-w-7xl px-6 pb-4 lg:px-8"
      >
        <form
          onSubmit={handleVenueSearch}
          className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xl shadow-slate-200/60 sm:p-7"
        >
          <div className="mb-5">
            <div className="flex items-center gap-2">
              <SlidersHorizontal size={19} className="text-blue-600" />
              <h2 className="text-xl font-bold text-slate-900">
                Find your playing space
              </h2>
            </div>

            <p className="mt-1 text-sm text-slate-500">
              Choose your activity and location to discover venues.
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-6">
            {/* Activity */}
            <div className="rounded-xl border border-slate-200 p-3.5 lg:col-span-2">
              <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-500">
                Activity
              </label>

              <select
                value={selectedActivityId}
                onChange={(event) =>
                  setSelectedActivityId(event.target.value)
                }
                disabled={loading || activities.length === 0}
                className="w-full bg-transparent text-sm font-medium text-slate-800 outline-none disabled:cursor-not-allowed disabled:opacity-50"
              >
                <option value="">Any activity</option>

                {activities.map((activity) => (
                  <option key={activity.id} value={activity.id}>
                    {activity.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Location */}
            <div className="lg:col-span-4">
              <LocationSelector onChange={setSelectedLocation} />
            </div>

            {/* Search text */}
            <div className="rounded-xl border border-slate-200 p-3.5 md:col-span-2 lg:col-span-4">
              <label className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <Search size={14} />
                Venue name or address
              </label>

              <input
                type="text"
                value={searchText}
                onChange={(event) => setSearchText(event.target.value)}
                placeholder="e.g. Sports Arena, Dhanmondi..."
                className="w-full bg-transparent text-sm font-medium text-slate-800 outline-none placeholder:font-normal placeholder:text-slate-400"
              />
            </div>

            {/* Search button */}
            <button
              type="submit"
              disabled={venueLoading}
              className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-4 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60 md:col-span-2 lg:col-span-2"
            >
              {venueLoading ? (
                <>
                  <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                  Searching...
                </>
              ) : (
                <>
                  <Search size={19} />
                  Search venues
                </>
              )}
            </button>
          </div>
        </form>
      </section>

      {/* Venue Search Results */}
      {hasSearched && (
        <section
          id="venue-results"
          className="mx-auto max-w-7xl px-6 pt-12 lg:px-8"
        >
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-sm font-bold uppercase tracking-widest text-blue-600">
                Venue discovery
              </p>

              <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
                {venueLoading ? "Finding venues..." : "Venues for your game"}
              </h2>

              {!venueLoading && !venueError && (
                <p className="mt-2 text-sm text-slate-500">
                  {venues.length} {venues.length === 1 ? "venue" : "venues"}{" "}
                  found
                </p>
              )}
            </div>
          </div>

          {venueLoading ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="animate-pulse overflow-hidden rounded-2xl border border-slate-200"
                >
                  <div className="h-52 bg-slate-200" />
                  <div className="space-y-3 p-5">
                    <div className="h-4 w-2/3 rounded bg-slate-200" />
                    <div className="h-3 w-1/2 rounded bg-slate-100" />
                    <div className="h-8 w-full rounded bg-slate-100" />
                  </div>
                </div>
              ))}
            </div>
          ) : venueError ? (
            <div className="rounded-2xl border border-red-200 bg-red-50 px-6 py-10 text-center">
              <p className="font-semibold text-red-700">
                Couldn't load venues
              </p>
              <p className="mt-2 text-sm text-red-600">{venueError}</p>
            </div>
          ) : venues.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-slate-50 px-6 py-14 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                <Building2 size={30} />
              </div>

              <h3 className="mt-5 text-xl font-bold text-slate-900">
                No venues found
              </h3>

              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
                We couldn't find any approved venues matching your search.
                Try changing your activity or location.
              </p>
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {venues.map((venue) => (
                <article
                  key={venue.id}
                  className="group overflow-hidden rounded-2xl border border-slate-200 bg-white transition duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-xl hover:shadow-blue-100/50"
                >
                  <div className="relative h-52 overflow-hidden bg-gradient-to-br from-[#0b2342] via-blue-800 to-blue-500">
                    {venue.primary_image ? (
                      <img
                        src={venue.primary_image}
                        alt={venue.name}
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full flex-col items-center justify-center text-white">
                        <span className="text-6xl">
                          {getActivityEmoji(venue.activity_name)}
                        </span>
                        <span className="mt-3 text-sm font-medium text-blue-100">
                          {venue.activity_name}
                        </span>
                      </div>
                    )}

                    <span className="absolute left-4 top-4 rounded-full border border-white/20 bg-slate-950/60 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-md">
                      {venue.activity_name}
                    </span>
                  </div>

                  <div className="p-5">
                    <h3 className="text-xl font-bold text-slate-900 transition group-hover:text-blue-600">
                      {venue.name}
                    </h3>

                    <div className="mt-3 flex items-start gap-2 text-sm text-slate-500">
                      <MapPin
                        size={17}
                        className="mt-0.5 shrink-0 text-blue-600"
                      />
                      <span>
                        {[venue.area_name, venue.district_name, venue.division_name]
                          .filter(Boolean)
                          .join(", ")}
                      </span>
                    </div>

                    <p className="mt-3 line-clamp-2 min-h-10 text-sm leading-5 text-slate-500">
                      {venue.description || venue.full_address}
                    </p>

                    <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                      <div>
                        <p className="text-xs text-slate-400">
                          Starting price
                        </p>
                        <p className="mt-1 font-bold text-slate-900">
                          {formatPrice(venue.starting_price)}
                        </p>
                      </div>

                      <div className="text-right">
                        <p className="text-lg font-bold text-slate-900">
                          {venue.resource_count}
                        </p>
                        <p className="text-xs text-slate-400">
                          Active resources
                        </p>
                      </div>
                    </div>

                    <Link
                      to={`/venues/${venue.id}`}
                      className="mt-5 flex items-center justify-between rounded-xl bg-blue-50 px-4 py-3 text-sm font-semibold text-blue-700 transition hover:bg-blue-600 hover:text-white"
                    >
                      <span>View venue details</span>
                      <ChevronRight size={18} />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Activities */}
      <section
        id="activities"
        className="mx-auto max-w-7xl px-6 py-20 lg:px-8"
      >
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-bold uppercase tracking-widest text-blue-600">
              Explore activities
            </p>

            <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              What do you want to play?
            </h2>

            <p className="mt-3 text-slate-500">
              Find a place that matches your game.
            </p>
          </div>
          <Link
            to="/activities"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-5 py-3 text-sm font-bold text-slate-700 transition hover:border-blue-200 hover:text-blue-600"
          >
            View all activities
            <ArrowRight size={17} />
          </Link>
        </div>

        <div className="mt-10">
          {loading ? (
            <div className="rounded-2xl border border-slate-200 py-12 text-center text-slate-500">
              Loading activities...
            </div>
          ) : error ? (
            <div className="rounded-2xl border border-red-200 bg-red-50 px-6 py-10 text-center">
              <p className="font-semibold text-red-700">
                Couldn't load activities
              </p>

              <p className="mt-2 text-sm text-red-600">{error}</p>

              <button
                onClick={() => window.location.reload()}
                className="mt-5 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
              >
                Try again
              </button>
            </div>
          ) : activities.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 py-12 text-center text-slate-500">
              No activities are currently available.
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {activities.map((activity) => (
                <button
                  key={activity.id}
                  type="button"
                  onClick={() => selectActivityAndExplore(activity.id)}
                  className="group rounded-2xl border border-slate-200 bg-white p-6 text-left transition duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-xl hover:shadow-blue-100/50"
                >
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-4xl transition group-hover:bg-blue-100">
                    {getActivityEmoji(activity.name)}
                  </div>

                  <h3 className="mt-6 text-xl font-bold text-slate-900">
                    {activity.name}
                  </h3>

                  <p className="mt-2 text-sm text-slate-500">
                    {activity.category_name}
                  </p>

                  <div className="mt-5 flex items-center justify-between">
                    <span className="text-xs font-medium text-slate-400">
                      Find venues
                    </span>

                    <ArrowRight
                      size={18}
                      className="text-blue-600 transition group-hover:translate-x-1"
                    />
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

export default Home;
