import { useCallback, useEffect, useState } from "react";
import {
  Users,
  Search,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  ArrowUpDown,
  Mail,
  CalendarDays,
  Eye,
  AlertCircle,
  UserRound,
} from "lucide-react";
import superAdminService from "../../services/superAdminService";

const statusStyles = {
  ACTIVE: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  SUSPENDED: "bg-rose-50 text-rose-700 ring-rose-200",
  DEACTIVATED: "bg-slate-100 text-slate-600 ring-slate-200",
};

const roleStyles = {
  CUSTOMER: "bg-blue-50 text-blue-700 ring-blue-200",
  OWNER: "bg-violet-50 text-violet-700 ring-violet-200",
  SUPER_ADMIN: "bg-indigo-50 text-indigo-700 ring-indigo-200",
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

const Badge = ({ value, styles }) => (
  <span className={`inline-flex whitespace-nowrap rounded-full px-3 py-1.5 text-[10px] font-bold ring-1 ring-inset ${styles[value] || "bg-slate-100 text-slate-600 ring-slate-200"}`}>
    {value?.replaceAll("_", " ") || "—"}
  </span>
);

const SuperAdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    totalUsers: 0,
    totalPages: 0,
  });

  const [searchInput, setSearchInput] = useState("");
  const [filters, setFilters] = useState({
    search: "",
    role: "",
    status: "",
    sortBy: "created_at",
    sortOrder: "DESC",
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchUsers = useCallback(async (page = 1, currentFilters = filters, limit = pagination.limit) => {
    try {
      setLoading(true);
      setError("");

      const params = {
        page,
        limit,
        sortBy: currentFilters.sortBy,
        sortOrder: currentFilters.sortOrder,
      };

      if (currentFilters.search) params.search = currentFilters.search;
      if (currentFilters.role) params.role = currentFilters.role;
      if (currentFilters.status) params.status = currentFilters.status;

      const response = await superAdminService.getUsers(params);

      if (!response?.success || !response?.data) {
        throw new Error("The user list response was not in the expected format.");
      }

      setUsers(response.data.users || []);
      setPagination(response.data.pagination || {
        page,
        limit,
        totalUsers: 0,
        totalPages: 0,
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to load users."
      );
    } finally {
      setLoading(false);
    }
  }, [filters, pagination.limit]);

  useEffect(() => {
    fetchUsers(1, filters, pagination.limit);
  }, []);

  const applyFilters = () => {
    const nextFilters = { ...filters, search: searchInput.trim() };
    setFilters(nextFilters);
    fetchUsers(1, nextFilters, pagination.limit);
  };

  const clearFilters = () => {
    const nextFilters = {
      search: "",
      role: "",
      status: "",
      sortBy: "created_at",
      sortOrder: "DESC",
    };
    setSearchInput("");
    setFilters(nextFilters);
    fetchUsers(1, nextFilters, pagination.limit);
  };

  const changeSort = (sortBy) => {
    const nextFilters = {
      ...filters,
      sortBy,
      sortOrder:
        filters.sortBy === sortBy && filters.sortOrder === "ASC"
          ? "DESC"
          : "ASC",
    };
    setFilters(nextFilters);
    fetchUsers(1, nextFilters, pagination.limit);
  };

  const changePage = (nextPage) => {
    if (nextPage < 1 || nextPage > pagination.totalPages) return;
    fetchUsers(nextPage, filters, pagination.limit);
  };

  const changeLimit = (event) => {
    const nextLimit = Number(event.target.value);
    setPagination((current) => ({ ...current, limit: nextLimit }));
    fetchUsers(1, filters, nextLimit);
  };

  const firstItem = pagination.totalUsers === 0
    ? 0
    : (pagination.page - 1) * pagination.limit + 1;
  const lastItem = Math.min(pagination.page * pagination.limit, pagination.totalUsers);

  return (
    <main className="relative min-h-screen overflow-hidden bg-gradient-to-br from-slate-50 via-white to-indigo-50/40 px-5 py-8 sm:px-8 lg:px-10 xl:px-12">
      <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-indigo-200/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 -left-32 h-96 w-96 rounded-full bg-blue-200/20 blur-3xl" />

      <div className="relative mx-auto max-w-[1800px] space-y-8 pb-8">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-indigo-50 px-3.5 py-2 text-xs font-bold uppercase tracking-wider text-indigo-600">
              <Users size={14} />
              Account Administration
            </div>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              User Management
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500 sm:text-base">
              View, search, and manage customer, owner, and administrator accounts across KhelaHobe.
            </p>
          </div>

          <button
            type="button"
            onClick={() => fetchUsers(pagination.page, filters, pagination.limit)}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 self-start rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-600 shadow-sm transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600 disabled:opacity-50 sm:self-auto"
          >
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
            Refresh users
          </button>
        </div>

        <section className="overflow-hidden rounded-3xl border border-white/80 bg-white/90 shadow-[0_8px_35px_rgba(15,23,42,0.05)] backdrop-blur-sm">
          <div className="border-b border-slate-100 bg-gradient-to-r from-white via-white to-indigo-50/40 px-6 py-7 sm:px-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-slate-900">All Users</h2>
                <p className="mt-1.5 text-sm text-slate-500">
                  Search accounts and narrow the list using role or account status.
                </p>
              </div>
              <div className="rounded-lg border border-slate-100 bg-white px-3.5 py-2 text-xs font-semibold text-slate-600 shadow-sm">
                {pagination.totalUsers.toLocaleString("en-BD")} users
              </div>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-3 lg:grid-cols-[minmax(0,1fr)_190px_190px_auto_auto]">
              <div className="relative">
                <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={searchInput}
                  onChange={(event) => setSearchInput(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") applyFilters();
                  }}
                  placeholder="Search by name or email..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/60 py-3.5 pl-11 pr-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-indigo-300 focus:bg-white focus:ring-4 focus:ring-indigo-50"
                />
              </div>

              <select
                value={filters.role}
                onChange={(event) => {
                  const next = { ...filters, role: event.target.value };
                  setFilters(next);
                  fetchUsers(1, next, pagination.limit);
                }}
                className="rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-sm text-slate-600 outline-none transition focus:border-indigo-300 focus:ring-4 focus:ring-indigo-50"
              >
                <option value="">All Roles</option>
                <option value="CUSTOMER">Customer</option>
                <option value="OWNER">Owner</option>
                <option value="SUPER_ADMIN">Super Admin</option>
              </select>

              <select
                value={filters.status}
                onChange={(event) => {
                  const next = { ...filters, status: event.target.value };
                  setFilters(next);
                  fetchUsers(1, next, pagination.limit);
                }}
                className="rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-sm text-slate-600 outline-none transition focus:border-indigo-300 focus:ring-4 focus:ring-indigo-50"
              >
                <option value="">All Statuses</option>
                <option value="ACTIVE">Active</option>
                <option value="SUSPENDED">Suspended</option>
                <option value="DEACTIVATED">Deactivated</option>
              </select>

              <button
                type="button"
                onClick={applyFilters}
                className="rounded-xl bg-indigo-600 px-5 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
              >
                Search
              </button>
              <button
                type="button"
                onClick={clearFilters}
                className="rounded-xl border border-slate-200 bg-white px-5 py-3.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
              >
                Clear
              </button>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-slate-400">
                Showing {firstItem.toLocaleString("en-BD")}–{lastItem.toLocaleString("en-BD")} of {pagination.totalUsers.toLocaleString("en-BD")} users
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
              <p className="mt-4 text-lg font-semibold text-slate-800">Could not load users</p>
              <p className="mt-2 text-sm text-slate-500">{error}</p>
              <button
                type="button"
                onClick={() => fetchUsers(pagination.page, filters, pagination.limit)}
                className="mt-5 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
              >
                Try again
              </button>
            </div>
          ) : loading ? (
            <div className="px-6 py-24 text-center">
              <RefreshCw size={25} className="mx-auto animate-spin text-indigo-500" />
              <p className="mt-4 text-sm font-medium text-slate-500">Loading users...</p>
            </div>
          ) : users.length === 0 ? (
            <div className="px-6 py-24 text-center">
              <UserRound size={42} className="mx-auto text-slate-300" />
              <p className="mt-4 text-lg font-semibold text-slate-700">No users found</p>
              <p className="mt-2 text-sm text-slate-400">Try changing your search or filters.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px] text-left">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/80">
                    <th className="px-7 py-5 text-xs font-bold uppercase tracking-wider text-slate-500">User</th>
                    <th className="px-7 py-5 text-xs font-bold uppercase tracking-wider text-slate-500">Role</th>
                    <th className="px-7 py-5 text-xs font-bold uppercase tracking-wider text-slate-500">Status</th>
                    <th className="px-7 py-5 text-xs font-bold uppercase tracking-wider text-slate-500">
                      <button type="button" onClick={() => changeSort("created_at")} className="inline-flex items-center gap-2 transition hover:text-indigo-600">
                        Registered <ArrowUpDown size={13} />
                      </button>
                    </th>
                    <th className="px-7 py-5 text-right text-xs font-bold uppercase tracking-wider text-slate-500">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {users.map((user) => (
                    <tr key={user.id} className="transition duration-200 hover:bg-indigo-50/30">
                      <td className="px-7 py-5">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-sm font-bold text-indigo-600">
                            {(user.name || "U").split(" ").map((part) => part[0]).slice(0, 2).join("").toUpperCase()}
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-bold text-slate-900">{user.name}</p>
                            <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-400">
                              <Mail size={12} />
                              {user.email}
                            </p>
                            <p className="mt-1 text-[11px] text-slate-400">User ID: #{user.id}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-7 py-5"><Badge value={user.role} styles={roleStyles} /></td>
                      <td className="px-7 py-5"><Badge value={user.status} styles={statusStyles} /></td>
                      <td className="px-7 py-5">
                        <p className="flex items-center gap-2 text-sm text-slate-600">
                          <CalendarDays size={14} className="text-slate-400" />
                          {formatDate(user.created_at)}
                        </p>
                      </td>
                      <td className="px-7 py-5 text-right">
                        <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-500">
                          <Eye size={14} />
                          Details soon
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

export default SuperAdminUsers;
