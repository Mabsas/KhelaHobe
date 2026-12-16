import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "motion/react";
import {
  ArrowRight,
  Search,
  Trophy,
  MapPin,
  RefreshCw,
  Sparkles,
} from "lucide-react";

import Navbar from "../components/Navbar";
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

function Activities() {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchText, setSearchText] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const reduceMotion = useReducedMotion();

  const fetchActivities = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getPublicActivities();
      setActivities(data);
    } catch (err) {
      console.error("Failed to load activities:", err);
      setError(
        err.response?.data?.message ||
          "Unable to load activities right now. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchActivities();
  }, []);

  const categories = useMemo(() => {
    const names = activities
      .map((activity) => activity.category_name)
      .filter(Boolean);

    return ["All", ...new Set(names)];
  }, [activities]);

  const filteredActivities = useMemo(() => {
    const query = searchText.trim().toLowerCase();

    return activities.filter((activity) => {
      const matchesCategory =
        selectedCategory === "All" ||
        activity.category_name === selectedCategory;

      const matchesSearch =
        !query ||
        activity.name?.toLowerCase().includes(query) ||
        activity.category_name?.toLowerCase().includes(query);

      return matchesCategory && matchesSearch;
    });
  }, [activities, searchText, selectedCategory]);

  const handleCategoryChange = (category) => {
    setSelectedCategory(category);
  };

  return (
    <div className="min-h-screen bg-white text-slate-900">
      <Navbar />

      {/* Hero */}
      <section className="relative isolate overflow-hidden bg-[#071426]">
        <div className="absolute inset-0 -z-20 kh-sports-image absolute inset-0 bg-cover bg-center opacity-40" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1519861531473-9200262188bf?auto=format&fit=crop&w=2000&q=85')" }} />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#06172d]/95 via-[#08234a]/90 to-[#071a33]/65" />
        <div className="absolute -right-28 -top-36 h-[430px] w-[430px] rounded-full bg-blue-600/25 blur-[110px] animate-pulse" />
        <div className="absolute -bottom-48 -left-24 h-[420px] w-[420px] rounded-full bg-cyan-500/15 blur-[110px]" />

        <div className="relative mx-auto max-w-7xl px-6 py-16 sm:py-20 lg:px-8 lg:py-24">
          <motion.div className="max-w-3xl" initial={reduceMotion ? false : { opacity: 0, y: 26 }} animate={reduceMotion ? undefined : { opacity: 1, y: 0 }} transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}>
            <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-semibold text-blue-100 shadow-lg backdrop-blur-xl">
              <Sparkles size={15} />
              Find your kind of game
            </div>

            <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">
              What do you want
              <span className="block bg-gradient-to-r from-sky-300 to-cyan-200 bg-clip-text text-transparent">to play today?</span>
            </h1>

            <p className="mt-6 max-w-2xl text-base leading-8 text-slate-300 sm:text-lg">
              Explore the activities available on KhelaHobe and find a place
              where your next game can happen.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-5 text-sm text-slate-300">
              <span className="inline-flex items-center gap-2">
                <Trophy size={17} className="text-blue-300" />
                {loading ? "..." : activities.length} activities
              </span>
              <span className="inline-flex items-center gap-2">
                <MapPin size={17} className="text-blue-300" />
                Venues across Bangladesh
              </span>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Activity discovery */}
      <main className="mx-auto max-w-7xl px-6 py-14 lg:px-8 lg:py-20">
        <motion.div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between" initial={reduceMotion ? false : { opacity: 0, y: 22 }} whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.2 }} transition={{ duration: 0.6 }}>
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-blue-600">
              Browse activities
            </p>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
              Choose your game
            </h2>
            <p className="mt-3 max-w-2xl leading-7 text-slate-500">
              Select an activity to discover approved venues that offer it.
            </p>
          </div>

          <Link
            to="/venues"
            className="inline-flex items-center gap-2 self-start rounded-xl border border-slate-200 px-5 py-3 text-sm font-bold text-slate-700 transition hover:border-blue-200 hover:text-blue-600 md:self-auto"
          >
            Explore all venues
            <ArrowRight size={17} />
          </Link>
        </motion.div>

        <motion.div className="mt-9 rounded-3xl border border-white/70 bg-white/75 p-4 shadow-xl shadow-blue-900/5 backdrop-blur-2xl sm:p-5" initial={reduceMotion ? false : { opacity: 0, y: 20 }} whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.15 }} transition={{ duration: 0.55 }}>
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative w-full lg:max-w-md">
              <Search
                size={18}
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="search"
                value={searchText}
                onChange={(event) => setSearchText(event.target.value)}
                placeholder="Search activities..."
                aria-label="Search activities"
                className="w-full rounded-xl border border-slate-200 bg-white py-3.5 pl-11 pr-4 text-sm outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-4 focus:ring-blue-100"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              {categories.map((category) => (
                <button
                  key={category}
                  type="button"
                  onClick={() => handleCategoryChange(category)}
                  className={`rounded-full px-4 py-2.5 text-sm font-semibold transition ${
                    selectedCategory === category
                      ? "bg-blue-600 text-white shadow-md shadow-blue-600/20"
                      : "border border-slate-200 bg-white text-slate-600 hover:border-blue-200 hover:text-blue-600"
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>
        </motion.div>

        <div className="mt-8 flex items-center justify-between gap-4">
          <p className="text-sm text-slate-500">
            {loading
              ? "Loading activities..."
              : `Showing ${filteredActivities.length} of ${activities.length} activities`}
          </p>
          {(searchText || selectedCategory !== "All") && (
            <button
              type="button"
              onClick={() => {
                setSearchText("");
                setSelectedCategory("All");
              }}
              className="text-sm font-semibold text-blue-600 hover:text-blue-700"
            >
              Clear filters
            </button>
          )}
        </div>

        {loading ? (
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((item) => (
              <div
                key={item}
                className="animate-pulse rounded-2xl border border-slate-200 p-6"
              >
                <div className="h-16 w-16 rounded-2xl bg-slate-200" />
                <div className="mt-6 h-5 w-1/2 rounded bg-slate-200" />
                <div className="mt-3 h-3 w-1/3 rounded bg-slate-100" />
                <div className="mt-8 h-11 rounded-xl bg-slate-100" />
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 px-6 py-12 text-center">
            <p className="font-bold text-red-800">Couldn't load activities</p>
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
        ) : filteredActivities.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 px-6 py-16 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-3xl">
              🏆
            </div>
            <h3 className="mt-5 text-xl font-bold text-slate-900">
              No activities found
            </h3>
            <p className="mt-2 text-sm text-slate-500">
              Try another search term or choose a different category.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchText("");
                setSelectedCategory("All");
              }}
              className="mt-5 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-blue-700"
            >
              Show all activities
            </button>
          </div>
        ) : (
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredActivities.map((activity, index) => (
              <motion.article key={activity.id} initial={reduceMotion ? false : { opacity: 0, y: 24 }} whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.12 }} transition={{ duration: 0.55, delay: Math.min(index * 0.06, 0.24) }} whileHover={reduceMotion ? undefined : { y: -8, scale: 1.01 }} className="group relative flex flex-col overflow-hidden rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm transition duration-300 hover:border-blue-200 hover:shadow-2xl hover:shadow-blue-900/10"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-4xl transition group-hover:bg-blue-100">
                    {getActivityEmoji(activity.name)}
                  </div>
                  <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-500">
                    {activity.category_name || "Activity"}
                  </span>
                </div>

                <h3 className="mt-6 text-xl font-bold text-slate-950">
                  {activity.name}
                </h3>
                <p className="mt-2 text-sm leading-6 text-slate-500">
                  Explore venues and available playing spaces for{" "}
                  {activity.name}.
                </p>

                {activity.resources?.length > 0 && (
                  <div className="mt-5 rounded-xl border border-slate-100 bg-slate-50/80 p-3">
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <span className="text-xs font-bold uppercase tracking-wide text-slate-500">
                        Available resources
                      </span>
                      <span className="rounded-full bg-white px-2 py-0.5 text-[11px] font-semibold text-slate-600">
                        {activity.resource_count} total
                      </span>
                    </div>
                    <div className="space-y-2">
                      {activity.resources.slice(0, 3).map((resource) => (
                        <div key={resource.id} className="flex items-center justify-between gap-3 text-xs">
                          <span className="min-w-0 truncate font-semibold text-slate-700">
                            {resource.name}
                          </span>
                          <span className="shrink-0 text-slate-500">
                            {resource.venue_name}
                          </span>
                        </div>
                      ))}
                    </div>
                    {activity.resources.length > 3 && (
                      <p className="mt-2 text-[11px] font-medium text-blue-600">
                        And {activity.resource_count - 3} more resources
                      </p>
                    )}
                  </div>
                )}

                <Link
                  to={`/venues?activityId=${encodeURIComponent(activity.id)}`}
                  className="mt-7 flex items-center justify-between rounded-xl bg-blue-50 px-4 py-3.5 text-sm font-bold text-blue-700 transition hover:bg-blue-600 hover:text-white"
                >
                  Find venues
                  <ArrowRight
                    size={18}
                    className="transition group-hover:translate-x-1"
                  />
                </Link>
              </motion.article>
            ))}
          </div>
        )}
      </main>

      {/* Bottom call to action */}
      <section className="bg-[#071426]">
        <motion.div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 px-6 py-12 text-center md:flex-row md:text-left lg:px-8" initial={reduceMotion ? false : { opacity: 0, y: 20 }} whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }}>
          <div>
            <h2 className="text-2xl font-bold text-white sm:text-3xl">
              Found your game?
            </h2>
            <p className="mt-2 text-sm text-slate-300">
              Explore venues, compare resources and get ready to play.
            </p>
          </div>
          <Link
            to="/venues"
            className="inline-flex items-center gap-2 rounded-xl bg-blue-500 px-6 py-3.5 font-semibold text-white transition hover:bg-blue-400"
          >
            Explore venues
            <ArrowRight size={18} />
          </Link>
        </motion.div>
      </section>
    </div>
  );
}

export default Activities;
