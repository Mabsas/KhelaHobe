import { useCallback, useEffect, useState } from "react";
import {
  Building2,
  Search,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  ArrowUpDown,
  MapPin,
  CalendarDays,
  Eye,
  AlertCircle,
  Store,
} from "lucide-react";
import superAdminService from "../../services/superAdminService";

const statusStyles = {
  PENDING_APPROVAL: "bg-amber-50 text-amber-700 ring-amber-200",
  APPROVED: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  REJECTED: "bg-rose-50 text-rose-700 ring-rose-200",
  SUSPENDED: "bg-slate-100 text-slate-600 ring-slate-200",
};

const formatDate = (value) => {
  if (!value) return "—";
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Dhaka",
  }).format(new Date(value));
};

const StatusBadge = ({ status }) => (
  <span className={`inline-flex whitespace-nowrap rounded-full px-3 py-1.5 text-[10px] font-bold ring-1 ring-inset ${
    statusStyles[status] || "bg-slate-100 text-slate-600 ring-slate-200"
  }`}>
    {status?.replaceAll("_", " ") || "UNKNOWN"}
  </span>
);

const SuperAdminVenues = () => {
  const [venues, setVenues] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    totalVenues: 0,
    totalPages: 0,
  });
  const [searchInput, setSearchInput] = useState("");
  const [filters, setFilters] = useState({
    search: "",
    status: "PENDING_APPROVAL",
    sortBy: "created_at",
    sortOrder: "DESC",
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchVenues = useCallback(async (
    page = 1,
    currentFilters = filters,
    limit = pagination.limit
  ) => {
    try {
      setLoading(true);
      setError("");

      const params = {
        page,
        limit,
        status: currentFilters.status,
        sortBy: currentFilters.sortBy,
        sortOrder: currentFilters.sortOrder,
      };
      if (currentFilters.search) params.search = currentFilters.search;

      const response = await superAdminService.getVenues(params);
      if (!response?.success || !response?.data) {
        throw new Error("The venue list response was not in the expected format.");
      }

      setVenues(response.data.venues || []);
      setPagination(response.data.pagination || {
        page,
        limit,
        totalVenues: 0,
        totalPages: 0,
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to load venues."
      );
    } finally {
      setLoading(false);
    }
  }, [filters, pagination.limit]);

  useEffect(() => {
    fetchVenues(1, filters, pagination.limit);
  }, []);

  const applySearch = () => {
    const next = { ...filters, search: searchInput.trim() };
    setFilters(next);
    fetchVenues(1, next, pagination.limit);
  };

  const clearSearch = () => {
    const next = { ...filters, search: "" };
    setSearchInput("");
    setFilters(next);
    fetchVenues(1, next, pagination.limit);
  };

  const changeStatus = (status) => {
    const next = { ...filters, status };
    setFilters(next);
    fetchVenues(1, next, pagination.limit);
  };

  const changeSort = (sortBy) => {
    const next = {
      ...filters,
      sortBy,
      sortOrder:
        filters.sortBy === sortBy && filters.sortOrder === "ASC"
          ? "DESC"
          : "ASC",
    };
    setFilters(next);
    fetchVenues(1, next, pagination.limit);
  };

  const changeLimit = (event) => {
    const limit = Number(event.target.value);
    fetchVenues(1, filters, limit);
  };

  const changePage = (page) => {
    if (page < 1 || page > pagination.totalPages) return;
    fetchVenues(page, filters, pagination.limit);
  };

  const firstItem = pagination.totalVenues
    ? (pagination.page - 1) * pagination.limit + 1
    : 0;
  const lastItem = Math.min(pagination.page * pagination.limit, pagination.totalVenues);

  return (
    <main className="relative min-h-screen overflow-hidden bg-gradient-to-br from-slate-50 via-white to-indigo-50/40 px-5 py-8 sm:px-8 lg:px-10 xl:px-12">
      <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-indigo-200/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 -left-32 h-96 w-96 rounded-full bg-blue-200/20 blur-3xl" />

      <div className="relative mx-auto max-w-[1800px] space-y-8 pb-8">
        <header className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-indigo-50 px-3.5 py-2 text-xs font-bold uppercase tracking-wider text-indigo-600">
              <Building2 size={14} />
              Venue Administration
            </div>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Venue Management
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500 sm:text-base">
              Review submitted venues and manage their status across the KhelaHobe platform.
            </p>
          </div>
          <button
            type="button"
            onClick={() => fetchVenues(pagination.page, filters, pagination.limit)}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 self-start rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-600 shadow-sm transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600 disabled:opacity-50 sm:self-auto"
          >
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
            Refresh venues
          </button>
        </header>

        <section className="overflow-hidden rounded-3xl border border-white/80 bg-white/90 shadow-[0_8px_35px_rgba(15,23,42,0.05)] backdrop-blur-sm">
          <div className="border-b border-slate-100 bg-gradient-to-r from-white via-white to-indigo-50/40 px-6 py-7 sm:px-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-slate-900">Submitted Venues</h2>
                <p className="mt-1.5 text-sm text-slate-500">
                  Draft venues are excluded. Search by venue name or owner details.
                </p>
              </div>
              <div className="rounded-lg border border-slate-100 bg-white px-3.5 py-2 text-xs font-semibold text-slate-600 shadow-sm">
                {pagination.totalVenues.toLocaleString("en-BD")} venues
              </div>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-3 lg:grid-cols-[minmax(0,1fr)_220px_auto_auto]">
              <div className="relative">
                <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={searchInput}
                  onChange={(event) => setSearchInput(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") applySearch();
                  }}
                  placeholder="Search venue, owner name or email..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/60 py-3.5 pl-11 pr-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-indigo-300 focus:bg-white focus:ring-4 focus:ring-indigo-50"
                />
              </div>
              <select
                value={filters.status}
                onChange={(event) => changeStatus(event.target.value)}
                className="rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-sm text-slate-600 outline-none transition focus:border-indigo-300 focus:ring-4 focus:ring-indigo-50"
              >
                <option value="PENDING_APPROVAL">Pending approval</option>
                <option value="APPROVED">Approved</option>
                <option value="REJECTED">Rejected</option>
                <option value="SUSPENDED">Suspended</option>
                <option value="ALL">All submitted venues</option>
              </select>
              <button
                type="button"
                onClick={applySearch}
                className="rounded-xl bg-indigo-600 px-5 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
              >
                Search
              </button>
              <button
                type="button"
                onClick={clearSearch}
                className="rounded-xl border border-slate-200 bg-white px-5 py-3.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
              >
                Clear
              </button>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-slate-400">
                Showing {firstItem.toLocaleString("en-BD")}–{lastItem.toLocaleString("en-BD")} of {pagination.totalVenues.toLocaleString("en-BD")} venues
              </p>
              <label className="flex items-center gap-2 text-xs font-medium text-slate-500">
                Rows per page
                <select
                  value={pagination.limit}
                  onChange={changeLimit}
                  className="rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs text-slate-600 outline-none focus:border-indigo-300"
                >
                  <option value={10}>10</option>
                  <option value={20}>20</option>
                  <option value={50}>50</option>
                </select>
              </label>
            </div>
          </div>

          {error ? (
            <div className="px-6 py-20 text-center">
              <AlertCircle className="mx-auto text-rose-400" size={38} />
              <p className="mt-4 text-lg font-semibold text-slate-800">Could not load venues</p>
              <p className="mt-2 text-sm text-slate-500">{error}</p>
              <button
                type="button"
                onClick={() => fetchVenues(pagination.page, filters, pagination.limit)}
                className="mt-5 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
              >
                Try again
              </button>
            </div>
          ) : loading ? (
            <div className="px-6 py-24 text-center">
              <RefreshCw size={25} className="mx-auto animate-spin text-indigo-500" />
              <p className="mt-4 text-sm font-medium text-slate-500">Loading venues...</p>
            </div>
          ) : venues.length === 0 ? (
            <div className="px-6 py-24 text-center">
              <Store size={42} className="mx-auto text-slate-300" />
              <p className="mt-4 text-lg font-semibold text-slate-700">No venues found</p>
              <p className="mt-2 text-sm text-slate-400">Try another status or search term.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1050px] text-left">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/80">
                    <th className="px-7 py-5 text-xs font-bold uppercase tracking-wider text-slate-500">Venue</th>
                    <th className="px-7 py-5 text-xs font-bold uppercase tracking-wider text-slate-500">Owner</th>
                    <th className="px-7 py-5 text-xs font-bold uppercase tracking-wider text-slate-500">Activity</th>
                    <th className="px-7 py-5 text-xs font-bold uppercase tracking-wider text-slate-500">Location</th>
                    <th className="px-7 py-5 text-xs font-bold uppercase tracking-wider text-slate-500">Status</th>
                    <th className="px-7 py-5 text-xs font-bold uppercase tracking-wider text-slate-500">
                      <button type="button" onClick={() => changeSort("created_at")} className="inline-flex items-center gap-2 transition hover:text-indigo-600">
                        Submitted <ArrowUpDown size={13} />
                      </button>
                    </th>
                    <th className="px-7 py-5 text-right text-xs font-bold uppercase tracking-wider text-slate-500">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {venues.map((venue) => (
                    <tr key={venue.id} className="transition duration-200 hover:bg-indigo-50/30">
                      <td className="px-7 py-5">
                        <p className="text-sm font-bold text-slate-900">{venue.name}</p>
                        <p className="mt-1 text-[11px] text-slate-400">Venue ID: #{venue.id}</p>
                      </td>
                      <td className="px-7 py-5">
                        <p className="text-sm font-semibold text-slate-700">{venue.owner_name}</p>
                        <p className="mt-1 text-xs text-slate-400">{venue.owner_email}</p>
                      </td>
                      <td className="px-7 py-5 text-sm text-slate-600">{venue.activity_name || "—"}</td>
                      <td className="px-7 py-5">
                        <p className="flex items-center gap-1.5 text-sm text-slate-600">
                          <MapPin size={13} className="shrink-0 text-indigo-500" />
                          {venue.area_name || "—"}
                        </p>
                        <p className="mt-1 text-xs text-slate-400">{venue.district_name || "—"}, {venue.division_name || "—"}</p>
                      </td>
                      <td className="px-7 py-5"><StatusBadge status={venue.status} /></td>
                      <td className="px-7 py-5">
                        <p className="flex items-center gap-2 text-sm text-slate-600">
                          <CalendarDays size={14} className="text-slate-400" />
                          {formatDate(venue.created_at)}
                        </p>
                      </td>
                      <td className="px-7 py-5 text-right">
                        <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-500">
                          <Eye size={14} />
                          Details next
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="flex flex-col gap-3 border-t border-slate-100 px-6 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-8">
            <p className="text-xs text-slate-400">
              Page {pagination.page} of {Math.max(pagination.totalPages, 1)}
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => changePage(pagination.page - 1)}
                disabled={loading || pagination.page <= 1}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft size={15} /> Previous
              </button>
              <button
                type="button"
                onClick={() => changePage(pagination.page + 1)}
                disabled={loading || pagination.page >= pagination.totalPages}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next <ChevronRight size={15} />
              </button>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
};

export default SuperAdminVenues;
