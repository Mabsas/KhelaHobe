import { useCallback, useEffect, useRef, useState } from "react";
import {
  AlertCircle, CalendarDays, CheckCircle2, ChevronLeft, ChevronRight,
  Eye, EyeOff, Filter, Mail, MessageSquare, RefreshCw, Search, Star,
  Trash2, UserRound, Building2, X,
} from "lucide-react";
import superAdminService from "../../services/superAdminService";

const statusConfig = {
  VISIBLE: { label: "Visible", icon: Eye, badge: "bg-emerald-50 text-emerald-700 ring-emerald-200" },
  HIDDEN: { label: "Hidden", icon: EyeOff, badge: "bg-amber-50 text-amber-700 ring-amber-200" },
};

const formatDate = (value) => value
  ? new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Dhaka" }).format(new Date(value))
  : "—";

const RatingStars = ({ rating }) => (
  <div className="inline-flex items-center gap-1" aria-label={`${rating} out of 5 stars`}>
    {Array.from({ length: 5 }, (_, index) => (
      <Star key={index} size={14} className={index < rating ? "fill-amber-400 text-amber-400" : "text-slate-200"} />
    ))}
    <span className="ml-1 text-xs font-bold text-slate-600">{rating}/5</span>
  </div>
);

const SuperAdminReviews = () => {
  const [reviews, setReviews] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, totalReviews: 0, totalPages: 0 });
  const [status, setStatus] = useState("ALL");
  const [rating, setRating] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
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
  const [selectedReview, setSelectedReview] = useState(null);
  const [confirmAction, setConfirmAction] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    if (!notice) { setNoticeVisible(false); return undefined; }
    setNoticeVisible(true);
    if (notice.type !== "success") return undefined;
    const hideTimer = window.setTimeout(() => setNoticeVisible(false), 2600);
    const clearTimer = window.setTimeout(() => setNotice(null), 3100);
    return () => { window.clearTimeout(hideTimer); window.clearTimeout(clearTimer); };
  }, [notice]);

  const fetchReviews = useCallback(async (
    page = 1, selectedStatus = status, query = search,
    selectedRating = rating, limit = pagination.limit,
    currentSortBy = sortBy, currentSortOrder = sortOrder
  ) => {
    try {
      setLoading(true);
      setError("");
      const params = { page, status: selectedStatus, limit, sortBy: currentSortBy, sortOrder: currentSortOrder };
      if (query) params.search = query;
      if (selectedRating) params.rating = Number(selectedRating);
      const response = await superAdminService.getReviews(params);
      if (!response?.success || !response?.data) throw new Error("Review response was not in the expected format.");
      setReviews(response.data.reviews || []);
      setPagination(response.data.pagination || { page, limit, totalReviews: 0, totalPages: 0 });
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Unable to load reviews.");
    } finally {
      setLoading(false);
    }
  }, [status, search, rating, pagination.limit, sortBy, sortOrder]);

  const changePage = (page) => {
    if (page < 1 || page > pagination.totalPages || loading) return;
    paginationScrollY.current = (() => {
      const container = document.querySelector("[data-super-admin-scroll-container]");
      return { container, top: container?.scrollTop ?? 0 };
    })();
    fetchReviews(page);
  };

  useEffect(() => { fetchReviews(1, "ALL", "", "", 10, "created_at", "DESC"); }, []);

  const applyFilters = () => {
    const query = searchInput.trim();
    setSearch(query);
    fetchReviews(1, status, query, rating, pagination.limit, sortBy, sortOrder);
  };

  const clearFilters = () => {
    setSearchInput("");
    setSearch("");
    setRating("");
    fetchReviews(1, status, "", "", pagination.limit, sortBy, sortOrder);
  };

  const changeStatus = (value) => {
    setStatus(value);
    fetchReviews(1, value, search, rating, pagination.limit, sortBy, sortOrder);
  };

  const changeSort = (column) => {
    const nextOrder = sortBy === column && sortOrder === "DESC" ? "ASC" : "DESC";
    setSortBy(column);
    setSortOrder(nextOrder);
    fetchReviews(1, status, search, rating, pagination.limit, column, nextOrder);
  };

  const runAction = async () => {
    if (!confirmAction) return;
    try {
      setActionLoading(true);
      if (confirmAction.action === "hide") {
        await superAdminService.hideReview(confirmAction.review.id);
        setNotice({ type: "success", message: "Review hidden successfully." });
      } else if (confirmAction.action === "restore") {
        await superAdminService.restoreReview(confirmAction.review.id);
        setNotice({ type: "success", message: "Review restored successfully." });
      } else {
        await superAdminService.deleteReview(confirmAction.review.id);
        setNotice({ type: "success", message: "Review permanently deleted." });
      }
      setConfirmAction(null);
      if (selectedReview?.id === confirmAction.review.id) setSelectedReview(null);
      await fetchReviews(pagination.page, status, search, rating, pagination.limit, sortBy, sortOrder);
    } catch (err) {
      setNotice({ type: "error", message: err.response?.data?.message || "Unable to complete this action." });
    } finally {
      setActionLoading(false);
    }
  };

  const total = pagination.totalReviews || 0;
  const firstItem = total ? (pagination.page - 1) * pagination.limit + 1 : 0;
  const lastItem = Math.min(pagination.page * pagination.limit, total);

  return (
    <main className="relative min-h-screen overflow-hidden bg-gradient-to-br from-slate-50 via-white to-indigo-50/40 px-5 py-8 sm:px-8 lg:px-10 xl:px-12">
      <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-indigo-200/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 -left-32 h-96 w-96 rounded-full bg-blue-200/20 blur-3xl" />
      <div className="relative mx-auto max-w-[1800px] space-y-8 pb-8">
        <header className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-indigo-50 px-3.5 py-2 text-xs font-bold uppercase tracking-wider text-indigo-600"><MessageSquare size={14} /> Platform Moderation</div>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">Review Moderation</h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500 sm:text-base">Review customer feedback, manage visibility, and remove inappropriate reviews when necessary.</p>
          </div>
          <button type="button" onClick={() => fetchReviews(pagination.page)} disabled={loading} className="inline-flex items-center gap-2 self-start rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-600 shadow-sm transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600 disabled:opacity-50"><RefreshCw size={16} className={loading ? "animate-spin" : ""} /> Refresh</button>
        </header>

        <section className="grid gap-4 sm:grid-cols-3">
          {[
            { label: "Reviews in this view", value: total, icon: MessageSquare, tone: "bg-indigo-50 text-indigo-600" },
            { label: "Current visibility", value: status === "ALL" ? "All reviews" : status === "VISIBLE" ? "Visible" : "Hidden", icon: Eye, tone: "bg-blue-50 text-blue-600" },
            { label: "Page", value: `${pagination.page} / ${Math.max(pagination.totalPages, 1)}`, icon: CalendarDays, tone: "bg-violet-50 text-violet-600" },
          ].map((item) => { const Icon = item.icon; return <div key={item.label} className="rounded-2xl border border-white bg-white/90 p-5 shadow-[0_8px_30px_rgba(15,23,42,0.04)]"><div className="flex items-center justify-between"><p className="text-sm font-semibold text-slate-500">{item.label}</p><div className={`rounded-xl p-2.5 ${item.tone}`}><Icon size={19} /></div></div><p className="mt-3 text-2xl font-bold tracking-tight text-slate-900">{item.value}</p></div>; })}
        </section>

        <section className="overflow-hidden rounded-3xl border border-white/80 bg-white/90 shadow-[0_8px_35px_rgba(15,23,42,0.05)] backdrop-blur-sm">
          <div className="border-b border-slate-100 bg-gradient-to-r from-white via-white to-indigo-50/40 px-6 py-7 sm:px-8">
            <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-xl font-bold text-slate-900">Customer Reviews</h2><p className="mt-1.5 text-sm text-slate-500">Inspect reviewer details and feedback before taking moderation action.</p></div><span className="rounded-lg border border-slate-100 bg-white px-3.5 py-2 text-xs font-semibold text-slate-500">Showing {firstItem}–{lastItem} of {total}</span></div>
            <div className="mt-5 flex flex-wrap gap-2">
              {["ALL", "VISIBLE", "HIDDEN"].map((value) => <button key={value} type="button" onClick={() => changeStatus(value)} className={`rounded-xl px-4 py-2.5 text-sm font-semibold transition ${status === value ? "bg-indigo-600 text-white shadow-md shadow-indigo-100" : "border border-slate-200 bg-white text-slate-600 hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600"}`}>{value === "ALL" ? "All Reviews" : value.charAt(0) + value.slice(1).toLowerCase()}</button>)}
            </div>
            <div className="mt-4 grid gap-3 lg:grid-cols-[minmax(220px,1fr)_190px_auto]">
              <div className="relative"><Search size={17} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" /><input value={searchInput} onChange={(e) => setSearchInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && applyFilters()} placeholder="Search reviewer, email or venue..." className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-11 pr-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-indigo-300 focus:ring-4 focus:ring-indigo-100" /></div>
              <select value={rating} onChange={(e) => setRating(e.target.value)} className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-600 outline-none focus:border-indigo-300 focus:ring-4 focus:ring-indigo-100"><option value="">All ratings</option>{[5,4,3,2,1].map((value) => <option key={value} value={value}>{value} stars</option>)}</select>
              <div className="flex gap-2"><button type="button" onClick={applyFilters} className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-700"><Filter size={15} /> Apply</button><button type="button" onClick={clearFilters} title="Clear filters" className="rounded-xl border border-slate-200 bg-white px-3 text-slate-500 transition hover:bg-slate-50"><X size={16} /></button></div>
            </div>
          </div>

          {error && <div className="mx-6 mt-5 flex items-start gap-3 rounded-xl border border-rose-100 bg-rose-50 px-4 py-3 text-sm text-rose-700 sm:mx-8"><AlertCircle size={17} className="mt-0.5 shrink-0" />{error}</div>}
          <>
            <div className="space-y-3 p-4 sm:hidden">
              {loading && <div className="rounded-xl bg-slate-50 px-4 py-8 text-center text-sm text-slate-500"><RefreshCw size={20} className="mx-auto mb-2 animate-spin text-indigo-500" />Loading reviews...</div>}
              {!loading && reviews.length === 0 && <div className="rounded-xl bg-slate-50 px-4 py-8 text-center text-sm text-slate-500">No reviews found. Try another status or adjust your filters.</div>}
              {reviews.map((review, index) => { const config = statusConfig[review.status] || statusConfig.VISIBLE; const StatusIcon = config.icon; return (
                <article key={review.id} className="kh-data-enter min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm" style={{ animationDelay: `${Math.min(index * 30, 180)}ms` }}>
                  <div className="flex items-start justify-between gap-3"><div className="min-w-0"><p className="break-words font-bold text-slate-900">{review.reviewerName || "—"}</p><p className="break-all text-xs text-slate-500">{review.reviewerEmail || "—"}</p><p className="mt-1 text-[11px] text-slate-400">Review #{review.id}</p></div><span className={`shrink-0 inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-[10px] font-semibold ring-1 ring-inset ${config.badge}`}><StatusIcon size={12} />{config.label}</span></div>
                  <div className="mt-3 space-y-2 border-t border-slate-100 pt-3"><div><p className="text-[10px] font-bold uppercase tracking-wide text-slate-400">Venue</p><p className="text-sm font-semibold text-slate-700">{review.venueName || "—"} <span className="text-xs font-normal text-slate-400">#{review.venueId}</span></p></div><div><p className="text-[10px] font-bold uppercase tracking-wide text-slate-400">Rating</p><RatingStars rating={review.rating} /></div><div><p className="text-[10px] font-bold uppercase tracking-wide text-slate-400">Comment</p><p className="break-words whitespace-pre-wrap text-sm leading-5 text-slate-600">{review.comment || "No written comment"}</p></div><p className="text-xs text-slate-500">Submitted: {formatDate(review.createdAt)}</p></div>
                  <div className="mt-3 grid grid-cols-2 gap-2"><button type="button" onClick={() => setSelectedReview(review)} className="rounded-xl border border-slate-200 px-3 py-2.5 text-xs font-semibold text-slate-700">Details</button>{review.status === "VISIBLE" ? <button type="button" onClick={() => setConfirmAction({ review, action: "hide" })} className="rounded-xl bg-amber-500 px-3 py-2.5 text-xs font-semibold text-white">Hide</button> : <button type="button" onClick={() => setConfirmAction({ review, action: "restore" })} className="rounded-xl bg-emerald-600 px-3 py-2.5 text-xs font-semibold text-white">Restore</button>}<button type="button" onClick={() => setConfirmAction({ review, action: "delete" })} className="col-span-2 rounded-xl border border-rose-200 px-3 py-2.5 text-xs font-semibold text-rose-600">Delete review</button></div>
                </article>
              ); })}
            </div>
            <div className="hidden overflow-x-auto sm:block">
            <table className="w-full min-w-[1050px] text-left">
              <thead className="bg-slate-50/80 text-[11px] font-bold uppercase tracking-wider text-slate-400"><tr><th className="px-6 py-4 sm:px-8">Reviewer</th><th className="px-6 py-4">Venue</th><th className="px-6 py-4"><button type="button" onClick={() => changeSort("rating")} className="inline-flex items-center gap-1.5 hover:text-indigo-600">Rating <Star size={13} /></button></th><th className="px-6 py-4">Comment</th><th className="px-6 py-4"><button type="button" onClick={() => changeSort("created_at")} className="inline-flex items-center gap-1.5 hover:text-indigo-600">Submitted <CalendarDays size={13} /></button></th><th className="px-6 py-4">Status</th><th className="px-6 py-4 text-right sm:pr-8">Actions</th></tr></thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? <tr><td colSpan="7" className="px-6 py-16 text-center text-sm text-slate-400"><RefreshCw size={20} className="mx-auto mb-3 animate-spin" />Loading reviews...</td></tr>
                  : reviews.length === 0 ? <tr><td colSpan="7" className="px-6 py-16 text-center"><MessageSquare size={26} className="mx-auto mb-3 text-slate-300" /><p className="text-sm font-semibold text-slate-600">No reviews found</p><p className="mt-1 text-xs text-slate-400">Try another status or adjust your search and filters.</p></td></tr>
                  : reviews.map((review, index) => { const config = statusConfig[review.status] || statusConfig.VISIBLE; const StatusIcon = config.icon; return <tr key={review.id} className="kh-data-enter align-top transition hover:bg-indigo-50/30" style={{ animationDelay: `${Math.min(index * 30, 180)}ms` }}>
                    <td className="px-6 py-5 sm:px-8"><p className="text-sm font-bold text-slate-800">{review.reviewerName || "—"}</p><p className="mt-1 text-xs text-slate-500">{review.reviewerEmail || "—"}</p><p className="mt-1 text-xs text-slate-400">Review #{review.id}</p></td>
                    <td className="px-6 py-5"><p className="text-sm font-semibold text-slate-700">{review.venueName || "—"}</p><p className="mt-1 text-xs text-slate-400">Venue #{review.venueId}</p></td>
                    <td className="px-6 py-5"><RatingStars rating={review.rating} /></td>
                    <td className="max-w-[260px] px-6 py-5"><p className="line-clamp-2 whitespace-pre-wrap text-sm leading-5 text-slate-600">{review.comment || "No written comment"}</p></td>
                    <td className="px-6 py-5 text-sm text-slate-500">{formatDate(review.createdAt)}</td>
                    <td className="px-6 py-5"><span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ring-1 ring-inset ${config.badge}`}><StatusIcon size={13} />{config.label}</span></td>
                    <td className="px-6 py-5 text-right sm:pr-8"><div className="flex justify-end gap-2"><button type="button" onClick={() => setSelectedReview(review)} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600">Details</button>{review.status === "VISIBLE" ? <button type="button" onClick={() => setConfirmAction({ review, action: "hide" })} className="rounded-lg bg-amber-500 px-3 py-2 text-xs font-semibold text-white transition hover:bg-amber-600">Hide</button> : <button type="button" onClick={() => setConfirmAction({ review, action: "restore" })} className="rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700">Restore</button>}<button type="button" onClick={() => setConfirmAction({ review, action: "delete" })} className="rounded-lg border border-rose-200 bg-white px-3 py-2 text-xs font-semibold text-rose-600 transition hover:bg-rose-50">Delete</button></div></td>
                  </tr>; })}
              </tbody>
            </table>
          </div>
            </>
          <div className="flex flex-col gap-4 border-t border-slate-100 px-6 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-8">
            <div className="flex items-center gap-2 text-xs text-slate-500">Rows per page <select value={pagination.limit} onChange={(e) => fetchReviews(1, status, search, rating, Number(e.target.value), sortBy, sortOrder)} className="rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-semibold text-slate-600 outline-none"><option value="10">10</option><option value="20">20</option><option value="50">50</option></select></div>
            <div className="flex items-center justify-between gap-3 sm:justify-end"><span className="text-xs font-medium text-slate-500">Page {pagination.page} of {Math.max(pagination.totalPages, 1)}</span><div className="flex gap-1.5"><button type="button" disabled={pagination.page <= 1 || loading} onClick={() => changePage(pagination.page - 1)} className="rounded-lg border border-slate-200 bg-white p-2 text-slate-500 hover:bg-slate-50 disabled:opacity-40"><ChevronLeft size={16} /></button><button type="button" disabled={pagination.page >= pagination.totalPages || loading} onClick={() => changePage(pagination.page + 1)} className="rounded-lg border border-slate-200 bg-white p-2 text-slate-500 hover:bg-slate-50 disabled:opacity-40"><ChevronRight size={16} /></button></div></div>
          </div>
        </section>
      </div>

      {notice && <div role="status" className={`fixed left-1/2 top-8 z-[300] flex w-[calc(100%-2rem)] max-w-md -translate-x-1/2 items-start gap-3 rounded-2xl border bg-white p-4 shadow-xl transition-all duration-500 ease-in-out ${noticeVisible ? "translate-y-0 opacity-100" : "-translate-y-3 opacity-0"} ${notice.type === "success" ? "border-emerald-200 text-emerald-800" : "border-rose-200 text-rose-800"}`}><div className={`mt-0.5 rounded-lg p-1.5 ${notice.type === "success" ? "bg-emerald-50 text-emerald-600" : "bg-rose-50 text-rose-600"}`}>{notice.type === "success" ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}</div><p className="flex-1 text-sm font-medium">{notice.message}</p><button type="button" onClick={() => { setNoticeVisible(false); window.setTimeout(() => setNotice(null), 500); }} className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"><X size={16} /></button></div>}

      {selectedReview && <div className="fixed inset-0 z-[180] flex items-center justify-center overflow-y-auto bg-slate-950/45 p-4 backdrop-blur-sm" onMouseDown={(e) => { if (e.target === e.currentTarget) setSelectedReview(null); }}>
        <section className="my-8 w-full max-w-xl overflow-hidden rounded-3xl bg-white shadow-2xl">
          <div className="flex items-start justify-between border-b border-slate-100 px-6 py-5"><div><p className="text-xs font-bold uppercase tracking-wider text-indigo-600">Review #{selectedReview.id}</p><h2 className="mt-1 text-xl font-bold text-slate-900">Review Details</h2></div><button type="button" onClick={() => setSelectedReview(null)} className="rounded-xl p-2 text-slate-400 hover:bg-slate-100"><X size={19} /></button></div>
          <div className="space-y-5 px-6 py-6">
            <div className="rounded-xl bg-slate-50 p-4"><p className="text-xs font-bold uppercase tracking-wide text-slate-400">Rating</p><div className="mt-2"><RatingStars rating={selectedReview.rating} /></div></div>
            <div className="grid gap-3 sm:grid-cols-2"><div className="rounded-xl border border-slate-100 p-4"><p className="text-xs font-bold uppercase tracking-wide text-slate-400">Reviewer</p><p className="mt-2 flex items-center gap-2 text-sm font-semibold text-slate-700"><UserRound size={15} className="text-indigo-500" />{selectedReview.reviewerName}</p><p className="mt-1 break-all text-xs text-slate-500">{selectedReview.reviewerEmail}</p></div><div className="rounded-xl border border-slate-100 p-4"><p className="text-xs font-bold uppercase tracking-wide text-slate-400">Venue</p><p className="mt-2 flex items-center gap-2 text-sm font-semibold text-slate-700"><Building2 size={15} className="text-indigo-500" />{selectedReview.venueName}</p><p className="mt-1 text-xs text-slate-500">Venue #{selectedReview.venueId}</p></div></div>
            <div><p className="text-xs font-bold uppercase tracking-wide text-slate-400">Customer comment</p><p className="mt-2 whitespace-pre-wrap rounded-xl border border-slate-100 bg-white p-4 text-sm leading-6 text-slate-700">{selectedReview.comment || "No written comment was provided."}</p></div>
            <div className="grid gap-3 sm:grid-cols-2"><div><p className="text-xs font-bold uppercase tracking-wide text-slate-400">Submitted</p><p className="mt-1 text-sm text-slate-700">{formatDate(selectedReview.createdAt)}</p></div><div><p className="text-xs font-bold uppercase tracking-wide text-slate-400">Visibility</p><p className="mt-1 text-sm font-semibold text-slate-700">{statusConfig[selectedReview.status]?.label || selectedReview.status}</p></div></div>
            <div className="flex justify-end border-t border-slate-100 pt-4"><button type="button" onClick={() => setSelectedReview(null)} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50">Close</button></div>
          </div>
        </section>
      </div>}

      {confirmAction && <div className="fixed inset-0 z-[200] flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-sm">
        <section className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
          <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${confirmAction.action === "delete" ? "bg-rose-50 text-rose-600" : confirmAction.action === "hide" ? "bg-amber-50 text-amber-600" : "bg-emerald-50 text-emerald-600"}`}>{confirmAction.action === "delete" ? <Trash2 size={22} /> : confirmAction.action === "hide" ? <EyeOff size={22} /> : <Eye size={22} />}</div>
          <h3 className="mt-4 text-lg font-bold text-slate-900">{confirmAction.action === "delete" ? "Permanently delete this review?" : confirmAction.action === "hide" ? "Hide this review?" : "Restore this review?"}</h3>
          <p className="mt-2 text-sm leading-6 text-slate-500">{confirmAction.action === "delete" ? "This will permanently remove the review from KhelaHobe. This action cannot be undone." : confirmAction.action === "hide" ? "This review will no longer be visible to customers on the venue page. You can restore it later." : "This review will become visible to customers on the venue page again."}</p>
          <div className="mt-6 flex justify-end gap-3"><button type="button" disabled={actionLoading} onClick={() => setConfirmAction(null)} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50">Cancel</button><button type="button" disabled={actionLoading} onClick={runAction} className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60 ${confirmAction.action === "delete" ? "bg-rose-600 hover:bg-rose-700" : confirmAction.action === "hide" ? "bg-amber-500 hover:bg-amber-600" : "bg-emerald-600 hover:bg-emerald-700"}`}>{actionLoading && <RefreshCw size={14} className="animate-spin" />}{actionLoading ? "Please wait..." : confirmAction.action === "delete" ? "Delete permanently" : confirmAction.action === "hide" ? "Hide review" : "Restore review"}</button></div>
        </section>
      </div>}
    </main>
  );
};

export default SuperAdminReviews;
