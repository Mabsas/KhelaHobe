
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  Clock3,
  MapPin,
  RefreshCw,
  XCircle,
} from "lucide-react";

import api from "../../../services/api";
import Pagination from "../../../components/Pagination";

const statusConfig = {
  PENDING: {
    label: "Pending Review",
    icon: Clock3,
    badge: "bg-amber-50 text-amber-700 ring-amber-200",
    panel: "border-amber-100 bg-amber-50/70",
    title: "text-amber-800",
    description: "text-amber-700",
  },
  APPROVED: {
    label: "Approved",
    icon: CheckCircle2,
    badge: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    panel: "border-emerald-100 bg-emerald-50/70",
    title: "text-emerald-800",
    description: "text-emerald-700",
  },
  REJECTED: {
    label: "Rejected",
    icon: XCircle,
    badge: "bg-rose-50 text-rose-700 ring-rose-200",
    panel: "border-rose-100 bg-rose-50/70",
    title: "text-rose-800",
    description: "text-rose-700",
  },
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

const SummaryCard = ({ title, value, icon: Icon, color, description }) => (
  <div className="group relative overflow-hidden rounded-2xl border border-white bg-gradient-to-br from-white via-white to-indigo-50/70 p-6 shadow-[0_4px_20px_rgba(15,23,42,0.04)] transition-all duration-300 hover:-translate-y-1 hover:border-indigo-100 hover:shadow-[0_12px_35px_rgba(79,70,229,0.10)]">
    <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-indigo-100/50 blur-2xl transition-all duration-300 group-hover:bg-indigo-200/60" />

    <div className="relative flex items-start justify-between">
      <div>
        <p className="text-sm font-semibold text-slate-500">{title}</p>

        <p className="mt-5 text-4xl font-bold tracking-tight text-slate-900">
          {value}
        </p>

        <p className="mt-2 text-sm text-slate-400">{description}</p>
      </div>

      <div className={`rounded-2xl p-3.5 shadow-sm ${color}`}>
        <Icon size={23} strokeWidth={2} />
      </div>
    </div>

    <div className="absolute bottom-0 left-0 h-1 w-0 rounded-full bg-gradient-to-r from-indigo-500 to-blue-400 transition-all duration-300 group-hover:w-full" />
  </div>
);

const OwnerAreaRequests = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const fetchRequests = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/owner/area-requests");

      setRequests(
        response.data.areaRequests ||
          response.data.data ||
          []
      );
    } catch (err) {
      console.error("Failed to fetch area requests:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load your area requests."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRequests();
  }, [fetchRequests]);

  const summary = useMemo(
    () => ({
      total: requests.length,
      pending: requests.filter((item) => item.status === "PENDING").length,
      approved: requests.filter((item) => item.status === "APPROVED").length,
      rejected: requests.filter((item) => item.status === "REJECTED").length,
    }),
    [requests]
  );

  const filteredRequests = useMemo(() => {
    if (statusFilter === "ALL") return requests;

    return requests.filter(
      (request) => request.status === statusFilter
    );
  }, [requests, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredRequests.length / pageSize));
  const paginatedRequests = filteredRequests.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  useEffect(() => {
    setCurrentPage(1);
  }, [statusFilter, pageSize]);

  return (
    <div className="relative min-h-full overflow-hidden bg-gradient-to-br from-slate-50 via-white to-indigo-50/40 px-5 py-8 sm:px-8 lg:px-10 xl:px-12">
      {/* Ambient background */}
      <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-indigo-200/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 -left-32 h-96 w-96 rounded-full bg-blue-200/20 blur-3xl" />

      <div className="relative mx-auto max-w-[1800px] space-y-9 pb-8">
        {/* Page heading */}
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-indigo-50 px-3.5 py-2 text-xs font-bold uppercase tracking-wider text-indigo-600">
              <MapPin size={14} />
              Request Management
            </div>

            <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Area Requests
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500 sm:text-base">
              Track your requested areas, monitor approval progress,
              and review decisions from the KhelaHobe administration team.
            </p>
          </div>

          <button
            onClick={fetchRequests}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 self-start rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-600 shadow-sm transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600 disabled:opacity-50 sm:self-auto"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Refresh requests
          </button>
        </div>

        {/* Summary cards */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
          <SummaryCard
            title="Total Requests"
            value={loading ? "—" : summary.total}
            icon={ClipboardList}
            color="bg-indigo-50 text-indigo-600"
            description="All submitted requests"
          />

          <SummaryCard
            title="Pending Requests"
            value={loading ? "—" : summary.pending}
            icon={Clock3}
            color="bg-amber-50 text-amber-600"
            description="Awaiting admin review"
          />

          <SummaryCard
            title="Approved Requests"
            value={loading ? "—" : summary.approved}
            icon={CheckCircle2}
            color="bg-emerald-50 text-emerald-600"
            description="Successfully approved"
          />

          <SummaryCard
            title="Rejected Requests"
            value={loading ? "—" : summary.rejected}
            icon={XCircle}
            color="bg-rose-50 text-rose-600"
            description="Requests not approved"
          />
        </div>

        {/* Request history */}
        <section className="overflow-hidden rounded-3xl border border-white/80 bg-white/90 shadow-[0_8px_35px_rgba(15,23,42,0.05)] backdrop-blur-sm">
          {/* Header */}
          <div className="border-b border-slate-100 bg-gradient-to-r from-white via-white to-indigo-50/40 px-4 py-5 sm:px-6 sm:py-7 lg:px-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  Request History
                </h2>

                <p className="mt-1.5 text-sm text-slate-500">
                  View the details and current status of all your area requests.
                </p>
              </div>

              {!loading && !error && (
                <div className="rounded-lg border border-slate-100 bg-white px-3.5 py-2 text-xs font-semibold text-slate-600 shadow-sm">
                  {filteredRequests.length}{" "}
                  {filteredRequests.length === 1 ? "request" : "requests"}
                </div>
              )}
            </div>

            {/* Status filters */}
            <div className="mt-6 flex flex-wrap items-center gap-2">
              {[
                { label: "All Requests", value: "ALL" },
                { label: "Pending", value: "PENDING" },
                { label: "Approved", value: "APPROVED" },
                { label: "Rejected", value: "REJECTED" },
              ].map((filter) => (
                <button
                  key={filter.value}
                  onClick={() => setStatusFilter(filter.value)}
                  className={`rounded-xl px-4 py-2.5 text-sm font-semibold transition-all duration-200 ${
                    statusFilter === filter.value
                      ? "bg-indigo-600 text-white shadow-md shadow-indigo-100"
                      : "border border-slate-200 bg-white text-slate-600 hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600"
                  }`}
                >
                  {filter.label}
                </button>
              ))}
            </div>
          </div>

          {/* Error state */}
          {error && !loading && (
            <div className="px-6 py-20 text-center">
              <AlertCircle className="mx-auto text-rose-400" size={38} />

              <p className="mt-4 text-lg font-semibold text-slate-800">
                Could not load area requests
              </p>

              <p className="mt-2 text-sm text-slate-500">{error}</p>

              <button
                onClick={fetchRequests}
                className="mt-5 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
              >
                Try again
              </button>
            </div>
          )}

          {/* Loading state */}
          {loading && (
            <div className="space-y-4 p-4 sm:space-y-5 sm:p-8">
              {[1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="h-40 animate-pulse rounded-2xl border border-slate-100 bg-slate-50"
                />
              ))}
            </div>
          )}

          {/* No requests at all */}
          {!loading && !error && requests.length === 0 && (
            <div className="px-6 py-24 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
                <MapPin size={28} />
              </div>

              <h3 className="mt-5 text-lg font-semibold text-slate-800">
                No area requests yet
              </h3>

              <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-500">
                When you request a new area, you can follow its submission
                and approval status here.
              </p>
            </div>
          )}

          {/* No results for selected filter */}
          {!loading &&
            !error &&
            requests.length > 0 &&
            filteredRequests.length === 0 && (
              <div className="px-6 py-20 text-center">
                <ClipboardList
                  size={40}
                  className="mx-auto text-slate-300"
                />

                <h3 className="mt-4 text-lg font-semibold text-slate-800">
                  No {statusFilter.toLowerCase()} requests
                </h3>

                <p className="mt-2 text-sm text-slate-500">
                  There are no requests with this status.
                </p>

                <button
                  onClick={() => setStatusFilter("ALL")}
                  className="mt-5 text-sm font-semibold text-indigo-600 hover:text-indigo-700"
                >
                  View all requests
                </button>
              </div>
            )}

          {/* Request cards */}
          {!loading && !error && filteredRequests.length > 0 && (
            <div className="divide-y divide-slate-100">
              {paginatedRequests.map((request, index) => {
                const status =
                  statusConfig[request.status] || statusConfig.PENDING;

                const StatusIcon = status.icon;

                return (
                  <article
                    key={request.id}
                    className="kh-data-enter px-4 py-5 transition duration-200 hover:bg-indigo-50/20 sm:px-6 sm:py-7 lg:px-8" style={{ animationDelay: `${Math.min(index * 35, 210)}ms` }}
                  >
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-3">
                          <h3 className="text-base font-bold text-slate-900 sm:text-lg">
                            {request.requested_name}
                          </h3>

                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ring-1 ring-inset ${status.badge}`}
                          >
                            <StatusIcon size={13} />
                            {status.label}
                          </span>
                        </div>

                        <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-slate-500">
                          <span className="flex items-center gap-2">
                            <MapPin size={15} className="text-indigo-500" />
                            District: {request.district_name || "—"}
                          </span>

                          <span className="flex items-center gap-2">
                            <CalendarDays
                              size={15}
                              className="text-indigo-500"
                            />
                            Submitted {formatDate(request.created_at)}
                          </span>

                          <span className="text-xs font-medium text-slate-400">
                            Request #KH-{request.id}
                          </span>
                        </div>

                        {request.verification_description && (
                          <p className="mt-4 max-w-3xl text-sm leading-6 text-slate-600">
                            {request.verification_description}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Pending */}
                    {request.status === "PENDING" && (
                      <div className={`mt-5 rounded-xl border p-4 ${status.panel}`}>
                        <p className={`text-sm font-semibold ${status.title}`}>
                          Awaiting Super Admin review
                        </p>

                        <p className={`mt-1 text-sm leading-6 ${status.description}`}>
                          Your area request has been submitted successfully.
                          You will be able to use this area once it is approved.
                        </p>
                      </div>
                    )}

                    {/* Approved */}
                    {request.status === "APPROVED" && (
                      <div className={`mt-5 rounded-xl border p-4 ${status.panel}`}>
                        <p className={`text-sm font-semibold ${status.title}`}>
                          Area approved
                        </p>

                        <p className={`mt-1 text-sm leading-6 ${status.description}`}>
                          Approved area name:{" "}
                          <span className="font-bold">
                            {request.approved_name || request.requested_name}
                          </span>
                        </p>

                        <p className={`mt-2 text-sm ${status.description}`}>
                          You can now select this area when creating a venue.
                        </p>
                      </div>
                    )}

                    {/* Rejected */}
                    {request.status === "REJECTED" && (
                      <div className={`mt-5 rounded-xl border p-4 ${status.panel}`}>
                        <p className={`text-sm font-semibold ${status.title}`}>
                          Request not approved
                        </p>

                        <p className={`mt-1 text-sm leading-6 ${status.description}`}>
                          {request.rejection_reason ||
                            "No rejection reason was provided."}
                        </p>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        {!loading && !error && filteredRequests.length > 0 && (
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            totalItems={filteredRequests.length}
            pageSize={pageSize}
            onPageChange={setCurrentPage}
            onPageSizeChange={(size) => {
              setPageSize(size);
              setCurrentPage(1);
            }}
          />
        )}
        </section>
      </div>
    </div>
  );
};

export default OwnerAreaRequests;
