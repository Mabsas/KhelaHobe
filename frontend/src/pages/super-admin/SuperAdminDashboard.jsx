import { useEffect, useState } from "react";
import {
  Users,
  Building2,
  CalendarDays,
  ClipboardList,
  MapPinned,
  Star,
  UserRoundCheck,
  UserRoundX,
  Clock3,
  ArrowUpRight,
  RefreshCw,
  ShieldCheck,
  Activity,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";
import { Skeleton } from "../../components/LoadingState";

const statCards = [
  {
    label: "Total Users",
    section: "users",
    value: "total",
    helper: "Registered accounts",
    icon: Users,
    iconStyle: "bg-indigo-50 text-indigo-600",
  },
  {
    label: "Total Venues",
    section: "venues",
    value: "total",
    helper: "All venue records",
    icon: Building2,
    iconStyle: "bg-blue-50 text-blue-600",
  },
  {
    label: "Total Bookings",
    section: "bookings",
    value: "total",
    helper: "Platform bookings",
    icon: CalendarDays,
    iconStyle: "bg-violet-50 text-violet-600",
  },
  {
    label: "Pending Activity Requests",
    section: "activityRequests",
    value: "pending",
    helper: "Awaiting review",
    icon: ClipboardList,
    iconStyle: "bg-amber-50 text-amber-600",
  },
  {
    label: "Pending Area Requests",
    section: "areaRequests",
    value: "pending",
    helper: "Awaiting review",
    icon: MapPinned,
    iconStyle: "bg-orange-50 text-orange-600",
  },
  {
    label: "Total Reviews",
    section: "reviews",
    value: "total",
    helper: "Customer reviews",
    icon: Star,
    iconStyle: "bg-rose-50 text-rose-600",
  },
];

const numberFormat = new Intl.NumberFormat("en-BD");

const formatDate = (dateString) => {
  if (!dateString) return "—";

  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Dhaka",
  }).format(new Date(dateString));
};

const statusPill = {
  ACTIVE: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  SUSPENDED: "bg-rose-50 text-rose-700 ring-rose-200",
  DEACTIVATED: "bg-slate-100 text-slate-600 ring-slate-200",
  CUSTOMER: "bg-blue-50 text-blue-700 ring-blue-200",
  OWNER: "bg-violet-50 text-violet-700 ring-violet-200",
  SUPER_ADMIN: "bg-indigo-50 text-indigo-700 ring-indigo-200",
  DRAFT: "bg-slate-100 text-slate-600 ring-slate-200",
  PENDING_APPROVAL: "bg-amber-50 text-amber-700 ring-amber-200",
  APPROVED: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  REJECTED: "bg-rose-50 text-rose-700 ring-rose-200",
  SUSPENDED_VENUE: "bg-slate-100 text-slate-600 ring-slate-200",
};

