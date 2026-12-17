import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  Activity, Search, RefreshCw, ChevronLeft, ChevronRight, Plus,
  Pencil, Trash2, X, CheckCircle2, AlertCircle, Layers3, CalendarDays,
  ArrowUpDown, Filter,
} from "lucide-react";
import superAdminService from "../../services/superAdminService";

const formatDate = (value) => value
  ? new Intl.DateTimeFormat("en-GB", {
      day: "2-digit", month: "short", year: "numeric", timeZone: "Asia/Dhaka",
    }).format(new Date(value))
  : "—";

const SuperAdminActivities = () => {
  const [activities, setActivities] = useState([]);
  const [categories, setCategories] = useState([]);
  const [categoryCounts, setCategoryCounts] = useState({});
  const [pagination, setPagination] = useState({ page: 1, limit: 10, totalActivities: 0, totalPages: 0 });
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [sortBy, setSortBy] = useState("name");
  const [sortOrder, setSortOrder] = useState("ASC");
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
  const [editor, setEditor] = useState(null);
  const [activityName, setActivityName] = useState("");
  const [activityCategory, setActivityCategory] = useState("");
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchCategories = useCallback(async () => {
    const response = await superAdminService.getCategories({ page: 1, limit: 50 });
    if (!response?.success || !response?.data) {
      throw new Error("Unable to retrieve activity categories.");
    }
    const rows = response.data.categories || [];
    setCategories(rows);
    return rows;
  }, []);

  const fetchActivities = useCallback(async (
    page = 1,
    query = search,
    selectedCategory = categoryId,
    limit = pagination.limit,
    currentSortBy = sortBy,
    currentSortOrder = sortOrder
  ) => {
    try {
      setLoading(true);
      setError("");
      const params = { page, limit, sortBy: currentSortBy, sortOrder: currentSortOrder };
      if (query) params.search = query;
      if (selectedCategory) params.categoryId = selectedCategory;
      const response = await superAdminService.getActivities(params);
      if (!response?.success || !response?.data) {
        throw new Error("The activity list response was not in the expected format.");
      }
      setActivities(response.data.activities || []);
      setPagination(response.data.pagination || { page, limit, totalActivities: 0, totalPages: 0 });
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Unable to load activities.");
    } finally {
      setLoading(false);
    }
  }, [search, categoryId, pagination.limit, sortBy, sortOrder]);

  const refreshCategoryCounts = useCallback(async (categoryRows) => {
    try {
      const pairs = await Promise.all(categoryRows.map(async (category) => {
        const response = await superAdminService.getActivities({
          page: 1, limit: 10, categoryId: category.id, sortBy: "name", sortOrder: "ASC",
        });
        return [category.id, response?.data?.pagination?.totalActivities ?? 0];
      }));
      setCategoryCounts(Object.fromEntries(pairs));
    } catch {
      setCategoryCounts({});
    }
  }, []);

  useEffect(() => {
    const initialize = async () => {
      try {
        const rows = await fetchCategories();
        await Promise.all([
          fetchActivities(1, "", "", 10, "name", "ASC"),
          refreshCategoryCounts(rows),
        ]);
      } catch (err) {
        setError(err.response?.data?.message || err.message || "Unable to initialize activity management.");
        setLoading(false);
      }
    };
    initialize();
  }, []);

  const totalCategoryActivities = useMemo(
    () => Object.values(categoryCounts).reduce((sum, count) => sum + count, 0),
    [categoryCounts]
  );

  const applySearch = () => {
    const query = searchInput.trim();
    setSearch(query);
    fetchActivities(1, query, categoryId, pagination.limit, sortBy, sortOrder);
  };

  const clearSearch = () => {
    setSearchInput("");
    setSearch("");
    fetchActivities(1, "", categoryId, pagination.limit, sortBy, sortOrder);
  };

  const chooseCategory = (id) => {
    setCategoryId(id);
    fetchActivities(1, search, id, pagination.limit, sortBy, sortOrder);
  };

  const changeSort = (column) => {
    const nextOrder = sortBy === column && sortOrder === "ASC" ? "DESC" : "ASC";
    setSortBy(column);
    setSortOrder(nextOrder);
    fetchActivities(1, search, categoryId, pagination.limit, column, nextOrder);
  };

  const changeLimit = (event) => {
    const nextLimit = Number(event.target.value);
    fetchActivities(1, search, categoryId, nextLimit, sortBy, sortOrder);
  };

  const changePage = (page) => {
    if (page >= 1 && page <= pagination.totalPages && !loading) {
      paginationScrollY.current = (() => {
      const container = document.querySelector("[data-super-admin-scroll-container]");
      return { container, top: container?.scrollTop ?? 0 };
    })();
      fetchActivities(page, search, categoryId, pagination.limit, sortBy, sortOrder);
    }
  };

  const openEditor = (activity = null) => {
    setEditor(activity || { isNew: true });
    setActivityName(activity?.name || "");
    setActivityCategory(activity?.category_id ? String(activity.category_id) : (categories[0] ? String(categories[0].id) : ""));
  };

  const saveActivity = async () => {
    const trimmedName = activityName.trim();
    if (!trimmedName) {
      setNotice({ type: "error", message: "Please enter an activity name." });
      return;
    }
    if (!editor?.id && !activityCategory) {
      setNotice({ type: "error", message: "Please select a category." });
      return;
    }
    try {
      setSaving(true);
      if (editor?.id) {
        await superAdminService.updateActivity(editor.id, trimmedName);
        setNotice({ type: "success", message: "Activity updated successfully." });
      } else {
        await superAdminService.createActivity({ categoryId: Number(activityCategory), name: trimmedName });
        setNotice({ type: "success", message: "Activity created successfully." });
      }
      setEditor(null);
      const rows = categories;
      await Promise.all([
        fetchActivities(1, search, categoryId, pagination.limit, sortBy, sortOrder),
        refreshCategoryCounts(rows),
      ]);
    } catch (err) {
      setNotice({ type: "error", message: err.response?.data?.message || "Unable to save activity." });
    } finally {
      setSaving(false);
    }
  };

  const removeActivity = async () => {
    if (!deleteTarget) return;
    try {
      setDeleting(true);
      await superAdminService.deleteActivity(deleteTarget.id);
      setDeleteTarget(null);
      setNotice({ type: "success", message: "Activity deleted successfully." });
      await Promise.all([
        fetchActivities(1, search, categoryId, pagination.limit, sortBy, sortOrder),
        refreshCategoryCounts(categories),
      ]);
    } catch (err) {
      setDeleteTarget(null);
      setNotice({ type: "error", message: err.response?.data?.message || "Unable to delete activity." });
    } finally {
      setDeleting(false);
    }
  };

  const firstItem = pagination.totalActivities ? (pagination.page - 1) * pagination.limit + 1 : 0;
  const lastItem = Math.min(pagination.page * pagination.limit, pagination.totalActivities);

  return (
    <main className="relative min-h-screen overflow-hidden bg-gradient-to-br from-slate-50 via-white to-indigo-50/40 px-5 py-8 sm:px-8 lg:px-10 xl:px-12">
      <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-indigo-200/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 -left-32 h-96 w-96 rounded-full bg-blue-200/20 blur-3xl" />
      <div className="relative mx-auto max-w-[1800px] space-y-8 pb-8">
        <header className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-indigo-50 px-3.5 py-2 text-xs font-bold uppercase tracking-wider text-indigo-600">
              <Activity size={14} /> Platform Configuration
            </div>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">Activity Management</h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500 sm:text-base">
              Organize KhelaHobe activities under the Indoor and Outdoor categories.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => {
              fetchActivities(pagination.page, search, categoryId, pagination.limit, sortBy, sortOrder);
              refreshCategoryCounts(categories);
            }} disabled={loading}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-600 shadow-sm transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600 disabled:opacity-50">
              <RefreshCw size={16} className={loading ? "animate-spin" : ""} /> Refresh
            </button>
            <button type="button" onClick={() => openEditor()}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700">
              <Plus size={16} /> Add Activity
            </button>
          </div>
        </header>

        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <div className="rounded-2xl border border-white bg-white/90 p-5 shadow-[0_8px_30px_rgba(15,23,42,0.04)]">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-slate-500">Total activities</p>
              <div className="rounded-xl bg-indigo-50 p-2.5 text-indigo-600"><Activity size={19} /></div>
            </div>
            <p className="mt-3 text-3xl font-bold tracking-tight text-slate-900">{totalCategoryActivities.toLocaleString("en-BD")}</p>
            <p className="mt-1 text-xs text-slate-400">Across all categories</p>
          </div>
          {categories.map((category) => (
            <button key={category.id} type="button" onClick={() => chooseCategory(String(category.id))}
              className={`rounded-2xl border p-5 text-left shadow-[0_8px_30px_rgba(15,23,42,0.04)] transition ${categoryId === String(category.id) ? "border-indigo-200 bg-indigo-50/80 ring-2 ring-indigo-100" : "border-white bg-white/90 hover:border-indigo-100 hover:bg-indigo-50/40"}`}>
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold text-slate-500">{category.name}</p>
                <div className="rounded-xl bg-slate-100 p-2.5 text-slate-600"><Layers3 size={19} /></div>
              </div>
              <p className="mt-3 text-3xl font-bold tracking-tight text-slate-900">{(categoryCounts[category.id] ?? "—").toLocaleString?.("en-BD") ?? "—"}</p>
              <p className="mt-1 text-xs text-slate-400">Activities in this category</p>
            </button>
          ))}
        </section>

        <section className="overflow-hidden rounded-3xl border border-white/80 bg-white/90 shadow-[0_8px_35px_rgba(15,23,42,0.05)] backdrop-blur-sm">
          <div className="border-b border-slate-100 bg-gradient-to-r from-white via-white to-indigo-50/40 px-6 py-7 sm:px-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-slate-900">Activities</h2>
                <p className="mt-1.5 text-sm text-slate-500">Search, filter and manage activities by category.</p>
              </div>
              <span className="rounded-lg border border-slate-100 bg-white px-3.5 py-2 text-xs font-semibold text-slate-600 shadow-sm">
                {pagination.totalActivities.toLocaleString("en-BD")} activities
              </span>
            </div>

            <div className="mt-6 flex flex-wrap gap-2">
              <button type="button" onClick={() => chooseCategory("")}
                className={`rounded-xl px-4 py-2.5 text-xs font-bold transition ${!categoryId ? "bg-indigo-600 text-white shadow-sm" : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"}`}>
                All Activities
              </button>
              {categories.map((category) => (
                <button key={category.id} type="button" onClick={() => chooseCategory(String(category.id))}
                  className={`rounded-xl px-4 py-2.5 text-xs font-bold transition ${categoryId === String(category.id) ? "bg-indigo-600 text-white shadow-sm" : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"}`}>
                  {category.name}
                </button>
              ))}
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-[minmax(0,1fr)_auto_auto]">
              <div className="relative">
                <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                <input value={searchInput} onChange={(event) => setSearchInput(event.target.value)}
                  onKeyDown={(event) => { if (event.key === "Enter") applySearch(); }}
                  placeholder="Search activity or category..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/60 py-3.5 pl-11 pr-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-indigo-300 focus:bg-white focus:ring-4 focus:ring-indigo-50" />
              </div>
              <button type="button" onClick={applySearch} className="rounded-xl bg-indigo-600 px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-indigo-700">Search</button>
              <button type="button" onClick={clearSearch} className="rounded-xl border border-slate-200 bg-white px-5 py-3.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50">Clear</button>
            </div>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-slate-400">Showing {firstItem}–{lastItem} of {pagination.totalActivities} activities</p>
              <label className="flex items-center gap-2 text-xs font-medium text-slate-500">
                Rows per page
                <select value={pagination.limit} onChange={changeLimit} className="rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs text-slate-600 outline-none focus:border-indigo-300">
                  <option value={10}>10</option><option value={20}>20</option><option value={50}>50</option>
                </select>
              </label>
            </div>
          </div>

          {error ? (
            <div className="px-6 py-20 text-center">
              <AlertCircle className="mx-auto text-rose-400" size={38} />
              <p className="mt-4 text-lg font-semibold text-slate-800">Could not load activities</p>
              <p className="mt-2 text-sm text-slate-500">{error}</p>
              <button type="button" onClick={() => fetchActivities(pagination.page, search, categoryId, pagination.limit, sortBy, sortOrder)} className="mt-5 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white">Try again</button>
            </div>
          ) : loading ? (
            <div className="px-6 py-24 text-center"><RefreshCw size={25} className="mx-auto animate-spin text-indigo-500" /><p className="mt-4 text-sm text-slate-500">Loading activities...</p></div>
          ) : activities.length === 0 ? (
            <div className="px-6 py-24 text-center"><Filter size={42} className="mx-auto text-slate-300" /><p className="mt-4 text-lg font-semibold text-slate-700">No activities found</p><p className="mt-2 text-sm text-slate-400">Try changing your search or category filter.</p></div>
          ) : (
            <>
            <div className="space-y-3 p-4 sm:hidden">
              {activities.map((activity, index) => (
                <article key={activity.id} className="kh-data-enter rounded-2xl border border-slate-200 bg-white p-4 shadow-sm" style={{ animationDelay: `${Math.min(index * 30, 180)}ms` }}>
                  <div className="flex items-start justify-between gap-3"><div className="min-w-0"><p className="break-words font-bold text-slate-900">{activity.name}</p><p className="mt-1 text-xs text-slate-400">Activity ID: #{activity.id}</p></div><span className={`shrink-0 rounded-full px-3 py-1.5 text-[10px] font-bold ring-1 ring-inset ${activity.category_name === "Indoor" ? "bg-blue-50 text-blue-700 ring-blue-200" : "bg-violet-50 text-violet-700 ring-violet-200"}`}>{activity.category_name}</span></div>
                  <p className="mt-3 border-t border-slate-100 pt-3 text-xs text-slate-500">Created: {formatDate(activity.created_at)}</p>
                  <div className="mt-3 grid grid-cols-2 gap-2"><button type="button" onClick={() => openEditor(activity)} className="rounded-xl border border-slate-200 px-3 py-2.5 text-xs font-semibold text-slate-700">Edit</button><button type="button" onClick={() => setDeleteTarget(activity)} className="rounded-xl border border-rose-200 px-3 py-2.5 text-xs font-semibold text-rose-600">Delete</button></div>
                </article>
              ))}
            </div>
            <div className="hidden overflow-x-auto sm:block">
              <table className="w-full min-w-[820px] text-left">
                <thead><tr className="border-b border-slate-100 bg-slate-50/80">
                  <th className="px-7 py-5 text-xs font-bold uppercase tracking-wider text-slate-500">Activity</th>
                  <th className="px-7 py-5 text-xs font-bold uppercase tracking-wider text-slate-500">Category</th>
                  <th className="px-7 py-5 text-xs font-bold uppercase tracking-wider text-slate-500">Activity ID</th>
                  <th className="px-7 py-5 text-xs font-bold uppercase tracking-wider text-slate-500">
                    <button type="button" onClick={() => changeSort("created_at")} className="inline-flex items-center gap-2 transition hover:text-indigo-600">Created <ArrowUpDown size={13} /></button>
                  </th>
                  <th className="px-7 py-5 text-right text-xs font-bold uppercase tracking-wider text-slate-500">Actions</th>
                </tr></thead>
                <tbody className="divide-y divide-slate-100">
                  {activities.map((activity, index) => (
                    <tr key={activity.id} className="kh-data-enter transition hover:bg-indigo-50/30" style={{ animationDelay: `${Math.min(index * 30, 180)}ms` }}>
                      <td className="px-7 py-5">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600"><Activity size={19} /></div>
                          <div><p className="text-sm font-bold text-slate-900">{activity.name}</p><p className="mt-1 text-[11px] text-slate-400">Platform activity</p></div>
                        </div>
                      </td>
                      <td className="px-7 py-5"><span className={`inline-flex rounded-full px-3 py-1.5 text-[10px] font-bold ring-1 ring-inset ${activity.category_name === "Indoor" ? "bg-blue-50 text-blue-700 ring-blue-200" : "bg-violet-50 text-violet-700 ring-violet-200"}`}>{activity.category_name}</span></td>
                      <td className="px-7 py-5 text-sm font-medium text-slate-500">#{activity.id}</td>
                      <td className="px-7 py-5"><p className="flex items-center gap-2 text-sm text-slate-600"><CalendarDays size={14} className="text-slate-400" />{formatDate(activity.created_at)}</p></td>
                      <td className="px-7 py-5 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button type="button" onClick={() => openEditor(activity)} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600"><Pencil size={13} /> Edit</button>
                          <button type="button" onClick={() => setDeleteTarget(activity)} className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-white px-3 py-2 text-xs font-semibold text-rose-600 transition hover:bg-rose-50"><Trash2 size={13} /> Delete</button>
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
            <p className="text-xs text-slate-400">Page {pagination.page} of {Math.max(pagination.totalPages, 1)}</p>
            <div className="flex items-center gap-2">
              <button type="button" onClick={() => changePage(pagination.page - 1)} disabled={loading || pagination.page <= 1} className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"><ChevronLeft size={15} /> Previous</button>
              <button type="button" onClick={() => changePage(pagination.page + 1)} disabled={loading || pagination.page >= pagination.totalPages} className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40">Next <ChevronRight size={15} /></button>
            </div>
          </div>
        </section>
      </div>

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

      {editor !== null && createPortal(
        <div className="fixed inset-0 z-[220] flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-sm">
          <section className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <div><p className="text-[10px] font-bold uppercase tracking-[0.16em] text-indigo-600">Platform Configuration</p><h2 className="mt-1 text-lg font-bold text-slate-900">{editor?.id ? "Edit Activity" : "Add Activity"}</h2></div>
              <button type="button" onClick={() => setEditor(null)} disabled={saving} className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"><X size={19} /></button>
            </div>
            <label className="mt-5 block text-xs font-bold text-slate-600">Activity name</label>
            <input value={activityName} onChange={(event) => setActivityName(event.target.value)} maxLength={100}
              placeholder="e.g. Badminton" className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50/60 px-4 py-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-indigo-300 focus:bg-white focus:ring-4 focus:ring-indigo-50" />
            {!editor?.id && (
              <>
                <label className="mt-5 block text-xs font-bold text-slate-600">Category</label>
                <select value={activityCategory} onChange={(event) => setActivityCategory(event.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50/60 px-4 py-3 text-sm text-slate-700 outline-none focus:border-indigo-300 focus:bg-white focus:ring-4 focus:ring-indigo-50">
                  {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
                </select>
              </>
            )}
            {editor?.id && <p className="mt-3 text-xs text-slate-500">Category: <strong>{editor.category_name}</strong>. The category is fixed when editing an existing activity.</p>}
            <div className="mt-6 flex justify-end gap-3">
              <button type="button" onClick={() => setEditor(null)} disabled={saving} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50">Cancel</button>
              <button type="button" onClick={saveActivity} disabled={saving || !activityName.trim()} className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60">{saving && <RefreshCw size={14} className="animate-spin" />}{saving ? "Saving..." : editor?.id ? "Save Changes" : "Create Activity"}</button>
            </div>
          </section>
        </div>,
        document.body
      )}

      {deleteTarget && createPortal(
        <div className="fixed inset-0 z-[220] flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-sm">
          <section className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-rose-50 text-rose-600"><Trash2 size={21} /></div>
            <h2 className="mt-4 text-lg font-bold text-slate-900">Delete activity?</h2>
            <p className="mt-2 text-sm leading-6 text-slate-500">Are you sure you want to delete <strong>{deleteTarget.name}</strong>? An activity assigned to a venue cannot be deleted.</p>
            <div className="mt-6 flex justify-end gap-3">
              <button type="button" onClick={() => setDeleteTarget(null)} disabled={deleting} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50">Cancel</button>
              <button type="button" onClick={removeActivity} disabled={deleting} className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-rose-700 disabled:opacity-60">{deleting && <RefreshCw size={14} className="animate-spin" />}{deleting ? "Deleting..." : "Delete Activity"}</button>
            </div>
          </section>
        </div>,
        document.body
      )}
    </main>
  );
};

export default SuperAdminActivities;
