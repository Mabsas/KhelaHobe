import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  MapPin, Search, RefreshCw, ChevronLeft, ChevronRight, Plus, Pencil,
  X, CheckCircle2, AlertCircle, Building2, Map, Filter, ArrowUpDown,
} from "lucide-react";
import superAdminService from "../../services/superAdminService";

const SuperAdminAreas = () => {
  const [areas, setAreas] = useState([]);
  const [divisions, setDivisions] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, totalAreas: 0, totalPages: 0 });
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [divisionId, setDivisionId] = useState("");
  const [districtId, setDistrictId] = useState("");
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
  const [editor, setEditor] = useState(null);
  const [areaName, setAreaName] = useState("");
  const [formDivisionId, setFormDivisionId] = useState("");
  const [formDistrictId, setFormDistrictId] = useState("");
  const [formDistricts, setFormDistricts] = useState([]);
  const [districtLoading, setDistrictLoading] = useState(false);
  const [saving, setSaving] = useState(false);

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

  const fetchAreas = useCallback(async (
    page = 1, query = search, selectedDivision = divisionId,
    selectedDistrict = districtId, limit = pagination.limit,
    currentSortBy = sortBy, currentSortOrder = sortOrder
  ) => {
    try {
      setLoading(true);
      setError("");
      const params = { page, limit, sortBy: currentSortBy, sortOrder: currentSortOrder };
      if (query) params.search = query;
      if (selectedDivision) params.divisionId = selectedDivision;
      if (selectedDistrict) params.districtId = selectedDistrict;
      const response = await superAdminService.getAreas(params);
      if (!response?.success || !response?.data) {
        throw new Error("The area list response was not in the expected format.");
      }
      setAreas(response.data.areas || []);
      setPagination(response.data.pagination || { page, limit, totalAreas: 0, totalPages: 0 });
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Unable to load areas.");
    } finally {
      setLoading(false);
    }
  }, [search, divisionId, districtId, pagination.limit, sortBy, sortOrder]);

  const loadDivisions = useCallback(async () => {
    const response = await superAdminService.getDivisions();
    if (!response?.success) throw new Error("Unable to retrieve divisions.");
    setDivisions(response.divisions || []);
  }, []);

  const loadDistricts = useCallback(async (selectedDivision) => {
    if (!selectedDivision) {
      setDistricts([]);
      return [];
    }
    const response = await superAdminService.getDistricts(selectedDivision);
    if (!response?.success) throw new Error("Unable to retrieve districts.");
    const rows = response.districts || [];
    setDistricts(rows);
    return rows;
  }, []);

  useEffect(() => {
    const initialize = async () => {
      try {
        await Promise.all([loadDivisions(), fetchAreas(1, "", "", "", 10, "name", "ASC")]);
      } catch (err) {
        setError(err.response?.data?.message || err.message || "Unable to initialize Area Management.");
        setLoading(false);
      }
    };
    initialize();
  }, []);

  const applySearch = () => {
    const query = searchInput.trim();
    setSearch(query);
    fetchAreas(1, query, divisionId, districtId, pagination.limit, sortBy, sortOrder);
  };

  const clearSearch = () => {
    setSearchInput("");
    setSearch("");
    setDivisionId("");
    setDistrictId("");
    setDistricts([]);
    fetchAreas(1, "", "", "", pagination.limit, sortBy, sortOrder);
  };

  const chooseDivision = async (value) => {
    setDivisionId(value);
    setDistrictId("");
    await loadDistricts(value);
  };

  const chooseDistrict = (value) => {
    setDistrictId(value);
  };

  const changeSort = (column) => {
    const nextOrder = sortBy === column && sortOrder === "ASC" ? "DESC" : "ASC";
    setSortBy(column);
    setSortOrder(nextOrder);
    fetchAreas(1, search, divisionId, districtId, pagination.limit, column, nextOrder);
  };

  const openEditor = async (area = null) => {
    setEditor(area || { isNew: true });
    setAreaName(area?.name || "");
    if (area) {
      const selectedDivision = String(area.division_id);
      setFormDivisionId(selectedDivision);
      setFormDistrictId(String(area.district_id));
      try {
        setDistrictLoading(true);
        const response = await superAdminService.getDistricts(selectedDivision);
        setFormDistricts(response.districts || []);
      } catch (err) {
        setNotice({ type: "error", message: err.response?.data?.message || "Unable to load districts." });
      } finally {
        setDistrictLoading(false);
      }
    } else {
      setFormDivisionId("");
      setFormDistrictId("");
      setFormDistricts([]);
    }
  };

  const chooseFormDivision = async (value) => {
    setFormDivisionId(value);
    setFormDistrictId("");
    if (!value) {
      setFormDistricts([]);
      return;
    }
    try {
      setDistrictLoading(true);
      const response = await superAdminService.getDistricts(value);
      setFormDistricts(response.districts || []);
    } catch (err) {
      setNotice({ type: "error", message: err.response?.data?.message || "Unable to load districts." });
    } finally {
      setDistrictLoading(false);
    }
  };

  const saveArea = async (event) => {
    event.preventDefault();
    const trimmedName = areaName.trim();
    if (!trimmedName) {
      setNotice({ type: "error", message: "Please enter an area name." });
      return;
    }
    if (!editor?.id && !formDistrictId) {
      setNotice({ type: "error", message: "Please select a district." });
      return;
    }
    try {
      setSaving(true);
      if (editor?.id) {
        await superAdminService.updateArea(editor.id, trimmedName);
        setNotice({ type: "success", message: "Area updated successfully." });
      } else {
        await superAdminService.createArea({ districtId: Number(formDistrictId), name: trimmedName });
        setNotice({ type: "success", message: "Area created successfully." });
      }
      setEditor(null);
      await fetchAreas(1, search, divisionId, districtId, pagination.limit, sortBy, sortOrder);
    } catch (err) {
      setNotice({ type: "error", message: err.response?.data?.message || "Unable to save area." });
    } finally {
      setSaving(false);
    }
  };

  const changePage = (page) => {
    if (page < 1 || page > pagination.totalPages || loading) return;
    paginationScrollY.current = (() => {
      const container = document.querySelector("[data-super-admin-scroll-container]");
      return { container, top: container?.scrollTop ?? 0 };
    })();
    fetchAreas(page, search, divisionId, districtId, pagination.limit, sortBy, sortOrder);
  };

    const firstItem = pagination.totalAreas ? (pagination.page - 1) * pagination.limit + 1 : 0;
  const lastItem = Math.min(pagination.page * pagination.limit, pagination.totalAreas);

  return (
    <main className="relative min-h-screen overflow-hidden bg-gradient-to-br from-slate-50 via-white to-indigo-50/40 px-5 py-8 sm:px-8 lg:px-10 xl:px-12">
      <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-indigo-200/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 -left-32 h-96 w-96 rounded-full bg-blue-200/20 blur-3xl" />
      <div className="relative mx-auto max-w-[1800px] space-y-8 pb-8">
        <header className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-indigo-50 px-3.5 py-2 text-xs font-bold uppercase tracking-wider text-indigo-600">
              <MapPin size={14} /> Location Configuration
            </div>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">Area Management</h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500 sm:text-base">
              Manage the areas available for venue registration across Bangladesh.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => fetchAreas(pagination.page, search, divisionId, districtId, pagination.limit, sortBy, sortOrder)} disabled={loading}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-600 shadow-sm transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600 disabled:opacity-50">
              <RefreshCw size={16} className={loading ? "animate-spin" : ""} /> Refresh
            </button>
            <button type="button" onClick={() => openEditor()}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700">
              <Plus size={16} /> Add Area
            </button>
          </div>
        </header>

        <section className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-white bg-white/90 p-5 shadow-[0_8px_30px_rgba(15,23,42,0.04)]">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-slate-500">Total areas</p>
              <div className="rounded-xl bg-indigo-50 p-2.5 text-indigo-600"><MapPin size={19} /></div>
            </div>
            <p className="mt-3 text-3xl font-bold tracking-tight text-slate-900">{pagination.totalAreas.toLocaleString("en-BD")}</p>
            <p className="mt-1 text-xs text-slate-400">Matching current filters</p>
          </div>
          <div className="rounded-2xl border border-white bg-white/90 p-5 shadow-[0_8px_30px_rgba(15,23,42,0.04)]">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-slate-500">Location hierarchy</p>
              <div className="rounded-xl bg-blue-50 p-2.5 text-blue-600"><Map size={19} /></div>
            </div>
            <p className="mt-3 text-lg font-bold tracking-tight text-slate-900">Division <span className="text-indigo-400">/</span> District <span className="text-indigo-400">/</span> Area</p>
            <p className="mt-1 text-xs text-slate-400">Areas belong to a district</p>
          </div>
        </section>

        <section className="overflow-hidden rounded-3xl border border-white/80 bg-white/90 shadow-[0_8px_35px_rgba(15,23,42,0.05)] backdrop-blur-sm">
          <div className="border-b border-slate-100 bg-gradient-to-r from-white via-white to-indigo-50/40 px-6 py-7 sm:px-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-slate-900">Areas</h2>
                <p className="mt-1.5 text-sm text-slate-500">Search, filter and maintain registered areas.</p>
              </div>
              <span className="rounded-lg border border-slate-100 bg-white px-3.5 py-2 text-xs font-semibold text-slate-500">Showing {firstItem}–{lastItem} of {pagination.totalAreas}</span>
            </div>
            <div className="mt-6 grid gap-3 lg:grid-cols-[minmax(240px,1fr)_220px_220px_auto]">
              <div className="relative">
                <Search size={17} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                <input value={searchInput} onChange={(e) => setSearchInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && applySearch()} placeholder="Search area name..."
                  className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-11 pr-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-indigo-300 focus:ring-4 focus:ring-indigo-100" />
              </div>
              <select value={divisionId} onChange={(e) => chooseDivision(e.target.value)}
                className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-600 outline-none focus:border-indigo-300 focus:ring-4 focus:ring-indigo-100">
                <option value="">All divisions</option>
                {divisions.map((division) => <option key={division.id} value={division.id}>{division.name}</option>)}
              </select>
              <select value={districtId} onChange={(e) => chooseDistrict(e.target.value)} disabled={!divisionId}
                className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-600 outline-none focus:border-indigo-300 focus:ring-4 focus:ring-indigo-100 disabled:bg-slate-50 disabled:text-slate-400">
                <option value="">All districts</option>
                {districts.map((district) => <option key={district.id} value={district.id}>{district.name}</option>)}
              </select>
              <div className="flex gap-2">
                <button type="button" onClick={applySearch} className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-700"><Filter size={15} /> Apply</button>
                <button type="button" onClick={clearSearch} title="Clear search" className="rounded-xl border border-slate-200 bg-white px-3 text-slate-500 transition hover:bg-slate-50"><X size={16} /></button>
              </div>
            </div>
          </div>

          {error && <div className="mx-6 mt-5 flex items-start gap-3 rounded-xl border border-rose-100 bg-rose-50 px-4 py-3 text-sm text-rose-700 sm:mx-8"><AlertCircle size={17} className="mt-0.5 shrink-0" />{error}</div>}

          <>
            <div className="space-y-3 p-4 sm:hidden">
              {loading && <div className="rounded-xl bg-slate-50 px-4 py-8 text-center text-sm text-slate-500"><RefreshCw size={20} className="mx-auto mb-2 animate-spin text-indigo-500" />Loading areas...</div>}
              {!loading && areas.length === 0 && <div className="rounded-xl bg-slate-50 px-4 py-8 text-center text-sm text-slate-500">No areas found. Try changing your search or filters.</div>}
              {areas.map((area, index) => (
                <article key={area.id} className="kh-data-enter rounded-2xl border border-slate-200 bg-white p-4 shadow-sm" style={{ animationDelay: `${Math.min(index * 30, 180)}ms` }}>
                  <div className="flex items-start justify-between gap-3"><div className="min-w-0"><p className="break-words font-bold text-slate-900">{area.name}</p><p className="mt-1 text-xs text-slate-400">Area ID: #{area.id}</p></div><span className="rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-600">Area</span></div>
                  <div className="mt-3 space-y-1 border-t border-slate-100 pt-3 text-sm"><p className="text-slate-700"><span className="text-xs text-slate-400">District: </span>{area.district_name}</p><p className="text-slate-700"><span className="text-xs text-slate-400">Division: </span>{area.division_name}</p><p className="text-xs text-slate-500">Created: {area.created_at ? new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "short", year: "numeric", timeZone: "Asia/Dhaka" }).format(new Date(area.created_at)) : "—"}</p></div>
                  <button type="button" onClick={() => openEditor(area)} className="mt-3 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-xs font-semibold text-slate-700">Edit area</button>
                </article>
              ))}
            </div>
            <div className="hidden overflow-x-auto sm:block">
            <table className="w-full min-w-[850px] text-left">
              <thead className="bg-slate-50/80 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                <tr>
                  <th className="px-6 py-4 sm:px-8">Area</th>
                  <th className="px-6 py-4">District</th>
                  <th className="px-6 py-4">Division</th>
                  <th className="px-6 py-4"><button onClick={() => changeSort("created_at")} className="inline-flex items-center gap-1.5 hover:text-indigo-600">Created <ArrowUpDown size={13} /></button></th>
                  <th className="px-6 py-4 text-right sm:pr-8">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr><td colSpan="5" className="px-6 py-16 text-center text-sm text-slate-400"><RefreshCw size={20} className="mx-auto mb-3 animate-spin" />Loading areas...</td></tr>
                ) : areas.length === 0 ? (
                  <tr><td colSpan="5" className="px-6 py-16 text-center"><MapPin size={25} className="mx-auto mb-3 text-slate-300" /><p className="text-sm font-semibold text-slate-600">No areas found</p><p className="mt-1 text-xs text-slate-400">Try changing your search or filters.</p></td></tr>
                ) : areas.map((area, index) => (
                  <tr key={area.id} className="kh-data-enter transition hover:bg-indigo-50/30" style={{ animationDelay: `${Math.min(index * 30, 180)}ms` }}>
                    <td className="px-6 py-4 sm:px-8"><div className="flex items-center gap-3"><div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600"><MapPin size={18} /></div><div><p className="text-sm font-bold text-slate-800">{area.name}</p><p className="mt-0.5 text-xs text-slate-400">Area ID: #{area.id}</p></div></div></td>
                    <td className="px-6 py-4 text-sm font-medium text-slate-600">{area.district_name}</td>
                    <td className="px-6 py-4 text-sm text-slate-600">{area.division_name}</td>
                    <td className="px-6 py-4 text-sm text-slate-500">{area.created_at ? new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "short", year: "numeric", timeZone: "Asia/Dhaka" }).format(new Date(area.created_at)) : "—"}</td>
                    <td className="px-6 py-4 text-right sm:pr-8"><button type="button" onClick={() => openEditor(area)} className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600"><Pencil size={14} /> Edit</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
            </>

          <div className="flex flex-col gap-4 border-t border-slate-100 px-6 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-8">
            <div className="flex items-center gap-2 text-xs text-slate-500"><span>Rows per page</span><select value={pagination.limit} onChange={(e) => fetchAreas(1, search, divisionId, districtId, Number(e.target.value), sortBy, sortOrder)} className="rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-semibold text-slate-600 outline-none"><option value="10">10</option><option value="20">20</option><option value="50">50</option></select></div>
            <div className="flex items-center justify-between gap-3 sm:justify-end"><span className="text-xs font-medium text-slate-500">Page {pagination.page} of {Math.max(pagination.totalPages, 1)}</span><div className="flex gap-1.5"><button type="button" disabled={pagination.page <= 1 || loading} onClick={() => changePage(pagination.page - 1)} className="rounded-lg border border-slate-200 bg-white p-2 text-slate-500 hover:bg-slate-50 disabled:opacity-40"><ChevronLeft size={16} /></button><button type="button" disabled={pagination.page >= pagination.totalPages || loading} onClick={() => changePage(pagination.page + 1)} className="rounded-lg border border-slate-200 bg-white p-2 text-slate-500 hover:bg-slate-50 disabled:opacity-40"><ChevronRight size={16} /></button></div></div>
          </div>
        </section>
      </div>

      {notice && (
        <div className={`fixed left-1/2 top-8 z-[80] flex w-[calc(100%-2rem)] max-w-md -translate-x-1/2 items-start gap-3 rounded-2xl border bg-white p-4 shadow-xl transition-all duration-500 ease-in-out ${noticeVisible ? "translate-y-0 opacity-100" : "-translate-y-3 opacity-0"} ${notice.type === "success" ? "border-emerald-100" : "border-rose-100"}`}>
          {notice.type === "success" ? <CheckCircle2 size={20} className="mt-0.5 shrink-0 text-emerald-500" /> : <AlertCircle size={20} className="mt-0.5 shrink-0 text-rose-500" />}
          <p className="flex-1 text-sm font-medium text-slate-700">{notice.message}</p>
          <button type="button" onClick={() => { setNoticeVisible(false); window.setTimeout(() => setNotice(null), 500); }} className="text-slate-400 hover:text-slate-700"><X size={16} /></button>
        </div>
      )}

      {editor && createPortal(
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/45 px-4 py-8 backdrop-blur-sm" onMouseDown={(e) => e.target === e.currentTarget && !saving && setEditor(null)}>
          <form onSubmit={saveArea} className="w-full max-w-lg overflow-hidden rounded-3xl border border-white/70 bg-white shadow-2xl">
            <div className="flex items-start justify-between border-b border-slate-100 bg-gradient-to-r from-white to-indigo-50/70 px-6 py-5">
              <div><div className="mb-2 inline-flex rounded-lg bg-indigo-50 p-2 text-indigo-600"><MapPin size={18} /></div><h2 className="text-xl font-bold text-slate-900">{editor.id ? "Edit Area" : "Add New Area"}</h2><p className="mt-1 text-sm text-slate-500">{editor.id ? "Update the area name." : "Choose a district and provide the area name."}</p></div>
              <button type="button" onClick={() => setEditor(null)} disabled={saving} className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"><X size={18} /></button>
            </div>
            <div className="space-y-4 px-6 py-6">
              {!editor.id && <>
                <div><label className="mb-2 block text-xs font-bold uppercase tracking-wide text-slate-500">Division</label><select required value={formDivisionId} onChange={(e) => chooseFormDivision(e.target.value)} className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none focus:border-indigo-300 focus:ring-4 focus:ring-indigo-100"><option value="">Select a division</option>{divisions.map((division) => <option key={division.id} value={division.id}>{division.name}</option>)}</select></div>
                <div><label className="mb-2 block text-xs font-bold uppercase tracking-wide text-slate-500">District</label><select required value={formDistrictId} onChange={(e) => setFormDistrictId(e.target.value)} disabled={!formDivisionId || districtLoading} className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none focus:border-indigo-300 focus:ring-4 focus:ring-indigo-100 disabled:bg-slate-50"><option value="">{districtLoading ? "Loading districts..." : "Select a district"}</option>{formDistricts.map((district) => <option key={district.id} value={district.id}>{district.name}</option>)}</select></div>
              </>}
              {editor.id && <div className="rounded-xl border border-slate-100 bg-slate-50 px-4 py-3"><p className="text-xs font-bold uppercase tracking-wide text-slate-400">Location</p><p className="mt-1 text-sm font-semibold text-slate-700">{editor.district_name}, {editor.division_name}</p><p className="mt-1 text-xs text-slate-500">The district cannot be changed when editing an area.</p></div>}
              <div><label className="mb-2 block text-xs font-bold uppercase tracking-wide text-slate-500">Area name</label><input autoFocus required maxLength={100} value={areaName} onChange={(e) => setAreaName(e.target.value)} placeholder="e.g. Dhanmondi" className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-indigo-300 focus:ring-4 focus:ring-indigo-100" /></div>
            </div>
            <div className="flex justify-end gap-2 border-t border-slate-100 bg-slate-50/70 px-6 py-4"><button type="button" onClick={() => setEditor(null)} disabled={saving} className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50">Cancel</button><button type="submit" disabled={saving || districtLoading} className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:opacity-50">{saving ? <RefreshCw size={15} className="animate-spin" /> : <CheckCircle2 size={15} />}{saving ? "Saving..." : editor.id ? "Save Changes" : "Create Area"}</button></div>
          </form>
        </div>,
        document.body
      )}
    </main>
  );
};

export default SuperAdminAreas;