const StatusBadge = ({ status }) => (
  <span
    className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-bold ring-1 ring-inset ${
      statusPill[status] ||
      "bg-slate-100 text-slate-600 ring-slate-200"
    }`}
  >
    {status?.replaceAll("_", " ") || "UNKNOWN"}
  </span>
);

const SummaryRow = ({ label, value, tone = "bg-indigo-500" }) => {
  const safeValue = Number(value) || 0;

  return (
    <div className="flex items-center justify-between gap-4 py-2.5">
      <div className="flex items-center gap-2.5">
        <span className={`h-2.5 w-2.5 rounded-full ${tone}`} />
        <span className="text-sm text-slate-600">{label}</span>
      </div>
      <span className="text-sm font-bold tabular-nums text-slate-800">
        {numberFormat.format(safeValue)}
      </span>
    </div>
  );
};

const DashboardPanel = ({ title, description, children }) => (
  <section className="rounded-2xl border border-slate-200/80 bg-white shadow-sm">
    <div className="border-b border-slate-100 px-6 py-5">
      <h3 className="text-base font-bold text-slate-900">{title}</h3>
      <p className="mt-1 text-xs text-slate-500">{description}</p>
    </div>
    <div className="px-6 py-3">{children}</div>
  </section>
);

const SuperAdminDashboard = () => {
  const { user } = useAuth();
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/super-admin/dashboard");

      if (!response.data?.success || !response.data?.data) {
        throw new Error("The dashboard response was not in the expected format.");
      }

      setDashboard(response.data.data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to load Super Admin dashboard statistics."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const firstName = user?.name?.trim()?.split(/\\s+/)[0] || "Administrator";

  return (
    <main className="min-h-screen min-w-0 bg-slate-50 px-4 py-5 sm:px-6 sm:py-8 lg:px-10">
      <section className="mb-6 flex min-w-0 flex-col justify-between gap-4 sm:mb-8 sm:flex-row sm:items-end">
        <div>
          <p className="text-[11px] font-bold tracking-[0.16em] text-indigo-600">
            SUPER ADMIN OVERVIEW
          </p>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Welcome back, {firstName}!
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Monitor and manage the KhelaHobe platform from one place.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchDashboard}
          disabled={loading}
          className="inline-flex w-fit items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 shadow-sm transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </section>

      {error && (
        <div
          role="alert"
          className="mb-6 flex flex-col gap-3 rounded-xl border border-rose-200 bg-rose-50/90 px-4 py-3 text-sm text-rose-700 sm:flex-row sm:items-center sm:justify-between"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={fetchDashboard}
            className="w-fit font-bold text-rose-700 underline decoration-rose-300 underline-offset-4 hover:text-rose-800"
          >
            Try again
          </button>
        </div>
      )}

      <section>
        <div className="mb-5">
          <h2 className="text-lg font-bold text-slate-900">Platform Overview</h2>
          <p className="mt-1 text-sm text-slate-500">
            Key statistics across users, venues, bookings and moderation.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-3">
          {statCards.map((card) => {
            const Icon = card.icon;
            const value = dashboard?.[card.section]?.[card.value];

            return (
              <article
                key={card.label}
                className="group min-w-0 rounded-2xl border border-slate-200/80 bg-white p-3 shadow-sm sm:p-5 transition-all duration-300 hover:-translate-y-1 hover:border-indigo-200 hover:shadow-lg hover:shadow-indigo-100/40"
              >
                <div className="flex items-start justify-between">
                  <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${card.iconStyle}`}>
                    <Icon size={21} strokeWidth={1.9} />
                  </div>
                  <ArrowUpRight
                    size={17}
                    className="text-slate-300 transition-colors group-hover:text-indigo-500"
                  />
                </div>
                <div className="mt-5">
                  <p className="text-xs font-medium leading-4 text-slate-500 sm:text-sm">{card.label}</p>
                  <h3 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
                    {loading ? (
                      <Skeleton className="h-8 w-20" />
                    ) : (
                      numberFormat.format(Number(value) || 0)
                    )}
                  </h3>
                  <p className="mt-2 text-xs text-slate-400">{card.helper}</p>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section className="mt-6 grid min-w-0 grid-cols-1 gap-4 sm:mt-8 sm:gap-5 xl:grid-cols-2">
        <DashboardPanel
          title="User Overview"
          description="Account roles and current account status."
        >
          {loading ? (
            <div className="space-y-4 py-3">{[1, 2, 3, 4, 5, 6].map((item) => <Skeleton key={item} className="h-4 w-full" />)}</div>
          ) : dashboard ? (
            <>
              <SummaryRow label="Customers" value={dashboard.users?.customers} tone="bg-blue-500" />
              <SummaryRow label="Owners" value={dashboard.users?.owners} tone="bg-violet-500" />
              <SummaryRow label="Super Admins" value={dashboard.users?.super_admins} tone="bg-indigo-500" />
              <div className="my-2 border-t border-slate-100" />
              <SummaryRow label="Active accounts" value={dashboard.users?.active} tone="bg-emerald-500" />
              <SummaryRow label="Suspended accounts" value={dashboard.users?.suspended} tone="bg-rose-500" />
              <SummaryRow label="Deactivated accounts" value={dashboard.users?.deactivated} tone="bg-slate-400" />
            </>
          ) : (
            <p className="py-5 text-sm text-slate-400">User statistics are unavailable.</p>
          )}
        </DashboardPanel>

        <DashboardPanel
          title="Venue Overview"
          description="Current status of venues registered on the platform."
        >
          {loading ? (
            <div className="space-y-4 py-3">{[1, 2, 3, 4, 5].map((item) => <Skeleton key={item} className="h-4 w-full" />)}</div>
          ) : dashboard ? (
            <>
              <SummaryRow label="Draft" value={dashboard.venues?.draft} tone="bg-slate-400" />
              <SummaryRow label="Pending approval" value={dashboard.venues?.pending_approval} tone="bg-amber-500" />
              <SummaryRow label="Approved" value={dashboard.venues?.approved} tone="bg-emerald-500" />
              <SummaryRow label="Rejected" value={dashboard.venues?.rejected} tone="bg-rose-500" />
              <SummaryRow label="Suspended" value={dashboard.venues?.suspended} tone="bg-slate-500" />
            </>
          ) : (
            <p className="py-5 text-sm text-slate-400">Venue statistics are unavailable.</p>
          )}
        </DashboardPanel>
      </section>

      <section className="mt-6 grid min-w-0 grid-cols-1 gap-4 sm:mt-8 sm:gap-5 xl:grid-cols-2">
        <DashboardPanel
          title="Recent Registrations"
          description="The five most recently registered accounts."
        >
          {loading ? (
            <div className="space-y-4 py-3">{[1, 2, 3, 4, 5].map((item) => <div key={item} className="flex items-center gap-3"><Skeleton className="h-9 w-9 rounded-xl" /><div className="flex-1"><Skeleton className="h-3 w-1/2" /><Skeleton className="mt-2 h-3 w-2/3" /></div></div>)}</div>
          ) : dashboard?.recentRegistrations?.length ? (
            <div className="divide-y divide-slate-100">
              {dashboard.recentRegistrations.map((person) => (
                <div key={person.id} className="flex items-center justify-between gap-3 py-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-xs font-bold text-indigo-600">
                      {(person.name || "U").split(/\\s+/).map((part) => part[0]).slice(0, 2).join("").toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-800">{person.name}</p>
                      <p className="truncate text-xs text-slate-400">{person.email}</p>
                      <p className="mt-1 text-[11px] text-slate-400">Joined {formatDate(person.created_at)}</p>
                    </div>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1.5">
                    <StatusBadge status={person.role} />
                    <StatusBadge status={person.status} />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="py-6 text-center text-sm text-slate-400">No recent registrations found.</p>
          )}
        </DashboardPanel>

        <DashboardPanel
          title="Pending Venue Submissions"
          description="The latest venues waiting for Super Admin review."
        >
          {loading ? (
            <p className="py-5 text-sm text-slate-400">Loading venue submissions...</p>
          ) : dashboard?.recentVenueSubmissions?.length ? (
            <div className="divide-y divide-slate-100">
              {dashboard.recentVenueSubmissions.map((venue) => (
                <div key={venue.id} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-800">{venue.name}</p>
                    <p className="mt-1 truncate text-xs text-slate-500">
                      Owner: {venue.owner_name || "Unknown"} · {venue.owner_email || "—"}
                    </p>
                    <p className="mt-1 text-[11px] text-slate-400">
                      Submitted {formatDate(venue.updated_at || venue.created_at)}
                    </p>
                  </div>
                  <StatusBadge status={venue.status} />
                </div>
              ))}
            </div>
          ) : (
            <div className="py-6 text-center">
              <ShieldCheck size={25} className="mx-auto mb-2 text-emerald-500" />
              <p className="text-sm font-medium text-slate-700">No pending venue submissions</p>
              <p className="mt-1 text-xs text-slate-400">You're all caught up.</p>
            </div>
          )}
        </DashboardPanel>
      </section>

      <p className="mt-6 flex items-center gap-2 text-xs text-slate-400">
        <Activity size={13} />
        Dashboard figures are retrieved from the live KhelaHobe backend.
      </p>
    </main>
  );
};

export default SuperAdminDashboard;
