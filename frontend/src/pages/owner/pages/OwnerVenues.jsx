
import { Plus, X, Save, Pencil, Trash2 } from "lucide-react";
import api from "../../../services/api";
import LocationSelector from "../../../components/LocationSelector";
import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import {
  MapPin,
  Phone,
  Clock3,
  ArrowUpRight,
  Building2,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";

import venueService from "../../../services/venueService";
import EditVenueModal from "./EditVenueModal";
import MultiSelectDropdown from "../../../components/MultiSelectDropdown";
import Pagination from "../../../components/Pagination";


const statusStyles = {
  APPROVED: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  PENDING: "bg-amber-50 text-amber-700 ring-amber-600/20",
  REJECTED: "bg-rose-50 text-rose-700 ring-rose-600/20",
  DRAFT: "bg-slate-100 text-slate-600 ring-slate-500/20",
};

function getStatusStyle(status) {
  return (
    statusStyles[status?.toUpperCase()] ||
    "bg-slate-100 text-slate-600 ring-slate-500/20"
  );
}

function VenueCard({ venue, index, onEdit, onDelete, deleting }) {
  const status = venue.status?.toUpperCase() || "UNKNOWN";

  const areaName =
    venue.area_name ||
    venue.areaName ||
    venue.area?.name ||
    null;

  const address =
    venue.full_address ||
    venue.fullAddress ||
    "Address not provided";

  return (
    <motion.div
      initial={{ opacity: 0, y: 22 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: index * 0.08 }}
      whileHover={{ y: -6 }}
      className="group relative w-full min-w-0 rounded-2xl p-[1.5px] shadow-sm transition-shadow duration-300 hover:shadow-xl hover:shadow-indigo-100/70"
      style={{
        backgroundImage:
          "linear-gradient(120deg, #60a5fa, #818cf8, #c084fc, #38bdf8, #60a5fa)",
        backgroundSize: "300% 300%",
        animation: "venue-gradient 7s ease infinite",
      }}
    >
      <div className="relative h-full min-w-0 overflow-hidden rounded-[15px] bg-white">
        {/* Soft gradient glow */}
        <div className="pointer-events-none absolute -right-16 -top-20 h-48 w-48 rounded-full bg-indigo-100/60 blur-3xl transition-all duration-500 group-hover:bg-violet-200/70" />

        <div className="relative min-w-0 p-4 sm:p-6">
          <div className="mb-5 flex items-start justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-md shadow-indigo-200">
                <Building2 size={21} />
              </div>

              <div className="min-w-0">
                <p className="mb-1 text-[11px] font-semibold uppercase tracking-[0.13em] text-slate-400">
                  Your venue
                </p>
                <h3 className="truncate text-base font-bold text-slate-900">
                  {venue.name}
                </h3>
              </div>
            </div>

            <span
              className={`shrink-0 rounded-full px-3 py-1 text-[11px] font-semibold ring-1 ring-inset ${getStatusStyle(status)}`}
            >
              {status}
            </span>
          </div>

          <div className="space-y-3 border-t border-slate-100 pt-4">
            {areaName && (
              <div className="flex items-center gap-2.5 text-sm text-slate-600">
                <MapPin size={15} className="shrink-0 text-indigo-500" />
                <span className="truncate">{areaName}</span>
              </div>
            )}

            <div className="flex items-start gap-2.5 text-sm text-slate-600">
              <MapPin size={15} className="mt-0.5 shrink-0 text-indigo-500" />
              <span className="line-clamp-2">{address}</span>
            </div>

            {venue.phone && (
              <div className="flex items-center gap-2.5 text-sm text-slate-600">
                <Phone size={15} className="shrink-0 text-indigo-500" />
                <span>{venue.phone}</span>
              </div>
            )}

            {venue.slot_duration_minutes && (
              <div className="flex items-center gap-2.5 text-sm text-slate-600">
                <Clock3 size={15} className="shrink-0 text-indigo-500" />
                <span>
                  {venue.slot_duration_minutes} minutes per slot
                </span>
              </div>
            )}
          </div>

          {venue.description && (
            <p className="mt-4 line-clamp-2 border-t border-slate-100 pt-4 text-xs leading-5 text-slate-500">
              {venue.description}
            </p>
          )}

          <div className="mt-5 flex min-w-0 flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onEdit(venue)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600"
              >
                <Pencil size={13} />
                Edit
              </button>

              <button
                type="button"
                onClick={() => onDelete(venue)}
                disabled={deleting}
                className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 px-3 py-2 text-xs font-semibold text-rose-600 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Trash2 size={13} />
                {deleting ? "Deleting..." : "Delete"}
              </button>
            </div>



            <Link
              to={`/owner/venues/${venue.id}`}
              className="flex items-center gap-1 text-xs font-semibold text-indigo-600 transition-all duration-300 group-hover:gap-2"
            >
              Details
              <ArrowUpRight size={14} />
            </Link>
          </div>
        </div>
      </div>
    </motion.div >
  );
}



function CreateVenueModal({ onClose, onCreated }) {
  const [activities, setActivities] = useState([]);
  const [loadingActivities, setLoadingActivities] = useState(true);

  const [categories, setCategories] = useState([]);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [activityMode, setActivityMode] = useState("existing");
  const [areaMode, setAreaMode] = useState("existing");
  const [activityRequestId, setActivityRequestId] = useState("");
  const [areaRequestId, setAreaRequestId] = useState("");

  const [location, setLocation] = useState({
    divisionId: "",
    districtId: "",
    areaId: "",
  });

  const [form, setForm] = useState({
    activityIds: [],
    categoryId: "",
    requestedActivityName: "",
    activityVerificationDescription: "",
    requestedAreaName: "",
    areaVerificationDescription: "",
    name: "",
    description: "",
    fullAddress: "",
    phone: "",
    slotDurationMinutes: "60",
  });

  useEffect(() => {
    const fetchActivities = async () => {
      try {
        const response = await api.get("/activities");
        setActivities(response.data.activities || []);
      } catch (err) {
        setError(
          err.response?.data?.message || "Unable to load activities."
        );
      } finally {
        setLoadingActivities(false);
      }
    };

    fetchActivities();
  }, []);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await api.get("/categories");
        setCategories(response.data.categories || []);
      } catch (err) {
        console.error("Unable to load categories:", err);
      } finally {
        setLoadingCategories(false);
      }
    };

    fetchCategories();
  }, []);

  const handleLocationChange = (values) => {
    setLocation(values);
    if (areaMode === "existing") {
      setAreaRequestId("");
    } else {
      setAreaRequestId("");
    }
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  };

  const handleActivityModeChange = (mode) => {
    setActivityMode(mode);
    setActivityRequestId("");
    setForm((previous) => ({
      ...previous,
      activityIds: [],
      categoryId: "",
      requestedActivityName: "",
      activityVerificationDescription: "",
    }));
    setError("");
  };

  const handleAreaModeChange = (mode) => {
    setAreaMode(mode);
    setAreaRequestId("");
    setLocation({ divisionId: "", districtId: "", areaId: "" });
    setError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (!form.name.trim() || !form.fullAddress.trim()) {
      setError("Please provide the venue name and full address.");
      return;
    }

    if (activityMode === "existing" && form.activityIds.length === 0) {
      setError("Please select an activity.");
      return;
    }

    if (
      activityMode === "request" &&
      (!form.categoryId ||
        !form.requestedActivityName.trim() ||
        !form.activityVerificationDescription.trim())
    ) {
      setError("Complete all required fields for the Activity Request.");
      return;
    }

    if (areaMode === "existing" && !location.areaId) {
      setError("Please select an existing area.");
      return;
    }

    if (
      areaMode === "request" &&
      (!location.districtId ||
        !form.requestedAreaName.trim() ||
        !form.areaVerificationDescription.trim())
    ) {
      setError("Complete all required fields for the Area Request.");
      return;
    }

    if (form.phone && !/^\d{11}$/.test(form.phone.trim())) {
      setError("Phone number must contain exactly 11 digits.");
      return;
    }

    try {
      setSubmitting(true);

      let resolvedActivityRequestId = activityRequestId;
      let resolvedAreaRequestId = areaRequestId;

      if (activityMode === "request" && !resolvedActivityRequestId) {
        const response = await api.post("/owner/activity-requests", {
          categoryId: Number(form.categoryId),
          requestedName: form.requestedActivityName.trim(),
          verificationDescription:
            form.activityVerificationDescription.trim(),
        });

        resolvedActivityRequestId = String(response.data.activityRequest.id);
        setActivityRequestId(resolvedActivityRequestId);
      }

      if (areaMode === "request" && !resolvedAreaRequestId) {
        const response = await api.post("/owner/area-requests", {
          districtId: Number(location.districtId),
          requestedName: form.requestedAreaName.trim(),
          verificationDescription: form.areaVerificationDescription.trim(),
        });

        resolvedAreaRequestId = String(response.data.areaRequest.id);
        setAreaRequestId(resolvedAreaRequestId);
      }

      await venueService.createVenue({
        ...(activityMode === "existing"
          ? { activityIds: form.activityIds.map(Number) }
          : { activityRequestId: resolvedActivityRequestId }),
        ...(areaMode === "existing"
          ? { areaId: location.areaId }
          : { areaRequestId: resolvedAreaRequestId }),
        name: form.name.trim(),
        description: form.description.trim(),
        fullAddress: form.fullAddress.trim(),
        phone: form.phone.trim() || undefined,
        slotDurationMinutes: Number(form.slotDurationMinutes),
      });

      onCreated();
      onClose();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to create venue. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const fieldClass =
    "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50";

  const labelClass =
    "mb-2 block text-xs font-semibold text-slate-600";

  const modeButtonClass = (active) =>
    `rounded-lg px-3 py-2 text-xs font-semibold transition ${active
      ? "bg-indigo-600 text-white shadow-sm"
      : "bg-white text-slate-600 hover:bg-slate-50"
    }`;

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-start justify-center overflow-y-auto bg-slate-950/50 p-3 py-4 backdrop-blur-sm sm:items-center sm:p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !submitting) onClose();
      }}
    >
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        className="my-auto max-h-[calc(100dvh-2rem)] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl"
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white px-5 py-4 sm:px-7">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Create a Venue</h2>
            <p className="mt-1 text-xs text-slate-500">
              Add venue information and submit any missing Activity or Area requests.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6 p-5 sm:p-7">
          <div>
            <label className={labelClass}>Venue Name *</label>
            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              required
              maxLength={150}
              placeholder="e.g. Panchlaish Sports Arena"
              className={fieldClass}
            />
          </div>

          <section className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="text-xs font-semibold text-slate-600">Activity *</label>
              <div className="flex rounded-xl border border-slate-200 bg-slate-50 p-1">
                <button type="button" disabled={submitting} onClick={() => handleActivityModeChange("existing")} className={modeButtonClass(activityMode === "existing")}>
                  Existing Activity
                </button>
                <button type="button" disabled={submitting} onClick={() => handleActivityModeChange("request")} className={modeButtonClass(activityMode === "request")}>
                  Request New
                </button>
              </div>
            </div>

            {activityMode === "existing" ? (
              <MultiSelectDropdown
                options={activities}
                value={form.activityIds}
                onChange={(activityIds) => setForm((previous) => ({ ...previous, activityIds }))}
                placeholder={loadingActivities ? "Loading activities..." : "Select activities"}
                disabled={loadingActivities || submitting}
              />
            ) : (
              <div className="space-y-3 rounded-xl border border-indigo-100 bg-indigo-50/40 p-4">
                <div>
                  <label className={labelClass}>Category *</label>

                  <select
                    name="categoryId"
                    value={form.categoryId}
                    onChange={handleChange}
                    required
                    disabled={loadingCategories || submitting}
                    className={fieldClass}
                  >
                    <option value="">
                      {loadingCategories ? "Loading categories..." : "Select category"}
                    </option>

                    {categories.map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.name}
                      </option>
                    ))}
                  </select>

                  {!loadingCategories && categories.length === 0 && (
                    <p className="mt-1 text-xs text-rose-600">
                      No categories available. Please try again later.
                    </p>
                  )}
                </div>
                <div>
                  <label className={labelClass}>Proposed Activity Name *</label>
                  <input name="requestedActivityName" value={form.requestedActivityName} onChange={handleChange} required maxLength={100} placeholder="e.g. Swimming" className={fieldClass} />
                </div>
                <div>
                  <label className={labelClass}>Why should this Activity be added? *</label>
                  <textarea name="activityVerificationDescription" value={form.activityVerificationDescription} onChange={handleChange} required rows={3} placeholder="Explain the activity and why it should be available on KhelaHobe..." className={fieldClass} />
                </div>
                <p className="text-xs leading-5 text-slate-500">Your request will be reviewed by the Super Admin. The venue will remain a draft until the Activity is approved.</p>
              </div>
            )}
          </section>

          <section className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="text-xs font-semibold text-slate-600">Venue Location *</label>
              <div className="flex rounded-xl border border-slate-200 bg-slate-50 p-1">
                <button type="button" disabled={submitting} onClick={() => handleAreaModeChange("existing")} className={modeButtonClass(areaMode === "existing")}>
                  Existing Area
                </button>
                <button type="button" disabled={submitting} onClick={() => handleAreaModeChange("request")} className={modeButtonClass(areaMode === "request")}>
                  Request New
                </button>
              </div>
            </div>

            <LocationSelector
              key={areaMode}
              includeArea={areaMode === "existing"}
              onChange={handleLocationChange}
            />

            {areaMode === "request" && (
              <div className="space-y-3 rounded-xl border border-indigo-100 bg-indigo-50/40 p-4">
                <div>
                  <label className={labelClass}>Proposed Area Name *</label>
                  <input name="requestedAreaName" value={form.requestedAreaName} onChange={handleChange} required maxLength={100} placeholder="e.g. Khulshi" className={fieldClass} />
                </div>
                <div>
                  <label className={labelClass}>Why should this Area be added? *</label>
                  <textarea name="areaVerificationDescription" value={form.areaVerificationDescription} onChange={handleChange} required rows={3} placeholder="Provide details to help verify this area..." className={fieldClass} />
                </div>
                <p className="text-xs leading-5 text-slate-500">Select the Division and District above. Your proposed Area will be reviewed by the Super Admin.</p>
              </div>
            )}
          </section>

          <div>
            <label className={labelClass}>Full Address *</label>
            <textarea name="fullAddress" value={form.fullAddress} onChange={handleChange} required rows={2} placeholder="Enter the complete venue address" className={fieldClass} />
          </div>

          <div>
            <label className={labelClass}>Description</label>
            <textarea name="description" value={form.description} onChange={handleChange} rows={3} placeholder="Tell customers about your venue..." className={fieldClass} />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className={labelClass}>Contact Number</label>
              <input name="phone" value={form.phone} onChange={handleChange} maxLength={11} inputMode="numeric" placeholder="01XXXXXXXXX" className={fieldClass} />
            </div>
            <div>
              <label className={labelClass}>Slot Duration *</label>
              <select name="slotDurationMinutes" value={form.slotDurationMinutes} onChange={handleChange} required className={fieldClass}>
                <option value="30">30 minutes</option>
                <option value="60">60 minutes</option>
                <option value="90">90 minutes</option>
                <option value="120">120 minutes</option>
              </select>
            </div>
          </div>

          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div>
          )}

          <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
            <button type="button" onClick={onClose} disabled={submitting} className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50">Cancel</button>
            <button type="submit" disabled={submitting || loadingActivities} className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-200 transition hover:from-blue-700 hover:to-indigo-700 disabled:cursor-not-allowed disabled:opacity-60">
              <Save size={16} />
              {submitting ? "Submitting..." : "Create Venue Draft"}
            </button>
          </div>
        </form>
      </motion.div>
    </div>,
    document.body
  );
}

