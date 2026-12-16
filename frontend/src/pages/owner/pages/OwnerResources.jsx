
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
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
    Gamepad2,
    Check,
    Trash2,
    ImagePlus,
    Star,
} from "lucide-react";

import ownerService from "../../../services/ownerService";
import venueService from "../../../services/venueService";

const initialForm = {
    name: "",
    activityId: "",
    venueId: "",
    description: "",
    basePrice: "",
    capacity: "",
    pricingType: "PER_HOUR",
    advanceBookingDays: "7",
};

function ResourceCard({
    resource,
    venueName,
    index,
    onEdit,
    onToggleStatus,
    onManageGames,
    onManageImages,
    updatingStatus,
}) {
    const isActive = resource.status?.toUpperCase() === "ACTIVE";

    const isGamingHub =
        resource.venueActivityName?.trim().toLowerCase() === "gaming hub";

    return (
        <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: index * 0.05 }}
            className="relative rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-indigo-200 hover:shadow-md"
        >
            {updatingStatus && (
                <div className="absolute inset-0 z-20 flex items-center justify-center rounded-2xl bg-white/60 backdrop-blur-[2px]">
                    <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-5 py-3 shadow-lg">
                        <RefreshCw
                            size={18}
                            className="animate-spin text-indigo-600"
                        />
                        <span className="text-sm font-semibold text-slate-700">
                            Updating resource...
                        </span>
                    </div>
                </div>
            )}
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
            {resource.activity_name && (
                <span className="mt-2 inline-flex w-fit rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">
                    {resource.activity_name}
                </span>
            )}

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

            {resource.venueActivityName?.trim().toLowerCase() === "gaming hub" && (
                <div className="mt-4 border-t border-slate-100 pt-4">
                    <div className="mb-3 flex items-center justify-between">
                        <span className="text-xs font-semibold text-slate-600">
                            Assigned Games
                        </span>

                        <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-[11px] font-semibold text-indigo-700">
                            {resource.assignedGames?.length || 0} games
                        </span>
                    </div>

                    {resource.assignedGames?.length > 0 ? (
                        <div className="flex flex-wrap gap-2">
                            {resource.assignedGames.map((game) => (
                                <span
                                    key={game.id}
                                    className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-100 bg-indigo-50/70 px-2.5 py-1.5 text-xs font-medium text-indigo-700"
                                >
                                    <Gamepad2 size={13} />
                                    {game.name}
                                </span>
                            ))}
                        </div>
                    ) : (
                        <p className="text-xs text-slate-400">
                            No games assigned yet.
                        </p>
                    )}
                </div>
            )}

            {isGamingHub && (
                <button
                    type="button"
                    onClick={() => onManageGames(resource)}
                    className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-50 px-3 py-2.5 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-100"
                >
                    <Gamepad2 size={16} />
                    Manage Games
                </button>
            )}
            <button
                type="button"
                onClick={() => onManageImages(resource)}
                className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-indigo-200 px-3 py-2.5 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-50"
            >
                <ImagePlus size={16} />
                Manage Images
            </button>
            <div className="mt-3 flex gap-2 border-t border-slate-100 pt-4">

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

                    {updatingStatus
                        ? "Updating..."
                        : isActive
                            ? "Deactivate"
                            : "Activate"}
                </button>
            </div>
        </motion.div>
    );
}


