import { useCallback, useEffect, useRef, useState } from "react";
import {
  AlertCircle, CalendarDays, CheckCircle2, ChevronLeft, ChevronRight,
  ClipboardCheck, Clock3, Filter, Mail, MapPin, Phone, RefreshCw,
  Search, UserRound, X, XCircle,
} from "lucide-react";
import superAdminService from "../../services/superAdminService";

const statusConfig = {
  PENDING: { label: "Pending", icon: Clock3, badge: "bg-amber-50 text-amber-700 ring-amber-200" },
  APPROVED: { label: "Approved", icon: CheckCircle2, badge: "bg-emerald-50 text-emerald-700 ring-emerald-200" },
  REJECTED: { label: "Rejected", icon: XCircle, badge: "bg-rose-50 text-rose-700 ring-rose-200" },
};

const formatDate = (value) => value
  ? new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Dhaka" }).format(new Date(value))
  : "—";

const SuperAdminAreaRequests = () => {
  const [requests, setRequests] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, totalRequests: 0, totalPages: 0 });
  const [divisions, setDivisions] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [status, setStatus] = useState("PENDING");
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [divisionId, setDivisionId] = useState("");
  const [districtId, setDistrictId] = useState("");
  const [sortBy, setSortBy] = useState("created_at");
  const [sortOrder, setSortOrder] = useState("DESC");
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
  const [notice, setNotice] = useState(null);
  const [noticeVisible, setNoticeVisible] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [actionType, setActionType] = useState("");
  const [approvedName, setApprovedName] = useState("");
  const [rejectionReason, setRejectionReason] = useState("");
  const [saving, setSaving] = useState(false);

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

  const fetchRequests = useCallback(async (
    page = 1, selectedStatus = status, query = search,
    selectedDivision = divisionId, selectedDistrict = districtId,
    limit = pagination.limit, currentSortBy = sortBy, currentSortOrder = sortOrder
  ) => {
    try {
      setLoading(true);
      setError("");
      const params = { page, status: selectedStatus, limit, sortBy: currentSortBy, sortOrder: currentSortOrder };
      if (query) params.search = query;
      if (selectedDivision) params.divisionId = selectedDivision;
      if (selectedDistrict) params.districtId = selectedDistrict;
      const response = await superAdminService.getAreaRequests(params);
      if (!response?.success || !response?.data) throw new Error("The area request response was not in the expected format.");
      setRequests(response.data.areaRequests || []);
      setPagination(response.data.pagination || { page, limit, totalRequests: 0, totalPages: 0 });
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Unable to load area requests.");
    } finally {
      setLoading(false);
    }
  }, [status, search, divisionId, districtId, pagination.limit, sortBy, sortOrder]);

  useEffect(() => {
    const initialize = async () => {
      try {
        const response = await superAdminService.getDivisions();
        if (!response?.success) throw new Error("Unable to retrieve divisions.");
        setDivisions(response.divisions || []);
        await fetchRequests(1, "PENDING", "", "", "", 10, "created_at", "DESC");
      } catch (err) {
        setError(err.response?.data?.message || err.message || "Unable to initialize Area Requests.");
        setLoading(false);
      }
    };
    initialize();
  }, []);

  const chooseDivision = async (value) => {
    setDivisionId(value);
    setDistrictId("");
    if (!value) {
      setDistricts([]);
      return;
    }
    try {
      const response = await superAdminService.getDistricts(value);
      setDistricts(response.districts || []);
    } catch (err) {
      setNotice({ type: "error", message: err.response?.data?.message || "Unable to load districts." });
    }
  };

  const applyFilters = () => {
    const query = searchInput.trim();
    setSearch(query);
    fetchRequests(1, status, query, divisionId, districtId, pagination.limit, sortBy, sortOrder);
  };

  const clearFilters = () => {
    setSearchInput("");
    setSearch("");
    setDivisionId("");
    setDistrictId("");
    setDistricts([]);
    fetchRequests(1, status, "", "", "", pagination.limit, sortBy, sortOrder);
  };

  const changeStatus = (value) => {
    setStatus(value);
    fetchRequests(1, value, search, divisionId, districtId, pagination.limit, sortBy, sortOrder);
  };

  const changeSort = (column) => {
    const nextOrder = sortBy === column && sortOrder === "DESC" ? "ASC" : "DESC";
    setSortBy(column);
    setSortOrder(nextOrder);
    fetchRequests(1, status, search, divisionId, districtId, pagination.limit, column, nextOrder);
  };

  const openAction = (request, type) => {
    setSelectedRequest(request);
    setActionType(type);
    setApprovedName(request.requested_name || "");
    setRejectionReason("");
  };

  const submitAction = async (event) => {
    event.preventDefault();
    if (!selectedRequest) return;
    if (actionType === "approve" && !approvedName.trim()) {
      setNotice({ type: "error", message: "Approved area name cannot be empty." });
      return;
    }
    if (actionType === "reject" && !rejectionReason.trim()) {
      setNotice({ type: "error", message: "Please provide a rejection reason." });
      return;
    }
    try {
      setSaving(true);
      if (actionType === "approve") {
        await superAdminService.approveAreaRequest(selectedRequest.id, approvedName.trim());
        setNotice({ type: "success", message: "Area request approved successfully." });
      } else {
        await superAdminService.rejectAreaRequest(selectedRequest.id, rejectionReason.trim());
        setNotice({ type: "success", message: "Area request rejected successfully." });
      }
      setSelectedRequest(null);
      setActionType("");
      await fetchRequests(pagination.page, status, search, divisionId, districtId, pagination.limit, sortBy, sortOrder);
    } catch (err) {
      setNotice({ type: "error", message: err.response?.data?.message || "Unable to process this area request." });
    } finally {
      setSaving(false);
    }
  };

  const total = pagination.totalRequests || 0;
  const changePage = (page) => {
    if (page < 1 || page > pagination.totalPages || loading) return;
    paginationScrollY.current = (() => {
      const container = document.querySelector("[data-super-admin-scroll-container]");
      return { container, top: container?.scrollTop ?? 0 };
    })();
    fetchRequests(page, status, search, divisionId, districtId, pagination.limit, sortBy, sortOrder);
  };

    const firstItem = total ? (pagination.page - 1) * pagination.limit + 1 : 0;
  const lastItem = Math.min(pagination.page * pagination.limit, total);

  return (
    <main className="relative min-h-screen overflow-hidden bg-gradient-to-br from-slate-50 via-white to-indigo-50/40 px-5 py-8 sm:px-8 lg:px-10 xl:px-12">
      <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-indigo-200/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 -left-32 h-96 w-96 rounded-full bg-blue-200/20 blur-3xl" />
      <div className="relative mx-auto max-w-[1800px] space-y-8 pb-8">
        <header className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-indigo-50 px-3.5 py-2 text-xs font-bold uppercase tracking-wider text-indigo-600">
              <ClipboardCheck size={14} /> Request Management
            </div>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">Area Request Approval</h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500 sm:text-base">Review area requests submitted by venue owners and approve or reject them.</p>
          </div>
          <button type="button" onClick={() => fetchRequests(pagination.page)} disabled={loading}
            className="inline-flex items-center gap-2 self-start rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-600 shadow-sm transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600 disabled:opacity-50">
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} /> Refresh
          </button>
        </header>

        <section className="grid gap-4 sm:grid-cols-3">
          {[
            { label: "Requests in this view", value: total, icon: ClipboardCheck, tone: "bg-indigo-50 text-indigo-600" },
            { label: "Current filter", value: status === "ALL" ? "All statuses" : status.charAt(0) + status.slice(1).toLowerCase(), icon: Filter, tone: "bg-blue-50 text-blue-600" },
            { label: "Page", value: `${pagination.page} / ${Math.max(pagination.totalPages, 1)}`, icon: CalendarDays, tone: "bg-violet-50 text-violet-600" },
          ].map((item) => {
            const Icon = item.icon;
            return <div key={item.label} className="rounded-2xl border border-white bg-white/90 p-5 shadow-[0_8px_30px_rgba(15,23,42,0.04)]">
              <div className="flex items-center justify-between"><p className="text-sm font-semibold text-slate-500">{item.label}</p><div className={`rounded-xl p-2.5 ${item.tone}`}><Icon size={19} /></div></div>
              <p className="mt-3 text-2xl font-bold tracking-tight text-slate-900">{item.value}</p>
            </div>;
          })}
        </section>

        <section className="overflow-hidden rounded-3xl border border-white/80 bg-white/90 shadow-[0_8px_35px_rgba(15,23,42,0.05)] backdrop-blur-sm">
          <div className="border-b border-slate-100 bg-gradient-to-r from-white via-white to-indigo-50/40 px-6 py-7 sm:px-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div><h2 className="text-xl font-bold text-slate-900">Submitted Requests</h2><p className="mt-1.5 text-sm text-slate-500">Inspect owner details and request information before making a decision.</p></div>
              <span className="rounded-lg border border-slate-100 bg-white px-3.5 py-2 text-xs font-semibold text-slate-500">Showing {firstItem}–{lastItem} of {total}</span>
            </div>
            <div className="mt-5 flex flex-wrap gap-2">
              {["PENDING", "APPROVED", "REJECTED", "ALL"].map((value) => (
                <button key={value} type="button" onClick={() => changeStatus(value)}
                  className={`rounded-xl px-4 py-2.5 text-sm font-semibold transition ${status === value ? "bg-indigo-600 text-white shadow-md shadow-indigo-100" : "border border-slate-200 bg-white text-slate-600 hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600"}`}>
                  {value === "ALL" ? "All Requests" : value.charAt(0) + value.slice(1).toLowerCase()}
                </button>
              ))}
            </div>
            <div className="mt-4 grid gap-3 lg:grid-cols-[minmax(220px,1fr)_200px_200px_auto]">
              <div className="relative"><Search size={17} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                <input value={searchInput} onChange={(e) => setSearchInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && applyFilters()} placeholder="Search area, owner, email, district..."
                  className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-11 pr-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-indigo-300 focus:ring-4 focus:ring-indigo-100" />
              </div>
              <select value={divisionId} onChange={(e) => chooseDivision(e.target.value)} className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-600 outline-none focus:border-indigo-300 focus:ring-4 focus:ring-indigo-100">
                <option value="">All divisions</option>{divisions.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
              </select>
              <select value={districtId} onChange={(e) => setDistrictId(e.target.value)} disabled={!divisionId} className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-600 outline-none focus:border-indigo-300 focus:ring-4 focus:ring-indigo-100 disabled:bg-slate-50 disabled:text-slate-400">
                <option value="">All districts</option>{districts.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
              </select>
              <div className="flex gap-2">
                <button type="button" onClick={applyFilters} className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-700"><Filter size={15} /> Apply</button>
                <button type="button" onClick={clearFilters} title="Clear filters" className="rounded-xl border border-slate-200 bg-white px-3 text-slate-500 transition hover:bg-slate-50"><X size={16} /></button>
              </div>
            </div>
          </div>

          {error && <div className="mx-6 mt-5 flex items-start gap-3 rounded-xl border border-rose-100 bg-rose-50 px-4 py-3 text-sm text-rose-700 sm:mx-8"><AlertCircle size={17} className="mt-0.5 shrink-0" />{error}</div>}
          <>
            <div className="space-y-3 p-4 sm:hidden">
              {loading && <div className="rounded-xl bg-slate-50 px-4 py-8 text-center text-sm text-slate-500"><RefreshCw size={20} className="mx-auto mb-2 animate-spin text-indigo-500" />Loading area requests...</div>}
              {!loading && requests.length === 0 && <div className="rounded-xl bg-slate-50 px-4 py-8 text-center text-sm text-slate-500">No area requests found. Try another status or adjust your filters.</div>}
              {requests.map((request, index) => { const config = statusConfig[request.status] || statusConfig.PENDING; const StatusIcon = config.icon; return (
                <article key={request.id} className="kh-data-enter min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm" style={{ animationDelay: `${Math.min(index * 30, 180)}ms` }}>
                  <div className="flex items-start justify-between gap-3"><div className="min-w-0"><p className="break-words font-bold text-slate-900">{request.requested_name}</p><p className="mt-1 text-xs text-slate-400">Request #KH-{request.id}</p>{request.approved_name && <p className="mt-1 text-xs text-emerald-700">Approved as: {request.approved_name}</p>}</div><span className={`shrink-0 inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-[10px] font-semibold ring-1 ring-inset ${config.badge}`}><StatusIcon size={12} />{config.label}</span></div>
                  <div className="mt-3 space-y-2 border-t border-slate-100 pt-3 text-sm"><div><p className="text-[10px] font-bold uppercase tracking-wide text-slate-400">Owner</p><p className="font-semibold text-slate-700">{request.owner_name || "—"}</p><p className="break-all text-xs text-slate-500">{request.owner_email || "—"}</p>{request.owner_phone && <p className="text-xs text-slate-500">{request.owner_phone}</p>}</div><div><p className="text-[10px] font-bold uppercase tracking-wide text-slate-400">Location</p><p className="text-slate-600">{request.district_name || "—"}, {request.division_name || "—"}</p></div><p className="text-xs text-slate-500">Submitted: {formatDate(request.created_at)}</p></div>
                  <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3"><button type="button" onClick={() => { setSelectedRequest(request); setActionType("details"); }} className="rounded-xl border border-slate-200 px-3 py-2.5 text-xs font-semibold text-slate-700">Details</button>{request.status === "PENDING" && <><button type="button" onClick={() => openAction(request, "approve")} className="rounded-xl bg-emerald-600 px-3 py-2.5 text-xs font-semibold text-white">Approve</button><button type="button" onClick={() => openAction(request, "reject")} className="rounded-xl bg-rose-600 px-3 py-2.5 text-xs font-semibold text-white">Reject</button></>}</div>
                </article>
              ); })}
            </div>
            <div className="hidden overflow-x-auto sm:block">
            <table className="w-full min-w-[1100px] text-left">
              <thead className="bg-slate-50/80 text-[11px] font-bold uppercase tracking-wider text-slate-400"><tr>
                <th className="px-6 py-4 sm:px-8">Requested Area</th><th className="px-6 py-4">Owner</th><th className="px-6 py-4">Location</th>
                <th className="px-6 py-4"><button type="button" onClick={() => changeSort("created_at")} className="inline-flex items-center gap-1.5 hover:text-indigo-600">Submitted <CalendarDays size={13} /></button></th>
                <th className="px-6 py-4">Status</th><th className="px-6 py-4 text-right sm:pr-8">Actions</th>
              </tr></thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? <tr><td colSpan="6" className="px-6 py-16 text-center text-sm text-slate-400"><RefreshCw size={20} className="mx-auto mb-3 animate-spin" />Loading area requests...</td></tr>
                : requests.length === 0 ? <tr><td colSpan="6" className="px-6 py-16 text-center"><ClipboardCheck size={26} className="mx-auto mb-3 text-slate-300" /><p className="text-sm font-semibold text-slate-600">No area requests found</p><p className="mt-1 text-xs text-slate-400">Try another status or adjust your search and filters.</p></td></tr>
                : requests.map((request, index) => {
                  const config = statusConfig[request.status] || statusConfig.PENDING;
                  const StatusIcon = config.icon;
                  return <tr key={request.id} className="kh-data-enter align-top transition hover:bg-indigo-50/30" style={{ animationDelay: `${Math.min(index * 30, 180)}ms` }}>
                    <td className="px-6 py-5 sm:px-8"><p className="text-sm font-bold text-slate-800">{request.requested_name}</p><p className="mt-1 text-xs text-slate-400">Request #KH-{request.id}</p>{request.approved_name && <p className="mt-2 text-xs text-emerald-700">Approved as: {request.approved_name}</p>}</td>
                    <td className="px-6 py-5"><p className="text-sm font-semibold text-slate-700">{request.owner_name || "—"}</p><p className="mt-1 text-xs text-slate-500">{request.owner_email || "—"}</p>{request.owner_phone && <p className="mt-1 text-xs text-slate-500">{request.owner_phone}</p>}</td>
                    <td className="px-6 py-5"><p className="text-sm font-medium text-slate-700">{request.district_name || "—"}</p><p className="mt-1 text-xs text-slate-500">{request.division_name || "—"}</p></td>
                    <td className="px-6 py-5 text-sm text-slate-500">{formatDate(request.created_at)}</td>
                    <td className="px-6 py-5"><span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ring-1 ring-inset ${config.badge}`}><StatusIcon size={13} />{config.label}</span></td>
                    <td className="px-6 py-5 text-right sm:pr-8"><div className="flex justify-end gap-2">
                      <button type="button" onClick={() => { setSelectedRequest(request); setActionType("details"); }} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600">Details</button>
                      {request.status === "PENDING" && <>
                        <button type="button" onClick={() => openAction(request, "approve")} className="rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700">Approve</button>
                        <button type="button" onClick={() => openAction(request, "reject")} className="rounded-lg bg-rose-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-rose-700">Reject</button>
                      </>}
                    </div></td>
                  </tr>;
                })}
              </tbody>
            </table>
          </div>
            </>
          <div className="flex flex-col gap-4 border-t border-slate-100 px-6 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-8">
            <div className="flex items-center gap-2 text-xs text-slate-500">Rows per page
              <select value={pagination.limit} onChange={(e) => fetchRequests(1, status, search, divisionId, districtId, Number(e.target.value), sortBy, sortOrder)} className="rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-semibold text-slate-600 outline-none"><option value="10">10</option><option value="20">20</option><option value="50">50</option></select>
            </div>
            <div className="flex items-center justify-between gap-3 sm:justify-end"><span className="text-xs font-medium text-slate-500">Page {pagination.page} of {Math.max(pagination.totalPages, 1)}</span><div className="flex gap-1.5">
              <button type="button" disabled={pagination.page <= 1 || loading} onClick={() => changePage(pagination.page - 1)} className="rounded-lg border border-slate-200 bg-white p-2 text-slate-500 hover:bg-slate-50 disabled:opacity-40"><ChevronLeft size={16} /></button>
              <button type="button" disabled={pagination.page >= pagination.totalPages || loading} onClick={() => changePage(pagination.page + 1)} className="rounded-lg border border-slate-200 bg-white p-2 text-slate-500 hover:bg-slate-50 disabled:opacity-40"><ChevronRight size={16} /></button>
            </div></div>
          </div>
        </section>
      </div>

      {notice && <div className={`fixed left-1/2 top-8 z-[90] flex w-[calc(100%-2rem)] max-w-md -translate-x-1/2 items-start gap-3 rounded-2xl border bg-white p-4 shadow-xl transition-all duration-500 ease-in-out ${noticeVisible ? "translate-y-0 opacity-100" : "-translate-y-3 opacity-0"} ${notice.type === "success" ? "border-emerald-100" : "border-rose-100"}`}>
        {notice.type === "success" ? <CheckCircle2 size={20} className="mt-0.5 shrink-0 text-emerald-500" /> : <AlertCircle size={20} className="mt-0.5 shrink-0 text-rose-500" />}
        <p className="flex-1 text-sm font-medium text-slate-700">{notice.message}</p>
        <button type="button" onClick={() => { setNoticeVisible(false); window.setTimeout(() => setNotice(null), 500); }} className="text-slate-400 hover:text-slate-700"><X size={16} /></button>
      </div>}

      {selectedRequest && (actionType === "details" || actionType === "approve" || actionType === "reject") && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-950/45 px-4 py-8 backdrop-blur-sm" onMouseDown={(e) => e.target === e.currentTarget && !saving && (setSelectedRequest(null), setActionType(""))}>
          <div className="w-full max-w-xl overflow-hidden rounded-3xl border border-white/70 bg-white shadow-2xl">
            <div className="flex items-start justify-between border-b border-slate-100 bg-gradient-to-r from-white to-indigo-50/70 px-6 py-5">
              <div><div className="mb-2 inline-flex rounded-lg bg-indigo-50 p-2 text-indigo-600"><MapPin size={18} /></div>
                <h2 className="text-xl font-bold text-slate-900">{actionType === "details" ? "Area Request Details" : actionType === "approve" ? "Approve Area Request" : "Reject Area Request"}</h2>
                <p className="mt-1 text-sm text-slate-500">Request #KH-{selectedRequest.id} · {selectedRequest.requested_name}</p>
              </div>
              <button type="button" onClick={() => { setSelectedRequest(null); setActionType(""); }} disabled={saving} className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"><X size={18} /></button>
            </div>

            {actionType === "details" ? <div className="space-y-5 px-6 py-6">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-slate-100 bg-slate-50 p-4"><p className="text-xs font-bold uppercase tracking-wide text-slate-400">Requested area</p><p className="mt-1 text-sm font-semibold text-slate-800">{selectedRequest.requested_name}</p></div>
                <div className="rounded-xl border border-slate-100 bg-slate-50 p-4"><p className="text-xs font-bold uppercase tracking-wide text-slate-400">Location</p><p className="mt-1 text-sm font-semibold text-slate-800">{selectedRequest.district_name}, {selectedRequest.division_name}</p></div>
              </div>
              <div><p className="text-xs font-bold uppercase tracking-wide text-slate-400">Submitted by</p><p className="mt-2 text-sm font-semibold text-slate-800">{selectedRequest.owner_name || "—"}</p><div className="mt-2 space-y-1.5 text-sm text-slate-500"><p className="flex items-center gap-2"><Mail size={14} />{selectedRequest.owner_email || "—"}</p><p className="flex items-center gap-2"><Phone size={14} />{selectedRequest.owner_phone || "Not provided"}</p></div></div>
              <div><p className="text-xs font-bold uppercase tracking-wide text-slate-400">Verification description</p><p className="mt-2 rounded-xl border border-slate-100 bg-slate-50 p-4 text-sm leading-6 text-slate-600">{selectedRequest.verification_description || "No description provided."}</p></div>
              <div className="grid gap-3 sm:grid-cols-2"><div><p className="text-xs font-bold uppercase tracking-wide text-slate-400">Submitted</p><p className="mt-1 text-sm text-slate-700">{formatDate(selectedRequest.created_at)}</p></div><div><p className="text-xs font-bold uppercase tracking-wide text-slate-400">Status</p><p className="mt-1 text-sm font-semibold text-slate-700">{selectedRequest.status}</p></div></div>
              {selectedRequest.approved_name && <p className="text-sm text-emerald-700">Approved name: <strong>{selectedRequest.approved_name}</strong></p>}
              {selectedRequest.rejection_reason && <div><p className="text-xs font-bold uppercase tracking-wide text-slate-400">Rejection reason</p><p className="mt-1 text-sm leading-6 text-rose-700">{selectedRequest.rejection_reason}</p></div>}
              <div className="flex justify-end border-t border-slate-100 pt-4"><button type="button" onClick={() => { setSelectedRequest(null); setActionType(""); }} className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-700">Close</button></div>
            </div> : <form onSubmit={submitAction} className="space-y-5 px-6 py-6">
              <div className="rounded-xl border border-slate-100 bg-slate-50 p-4"><p className="text-xs font-bold uppercase tracking-wide text-slate-400">Owner's request</p><p className="mt-1 text-sm font-semibold text-slate-800">{selectedRequest.requested_name}</p><p className="mt-1 text-xs text-slate-500">{selectedRequest.district_name}, {selectedRequest.division_name}</p></div>
              {actionType === "approve" ? <div><label className="mb-2 block text-xs font-bold uppercase tracking-wide text-slate-500">Approved area name</label><input autoFocus required maxLength={100} value={approvedName} onChange={(e) => setApprovedName(e.target.value)} className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none focus:border-indigo-300 focus:ring-4 focus:ring-indigo-100" /><p className="mt-2 text-xs text-slate-400">You can keep the requested name or adjust it before approval.</p></div>
              : <div><label className="mb-2 block text-xs font-bold uppercase tracking-wide text-slate-500">Reason for rejection</label><textarea autoFocus required maxLength={1000} rows={4} value={rejectionReason} onChange={(e) => setRejectionReason(e.target.value)} placeholder="Explain why this area request cannot be approved..." className="w-full resize-none rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none placeholder:text-slate-400 focus:border-rose-300 focus:ring-4 focus:ring-rose-100" /><p className="mt-1 text-right text-xs text-slate-400">{rejectionReason.length}/1000</p></div>}
              <div className="flex justify-end gap-2 border-t border-slate-100 pt-4"><button type="button" onClick={() => { setSelectedRequest(null); setActionType(""); }} disabled={saving} className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50">Cancel</button><button type="submit" disabled={saving} className={`inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white shadow-sm disabled:opacity-50 ${actionType === "approve" ? "bg-emerald-600 hover:bg-emerald-700" : "bg-rose-600 hover:bg-rose-700"}`}>{saving ? <RefreshCw size={15} className="animate-spin" /> : actionType === "approve" ? <CheckCircle2 size={15} /> : <XCircle size={15} />}{saving ? "Processing..." : actionType === "approve" ? "Confirm Approval" : "Confirm Rejection"}</button></div>
            </form>}
          </div>
        </div>
      )}
    </main>
  );
};

export default SuperAdminAreaRequests;