export default function OwnerVenues() {
  const [venues, setVenues] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(9);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedVenue, setSelectedVenue] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editLoadingId, setEditLoadingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [deleteDialog, setDeleteDialog] = useState(null);

  const fetchVenues = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await venueService.getVenues();
      setVenues(response?.data || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load your venues. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleEditVenue = async (venue) => {
    try {
      setError("");
      setEditLoadingId(venue.id);

      const response = await venueService.getVenueById(venue.id);

      setSelectedVenue(response.data);
      setShowEditModal(true);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load venue details for editing."
      );
    } finally {
      setEditLoadingId(null);
    }
  };

  const handleDeleteVenue = (venue) => {
    setDeleteDialog({
      type: "confirm",
      venue,
    });
  };

  const confirmDeleteVenue = async () => {
    const venue = deleteDialog?.venue;

    if (!venue) return;

    try {
      setDeletingId(venue.id);

      await venueService.deleteVenue(venue.id);

      setVenues((previous) =>
        previous.filter((item) => item.id !== venue.id)
      );

      setDeleteDialog({
        type: "success",
        title: "Venue Deleted",
        message: `"${venue.name}" has been permanently deleted.`,
      });
    } catch (err) {
      setDeleteDialog({
        type: "error",
        title: "Unable to Delete Venue",
        message:
          err.response?.data?.message ||
          "Something went wrong. Please try again.",
      });
    } finally {
      setDeletingId(null);
    }
  };

  useEffect(() => {
    fetchVenues();
  }, []);

  const totalPages = Math.max(1, Math.ceil(venues.length / pageSize));
  const paginatedVenues = venues.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  useEffect(() => {
    if (currentPage > totalPages) setCurrentPage(totalPages);
  }, [currentPage, totalPages]);

  return (
    <div className="min-h-full min-w-0 px-3 py-5 sm:px-6 sm:py-6 lg:px-8">
      {/* Page heading */}
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-indigo-600">
            Venue management
          </p>

          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            My Venues
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Manage and keep track of all your registered venues.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {!loading && !error && (
            <div className="flex w-fit items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 shadow-sm">
              <Building2 size={16} className="text-indigo-500" />
              <span className="text-sm font-semibold text-slate-700">
                {venues.length} {venues.length === 1 ? "Venue" : "Venues"}
              </span>
            </div>
          )}

          <button
            onClick={() => setShowCreateModal(true)}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-100 transition hover:-translate-y-0.5 hover:shadow-indigo-200"
          >
            <Plus size={17} />
            Create Venue
          </button>
        </div>
      </div>

      {/* Loading */}
      {loading && (
        <div className="grid min-w-0 gap-4 sm:grid-cols-2 sm:gap-5 xl:grid-cols-3">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="h-64 animate-pulse rounded-2xl border border-slate-200 bg-white p-6"
            >
              <div className="mb-6 h-11 w-11 rounded-xl bg-slate-100" />
              <div className="mb-3 h-4 w-2/3 rounded bg-slate-100" />
              <div className="mb-6 h-3 w-1/2 rounded bg-slate-100" />
              <div className="space-y-3">
                <div className="h-3 w-full rounded bg-slate-100" />
                <div className="h-3 w-4/5 rounded bg-slate-100" />
                <div className="h-3 w-3/5 rounded bg-slate-100" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6">
          <div className="flex items-start gap-3">
            <AlertCircle className="mt-0.5 text-rose-600" size={20} />
            <div className="flex-1">
              <h3 className="text-sm font-semibold text-rose-800">
                Something went wrong
              </h3>
              <p className="mt-1 text-sm text-rose-700">{error}</p>

              <button
                onClick={fetchVenues}
                className="mt-4 inline-flex items-center gap-2 rounded-lg bg-rose-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-rose-700"
              >
                <RefreshCw size={13} />
                Try again
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Empty state */}
      {!loading && !error && venues.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
            <Building2 size={26} />
          </div>

          <h3 className="text-base font-semibold text-slate-900">
            No venues yet
          </h3>

          <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-500">
            Your venues will appear here once you create one.
          </p>
        </div>
      )}

      {/* Venue cards */}
      {!loading && !error && venues.length > 0 && (
        <div className="grid min-w-0 gap-4 sm:grid-cols-2 sm:gap-5 xl:grid-cols-3">
          {paginatedVenues.map((venue, index) => (
            <VenueCard
              key={venue.id}
              venue={venue}
              index={index}
              onEdit={handleEditVenue}
              onDelete={handleDeleteVenue}
              deleting={deletingId === venue.id}
            />
          ))}
        </div>
      )}

      {!loading && !error && venues.length > 0 && (
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={venues.length}
          pageSize={pageSize}
          onPageChange={setCurrentPage}
          onPageSizeChange={(size) => {
            setPageSize(size);
            setCurrentPage(1);
          }}
        />
      )}

      {showCreateModal && (
        <CreateVenueModal
          onClose={() => setShowCreateModal(false)}
          onCreated={fetchVenues}
        />
      )}

      {showEditModal && selectedVenue && (
        <EditVenueModal
          venue={selectedVenue}
          onClose={() => {
            setShowEditModal(false);
            setSelectedVenue(null);
          }}
          onUpdated={fetchVenues}
        />
      )}

      {/* Delete Confirmation / Result Modal */}
      {deleteDialog && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl"
          >
            <div className="p-6">
              <div className="mb-5 flex items-start justify-between">
                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-xl ${deleteDialog.type === "error"
                    ? "bg-rose-50 text-rose-600"
                    : deleteDialog.type === "success"
                      ? "bg-emerald-50 text-emerald-600"
                      : "bg-amber-50 text-amber-600"
                    }`}
                >
                  {deleteDialog.type === "confirm" ? (
                    <Trash2 size={23} />
                  ) : deleteDialog.type === "success" ? (
                    <CheckCircle2 size={23} />
                  ) : (
                    <AlertCircle size={23} />
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    if (deletingId === null) setDeleteDialog(null);
                  }}
                  disabled={deletingId !== null}
                  className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-40"
                >
                  <X size={19} />
                </button>
              </div>

              <h2 className="text-lg font-bold text-slate-900">
                {deleteDialog.type === "confirm"
                  ? "Delete this venue?"
                  : deleteDialog.title}
              </h2>

              <p className="mt-2 text-sm leading-6 text-slate-600">
                {deleteDialog.type === "confirm"
                  ? `Are you sure you want to permanently delete "${deleteDialog.venue.name}"? Its resources will also be deleted. This action cannot be undone.`
                  : deleteDialog.message}
              </p>

              <div className="mt-6 flex justify-end gap-3">
                {deleteDialog.type === "confirm" ? (
                  <>
                    <button
                      type="button"
                      onClick={() => setDeleteDialog(null)}
                      className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
                    >
                      Cancel
                    </button>

                    <button
                      type="button"
                      onClick={confirmDeleteVenue}
                      disabled={deletingId !== null}
                      className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-rose-700 disabled:opacity-60"
                    >
                      <Trash2 size={15} />
                      Delete Venue
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => setDeleteDialog(null)}
                    className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
                  >
                    Got it
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
