
import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";
import {
    ArrowLeft,
    Layers3,
    MapPin,
    Clock3,
    Users,
    RefreshCw,
    AlertCircle,
    PackageOpen,
    Plus,
    X,
    Save,
    Pencil,
    Power,
} from "lucide-react";

import ownerService from "../../../services/ownerService";
import venueService from "../../../services/venueService";

const initialForm = {
    name: "",
    description: "",
    basePrice: "",
    capacity: "",
    pricingType: "PER_HOUR",
    advanceBookingDays: "7",
};

function ResourceCard({ resource, venueName, index, onEdit, onToggleStatus, updatingStatus }) {
    const isActive = resource.status?.toUpperCase() === "ACTIVE";

    return (
        <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: index * 0.05 }}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-indigo-200 hover:shadow-md"
        >
            <div className="flex items-start justify-between gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                    <Layers3 size={21} />
                </div>

                <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${isActive
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-slate-100 text-slate-600"
                        }`}
                >
                    {resource.status || "UNKNOWN"}
                </span>
            </div>

            <h3 className="mt-4 text-base font-bold text-slate-900">
                {resource.name}
            </h3>

            <p className="mt-1 min-h-10 text-sm leading-5 text-slate-500">
                {resource.description || "No description provided."}
            </p>

            <div className="mt-4 flex items-center gap-2 rounded-lg bg-indigo-50/70 px-3 py-2">
                <MapPin size={14} className="shrink-0 text-indigo-500" />
                <span className="truncate text-xs font-medium text-indigo-700">
                    {venueName}
                </span>
            </div>

            <div className="mt-4 space-y-3 border-t border-slate-100 pt-4">
                <div className="flex items-center justify-between gap-3">
                    <span className="text-xs text-slate-500">Base price</span>
                    <span className="text-sm font-semibold text-slate-900">
                        ৳{Number(resource.base_price || 0).toLocaleString("en-BD")}
                        <span className="ml-1 text-xs font-normal text-slate-500">
                            / hour
                        </span>
                    </span>
                </div>

                {resource.capacity != null && (
                    <div className="flex items-center justify-between gap-3">
                        <span className="flex items-center gap-2 text-xs text-slate-500">
                            <Users size={14} />
                            Capacity
                        </span>
                        <span className="text-sm font-medium text-slate-700">
                            {resource.capacity}
                        </span>
                    </div>
                )}

                <div className="flex items-center justify-between gap-3">
                    <span className="flex items-center gap-2 text-xs text-slate-500">
                        <Clock3 size={14} />
                        Pricing type
                    </span>
                    <span className="text-sm font-medium text-slate-700">
                        {resource.pricing_type || "PER_HOUR"}
                    </span>
                </div>
            </div>

            <div className="mt-5 flex gap-2 border-t border-slate-100 pt-4">
                <button
                    type="button"
                    onClick={() => onEdit(resource)}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-indigo-200 px-3 py-2.5 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-50"
                >
                    <Pencil size={15} />
                    Edit
                </button>
                <button
                    type="button"
                    onClick={() => onToggleStatus(resource)}
                    disabled={updatingStatus}
                    className={`inline-flex flex-1 items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 ${isActive
                            ? "border border-rose-200 text-rose-700 hover:bg-rose-50"
                            : "border border-emerald-200 text-emerald-700 hover:bg-emerald-50"
                        }`}
                >
                    {updatingStatus ? (
                        <RefreshCw size={15} className="animate-spin" />
                    ) : (
                        <Power size={15} />
                    )}
                    {updatingStatus ? "Updating..." : isActive ? "Deactivate" : "Activate"}
                </button>
            </div>
        </motion.div>
    );
}

function AddResourceModal({
    open,
    onClose,
    venues,
    selectedVenueId,
    onSubmit,
    saving,
}) {
    const [form, setForm] = useState(initialForm);
    const [formError, setFormError] = useState("");

    useEffect(() => {
        if (open) {
            setForm(initialForm);
            setFormError("");
        }
    }, [open]);

    if (!open) return null;

    const approvedVenues = venues.filter(
        (item) => item.status === "APPROVED"
    );

    const handleChange = (event) => {
        const { name, value } = event.target;
        setForm((previous) => ({ ...previous, [name]: value }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setFormError("");

        if (!form.name.trim()) {
            setFormError("Please enter a resource name.");
            return;
        }

        if (form.name.trim().length > 150) {
            setFormError("Resource name cannot exceed 150 characters.");
            return;
        }

        if (form.basePrice === "" || Number(form.basePrice) < 0) {
            setFormError("Please enter a valid base price.");
            return;
        }

        if (
            form.capacity !== "" &&
            (!Number.isInteger(Number(form.capacity)) ||
                Number(form.capacity) < 1)
        ) {
            setFormError("Capacity must be a positive whole number.");
            return;
        }

        if (
            form.advanceBookingDays !== "" &&
            (!Number.isInteger(Number(form.advanceBookingDays)) ||
                Number(form.advanceBookingDays) < 1)
        ) {
            setFormError("Advance booking days must be a positive whole number.");
            return;
        }

        const targetVenueId = selectedVenueId || form.venueId;

        if (!targetVenueId) {
            setFormError("Please select a venue.");
            return;
        }

        const payload = {
            name: form.name.trim(),
            description: form.description.trim(),
            basePrice: Number(form.basePrice),
            pricingType: "PER_HOUR",
            ...(form.capacity !== "" && {
                capacity: Number(form.capacity),
            }),
            ...(form.advanceBookingDays !== "" && {
                advanceBookingDays: Number(form.advanceBookingDays),
            }),
        };

        await onSubmit(targetVenueId, payload);
    };

    return (
        <AnimatePresence>
            <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4 backdrop-blur-sm">
                <motion.div
                    initial={{ opacity: 0, y: 20, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 20, scale: 0.97 }}
                    className="my-auto w-full max-w-xl overflow-hidden rounded-2xl bg-white shadow-2xl"
                >
                    <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
                        <div>
                            <h2 className="text-lg font-bold text-slate-900">
                                Add New Resource
                            </h2>
                            <p className="mt-1 text-sm text-slate-500">
                                Add a bookable space to your venue.
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={onClose}
                            disabled={saving}
                            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                        >
                            <X size={20} />
                        </button>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-5 p-6">
                        {!selectedVenueId && (
                            <div>
                                <label className="mb-2 block text-sm font-semibold text-slate-700">
                                    Select Venue <span className="text-rose-500">*</span>
                                </label>

                                <select
                                    value={form.venueId || ""}
                                    onChange={(event) =>
                                        setForm((previous) => ({
                                            ...previous,
                                            venueId: event.target.value,
                                        }))
                                    }
                                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                                    required
                                >
                                    <option value="">Choose an approved venue</option>
                                    {approvedVenues.map((item) => (
                                        <option key={item.id} value={item.id}>
                                            {item.name}
                                        </option>
                                    ))}
                                </select>

                                {approvedVenues.length === 0 && (
                                    <p className="mt-2 text-xs text-amber-600">
                                        You need an approved venue before adding resources.
                                    </p>
                                )}
                            </div>
                        )}

                        {selectedVenueId && (
                            <div className="rounded-xl bg-indigo-50 px-4 py-3">
                                <p className="text-xs font-medium text-indigo-500">
                                    Selected venue
                                </p>
                                <p className="mt-1 text-sm font-semibold text-indigo-900">
                                    {venues.find(
                                        (item) => String(item.id) === String(selectedVenueId)
                                    )?.name || "Current venue"}
                                </p>
                            </div>
                        )}

                        <div>
                            <label className="mb-2 block text-sm font-semibold text-slate-700">
                                Resource Name <span className="text-rose-500">*</span>
                            </label>
                            <input
                                name="name"
                                value={form.name}
                                onChange={handleChange}
                                maxLength={150}
                                placeholder="e.g. Premium Court 1"
                                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                                required
                            />
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-semibold text-slate-700">
                                Description
                            </label>
                            <textarea
                                name="description"
                                value={form.description}
                                onChange={handleChange}
                                rows={3}
                                placeholder="Describe this resource..."
                                className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                            />
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <div>
                                <label className="mb-2 block text-sm font-semibold text-slate-700">
                                    Base Price (৳/hour) <span className="text-rose-500">*</span>
                                </label>
                                <input
                                    type="number"
                                    name="basePrice"
                                    value={form.basePrice}
                                    onChange={handleChange}
                                    min="0"
                                    step="0.01"
                                    placeholder="e.g. 500"
                                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                                    required
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-semibold text-slate-700">
                                    Capacity
                                </label>
                                <input
                                    type="number"
                                    name="capacity"
                                    value={form.capacity}
                                    onChange={handleChange}
                                    min="1"
                                    step="1"
                                    placeholder="e.g. 10"
                                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                                />
                            </div>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <div>
                                <label className="mb-2 block text-sm font-semibold text-slate-700">
                                    Pricing Type
                                </label>
                                <input
                                    value="Per Hour"
                                    disabled
                                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-500"
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-semibold text-slate-700">
                                    Advance Booking Days
                                </label>
                                <input
                                    type="number"
                                    name="advanceBookingDays"
                                    value={form.advanceBookingDays}
                                    onChange={handleChange}
                                    min="1"
                                    step="1"
                                    placeholder="7"
                                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                                />
                                <p className="mt-1 text-xs text-slate-400">
                                    Default: 7 days
                                </p>
                            </div>
                        </div>

                        {formError && (
                            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                                {formError}
                            </div>
                        )}

                        <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
                            <button
                                type="button"
                                onClick={onClose}
                                disabled={saving}
                                className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                disabled={saving || (!selectedVenueId && approvedVenues.length === 0)}
                                className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {saving ? (
                                    <RefreshCw size={16} className="animate-spin" />
                                ) : (
                                    <Save size={16} />
                                )}
                                {saving ? "Creating..." : "Create Resource"}
                            </button>
                        </div>
                    </form>
                </motion.div>
            </div>
        </AnimatePresence>
    );
}

function EditResourceModal({ resource, onClose, onSubmit, saving }) {
    const [form, setForm] = useState(initialForm);
    const [formError, setFormError] = useState("");

    useEffect(() => {
        if (resource) {
            setForm({
                name: resource.name || "",
                description: resource.description || "",
                basePrice: resource.base_price ?? "",
                capacity: resource.capacity ?? "",
                pricingType: "PER_HOUR",
                advanceBookingDays: String(resource.advance_booking_days ?? 7),
            });
            setFormError("");
        }
    }, [resource]);

    if (!resource) return null;

    const handleChange = (event) => {
        const { name, value } = event.target;
        setForm((previous) => ({ ...previous, [name]: value }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setFormError("");

        if (!form.name.trim()) {
            setFormError("Please enter a resource name.");
            return;
        }

        if (form.name.trim().length > 150) {
            setFormError("Resource name cannot exceed 150 characters.");
            return;
        }

        if (
            form.basePrice === "" ||
            !Number.isFinite(Number(form.basePrice)) ||
            Number(form.basePrice) < 0
        ) {
            setFormError("Please enter a valid base price.");
            return;
        }

        if (
            form.capacity !== "" &&
            (!Number.isInteger(Number(form.capacity)) || Number(form.capacity) < 1)
        ) {
            setFormError("Capacity must be a positive whole number.");
            return;
        }

        if (
            form.advanceBookingDays !== "" &&
            (!Number.isInteger(Number(form.advanceBookingDays)) ||
                Number(form.advanceBookingDays) < 1)
        ) {
            setFormError("Advance booking days must be a positive whole number.");
            return;
        }

        const payload = {
            name: form.name.trim(),
            description: form.description.trim(),
            basePrice: Number(form.basePrice),
            pricingType: "PER_HOUR",
            capacity: form.capacity === "" ? null : Number(form.capacity),
            ...(form.advanceBookingDays !== "" && {
                advanceBookingDays: Number(form.advanceBookingDays),
            }),
        };

        await onSubmit(resource, payload);
    };

    return (
        <AnimatePresence>
            <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4 backdrop-blur-sm">
                <motion.div
                    initial={{ opacity: 0, y: 20, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 20, scale: 0.97 }}
                    className="my-auto w-full max-w-xl overflow-hidden rounded-2xl bg-white shadow-2xl"
                >
                    <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
                        <div>
                            <h2 className="text-lg font-bold text-slate-900">Edit Resource</h2>
                            <p className="mt-1 text-sm text-slate-500">
                                Update the details for {resource.name}.
                            </p>
                        </div>
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={saving}
                            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                        >
                            <X size={20} />
                        </button>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-5 p-6">
                        <div>
                            <label className="mb-2 block text-sm font-semibold text-slate-700">
                                Resource Name <span className="text-rose-500">*</span>
                            </label>
                            <input
                                name="name"
                                value={form.name}
                                onChange={handleChange}
                                maxLength={150}
                                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                                required
                            />
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-semibold text-slate-700">
                                Description
                            </label>
                            <textarea
                                name="description"
                                value={form.description}
                                onChange={handleChange}
                                rows={3}
                                className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                            />
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <div>
                                <label className="mb-2 block text-sm font-semibold text-slate-700">
                                    Base Price (৳/hour) <span className="text-rose-500">*</span>
                                </label>
                                <input
                                    type="number"
                                    name="basePrice"
                                    value={form.basePrice}
                                    onChange={handleChange}
                                    min="0"
                                    step="0.01"
                                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                                    required
                                />
                            </div>
                            <div>
                                <label className="mb-2 block text-sm font-semibold text-slate-700">
                                    Capacity
                                </label>
                                <input
                                    type="number"
                                    name="capacity"
                                    value={form.capacity}
                                    onChange={handleChange}
                                    min="1"
                                    step="1"
                                    placeholder="Leave blank if not applicable"
                                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                                />
                            </div>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <div>
                                <label className="mb-2 block text-sm font-semibold text-slate-700">
                                    Pricing Type
                                </label>
                                <input
                                    value="Per Hour"
                                    disabled
                                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-500"
                                />
                            </div>
                            <div>
                                <label className="mb-2 block text-sm font-semibold text-slate-700">
                                    Advance Booking Days
                                </label>
                                <input
                                    type="number"
                                    name="advanceBookingDays"
                                    value={form.advanceBookingDays}
                                    onChange={handleChange}
                                    min="1"
                                    step="1"
                                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                                />
                                <p className="mt-1 text-xs text-slate-400">
                                    Default: 7 days
                                </p>
                            </div>
                        </div>

                        {formError && (
                            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                                {formError}
                            </div>
                        )}

                        <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
                            <button
                                type="button"
                                onClick={onClose}
                                disabled={saving}
                                className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={saving}
                                className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {saving ? (
                                    <RefreshCw size={16} className="animate-spin" />
                                ) : (
                                    <Save size={16} />
                                )}
                                {saving ? "Saving..." : "Save Changes"}
                            </button>
                        </div>
                    </form>
                </motion.div>
            </div>
        </AnimatePresence>
    );
}

export default function OwnerResources() {
    const [searchParams] = useSearchParams();
    const venueId = searchParams.get("venueId");

    const [resources, setResources] = useState([]);
    const [venues, setVenues] = useState([]);
    const [venue, setVenue] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [showAddModal, setShowAddModal] = useState(false);
    const [editingResource, setEditingResource] = useState(null);
    const [saving, setSaving] = useState(false);
    const [updatingStatusId, setUpdatingStatusId] = useState(null);
    const [notice, setNotice] = useState("");

    const extractResources = (response) => {
        if (Array.isArray(response?.data)) return response.data;
        if (Array.isArray(response?.data?.data)) return response.data.data;
        return [];
    };

    const extractVenues = (response) => {
        if (Array.isArray(response?.data)) return response.data;
        if (Array.isArray(response?.data?.data)) return response.data.data;
        return [];
    };

    const fetchResources = async () => {
        try {
            setLoading(true);
            setError("");

            if (venueId) {
                const [venueResponse, resourcesResponse] = await Promise.all([
                    venueService.getVenueById(venueId),
                    ownerService.getResources(venueId),
                ]);

                const selectedVenue = venueResponse?.data || null;
                setVenue(selectedVenue);
                setVenues(selectedVenue ? [selectedVenue] : []);

                setResources(
                    extractResources(resourcesResponse).map((resource) => ({
                        ...resource,
                        venueName: selectedVenue?.name || "Selected venue",
                        venueActivityName: selectedVenue?.activity_name || "",
                        venueId,
                    }))
                );

                return;
            }

            const venuesResponse = await ownerService.getVenues();
            const venueData = extractVenues(venuesResponse);
            setVenues(venueData);

            const resourceResults = await Promise.all(
                venueData.map(async (item) => {
                    const response = await ownerService.getResources(item.id);

                    return extractResources(response).map((resource) => ({
                        ...resource,
                        venueName: item.name,
                        venueActivityName: item.activity_name || "",
                        venueId: item.id,
                    }));
                })
            );

            setVenue(null);
            setResources(resourceResults.flat());
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load resources. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchResources();
    }, [venueId]);

    const handleCreateResource = async (targetVenueId, payload) => {
        try {
            setSaving(true);
            setNotice("");

            await ownerService.createResource(targetVenueId, payload);

            setShowAddModal(false);
            setNotice("Resource created successfully.");
            await fetchResources();
        } catch (err) {
            setNotice(
                err.response?.data?.message ||
                "Unable to create resource. Please try again."
            );
        } finally {
            setSaving(false);
        }
    };

    const handleUpdateResource = async (resource, payload) => {
        try {
            setSaving(true);
            setNotice("");

            await ownerService.updateResource(
                resource.venueId,
                resource.id,
                payload
            );

            setEditingResource(null);
            setNotice("Resource updated successfully.");
            await fetchResources();
        } catch (err) {
            setNotice(
                err.response?.data?.message ||
                "Unable to update resource. Please try again."
            );
        } finally {
            setSaving(false);
        }
    };

    const handleToggleResourceStatus = async (resource) => {
        const currentStatus = resource.status?.toUpperCase();
        const nextStatus = currentStatus === "ACTIVE" ? "INACTIVE" : "ACTIVE";

        try {
            setUpdatingStatusId(resource.id);
            setNotice("");

            await ownerService.updateResourceStatus(
                resource.venueId,
                resource.id,
                nextStatus
            );

            setResources((previous) =>
                previous.map((item) =>
                    String(item.id) === String(resource.id) &&
                        String(item.venueId) === String(resource.venueId)
                        ? { ...item, status: nextStatus }
                        : item
                )
            );
            setNotice(`Resource ${nextStatus.toLowerCase()} successfully.`);
        } catch (err) {
            setNotice(
                err.response?.data?.message ||
                "Unable to update resource status. Please try again."
            );
        } finally {
            setUpdatingStatusId(null);
        }
    };

    if (loading) {
        return (
            <div className="px-4 py-8 sm:px-6 lg:px-8">
                <div className="mb-6 h-5 w-36 animate-pulse rounded bg-slate-200" />
                <div className="mb-8 h-24 animate-pulse rounded-2xl bg-white" />
                <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                    {[1, 2, 3].map((item) => (
                        <div
                            key={item}
                            className="h-64 animate-pulse rounded-2xl bg-white"
                        />
                    ))}
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="px-4 py-8 sm:px-6 lg:px-8">
                <Link
                    to={venueId ? `/owner/venues/${venueId}` : "/owner/venues"}
                    className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-indigo-600"
                >
                    <ArrowLeft size={16} />
                    {venueId ? "Back to Venue Details" : "Back to My Venues"}
                </Link>

                <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6">
                    <div className="flex items-start gap-3">
                        <AlertCircle className="mt-0.5 text-rose-600" size={20} />
                        <div>
                            <h2 className="text-sm font-semibold text-rose-800">
                                Unable to load resources
                            </h2>
                            <p className="mt-1 text-sm text-rose-700">{error}</p>
                            <button
                                type="button"
                                onClick={fetchResources}
                                className="mt-4 inline-flex items-center gap-2 rounded-lg bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700"
                            >
                                <RefreshCw size={13} />
                                Try again
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    const canAddResource = venueId
        ? venue?.status === "APPROVED"
        : venues.some((item) => item.status === "APPROVED");

    return (
        <div className="min-h-full px-4 py-6 sm:px-6 lg:px-8">
            <Link
                to={venueId ? `/owner/venues/${venueId}` : "/owner/venues"}
                className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-indigo-600"
            >
                <ArrowLeft size={16} />
                {venueId ? "Back to Venue Details" : "Back to My Venues"}
            </Link>

            <div className="mb-8 rounded-2xl border border-indigo-100 bg-white p-5 shadow-sm sm:p-7">
                <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
                    <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.15em] text-indigo-600">
                            Venue management
                        </p>
                        <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
                            My Resources
                        </h1>
                        <p className="mt-2 flex items-center gap-2 text-sm text-slate-500">
                            <MapPin size={15} className="shrink-0 text-indigo-500" />
                            {venue?.name || "All your venues"}
                        </p>
                    </div>

                    <div className="flex items-center gap-3 rounded-xl bg-indigo-50 px-4 py-3">
                        <Layers3 size={20} className="text-indigo-600" />
                        <div>
                            <p className="text-xl font-bold text-slate-900">
                                {resources.length}
                            </p>
                            <p className="text-xs text-slate-500">Total resources</p>
                        </div>
                    </div>
                </div>
            </div>

            <div className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div>
                    <h2 className="text-lg font-bold text-slate-900">
                        {venueId ? "Venue Resources" : "All Resources"}
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                        {venueId
                            ? "Manage the bookable spaces at this venue."
                            : "Resources from all your venues in one place."}
                    </p>
                </div>

                {canAddResource && (
                    <button
                        type="button"
                        onClick={() => {
                            setNotice("");
                            setShowAddModal(true);
                        }}
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
                    >
                        <Plus size={17} />
                        Add Resource
                    </button>
                )}
            </div>

            {notice && (
                <div className="mb-5 rounded-xl border border-indigo-100 bg-indigo-50 px-4 py-3 text-sm text-indigo-800">
                    {notice}
                </div>
            )}

            {resources.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                        <PackageOpen size={26} />
                    </div>
                    <h3 className="mt-4 text-base font-semibold text-slate-900">
                        No resources yet
                    </h3>
                    <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-500">
                        No resources were found for {venueId ? "this venue" : "your venues"}.
                        Add your first resource to get started.
                    </p>
                </div>
            ) : (
                <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                    {resources.map((resource, index) => (
                        <ResourceCard
                            key={`${resource.venueId}-${resource.id}`}
                            resource={resource}
                            venueName={resource.venueName}
                            index={index}
                            onEdit={setEditingResource}
                            onToggleStatus={handleToggleResourceStatus}
                            updatingStatus={
                                String(updatingStatusId) === String(resource.id)
                            }
                        />
                    ))}
                </div>
            )}

            <AddResourceModal
                open={showAddModal}
                onClose={() => !saving && setShowAddModal(false)}
                venues={venues}
                selectedVenueId={venueId}
                onSubmit={handleCreateResource}
                saving={saving}
            />

            <EditResourceModal
                resource={editingResource}
                onClose={() => !saving && setEditingResource(null)}
                onSubmit={handleUpdateResource}
                saving={saving}
            />
        </div>
    );
}
