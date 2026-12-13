import { useCallback, useEffect, useState } from "react";
import {
  Layers3, Search, RefreshCw, ChevronLeft, ChevronRight, Plus,
  Pencil, Trash2, X, CheckCircle2, AlertCircle, Tag, CalendarDays,
} from "lucide-react";
import superAdminService from "../../services/superAdminService";

const formatDate = (value) => value
  ? new Intl.DateTimeFormat("en-GB", {
      day: "2-digit", month: "short", year: "numeric", timeZone: "Asia/Dhaka",
    }).format(new Date(value))
  : "—";

const SuperAdminCategories = () => {
  const [categories, setCategories] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, totalCategories: 0, totalPages: 0 });
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState(null);
  const [editor, setEditor] = useState(null);
  const [categoryName, setCategoryName] = useState("Indoor");
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchCategories = useCallback(async (page = 1, query = search, limit = pagination.limit) => {
    try {
      setLoading(true);
      setError("");
      const response = await superAdminService.getCategories({ page, limit, search: query || undefined });
      if (!response?.success || !response?.data) throw new Error("Unexpected category list response.");
      setCategories(response.data.categories || []);
      setPagination(response.data.pagination || { page, limit, totalCategories: 0, totalPages: 0 });
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Unable to load categories.");
    } finally {
      setLoading(false);
    }
  }, [search, pagination.limit]);

  useEffect(() => { fetchCategories(1, "", 10); }, []);

  const applySearch = () => {
    const query = searchInput.trim();
    setSearch(query);
    fetchCategories(1, query, pagination.limit);
  };

  const clearSearch = () => {
    setSearchInput("");
    setSearch("");
    fetchCategories(1, "", pagination.limit);
  };

  const changeLimit = (event) => fetchCategories(1, search, Number(event.target.value));
  const changePage = (page) => {
    if (page >= 1 && page <= pagination.totalPages) fetchCategories(page, search, pagination.limit);
  };

  const openEditor = (category = null) => {
    setEditor(category || { isNew: true });
    setCategoryName(category?.name || "Indoor");
  };

  const saveCategory = async () => {
    try {
      setSaving(true);
      if (editor?.id) {
        await superAdminService.updateCategory(editor.id, categoryName);
        setNotice({ type: "success", message: "Category updated successfully." });
      } else {
        await superAdminService.createCategory(categoryName);
        setNotice({ type: "success", message: "Category created successfully." });
      }
      setEditor(null);
      await fetchCategories(1, search, pagination.limit);
    } catch (err) {
      setNotice({ type: "error", message: err.response?.data?.message || "Unable to save category." });
    } finally {
      setSaving(false);
    }
  };

  const removeCategory = async () => {
    if (!deleteTarget) return;
    try {
      setDeleting(true);
      await superAdminService.deleteCategory(deleteTarget.id);
      setDeleteTarget(null);
      setNotice({ type: "success", message: "Category deleted successfully." });
      await fetchCategories(1, search, pagination.limit);
    } catch (err) {
      setDeleteTarget(null);
      setNotice({ type: "error", message: err.response?.data?.message || "Unable to delete category." });
    } finally {
      setDeleting(false);
    }
  };

  const firstItem = pagination.totalCategories ? (pagination.page - 1) * pagination.limit + 1 : 0;
  const lastItem = Math.min(pagination.page * pagination.limit, pagination.totalCategories);

  return (
    <main className="relative min-h-screen overflow-hidden bg-gradient-to-br from-slate-50 via-white to-indigo-50/40 px-5 py-8 sm:px-8 lg:px-10 xl:px-12">
      <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-indigo-200/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 -left-32 h-96 w-96 rounded-full bg-blue-200/20 blur-3xl" />
      <div className="relative mx-auto max-w-[1800px] space-y-8 pb-8">
        <header className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-indigo-50 px-3.5 py-2 text-xs font-bold uppercase tracking-wider text-indigo-600">
              <Layers3 size={14} /> Platform Configuration
            </div>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">Category Management</h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500 sm:text-base">
              Manage the top-level categories used to organize activities across KhelaHobe.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => fetchCategories(pagination.page, search, pagination.limit)} disabled={loading}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-600 shadow-sm transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600 disabled:opacity-50">
              <RefreshCw size={16} className={loading ? "animate-spin" : ""} /> Refresh
            </button>
            <button type="button" onClick={() => openEditor()}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700">
              <Plus size={16} /> Add Category
            </button>
          </div>
        </header>

        <section className="overflow-hidden rounded-3xl border border-white/80 bg-white/90 shadow-[0_8px_35px_rgba(15,23,42,0.05)] backdrop-blur-sm">
          <div className="border-b border-slate-100 bg-gradient-to-r from-white via-white to-indigo-50/40 px-6 py-7 sm:px-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-slate-900">All Categories</h2>
                <p className="mt-1.5 text-sm text-slate-500">Search and manage platform categories.</p>
              </div>
              <span className="rounded-lg border border-slate-100 bg-white px-3.5 py-2 text-xs font-semibold text-slate-600 shadow-sm">
                {pagination.totalCategories.toLocaleString("en-BD")} categories
              </span>
            </div>
            <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-[minmax(0,1fr)_auto_auto]">
              <div className="relative">
                <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                <input value={searchInput} onChange={(e) => setSearchInput(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter") applySearch(); }}
                  placeholder="Search category name..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/60 py-3.5 pl-11 pr-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-indigo-300 focus:bg-white focus:ring-4 focus:ring-indigo-50" />
              </div>
              <button type="button" onClick={applySearch} className="rounded-xl bg-indigo-600 px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-indigo-700">Search</button>
              <button type="button" onClick={clearSearch} className="rounded-xl border border-slate-200 bg-white px-5 py-3.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50">Clear</button>
            </div>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-slate-400">Showing {firstItem}–{lastItem} of {pagination.totalCategories} categories</p>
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
              <p className="mt-4 text-lg font-semibold text-slate-800">Could not load categories</p>
              <p className="mt-2 text-sm text-slate-500">{error}</p>
              <button type="button" onClick={() => fetchCategories(pagination.page, search, pagination.limit)} className="mt-5 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white">Try again</button>
            </div>
          ) : loading ? (
            <div className="px-6 py-24 text-center"><RefreshCw size={25} className="mx-auto animate-spin text-indigo-500" /><p className="mt-4 text-sm text-slate-500">Loading categories...</p></div>
          ) : categories.length === 0 ? (
            <div className="px-6 py-24 text-center"><Tag size={42} className="mx-auto text-slate-300" /><p className="mt-4 text-lg font-semibold text-slate-700">No categories found</p><p className="mt-2 text-sm text-slate-400">Try another search term.</p></div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-left">
                <thead><tr className="border-b border-slate-100 bg-slate-50/80">
                  <th className="px-7 py-5 text-xs font-bold uppercase tracking-wider text-slate-500">Category</th>
                  <th className="px-7 py-5 text-xs font-bold uppercase tracking-wider text-slate-500">Category ID</th>
                  <th className="px-7 py-5 text-xs font-bold uppercase tracking-wider text-slate-500">Created</th>
                  <th className="px-7 py-5 text-right text-xs font-bold uppercase tracking-wider text-slate-500">Actions</th>
                </tr></thead>
                <tbody className="divide-y divide-slate-100">
                  {categories.map((category) => (
                    <tr key={category.id} className="transition hover:bg-indigo-50/30">
                      <td className="px-7 py-5">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600"><Layers3 size={19} /></div>
                          <div><p className="text-sm font-bold text-slate-900">{category.name}</p><p className="mt-1 text-[11px] text-slate-400">Platform category</p></div>
                        </div>
                      </td>
                      <td className="px-7 py-5 text-sm font-medium text-slate-500">#{category.id}</td>
                      <td className="px-7 py-5"><p className="flex items-center gap-2 text-sm text-slate-600"><CalendarDays size={14} className="text-slate-400" />{formatDate(category.created_at)}</p></td>
                      <td className="px-7 py-5 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button type="button" onClick={() => openEditor(category)} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600"><Pencil size={13} /> Edit</button>
                          <button type="button" onClick={() => setDeleteTarget(category)} className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-white px-3 py-2 text-xs font-semibold text-rose-600 transition hover:bg-rose-50"><Trash2 size={13} /> Delete</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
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
        <div role="status" className={`fixed right-5 top-5 z-[260] flex max-w-md items-start gap-3 rounded-2xl border bg-white p-4 shadow-xl ${notice.type === "success" ? "border-emerald-200 text-emerald-800" : "border-rose-200 text-rose-800"}`}>
          {notice.type === "success" ? <CheckCircle2 size={20} className="mt-0.5 shrink-0 text-emerald-500" /> : <AlertCircle size={20} className="mt-0.5 shrink-0 text-rose-500" />}
          <p className="flex-1 text-sm font-medium">{notice.message}</p>
          <button type="button" onClick={() => setNotice(null)} aria-label="Dismiss notification"><X size={17} /></button>
        </div>
      )}

      {editor !== null && (
        <div className="fixed inset-0 z-[220] flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-sm">
          <section className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <div><p className="text-[10px] font-bold uppercase tracking-[0.16em] text-indigo-600">Platform Configuration</p><h2 className="mt-1 text-lg font-bold text-slate-900">{editor?.id ? "Edit Category" : "Add Category"}</h2></div>
              <button type="button" onClick={() => setEditor(null)} disabled={saving} className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"><X size={19} /></button>
            </div>
            <p className="mt-3 text-sm leading-6 text-slate-500">KhelaHobe currently supports the Indoor and Outdoor category types.</p>
            <label className="mt-5 block text-xs font-bold text-slate-600">Category name</label>
            <select value={categoryName} onChange={(e) => setCategoryName(e.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50/60 px-4 py-3 text-sm text-slate-700 outline-none focus:border-indigo-300 focus:bg-white focus:ring-4 focus:ring-indigo-50">
              <option value="Indoor">Indoor</option><option value="Outdoor">Outdoor</option>
            </select>
            <div className="mt-6 flex justify-end gap-3">
              <button type="button" onClick={() => setEditor(null)} disabled={saving} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50">Cancel</button>
              <button type="button" onClick={saveCategory} disabled={saving} className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60">{saving && <RefreshCw size={14} className="animate-spin" />}{saving ? "Saving..." : editor?.id ? "Save Changes" : "Create Category"}</button>
            </div>
          </section>
        </div>
      )}

      {deleteTarget && (
        <div className="fixed inset-0 z-[220] flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-sm">
          <section className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-rose-50 text-rose-600"><Trash2 size={21} /></div>
            <h2 className="mt-4 text-lg font-bold text-slate-900">Delete category?</h2>
            <p className="mt-2 text-sm leading-6 text-slate-500">Are you sure you want to delete <strong>{deleteTarget.name}</strong>? Categories referenced by activities or activity requests cannot be deleted.</p>
            <div className="mt-6 flex justify-end gap-3">
              <button type="button" onClick={() => setDeleteTarget(null)} disabled={deleting} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50">Cancel</button>
              <button type="button" onClick={removeCategory} disabled={deleting} className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-rose-700 disabled:opacity-60">{deleting && <RefreshCw size={14} className="animate-spin" />}{deleting ? "Deleting..." : "Delete Category"}</button>
            </div>
          </section>
        </div>
      )}
    </main>
  );
};

export default SuperAdminCategories;
