import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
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
  X,
  Phone,
  Mail,
  Clock3,
  Image as ImageIcon,
  MapPinned,
  Users,
  CheckCircle2,
  Ban,
  ShieldCheck,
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
  const paginationScrollY = useRef(null);

  useEffect(() => {
    if (!loading && paginationScrollY.current !== null) {
      const savedPosition = paginationScrollY.current;
      paginationScrollY.current = null;
      requestAnimationFrame(() => {
        if (savedPosition.container?.isConnected) {
          savedPosition.container.scrollTop = savedPosition.top;
        }
      });
    }
  }, [loading]);
  const [error, setError] = useState("");
  const [selectedVenue, setSelectedVenue] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [detailsError, setDetailsError] = useState("");
  const [confirmAction, setConfirmAction] = useState(null);
  const [rejectionReason, setRejectionReason] = useState("");
  const [actionLoading, setActionLoading] = useState(false);
  const [notice, setNotice] = useState(null);
  const [noticeVisible, setNoticeVisible] = useState(false);

  useEffect(() => {
    if (!notice) {
      setNoticeVisible(false);
      return undefined;
    }

    setNoticeVisible(true);
    if (notice.type !== "success") return undefined;

    const hideTimer = window.setTimeout(() => setNoticeVisible(false), 2600);
    const clearTimer = window.setTimeout(() => setNotice(null), 3100);

    return () => {
      window.clearTimeout(hideTimer);
      window.clearTimeout(clearTimer);
    };
  }, [notice]);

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
    paginationScrollY.current = (() => {
      const container = document.querySelector("[data-super-admin-scroll-container]");
      return { container, top: container?.scrollTop ?? 0 };
    })();
    fetchVenues(page, filters, pagination.limit);
  };


  const openVenueDetails = async (venueId) => {
    try {
      setSelectedVenue(null);
      setDetailsError("");
      setDetailsLoading(true);

      const response = await superAdminService.getVenueDetails(venueId);
      if (!response?.success || !response?.data) {
        throw new Error("Venue details were not returned in the expected format.");
      }

      setSelectedVenue(response.data);
    } catch (err) {
      setDetailsError(
        err.response?.data?.message ||
          err.message ||
          "Unable to load venue details."
      );
    } finally {
      setDetailsLoading(false);
    }
  };

  const closeVenueDetails = () => {
    setSelectedVenue(null);
    setDetailsError("");
  };


  const startVenueAction = (venue, action) => {
    setRejectionReason("");
    setConfirmAction({ venue, action });
  };

  const runVenueAction = async () => {
    if (!confirmAction) return;

    const { venue, action } = confirmAction;

    if (action === "reject" && !rejectionReason.trim()) {
      setNotice({ type: "error", message: "Please provide a rejection reason." });
      return;
    }

    try {
      setActionLoading(true);

      if (action === "approve") {
        await superAdminService.approveVenue(venue.id);
      } else if (action === "reject") {
        await superAdminService.rejectVenue(venue.id, rejectionReason.trim());
      } else if (action === "suspend") {
        await superAdminService.suspendVenue(venue.id);
      } else if (action === "reactivate") {
        await superAdminService.reactivateVenue(venue.id);
      }

      const messages = {
        approve: "Venue approved successfully.",
        reject: "Venue rejected successfully.",
        suspend: "Venue suspended successfully.",
        reactivate: "Venue reactivated successfully.",
      };

      setConfirmAction(null);
      setNotice({ type: "success", message: messages[action] });

      if (selectedVenue?.id === venue.id) {
        const detailsResponse = await superAdminService.getVenueDetails(venue.id);
        if (detailsResponse?.success && detailsResponse?.data) {
          setSelectedVenue(detailsResponse.data);
        } else {
          setSelectedVenue(null);
        }
      }

      await fetchVenues(pagination.page, filters, pagination.limit);
    } catch (err) {
      setConfirmAction(null);
      setNotice({
        type: "error",
        message:
          err.response?.data?.message ||
          "The venue status could not be updated.",
      });
    } finally {
      setActionLoading(false);
    }
  };

  const formatTime = (value) => {
    if (!value) return "—";
    return String(value).slice(0, 5);
  };

  const dayNames = {
    1: "Monday",
    2: "Tuesday",
    3: "Wednesday",
    4: "Thursday",
    5: "Friday",
    6: "Saturday",
    7: "Sunday",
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
            <>
            <div className="space-y-3 p-4 sm:hidden">
              {venues.map((venue, index) => (
                <article key={venue.id} className="kh-data-enter min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm" style={{ animationDelay: `${Math.min(index * 30, 180)}ms` }}>
                  <div className="flex items-start justify-between gap-3"><div className="min-w-0"><p className="break-words text-sm font-bold text-slate-900">{venue.name}</p><p className="mt-1 text-xs text-slate-400">Venue ID: #{venue.id}</p></div><StatusBadge status={venue.status} /></div>
                  <div className="mt-3 space-y-2 border-t border-slate-100 pt-3 text-sm">
                    <div><p className="text-[10px] font-bold uppercase tracking-wide text-slate-400">Owner</p><p className="font-semibold text-slate-700">{venue.owner_name || "—"}</p><p className="break-all text-xs text-slate-500">{venue.owner_email || "—"}</p></div>
                    <div><p className="text-[10px] font-bold uppercase tracking-wide text-slate-400">Activities</p><p className="break-words text-slate-600">{venue.activity_names || venue.activities?.map((activity) => activity.name).join(", ") || venue.activity_name || "—"}</p></div>
                    <div><p className="text-[10px] font-bold uppercase tracking-wide text-slate-400">Location</p><p className="break-words text-slate-600">{venue.area_name || "—"}, {venue.district_name || "—"}, {venue.division_name || "—"}</p></div>
                    <p className="text-xs text-slate-500">Submitted: {formatDate(venue.created_at)}</p>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {venue.status === "PENDING_APPROVAL" && <><button type="button" onClick={() => startVenueAction(venue, "approve")} className="flex-1 rounded-xl bg-emerald-600 px-3 py-2.5 text-xs font-semibold text-white">Approve</button><button type="button" onClick={() => startVenueAction(venue, "reject")} className="flex-1 rounded-xl border border-rose-200 px-3 py-2.5 text-xs font-semibold text-rose-600">Reject</button></>}
                    {venue.status === "APPROVED" && <button type="button" onClick={() => startVenueAction(venue, "suspend")} className="flex-1 rounded-xl border border-rose-200 px-3 py-2.5 text-xs font-semibold text-rose-600">Suspend</button>}
                    {venue.status === "SUSPENDED" && <button type="button" onClick={() => startVenueAction(venue, "reactivate")} className="flex-1 rounded-xl bg-emerald-600 px-3 py-2.5 text-xs font-semibold text-white">Reactivate</button>}
                    <button type="button" onClick={() => openVenueDetails(venue.id)} className="flex-1 rounded-xl border border-slate-200 px-3 py-2.5 text-xs font-semibold text-slate-700">Details</button>
                  </div>
                </article>
              ))}
            </div>
            <div className="hidden overflow-x-auto sm:block">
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
                  {venues.map((venue, index) => (
                    <tr key={venue.id} className="kh-data-enter transition duration-200 hover:bg-indigo-50/30" style={{ animationDelay: `${Math.min(index * 30, 180)}ms` }}>
                      <td className="px-7 py-5">
                        <p className="text-sm font-bold text-slate-900">{venue.name}</p>
                        <p className="mt-1 text-[11px] text-slate-400">Venue ID: #{venue.id}</p>
                      </td>
                      <td className="px-7 py-5">
                        <p className="text-sm font-semibold text-slate-700">{venue.owner_name}</p>
                        <p className="mt-1 text-xs text-slate-400">{venue.owner_email}</p>
                      </td>
                      <td className="px-7 py-5 text-sm text-slate-600">{venue.activity_names || venue.activities?.map((activity) => activity.name).join(", ") || venue.activity_name || "—"}</td>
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
                        <div className="inline-flex flex-wrap items-center justify-end gap-2">
                          {venue.status === "PENDING_APPROVAL" && (
                            <>
                              <button
                                type="button"
                                onClick={() => startVenueAction(venue, "approve")}
                                className="rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700"
                              >
                                Approve
                              </button>
                              <button
                                type="button"
                                onClick={() => startVenueAction(venue, "reject")}
                                className="rounded-lg border border-rose-200 bg-white px-3 py-2 text-xs font-semibold text-rose-600 transition hover:bg-rose-50"
                              >
                                Reject
                              </button>
                            </>
                          )}
                          {venue.status === "APPROVED" && (
                            <button
                              type="button"
                              onClick={() => startVenueAction(venue, "suspend")}
                              className="rounded-lg border border-rose-200 bg-white px-3 py-2 text-xs font-semibold text-rose-600 transition hover:bg-rose-50"
                            >
                              Suspend
                            </button>
                          )}
                          {venue.status === "SUSPENDED" && (
                            <button
                              type="button"
                              onClick={() => startVenueAction(venue, "reactivate")}
                              className="rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700"
                            >
                              Reactivate
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => openVenueDetails(venue.id)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600"
                          >
                            <Eye size={14} />
                            Details
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            </>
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

      {(detailsLoading || detailsError || selectedVenue) && createPortal(
        <div
          className="fixed inset-0 z-[200] flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !detailsLoading) {
              closeVenueDetails();
            }
          }}
        >
          <section className="max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
            <div className="sticky top-0 z-20 flex items-center justify-between border-b border-slate-100 bg-white/95 px-6 py-5 backdrop-blur">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-indigo-600">
                  Venue Administration
                </p>
                <h2 className="mt-1 text-lg font-bold text-slate-900">Venue Details</h2>
              </div>
              <button
                type="button"
                onClick={closeVenueDetails}
                disabled={detailsLoading}
                aria-label="Close venue details"
                className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
              >
                <X size={20} />
              </button>
            </div>

            <div className="p-6">
              {detailsLoading ? (
                <div className="py-20 text-center">
                  <RefreshCw size={27} className="mx-auto animate-spin text-indigo-500" />
                  <p className="mt-3 text-sm text-slate-500">Loading venue details...</p>
                </div>
              ) : detailsError ? (
                <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
                  <div className="flex items-center gap-2 font-semibold">
                    <AlertCircle size={17} />
                    Unable to load venue details
                  </div>
                  <p className="mt-1">{detailsError}</p>
                  <button
                    type="button"
                    onClick={closeVenueDetails}
                    className="mt-3 font-bold underline underline-offset-4"
                  >
                    Close
                  </button>
                </div>
              ) : selectedVenue ? (
                <>
                  <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_280px]">
                    <div className="rounded-2xl border border-indigo-100 bg-gradient-to-r from-indigo-50/80 via-white to-blue-50/70 p-5">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <p className="text-xs font-semibold text-indigo-600">VENUE #{selectedVenue.id}</p>
                          <h3 className="mt-2 text-xl font-bold text-slate-900">{selectedVenue.name}</h3>
                          <p className="mt-1 text-sm text-slate-500">
                            {selectedVenue.activity_names || selectedVenue.activities?.map((activity) => activity.name).join(", ") || selectedVenue.activity_name || "Activity not assigned"}
                          </p>
                        </div>
                        <div className="flex flex-col items-end gap-2">
                          <StatusBadge status={selectedVenue.status} />
                          <div className="flex flex-wrap justify-end gap-2">
                            {selectedVenue.status === "PENDING_APPROVAL" && (
                              <>
                                <button
                                  type="button"
                                  onClick={() => startVenueAction(selectedVenue, "approve")}
                                  className="rounded-lg bg-emerald-600 px-3 py-2 text-xs font-bold text-white transition hover:bg-emerald-700"
                                >
                                  Approve
                                </button>
                                <button
                                  type="button"
                                  onClick={() => startVenueAction(selectedVenue, "reject")}
                                  className="rounded-lg border border-rose-200 bg-white px-3 py-2 text-xs font-bold text-rose-600 transition hover:bg-rose-50"
                                >
                                  Reject
                                </button>
                              </>
                            )}
                            {selectedVenue.status === "APPROVED" && (
                              <button
                                type="button"
                                onClick={() => startVenueAction(selectedVenue, "suspend")}
                                className="rounded-lg border border-rose-200 bg-white px-3 py-2 text-xs font-bold text-rose-600 transition hover:bg-rose-50"
                              >
                                Suspend
                              </button>
                            )}
                            {selectedVenue.status === "SUSPENDED" && (
                              <button
                                type="button"
                                onClick={() => startVenueAction(selectedVenue, "reactivate")}
                                className="rounded-lg bg-emerald-600 px-3 py-2 text-xs font-bold text-white transition hover:bg-emerald-700"
                              >
                                Reactivate
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                      <p className="mt-4 whitespace-pre-line text-sm leading-6 text-slate-600">
                        {selectedVenue.description || "No description provided."}
                      </p>
                    </div>

                    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-50">
                      {selectedVenue.images?.length ? (
                        <img
                          src={selectedVenue.images.find((image) => image.is_primary)?.image_url || selectedVenue.images[0].image_url}
                          alt={selectedVenue.name}
                          className="h-48 w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-48 flex-col items-center justify-center text-slate-300">
                          <ImageIcon size={34} />
                          <p className="mt-2 text-xs font-medium text-slate-400">No venue image uploaded</p>
                        </div>
                      )}
                    </div>
                  </div>

                  {selectedVenue.status === "REJECTED" && selectedVenue.rejection_reason && (
                    <div className="mt-5 rounded-xl border border-rose-200 bg-rose-50 p-4">
                      <p className="text-xs font-bold uppercase tracking-wide text-rose-700">Rejection reason</p>
                      <p className="mt-1 text-sm leading-6 text-rose-700">{selectedVenue.rejection_reason}</p>
                    </div>
                  )}

                  <div className="mt-6 grid gap-5 lg:grid-cols-2">
                    <section className="rounded-2xl border border-slate-200 p-5">
                      <h3 className="mb-4 flex items-center gap-2 text-sm font-bold text-slate-900">
                        <Users size={17} className="text-indigo-500" /> Owner Information
                      </h3>
                      <div className="space-y-3">
                        <div>
                          <p className="text-xs text-slate-400">Owner name</p>
                          <p className="mt-1 text-sm font-semibold text-slate-800">{selectedVenue.owner?.name || selectedVenue.owner_name || "—"}</p>
                        </div>
                        <div>
                          <p className="text-xs text-slate-400">Email</p>
                          <p className="mt-1 flex items-center gap-2 break-all text-sm text-slate-700">
                            <Mail size={14} className="shrink-0 text-indigo-500" />
                            {selectedVenue.owner?.email || selectedVenue.owner_email || "—"}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-slate-400">Phone</p>
                          <p className="mt-1 flex items-center gap-2 text-sm text-slate-700">
                            <Phone size={14} className="shrink-0 text-indigo-500" />
                            {selectedVenue.owner?.phone || "Not provided"}
                          </p>
                        </div>
                        <div className="flex flex-wrap gap-2 pt-1">
                          <span className="rounded-full bg-violet-50 px-3 py-1 text-[10px] font-bold text-violet-700">
                            {selectedVenue.owner?.role || "OWNER"}
                          </span>
                          <span className={`rounded-full px-3 py-1 text-[10px] font-bold ${
                            selectedVenue.owner?.status === "ACTIVE"
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-slate-100 text-slate-600"
                          }`}>
                            {selectedVenue.owner?.status || "—"}
                          </span>
                        </div>
                      </div>
                    </section>

                    <section className="rounded-2xl border border-slate-200 p-5">
                      <h3 className="mb-4 flex items-center gap-2 text-sm font-bold text-slate-900">
                        <MapPinned size={17} className="text-indigo-500" /> Location & Contact
                      </h3>
                      <div className="space-y-3">
                        <div>
                          <p className="text-xs text-slate-400">Full address</p>
                          <p className="mt-1 text-sm leading-6 text-slate-700">{selectedVenue.full_address || "No full address provided."}</p>
                        </div>
                        <div>
                          <p className="text-xs text-slate-400">Area / District / Division</p>
                          <p className="mt-1 text-sm font-semibold text-slate-700">
                            {[selectedVenue.area_name, selectedVenue.district_name, selectedVenue.division_name].filter(Boolean).join(", ") || "—"}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-slate-400">Venue phone</p>
                          <p className="mt-1 flex items-center gap-2 text-sm text-slate-700">
                            <Phone size={14} className="text-indigo-500" />
                            {selectedVenue.phone || "Not provided"}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-slate-400">Slot duration</p>
                          <p className="mt-1 text-sm font-semibold text-slate-700">
                            {selectedVenue.slot_duration_minutes ? `${selectedVenue.slot_duration_minutes} minutes` : "—"}
                          </p>
                        </div>
                      </div>
                    </section>
                  </div>

                  <div className="mt-5 grid gap-5 lg:grid-cols-2">
                    <section className="rounded-2xl border border-slate-200 p-5">
                      <h3 className="mb-4 text-sm font-bold text-slate-900">Facilities</h3>
                      {selectedVenue.facilities?.length ? (
                        <div className="flex flex-wrap gap-2">
                          {selectedVenue.facilities.map((facility) => (
                            <span key={facility.id} className="rounded-lg border border-indigo-100 bg-indigo-50/70 px-3 py-2 text-xs font-semibold text-indigo-700" title={facility.description || ""}>
                              {facility.name}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <p className="text-sm text-slate-400">No facilities listed.</p>
                      )}
                    </section>

                    <section className="rounded-2xl border border-slate-200 p-5">
                      <h3 className="mb-4 flex items-center gap-2 text-sm font-bold text-slate-900">
                        <Clock3 size={17} className="text-indigo-500" /> Operating Hours
                      </h3>
                      {selectedVenue.operatingHours?.length ? (
                        <div className="space-y-2">
                          {selectedVenue.operatingHours.map((hours) => (
                            <div key={hours.day_of_week} className="flex items-center justify-between gap-3 border-b border-slate-100 pb-2 last:border-0 last:pb-0">
                              <span className="text-xs font-medium text-slate-600">{dayNames[hours.day_of_week] || `Day ${hours.day_of_week}`}</span>
                              <span className="text-xs font-semibold tabular-nums text-slate-800">
                                {formatTime(hours.opening_time)} – {formatTime(hours.closing_time)}
                              </span>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-sm text-slate-400">No operating hours configured.</p>
                      )}
                    </section>
                  </div>

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                    <p className="text-xs text-slate-400">
                      Submitted {formatDate(selectedVenue.created_at)} · Last updated {formatDate(selectedVenue.updated_at)}
                    </p>
                    <button
                      type="button"
                      onClick={closeVenueDetails}
                      className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
                    >
                      Close
                    </button>
                  </div>
                </>
              ) : null}
            </div>
          </section>
        </div>,
        document.body
      )}

      {notice && (
        <div
          role="status"
          className={`fixed left-1/2 top-8 z-[300] flex w-[calc(100%-2rem)] max-w-md -translate-x-1/2 items-start gap-3 rounded-2xl border bg-white p-4 shadow-xl transition-all duration-500 ease-in-out ${
            noticeVisible ? "translate-y-0 opacity-100" : "-translate-y-3 opacity-0"
          } ${notice.type === "success" ? "border-emerald-200 text-emerald-800" : "border-rose-200 text-rose-800"}`}
        >
          {notice.type === "success" ? (
            <CheckCircle2 size={20} className="mt-0.5 shrink-0 text-emerald-500" />
          ) : (
            <AlertCircle size={20} className="mt-0.5 shrink-0 text-rose-500" />
          )}
          <p className="flex-1 text-sm font-medium">{notice.message}</p>
          <button
            type="button"
            onClick={() => {
              setNoticeVisible(false);
              window.setTimeout(() => setNotice(null), 500);
            }}
            aria-label="Dismiss notification"
            className="text-slate-400 transition hover:text-slate-700"
          >
            <X size={17} />
          </button>
        </div>
      )}

      {confirmAction && createPortal(
        <div className="fixed inset-0 z-[250] flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-sm">
          <section className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${
              confirmAction.action === "reject" || confirmAction.action === "suspend"
                ? "bg-rose-50 text-rose-600"
                : "bg-emerald-50 text-emerald-600"
            }`}>
              {confirmAction.action === "reject" || confirmAction.action === "suspend"
                ? <Ban size={22} />
                : <ShieldCheck size={22} />}
            </div>
            <h3 className="mt-4 text-lg font-bold text-slate-900">
              {confirmAction.action === "approve" && "Approve this venue?"}
              {confirmAction.action === "reject" && "Reject this venue?"}
              {confirmAction.action === "suspend" && "Suspend this venue?"}
              {confirmAction.action === "reactivate" && "Reactivate this venue?"}
            </h3>
            <p className="mt-2 text-sm leading-6 text-slate-500">
              {confirmAction.action === "approve" &&
                `Are you sure you want to approve ${confirmAction.venue.name}? The venue will become available according to its existing status rules.`}
              {confirmAction.action === "reject" &&
                `Are you sure you want to reject ${confirmAction.venue.name}? Please provide a reason for the owner.`}
              {confirmAction.action === "suspend" &&
                `Are you sure you want to suspend ${confirmAction.venue.name}? Its status will change from Approved to Suspended.`}
              {confirmAction.action === "reactivate" &&
                `Are you sure you want to reactivate ${confirmAction.venue.name}? Its status will return to Approved.`}
            </p>

            {confirmAction.action === "reject" && (
              <div className="mt-4">
                <label className="mb-2 block text-xs font-bold text-slate-600">
                  Rejection reason <span className="text-rose-500">*</span>
                </label>
                <textarea
                  value={rejectionReason}
                  onChange={(event) => setRejectionReason(event.target.value)}
                  maxLength={1000}
                  rows={4}
                  placeholder="Explain why this venue is being rejected..."
                  className="w-full resize-y rounded-xl border border-slate-200 bg-slate-50/60 px-4 py-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-indigo-300 focus:bg-white focus:ring-4 focus:ring-indigo-50"
                />
                <p className="mt-1 text-right text-[11px] text-slate-400">
                  {rejectionReason.length}/1000 characters
                </p>
              </div>
            )}

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                disabled={actionLoading}
                onClick={() => setConfirmAction(null)}
                className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={actionLoading || (confirmAction.action === "reject" && !rejectionReason.trim())}
                onClick={runVenueAction}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-50 ${
                  confirmAction.action === "reject" || confirmAction.action === "suspend"
                    ? "bg-rose-600 hover:bg-rose-700"
                    : "bg-emerald-600 hover:bg-emerald-700"
                }`}
              >
                {actionLoading && <RefreshCw size={14} className="animate-spin" />}
                {actionLoading
                  ? "Please wait..."
                  : confirmAction.action === "approve"
                    ? "Approve Venue"
                    : confirmAction.action === "reject"
                      ? "Reject Venue"
                      : confirmAction.action === "suspend"
                        ? "Suspend Venue"
                        : "Reactivate Venue"}
              </button>
            </div>
          </section>
        </div>,
        document.body
      )}
    </main>
  );
};

export default SuperAdminVenues;