function ResourceImageManager({ resource, onClose, onNotice }) {
    const [images, setImages] = useState([]);
    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);
    const [actionId, setActionId] = useState(null);
    const [error, setError] = useState("");
    const [confirmDeleteImage, setConfirmDeleteImage] = useState(null);

    const fetchImages = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await ownerService.getResourceImages(
                resource.venueId,
                resource.id
            );

            setImages(
                Array.isArray(response?.data) ? response.data : []
            );
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load resource images."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchImages();
    }, [resource.id, resource.venueId]);

    const handleUpload = async (event) => {
        const file = event.target.files?.[0];
        event.target.value = "";

        if (!file) return;

        if (images.length >= 5) {
            setError("You can upload a maximum of 5 images.");
            return;
        }

        if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
            setError("Only JPEG, PNG, and WebP images are allowed.");
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            setError("Image size cannot exceed 5 MB.");
            return;
        }

        try {
            setUploading(true);
            setError("");

            await ownerService.uploadResourceImage(
                resource.venueId,
                resource.id,
                file
            );

            await fetchImages();
            onNotice("Resource image uploaded successfully.");
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to upload image. Please try again."
            );
        } finally {
            setUploading(false);
        }
    };

    const handleSetPrimary = async (imageId) => {
        try {
            setActionId(imageId);
            setError("");

            await ownerService.setPrimaryResourceImage(
                resource.venueId,
                resource.id,
                imageId
            );

            await fetchImages();
            onNotice("Primary image updated successfully.");
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to update primary image."
            );
        } finally {
            setActionId(null);
        }
    };


    const handleDelete = (imageId) => {
        setConfirmDeleteImage(imageId);
    };

    const confirmDelete = async () => {
        if (!confirmDeleteImage) return;

        const imageId = confirmDeleteImage;

        try {
            setActionId(imageId);
            setError("");

            await ownerService.deleteResourceImage(
                resource.venueId,
                resource.id,
                imageId
            );

            setConfirmDeleteImage(null);
            await fetchImages();
            onNotice("Resource image deleted successfully.");
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to delete image."
            );
            setConfirmDeleteImage(null);
        } finally {
            setActionId(null);
        }
    };


    return createPortal(
        <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4 backdrop-blur-sm">
            <div className="my-auto w-full max-w-3xl overflow-hidden rounded-2xl bg-white shadow-2xl">
                <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
                    <div>
                        <h2 className="text-lg font-bold text-slate-900">
                            Manage Resource Images
                        </h2>
                        <p className="mt-1 text-sm text-slate-500">
                            {resource.name} · {images.length}/5 images
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                    >
                        <X size={20} />
                    </button>
                </div>

                <div className="space-y-5 p-6">
                    {error && (
                        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                            {error}
                        </div>
                    )}

                    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                        <div>
                            <p className="text-sm font-semibold text-slate-800">
                                Your images
                            </p>
                            <p className="mt-1 text-xs text-slate-500">
                                JPEG, PNG or WebP · Maximum 5 MB each
                            </p>
                        </div>

                        <label
                            className={`inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white transition ${images.length >= 5 || uploading
                                ? "cursor-not-allowed bg-slate-400"
                                : "bg-indigo-600 hover:bg-indigo-700"
                                }`}
                        >
                            {uploading ? (
                                <RefreshCw size={16} className="animate-spin" />
                            ) : (
                                <ImagePlus size={16} />
                            )}
                            {uploading ? "Uploading..." : "Upload Image"}

                            <input
                                type="file"
                                accept="image/jpeg,image/png,image/webp"
                                onChange={handleUpload}
                                disabled={images.length >= 5 || uploading}
                                className="hidden"
                            />
                        </label>
                    </div>

                    {loading ? (
                        <div className="py-12 text-center text-sm text-slate-500">
                            <RefreshCw
                                size={22}
                                className="mx-auto mb-3 animate-spin text-indigo-600"
                            />
                            Loading images...
                        </div>
                    ) : images.length === 0 ? (
                        <div className="rounded-xl border border-dashed border-slate-300 px-6 py-12 text-center">
                            <ImagePlus
                                size={32}
                                className="mx-auto text-slate-300"
                            />
                            <p className="mt-3 text-sm font-semibold text-slate-700">
                                No images uploaded yet
                            </p>
                            <p className="mt-1 text-xs text-slate-500">
                                Upload your first image to showcase this resource.
                            </p>
                        </div>
                    ) : (
                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                            {images.map((image) => (
                                <div
                                    key={image.id}
                                    className="overflow-hidden rounded-xl border border-slate-200 bg-white"
                                >
                                    <div className="relative aspect-[4/3] bg-slate-100">
                                        <img
                                            src={image.image_url}
                                            alt={`${resource.name} image`}
                                            className="h-full w-full object-cover"
                                        />

                                        {image.is_primary && (
                                            <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-800">
                                                <Star size={12} fill="currentColor" />
                                                Primary
                                            </span>
                                        )}
                                    </div>

                                    <div className="space-y-2 p-3">
                                        {!image.is_primary && (
                                            <button
                                                type="button"
                                                onClick={() => handleSetPrimary(image.id)}
                                                disabled={actionId !== null}
                                                className="flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-50 px-3 py-2 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100 disabled:opacity-50"
                                            >
                                                <Star size={14} />
                                                Set as Primary
                                            </button>
                                        )}

                                        <button
                                            type="button"
                                            onClick={() => handleDelete(image.id)}
                                            disabled={actionId !== null}
                                            className="flex w-full items-center justify-center gap-2 rounded-lg bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-100 disabled:opacity-50"
                                        >
                                            {actionId === image.id ? (
                                                <RefreshCw size={14} className="animate-spin" />
                                            ) : (
                                                <Trash2 size={14} />
                                            )}
                                            Delete Image
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>


                <div className="flex justify-end border-t border-slate-100 px-6 py-4">
                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
                    >
                        Close
                    </button>
                </div>
            </div>

            {confirmDeleteImage !== null && (
                <div className="fixed inset-0 z-[110] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
                    <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
                        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
                            <Trash2 size={22} />
                        </div>

                        <h3 className="mt-4 text-lg font-bold text-slate-900">
                            Delete Resource Image?
                        </h3>

                        <p className="mt-2 text-sm leading-6 text-slate-500">
                            Are you sure you want to delete this image?
                            This action cannot be undone.
                        </p>

                        <div className="mt-6 flex justify-end gap-3">
                            <button
                                type="button"
                                onClick={() => setConfirmDeleteImage(null)}
                                disabled={actionId !== null}
                                className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                            >
                                Cancel
                            </button>

                            <button
                                type="button"
                                onClick={confirmDelete}
                                disabled={actionId !== null}
                                className="flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {actionId !== null ? (
                                    <RefreshCw size={15} className="animate-spin" />
                                ) : (
                                    <Trash2 size={15} />
                                )}
                                {actionId !== null ? "Deleting..." : "Delete Image"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>,
        document.body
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

    const targetVenueId = selectedVenueId || form.venueId;
    const targetVenue = venues.find((item) => String(item.id) === String(targetVenueId));
    const venueActivities = targetVenue?.activities || [];

    useEffect(() => {
        if (open) {
            setForm({ ...initialForm, venueId: selectedVenueId ? String(selectedVenueId) : "" });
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

        if (!form.activityId) {
            setFormError("Please select the activity this resource belongs to.");
            return;
        }

        const payload = {
            activityId: Number(form.activityId),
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

    return createPortal(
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
                                            activityId: "",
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
                                Activity <span className="text-rose-500">*</span>
                            </label>
                            <select
                                name="activityId"
                                value={form.activityId}
                                onChange={handleChange}
                                required
                                disabled={!targetVenueId || venueActivities.length === 0}
                                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 disabled:bg-slate-50"
                            >
                                <option value="">
                                    {!targetVenueId ? "Select a venue first" : "Choose the activity"}
                                </option>
                                {venueActivities.map((activity) => (
                                    <option key={activity.id} value={activity.id}>
                                        {activity.category_name ? `${activity.category_name} · ` : ""}{activity.name}
                                    </option>
                                ))}
                            </select>
                            {targetVenueId && venueActivities.length === 0 && (
                                <p className="mt-2 text-xs text-amber-600">
                                    This venue has no assigned activities. Add an activity to the venue before creating resources.
                                </p>
                            )}
                            <p className="mt-1 text-xs text-slate-400">
                                Choose which activity this resource will be listed under publicly.
                            </p>
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-semibold text-slate-700">
                                Activity <span className="text-rose-500">*</span>
                            </label>
                            <select
                                name="activityId"
                                value={form.activityId}
                                onChange={handleChange}
                                required
                                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                            >
                                <option value="">Choose the activity</option>
                                {(venueActivities || []).map((activity) => (
                                    <option key={activity.id} value={activity.id}>
                                        {activity.category_name ? `${activity.category_name} · ` : ""}{activity.name}
                                    </option>
                                ))}
                            </select>
                        </div>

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
                                disabled={saving || (!selectedVenueId && approvedVenues.length === 0) || !targetVenueId || venueActivities.length === 0}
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
        </AnimatePresence>,
        document.body
    );
}

function EditResourceModal({ resource, onClose, onSubmit, saving }) {
    const [form, setForm] = useState(initialForm);
    const [formError, setFormError] = useState("");

    useEffect(() => {
        if (resource) {
            setForm({
                name: resource.name || "",
                activityId: resource.activity_id ? String(resource.activity_id) : "",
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

        if (!form.activityId) {
            setFormError("Please select the activity this resource belongs to.");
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
            activityId: Number(form.activityId),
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

    return createPortal(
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
                                Allocated Activity <span className="text-rose-500">*</span>
                            </label>
                            <select
                                name="activityId"
                                value={form.activityId}
                                onChange={handleChange}
                                required
                                disabled={!resource.venueActivities?.length}
                                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 disabled:bg-slate-50"
                            >
                                <option value="">Choose the activity</option>
                                {(resource.venueActivities || []).map((activity) => (
                                    <option key={activity.id} value={activity.id}>
                                        {activity.category_name ? `${activity.category_name} · ` : ""}{activity.name}
                                    </option>
                                ))}
                            </select>
                            {!resource.venueActivities?.length && (
                                <p className="mt-2 text-xs text-amber-600">
                                    No activities are currently assigned to this venue.
                                </p>
                            )}
                            <p className="mt-1 text-xs text-slate-400">
                                Only activities assigned to this venue can be selected.
                            </p>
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
        </AnimatePresence>,
        document.body
    );
}


function ManageGamesModal({ resource, onClose, onAssignedGamesChange, }) {
    const [games, setGames] = useState([]);
    const [assignedGames, setAssignedGames] = useState([]);
    const [selectedGameIds, setSelectedGameIds] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [removingGameId, setRemovingGameId] = useState(null);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const loadGames = async () => {
        try {
            setLoading(true);
            setError("");

            const [catalogueResponse, assignedResponse] = await Promise.all([
                ownerService.getGames(),
                ownerService.getResourceGames(resource.venueId, resource.id),
            ]);

            const catalogue = Array.isArray(catalogueResponse?.data)
                ? catalogueResponse.data
                : [];

            const assigned = Array.isArray(assignedResponse?.data)
                ? assignedResponse.data
                : [];

            setGames(catalogue);
            setAssignedGames(assigned);
            onAssignedGamesChange(assigned);
            setSelectedGameIds([]);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load games. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadGames();
    }, [resource.id, resource.venueId]);

    const assignedIds = new Set(
        assignedGames.map((game) => String(game.id))
    );

    const availableGames = games.filter(
        (game) => !assignedIds.has(String(game.id))
    );

    const toggleGame = (gameId) => {
        setSelectedGameIds((previous) =>
            previous.includes(String(gameId))
                ? previous.filter((id) => id !== String(gameId))
                : [...previous, String(gameId)]
        );
    };

    const handleAssign = async () => {
        if (selectedGameIds.length === 0) return;

        try {
            setSaving(true);
            setError("");
            setSuccess("");

            await ownerService.assignGamesToResource(
                resource.venueId,
                resource.id,
                selectedGameIds
            );

            setSuccess("Games assigned successfully.");
            await loadGames();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to assign games. Please try again."
            );
        } finally {
            setSaving(false);
        }
    };

    const handleRemove = async (game) => {
        try {
            setRemovingGameId(String(game.id));
            setError("");
            setSuccess("");

            await ownerService.removeGameFromResource(
                resource.venueId,
                resource.id,
                game.id
            );

            const updatedAssignedGames = assignedGames.filter(
                (item) => String(item.id) !== String(game.id)
            );

            setAssignedGames(updatedAssignedGames);
            onAssignedGamesChange(updatedAssignedGames);

            setSuccess(`${game.name} removed from this resource.`);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to remove this game. Please try again."
            );
        } finally {
            setRemovingGameId(null);
        }
    };

    return createPortal(
        <div className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4 backdrop-blur-sm">
            <motion.div
                initial={{ opacity: 0, y: 20, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                className="my-auto w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-2xl"
            >
                <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
                    <div>
                        <div className="flex items-center gap-2">
                            <Gamepad2 size={20} className="text-indigo-600" />
                            <h2 className="text-lg font-bold text-slate-900">
                                Manage Games
                            </h2>
                        </div>
                        <p className="mt-1 text-sm text-slate-500">
                            Assign games to {resource.name}
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                    >
                        <X size={20} />
                    </button>
                </div>

                <div className="max-h-[70vh] space-y-6 overflow-y-auto p-6">
                    {error && (
                        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                            {error}
                        </div>
                    )}

                    {success && (
                        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
                            {success}
                        </div>
                    )}

                    {loading ? (
                        <div className="space-y-3">
                            {[1, 2, 3].map((item) => (
                                <div
                                    key={item}
                                    className="h-16 animate-pulse rounded-xl bg-slate-100"
                                />
                            ))}
                        </div>
                    ) : (
                        <>
                            <section>
                                <div className="mb-3 flex items-center justify-between">
                                    <h3 className="text-sm font-bold text-slate-900">
                                        Assigned Games
                                    </h3>
                                    <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
                                        {assignedGames.length} assigned
                                    </span>
                                </div>

                                {assignedGames.length === 0 ? (
                                    <div className="rounded-xl border border-dashed border-slate-300 px-4 py-6 text-center">
                                        <p className="text-sm font-medium text-slate-700">
                                            No games assigned yet
                                        </p>
                                        <p className="mt-1 text-xs text-slate-500">
                                            Select games from your catalogue below.
                                        </p>
                                    </div>
                                ) : (
                                    <div className="space-y-2">
                                        {assignedGames.map((game) => (
                                            <div
                                                key={game.id}
                                                className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 px-4 py-3"
                                            >
                                                <div className="min-w-0">
                                                    <p className="truncate text-sm font-semibold text-slate-800">
                                                        {game.name}
                                                    </p>
                                                    {game.description && (
                                                        <p className="mt-1 truncate text-xs text-slate-500">
                                                            {game.description}
                                                        </p>
                                                    )}
                                                </div>

                                                <button
                                                    type="button"
                                                    onClick={() => handleRemove(game)}
                                                    disabled={removingGameId !== null}
                                                    className="inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold text-rose-600 transition hover:bg-rose-50 disabled:opacity-50"
                                                >
                                                    {removingGameId === String(game.id) ? (
                                                        <RefreshCw size={14} className="animate-spin" />
                                                    ) : (
                                                        <Trash2 size={14} />
                                                    )}
                                                    Remove
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </section>

                            <section className="border-t border-slate-100 pt-5">
                                <div className="mb-3">
                                    <h3 className="text-sm font-bold text-slate-900">
                                        Game Catalogue
                                    </h3>
                                    <p className="mt-1 text-xs text-slate-500">
                                        Select additional games to assign to this resource.
                                    </p>
                                </div>

                                {games.length === 0 ? (
                                    <div className="rounded-xl bg-slate-50 px-4 py-6 text-center">
                                        <p className="text-sm text-slate-600">
                                            Your Game Catalogue is empty.
                                        </p>
                                        <p className="mt-1 text-xs text-slate-500">
                                            Add games from the Game Catalogue page first.
                                        </p>
                                    </div>
                                ) : availableGames.length === 0 ? (
                                    <div className="rounded-xl bg-emerald-50 px-4 py-5 text-center">
                                        <Check size={20} className="mx-auto text-emerald-600" />
                                        <p className="mt-2 text-sm font-medium text-emerald-800">
                                            All catalogue games are assigned.
                                        </p>
                                    </div>
                                ) : (
                                    <div className="space-y-2">
                                        {availableGames.map((game) => {
                                            const checked = selectedGameIds.includes(
                                                String(game.id)
                                            );

                                            return (
                                                <label
                                                    key={game.id}
                                                    className={`flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 transition ${checked
                                                        ? "border-indigo-300 bg-indigo-50"
                                                        : "border-slate-200 hover:border-indigo-200 hover:bg-slate-50"
                                                        }`}
                                                >
                                                    <input
                                                        type="checkbox"
                                                        checked={checked}
                                                        onChange={() => toggleGame(game.id)}
                                                        className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                                                    />

                                                    <div className="min-w-0">
                                                        <p className="text-sm font-semibold text-slate-800">
                                                            {game.name}
                                                        </p>
                                                        {game.description && (
                                                            <p className="mt-1 text-xs text-slate-500">
                                                                {game.description}
                                                            </p>
                                                        )}
                                                    </div>
                                                </label>
                                            );
                                        })}
                                    </div>
                                )}
                            </section>
                        </>
                    )}
                </div>

                <div className="flex flex-col-reverse gap-3 border-t border-slate-100 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-xs text-slate-500">
                        {selectedGameIds.length} new game(s) selected
                    </p>

                    <div className="flex gap-3">
                        <button
                            type="button"
                            onClick={onClose}
                            className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                        >
                            Close
                        </button>

                        <button
                            type="button"
                            onClick={handleAssign}
                            disabled={loading || saving || selectedGameIds.length === 0}
                            className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {saving && (
                                <RefreshCw size={15} className="animate-spin" />
                            )}
                            {saving ? "Assigning..." : "Assign Selected"}
                        </button>
                    </div>
                </div>
            </motion.div>
        </div>,
        document.body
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
    const [managingGamesResource, setManagingGamesResource] = useState(null);
    const [managingImagesResource, setManagingImagesResource] = useState(null);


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
    const attachAssignedGames = async (resourceList) => {
        return Promise.all(
            resourceList.map(async (resource) => {
                const isGamingHub =
                    resource.venueActivityName?.trim().toLowerCase() === "gaming hub";

                if (!isGamingHub || resource.venueStatus !== "APPROVED") {
                    return { ...resource, assignedGames: [] };
                }

                try {
                    const response = await ownerService.getResourceGames(
                        resource.venueId,
                        resource.id
                    );

                    return {
                        ...resource,
                        assignedGames: Array.isArray(response?.data)
                            ? response.data
                            : [],
                    };
                } catch (err) {
                    console.error(
                        `Unable to load games for resource ${resource.id}:`,
                        err
                    );

                    return { ...resource, assignedGames: [] };
                }
            })
        );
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

                const resourceList = extractResources(resourcesResponse).map(
                    (resource) => ({
                        ...resource,
                        venueName: selectedVenue?.name || "Selected venue",
                        activity_name: selectedVenue?.activities?.find((item) => String(item.id) === String(resource.activity_id))?.name || "",
                        venueActivityName: selectedVenue?.activities?.find((item) => String(item.id) === String(resource.activity_id))?.name || "",
                        venueActivities: selectedVenue?.activities || [],
                        venueStatus: selectedVenue?.status,
                        venueId,
                    })
                );

                setResources(await attachAssignedGames(resourceList));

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
                        activity_name: item.activities?.find((activity) => String(activity.id) === String(resource.activity_id))?.name || "",
                        venueActivityName: item.activities?.find((activity) => String(activity.id) === String(resource.activity_id))?.name || "",
                        venueActivities: item.activities || [],
                        venueStatus: item.status,
                        venueId: item.id,
                    }));
                })
            );

            setVenue(null);

            const allResources = resourceResults.flat();

            setResources(await attachAssignedGames(allResources));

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

            const response = await ownerService.updateResourceStatus(
                resource.venueId,
                resource.id,
                nextStatus
            );

            const updatedResource = response?.data;

            setResources((previous) =>
                previous.map((item) =>
                    String(item.id) === String(resource.id) &&
                        String(item.venueId) === String(resource.venueId)
                        ? {
                            ...item,
                            ...updatedResource,
                            assignedGames: item.assignedGames || [],
                        }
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
                            onManageGames={setManagingGamesResource}
                            onManageImages={setManagingImagesResource}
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
            {managingImagesResource && (
                <ResourceImageManager
                    resource={managingImagesResource}
                    onClose={() => setManagingImagesResource(null)}
                    onNotice={setNotice}
                />
            )}

            {managingGamesResource && (
                <ManageGamesModal
                    resource={managingGamesResource}
                    onClose={() => setManagingGamesResource(null)}
                    onAssignedGamesChange={(updatedGames) => {
                        setResources((previous) =>
                            previous.map((item) =>
                                String(item.id) === String(managingGamesResource.id) &&
                                    String(item.venueId) === String(managingGamesResource.venueId)
                                    ? { ...item, assignedGames: updatedGames }
                                    : item
                            )
                        );
                    }}
                />
            )}
        </div>
    );
}
