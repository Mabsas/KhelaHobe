
import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Link, useSearchParams } from "react-router-dom";
import {
  Search,
  MapPin,
  Building2,
  SlidersHorizontal,
  ArrowRight,
  ChevronRight,
  RefreshCw,
  Users,
  CalendarCheck,
  Clock3,
  ShieldCheck,
  LayoutDashboard,
} from "lucide-react";

import Navbar from "../../components/Navbar";
import LocationSelector from "../../components/LocationSelector";
import Pagination from "../../components/Pagination";
import api from "../../services/api";
import { getPublicActivities } from "../../services/publicDataService";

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

  return `৳${Number(price).toLocaleString("en-BD")} / hour`;
};

function Venues({ portalMode = false }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const reduceMotion = useReducedMotion();
  const [activities, setActivities] = useState([]);
  const [venues, setVenues] = useState([]);

  const [selectedActivityId, setSelectedActivityId] = useState(
    searchParams.get("activityId") || ""
  );
  const [selectedLocation, setSelectedLocation] = useState({
    divisionId: "",
    districtId: "",
    areaId: "",
  });

  const [searchText, setSearchText] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(9);

  useEffect(() => {
    setSelectedActivityId(searchParams.get("activityId") || "");
  }, [searchParams]);

  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        setLoading(true);
        setError("");

        const initialVenueParams = {};
        const activityIdFromUrl = searchParams.get("activityId");

        if (activityIdFromUrl) {
          initialVenueParams.activityId = activityIdFromUrl;
        }

        const [activityData, venueResponse] = await Promise.all([
          getPublicActivities(),
          api.get("/public/venues", { params: initialVenueParams }),
        ]);

        setActivities(activityData);
        setVenues(venueResponse.data.data || []);
      } catch (err) {
        console.error("Failed to load venue discovery:", err);

        setError(
          err.response?.data?.message ||
          "Unable to load venues. Please try again."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchInitialData();
  }, []);

  const handleSearch = async (event) => {
    event.preventDefault();

    try {
      setLoading(true);
      setError("");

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
      setCurrentPage(1);
    } catch (err) {
      console.error("Venue search failed:", err);

      setVenues([]);
      setError(
        err.response?.data?.message ||
        "Unable to search venues. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async () => {
    setSelectedActivityId("");
    setSearchParams({});
    setSelectedLocation({
      divisionId: "",
      districtId: "",
      areaId: "",
    });
    setSearchText("");
    setCurrentPage(1);

    try {
      setLoading(true);
      setError("");

      const response = await api.get("/public/venues");
      setVenues(response.data.data || []);
    } catch (err) {
      setError("Unable to reload venues.");
    } finally {
      setLoading(false);
    }
  };

  const totalPages = Math.max(1, Math.ceil(venues.length / pageSize));
  const paginatedVenues = venues.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  useEffect(() => {
    if (currentPage > totalPages) setCurrentPage(totalPages);
  }, [currentPage, totalPages]);

  return (
    <div className="min-h-screen bg-white text-slate-900">
      {!portalMode && <Navbar />}

      {/* Page heading */}
      <section className={portalMode ? "border-b border-slate-100 bg-slate-50/70" : "relative isolate overflow-hidden bg-[#071a33] text-white"}>
        {!portalMode && <>
          <div className="absolute inset-0 -z-20 kh-sports-image bg-cover bg-center opacity-40" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1526232761682-d26e03ac148e?auto=format&fit=crop&w=2000&q=85')" }} />
          <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#06172d]/95 via-[#08234a]/90 to-[#071a33]/65" />
          <div className="absolute -right-32 -top-32 -z-10 h-96 w-96 rounded-full bg-blue-500/25 blur-[110px]" />
          <div className="absolute -bottom-44 left-1/3 -z-10 h-96 w-96 rounded-full bg-cyan-400/15 blur-[110px]" />
        </>}
        <div className={`w-full px-4 sm:px-6 lg:px-10 ${portalMode ? "py-8" : "mx-auto max-w-7xl py-12 lg:px-8"
          }`}>
          <motion.div initial={reduceMotion || portalMode ? false : { opacity: 0, y: 12 }} animate={reduceMotion || portalMode ? undefined : { opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className={"flex flex-wrap items-center gap-2 text-sm " + (portalMode ? "text-slate-400" : "text-blue-100/70")}>
            <Link
              to={portalMode ? "/customer/dashboard" : "/"}
              className="transition hover:text-blue-600"
            >
              {portalMode ? "Dashboard" : "Home"}
            </Link>
            <ChevronRight size={15} />
            <span className={portalMode ? "font-semibold text-slate-700" : "font-semibold text-white"}>Explore venues</span>
          </motion.div>

          <motion.div initial={reduceMotion || portalMode ? false : { opacity: 0, y: 24 }} animate={reduceMotion || portalMode ? undefined : { opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.08 }} className="mt-5 max-w-2xl sm:mt-7">
            <p className={"text-sm font-bold uppercase tracking-widest " + (portalMode ? "text-blue-600" : "text-blue-200")}>
              Discover your next game
            </p>

            <h1 className={"mt-3 text-3xl font-extrabold tracking-tight sm:text-5xl " + (portalMode ? "text-slate-950" : "text-white")}>
              Find your perfect
              <span className={portalMode ? "text-blue-600" : "block bg-gradient-to-r from-sky-300 to-cyan-200 bg-clip-text text-transparent"}> playing space.</span>
            </h1>

            <p className={"mt-4 text-base leading-7 " + (portalMode ? "text-slate-500" : "text-slate-200")}>
              Explore approved sports and gaming venues across Bangladesh.
              Find the right place, check its resources, and get ready to play.
            </p>
          </motion.div>

          <motion.div initial={reduceMotion || portalMode ? false : { opacity: 0, y: 18 }} animate={reduceMotion || portalMode ? undefined : { opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.2 }} className="mt-6 flex flex-wrap gap-x-7 gap-y-4 sm:mt-8 sm:gap-8">
            <div>
              <p className={"text-2xl font-extrabold " + (portalMode ? "text-slate-900" : "text-white")}>
                {loading ? "..." : venues.length}
              </p>
              <p className={"mt-1 text-xs " + (portalMode ? "text-slate-500" : "text-blue-100/70")}>Venues found</p>
            </div>

            <div>
              <p className={"text-2xl font-extrabold " + (portalMode ? "text-slate-900" : "text-white")}>
                {activities.length || "..."}
              </p>
              <p className={"mt-1 text-xs " + (portalMode ? "text-slate-500" : "text-blue-100/70")}>Activities</p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* How KhelaHobe works — customer and owner journeys */}
      {!portalMode && (
        <section className="relative overflow-hidden bg-[#f5f8fc] py-16 sm:py-20">
          <div className="pointer-events-none absolute -right-28 top-0 h-80 w-80 rounded-full bg-blue-200/40 blur-[100px]" />
          <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <motion.div initial={reduceMotion ? false : { opacity: 0, y: 20 }} whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.55 }} className="mx-auto max-w-2xl text-center">
              <p className="text-xs font-black uppercase tracking-[0.22em] text-blue-600">One platform, two journeys</p>
              <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">From finding a venue to hosting the game.</h2>
              <p className="mt-4 text-sm leading-7 text-slate-500 sm:text-base">Whether you want to book a playing space or bring your venue online, KhelaHobe keeps the process clear.</p>
            </motion.div>
            <div className="mt-12 grid gap-6 lg:grid-cols-2">
              <motion.div initial={reduceMotion ? false : { opacity: 0, y: 24 }} whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.55 }} className="overflow-hidden rounded-[2rem] border border-white bg-white shadow-xl shadow-blue-950/5">
                <div className="relative flex h-36 items-center justify-between overflow-hidden bg-gradient-to-br from-[#071a33] via-[#10366b] to-blue-600 px-7 text-white">
                  <div className="pointer-events-none absolute -right-8 -top-20 h-64 w-64 rounded-full border border-white/10" />
                  <div className="pointer-events-none absolute -right-1 -top-14 h-48 w-48 rounded-full border border-white/10" />
                  <div className="pointer-events-none absolute bottom-0 right-24 h-24 w-24 rounded-full bg-cyan-300/20 blur-2xl" />
                  <div className="relative z-10">
                    <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-blue-200">For customers</p>
                    <h3 className="mt-2 text-2xl font-extrabold">Book your next game</h3>
                    <p className="mt-1 text-xs text-blue-100/80">Discover. Choose. Play.</p>
                  </div>
                  <div className="relative mr-3 flex h-20 w-20 shrink-0 items-center justify-center rounded-[1.6rem] border border-white/20 bg-white/10 shadow-xl shadow-blue-950/20 backdrop-blur-xl">
                    <Users size={35} strokeWidth={1.7} className="text-cyan-100" />
                    <span className="absolute -bottom-2 -right-2 flex h-8 w-8 items-center justify-center rounded-xl border border-blue-300/30 bg-blue-500 text-white shadow-lg"><CalendarCheck size={16}/></span>
                  </div>
                </div>
                <div className="grid gap-4 p-6 sm:grid-cols-2">
                  {[
                    ["01", "Discover", "Search venues by activity and location."],
                    ["02", "Choose", "Open a venue and explore its resources."],
                    ["03", "Check", "Select a date and view available time slots."],
                    ["04", "Request", "Submit your booking and payment details."],
                  ].map(([number, title, description]) => <div key={number} className="flex gap-3"><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-xs font-black text-blue-700">{number}</span><div><h4 className="text-sm font-bold text-slate-900">{title}</h4><p className="mt-1 text-xs leading-5 text-slate-500">{description}</p></div></div>)}
                </div>
                <div className="px-6 pb-6"><Link to="/register" className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-blue-700">Start exploring <ArrowRight size={16} /></Link></div>
              </motion.div>
              <motion.div initial={reduceMotion ? false : { opacity: 0, y: 24 }} whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.55, delay: 0.1 }} className="overflow-hidden rounded-[2rem] border border-white bg-white shadow-xl shadow-blue-950/5">
                <div className="relative flex h-36 items-center justify-between overflow-hidden bg-gradient-to-br from-[#062b38] via-[#07566a] to-cyan-600 px-7 text-white">
                  <div className="pointer-events-none absolute -right-8 -top-20 h-64 w-64 rounded-full border border-white/10" />
                  <div className="pointer-events-none absolute -right-1 -top-14 h-48 w-48 rounded-full border border-white/10" />
                  <div className="pointer-events-none absolute bottom-0 right-24 h-24 w-24 rounded-full bg-emerald-300/20 blur-2xl" />
                  <div className="relative z-10">
                    <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-cyan-100">For venue owners</p>
                    <h3 className="mt-2 text-2xl font-extrabold">Bring your venue online</h3>
                    <p className="mt-1 text-xs text-cyan-50/80">Create. Organize. Manage.</p>
                  </div>
                  <div className="relative mr-3 flex h-20 w-20 shrink-0 items-center justify-center rounded-[1.6rem] border border-white/20 bg-white/10 shadow-xl shadow-cyan-950/20 backdrop-blur-xl">
                    <Building2 size={35} strokeWidth={1.7} className="text-cyan-100" />
                    <span className="absolute -bottom-2 -right-2 flex h-8 w-8 items-center justify-center rounded-xl border border-cyan-300/30 bg-cyan-500 text-white shadow-lg"><LayoutDashboard size={16}/></span>
                  </div>
                </div>
                <div className="grid gap-4 p-6 sm:grid-cols-2">
                  {[
                    ["01", "Create account", "Create or access your venue-owner account."],
                    ["02", "Add venue", "Submit venue details, location and activity."],
                    ["03", "Set up", "After approval, add resources and operating hours."],
                    ["04", "Manage", "Handle availability, booking requests and payments."],
                  ].map(([number, title, description]) => <div key={number} className="flex gap-3"><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-cyan-50 text-xs font-black text-cyan-700">{number}</span><div><h4 className="text-sm font-bold text-slate-900">{title}</h4><p className="mt-1 text-xs leading-5 text-slate-500">{description}</p></div></div>)}
                </div>
                <div className="px-6 pb-6"><Link to="/register" className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-slate-700 transition hover:border-blue-300 hover:text-blue-700">Become a venue partner <ArrowRight size={16} /></Link></div>
              </motion.div>
            </div>
          </div>
        </section>
      )}

      {/* Search and filters */}
      <section className={`w-full px-4 pt-6 sm:px-6 sm:pt-8 lg:px-10 ${portalMode ? "" : "mx-auto max-w-7xl lg:px-8"
        }`}>
        <motion.form onSubmit={handleSearch} initial={reduceMotion ? false : { opacity: 0, y: 22 }} whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.15 }} transition={{ duration: 0.6 }} className={"rounded-3xl border p-4 shadow-xl sm:p-7 " + (portalMode ? "border-slate-200 bg-white shadow-slate-200/50" : "border-white/70 bg-white/85 shadow-blue-950/10 backdrop-blur-2xl")}>
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-blue-50 p-2.5 text-blue-600">
                <SlidersHorizontal size={20} />
              </div>

              <div>
                <h2 className="font-bold text-slate-900">
                  Find a venue
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Narrow down your search using filters.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleReset}
              className="flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-blue-600"
            >
              <RefreshCw size={15} />
              Reset filters
            </button>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <div className="rounded-xl border border-slate-200 p-4">
              <label
                htmlFor="activity"
                className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-500"
              >
                Activity
              </label>

              <select
                id="activity"
                value={selectedActivityId}
                onChange={(event) =>
                  setSelectedActivityId(event.target.value)
                }
                className="w-full bg-transparent text-sm font-medium text-slate-800 outline-none"
              >
                <option value="">All activities</option>

                {activities.map((activity) => (
                  <option key={activity.id} value={activity.id}>
                    {activity.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="rounded-xl border border-slate-200 p-4">
              <label
                htmlFor="venue-search"
                className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500"
              >
                <Search size={14} />
                Venue name or address
              </label>

              <input
                id="venue-search"
                type="text"
                value={searchText}
                onChange={(event) => setSearchText(event.target.value)}
                placeholder="Search by venue name or address..."
                className="w-full bg-transparent text-sm outline-none placeholder:text-slate-400"
              />
            </div>
          </div>

          <div className="mt-5">
            <p className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-500">
              Location
            </p>

            <LocationSelector onChange={setSelectedLocation} />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-4 font-bold text-white shadow-lg shadow-blue-600/15 transition hover:bg-blue-700 disabled:opacity-60"
          >
            <Search size={19} />
            {loading ? "Searching..." : "Search venues"}
          </button>
        </motion.form>
      </section>

      {/* Venue listing */}
      <section className={`w-full px-4 py-8 sm:px-6 sm:py-10 lg:px-10 ${portalMode ? "" : "mx-auto max-w-7xl lg:px-8"
        }`}>
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-bold uppercase tracking-widest text-blue-600">
              Explore KhelaHobe
            </p>

            <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl">
              Available venues
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              {loading
                ? "Loading venues..."
                : `${venues.length} ${venues.length === 1 ? "venue" : "venues"} available`}
            </p>
          </div>
        </div>

        {loading ? (
          <div className="max-h-[60vh] grid grid-cols-1 gap-6 overflow-y-auto overscroll-contain pr-2 pb-2 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="animate-pulse overflow-hidden rounded-2xl border border-slate-200"
              >
                <div className="h-52 bg-slate-200" />
                <div className="space-y-3 p-5">
                  <div className="h-5 w-2/3 rounded bg-slate-200" />
                  <div className="h-3 w-1/2 rounded bg-slate-100" />
                  <div className="h-10 rounded bg-slate-100" />
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-red-200 bg-red-50 px-6 py-12 text-center">
            <Building2 size={32} className="mx-auto text-red-500" />
            <h3 className="mt-4 font-bold text-red-800">
              Unable to load venues
            </h3>
            <p className="mt-2 text-sm text-red-600">{error}</p>

            <button
              onClick={handleReset}
              className="mt-5 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-700"
            >
              Try again
            </button>
          </div>
        ) : venues.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-slate-50 px-6 py-16 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
              <Building2 size={30} />
            </div>

            <h3 className="mt-5 text-xl font-bold text-slate-900">
              No venues found
            </h3>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
              We couldn't find any approved venues matching your filters.
              Try another activity or location.
            </p>

            <button
              onClick={handleReset}
              className="mt-6 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-blue-700"
            >
              Show all venues
            </button>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
            {paginatedVenues.map((venue, index) => (
              <motion.article key={venue.id} initial={reduceMotion ? false : { opacity: 0, y: 24 }} whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.12 }} transition={{ duration: 0.55, delay: Math.min(index * 0.06, 0.24) }} whileHover={reduceMotion ? undefined : { y: -7 }} className="group overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-sm transition duration-300 hover:border-blue-200 hover:shadow-2xl hover:shadow-blue-900/10"
              >
                <div className="relative h-44 overflow-hidden bg-gradient-to-br sm:h-56 from-[#071426] via-blue-800 to-blue-500">
                  {venue.primary_image ? (
                    <img
                      src={venue.primary_image}
                      alt={venue.name}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full flex-col items-center justify-center text-white">
                      <span className="text-6xl">
                        {getActivityEmoji(venue.activities?.[0]?.name || venue.activity_name)}
                      </span>
                      <span className="mt-3 text-sm font-semibold text-blue-100">
                        {venue.activity_names || venue.activities?.map((activity) => activity.name).join(", ") || venue.activity_name}
                      </span>
                    </div>
                  )}

                  <span className="absolute left-4 top-4 rounded-full border border-white/20 bg-slate-950/60 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-md">
                    {venue.activity_names || venue.activities?.map((activity) => activity.name).join(", ") || venue.activity_name}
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
                      {[
                        venue.area_name,
                        venue.district_name,
                        venue.division_name,
                      ]
                        .filter(Boolean)
                        .join(", ") || venue.full_address}
                    </span>
                  </div>

                  <p className="mt-3 line-clamp-2 min-h-10 text-sm leading-5 text-slate-500">
                    {venue.description ||
                      venue.full_address ||
                      "Explore this venue on KhelaHobe."}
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
                        {venue.resource_count ?? 0}
                      </p>
                      <p className="text-xs text-slate-400">
                        Active resources
                      </p>
                    </div>
                  </div>

                  <Link
                    to={
                      portalMode
                        ? `/customer/venues/${venue.id}`
                        : `/venues/${venue.id}`
                    }
                    className="mt-5 flex items-center justify-between rounded-xl bg-blue-50 px-4 py-3.5 text-sm font-bold text-blue-700 transition hover:bg-blue-600 hover:text-white"
                  >
                    View venue details
                    <ArrowRight size={18} />
                  </Link>
                </div>
              </motion.article>
            ))}
          </div>
        )}

        {!loading && !error && venues.length > 0 && (
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            totalItems={venues.length}
            pageSize={pageSize}
            onPageChange={setCurrentPage}
            onPageSizeChange={(size) => {
              setPageSize(size);
              setCurrentPage(1);
            }}
          />
        )}

      </section>

      {/* Bottom CTA */}
      <section className="bg-[#071426]">
        <div className={`flex w-full flex-col items-center justify-between gap-5 px-6 py-12 text-center md:flex-row md:text-left lg:px-10 ${portalMode ? "" : "mx-auto max-w-7xl lg:px-8"
          }`}>
          <div>
            <h2 className="text-2xl font-bold text-white">
              Your next game is waiting.
            </h2>
            <p className="mt-2 text-sm text-slate-400">
              Discover a venue and make your next match happen.
            </p>
          </div>

          <Link
            to={portalMode ? "/customer/dashboard" : "/"}
            className="inline-flex items-center gap-2 rounded-xl bg-blue-500 px-6 py-3.5 font-semibold text-white transition hover:bg-blue-400"
          >
            {portalMode ? "Back to dashboard" : "Back to home"}
            <ArrowRight size={18} />
          </Link>
        </div>
      </section>
    </div>
  );
}

export default Venues;
