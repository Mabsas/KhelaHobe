import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { motion, useReducedMotion } from "motion/react";
import {
  ArrowLeft,
  ArrowRight,
  MapPin,
  Search,
  RefreshCw,
  Layers3,
  Building2,
} from "lucide-react";

import Navbar from "../components/Navbar";
import Pagination from "../components/Pagination";
import { getPublicActivities } from "../services/publicDataService";

const getActivityEmoji = (name = "") => {
  const value = name.toLowerCase();
  if (value.includes("badminton")) return "🏸";
  if (value.includes("football")) return "⚽";
  if (value.includes("cricket")) return "🏏";
  if (value.includes("basketball")) return "🏀";
  if (value.includes("gaming")) return "🎮";
  if (value.includes("table tennis")) return "🏓";
  if (value.includes("swimming")) return "🏊";
  if (value.includes("volleyball")) return "🏐";
  if (value.includes("tennis")) return "🎾";
  return "🏆";
};

const formatPrice = (price) => {
  if (price === null || price === undefined) return "Price unavailable";
  return `৳${Number(price).toLocaleString("en-BD")} / hour`;
};

function ActivityResources() {
  const { activityId } = useParams();
  const reduceMotion = useReducedMotion();
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchText, setSearchText] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(9);

  const fetchActivities = async () => {
    try {
      setLoading(true);
      setError("");
      const data = await getPublicActivities();
      setActivities(data);
    } catch (err) {
      console.error("Failed to load activity resources:", err);
      setError(
        err.response?.data?.message ||
          "Unable to load resources right now. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchActivities();
  }, [activityId]);

  const activity = useMemo(
    () => activities.find((item) => String(item.id) === String(activityId)),
    [activities, activityId]
  );

  const resources = useMemo(() => {
    const query = searchText.trim().toLowerCase();
    return (activity?.resources || []).filter((resource) => {
      if (!query) return true;
      return [
        resource.name,
        resource.description,
        resource.venue_name,
        resource.area_name,
        resource.venue_address,
      ].some((value) => value?.toLowerCase().includes(query));
    });
  }, [activity, searchText]);

  const paginatedResources = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return resources.slice(start, start + pageSize);
  }, [resources, currentPage, pageSize]);

  const totalPages = Math.max(1, Math.ceil(resources.length / pageSize));

  useEffect(() => {
    setCurrentPage(1);
  }, [searchText, activityId, pageSize]);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Navbar />

      <section className="relative isolate overflow-hidden bg-[#071426] text-white">
        <div className="absolute inset-0 -z-20 bg-[radial-gradient(circle_at_80%_15%,rgba(37,99,235,0.38),transparent_38%),radial-gradient(circle_at_10%_90%,rgba(6,182,212,0.18),transparent_35%)]" />
        <div className="mx-auto max-w-7xl px-6 py-12 lg:px-8 lg:py-16">
          <Link
            to="/activities"
            className="inline-flex items-center gap-2 text-sm font-semibold text-blue-100 transition hover:text-white"
          >
            <ArrowLeft size={16} />
            All activities
          </Link>

          {activity ? (
            <motion.div
              className="mt-8 max-w-3xl"
              initial={reduceMotion ? false : { opacity: 0, y: 20 }}
              animate={reduceMotion ? undefined : { opacity: 1, y: 0 }}
              transition={{ duration: 0.55 }}
            >
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-white/15 bg-white/10 text-4xl shadow-xl backdrop-blur">
                {getActivityEmoji(activity.name)}
              </div>
              <p className="mt-6 text-sm font-bold uppercase tracking-[0.18em] text-blue-200">
                {activity.category_name || "Explore activity"}
              </p>
              <h1 className="mt-3 text-4xl font-extrabold tracking-tight sm:text-5xl">
                {activity.name} resources
              </h1>
              <p className="mt-4 max-w-2xl text-base leading-7 text-slate-300">
                Explore every active {activity.name.toLowerCase()} resource offered by approved venues.
                Compare playing spaces and choose the one that works for you.
              </p>
              <div className="mt-7 flex flex-wrap gap-5 text-sm text-slate-300">
                <span className="inline-flex items-center gap-2">
                  <Layers3 size={17} className="text-blue-300" />
                  {activity.resource_count ?? activity.resources?.length ?? 0} resources
                </span>
                <span className="inline-flex items-center gap-2">
                  <Building2 size={17} className="text-blue-300" />
                  Across multiple venues
                </span>
              </div>
            </motion.div>
          ) : loading ? (
            <div className="mt-8 h-40 max-w-2xl animate-pulse rounded-2xl bg-white/10" />
          ) : (
            <div className="mt-8">
              <h1 className="text-3xl font-extrabold">Activity not found</h1>
              <p className="mt-2 text-slate-300">This activity may no longer be available.</p>
            </div>
          )}
        </div>
      </section>

      <main className="mx-auto max-w-7xl px-6 py-12 lg:px-8 lg:py-16">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.16em] text-blue-600">
              Find your playing space
            </p>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl">
              Available resources
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              Resources from every approved venue are listed together.
            </p>
          </div>

          <label className="relative block w-full sm:max-w-sm">
            <Search size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={searchText}
              onChange={(event) => setSearchText(event.target.value)}
              placeholder="Search resources or venues..."
              className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-11 pr-4 text-sm outline-none transition focus:border-blue-400 focus:ring-4 focus:ring-blue-100"
            />
          </label>
        </div>

        {loading ? (
          <div className="mt-8 max-h-[60vh] grid grid-cols-1 gap-6 overflow-y-auto overscroll-contain pr-2 pb-2 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((item) => (
              <div key={item} className="animate-pulse overflow-hidden rounded-2xl border border-slate-200 bg-white">
                <div className="h-52 bg-slate-200" />
                <div className="space-y-3 p-5">
                  <div className="h-5 w-2/3 rounded bg-slate-200" />
                  <div className="h-4 w-1/2 rounded bg-slate-100" />
                  <div className="h-10 rounded bg-slate-100" />
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="mt-8 rounded-2xl border border-red-200 bg-red-50 px-6 py-12 text-center">
            <p className="font-bold text-red-800">Couldn't load resources</p>
            <p className="mt-2 text-sm text-red-600">{error}</p>
            <button
              type="button"
              onClick={fetchActivities}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-red-700"
            >
              <RefreshCw size={16} />
              Try again
            </button>
          </div>
        ) : !activity ? (
          <div className="mt-8 rounded-2xl border border-slate-200 bg-white px-6 py-14 text-center">
            <h3 className="text-lg font-bold text-slate-900">Activity unavailable</h3>
            <Link to="/activities" className="mt-4 inline-flex font-semibold text-blue-600 hover:text-blue-700">
              Browse all activities
            </Link>
          </div>
        ) : resources.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-3xl">
              {getActivityEmoji(activity.name)}
            </div>
            <h3 className="mt-5 text-xl font-bold text-slate-900">
              {searchText ? "No matching resources" : "No resources available yet"}
            </h3>
            <p className="mt-2 text-sm text-slate-500">
              {searchText
                ? "Try another resource name or venue."
                : "Approved venues haven't listed an active resource for this activity yet."}
            </p>
          </div>
        ) : (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {paginatedResources.map((resource, index) => {
              const coverImage = resource.images?.[0]?.image_url;
              const venuePath = `/venues/${resource.venue_id}`;
              const bookingPath = `${venuePath}?resourceId=${encodeURIComponent(resource.id)}#available-resources`;

              return (
                <motion.article
                  key={resource.id}
                  initial={reduceMotion ? false : { opacity: 0, y: 20 }}
                  whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.12 }}
                  transition={{ duration: 0.45, delay: Math.min(index * 0.04, 0.2) }}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-xl hover:shadow-blue-900/10"
                >
                  <div className="relative h-52 overflow-hidden bg-gradient-to-br from-[#071426] to-blue-800">
                    {coverImage ? (
                      <img
                        src={coverImage}
                        alt={resource.name}
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                        loading="lazy"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-6xl">
                        {getActivityEmoji(activity.name)}
                      </div>
                    )}
                    <span className="absolute left-4 top-4 rounded-full border border-white/20 bg-slate-950/65 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur">
                      {activity.name}
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col p-5">
                    <h3 className="text-xl font-bold text-slate-950">{resource.name}</h3>
                    {resource.description && (
                      <p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-500">
                        {resource.description}
                      </p>
                    )}

                    <div className="mt-4 flex items-start gap-2 text-sm text-slate-600">
                      <MapPin size={17} className="mt-0.5 shrink-0 text-blue-600" />
                      <div className="min-w-0">
                        <p className="font-semibold text-slate-800">{resource.venue_name}</p>
                        <p className="mt-0.5 text-xs text-slate-500">
                          {[resource.area_name, resource.venue_address].filter(Boolean).join(" · ")}
                        </p>
                      </div>
                    </div>

                    <div className="mt-auto border-t border-slate-100 pt-5">
                      <p className="text-xs font-medium text-slate-400">Price</p>
                      <p className="mt-1 text-xl font-extrabold text-slate-950">
                        {formatPrice(resource.base_price)}
                      </p>

                      <div className="mt-5 grid grid-cols-2 gap-3">
                        <Link
                          to={venuePath}
                          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-3 py-3 text-sm font-bold text-slate-700 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
                        >
                          View venue
                        </Link>
                        <Link
                          to={bookingPath}
                          className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-3 py-3 text-sm font-bold text-white transition hover:bg-blue-700"
                        >
                          Book now
                          <ArrowRight size={16} />
                        </Link>
                      </div>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}

        {!loading && !error && activity && resources.length > 0 && (
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            totalItems={resources.length}
            pageSize={pageSize}
            onPageChange={setCurrentPage}
            onPageSizeChange={setPageSize}
          />
        )}

        <div className="mt-12 text-center">
          <Link to="/activities" className="inline-flex items-center gap-2 text-sm font-bold text-blue-600 transition hover:text-blue-700">
            <ArrowLeft size={16} />
            Browse other activities
          </Link>
        </div>
      </main>
    </div>
  );
}

export default ActivityResources;
