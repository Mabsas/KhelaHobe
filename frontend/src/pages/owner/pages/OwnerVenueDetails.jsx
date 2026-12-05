
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { motion } from "motion/react";
import {
  ArrowLeft,
  ArrowUpRight,
  MapPin,
  Phone,
  Clock3,
  Building2,
  CalendarDays,
  AlertCircle,
  RefreshCw,
  Pencil,
  X,
  CheckCircle2,
  ImagePlus,
  Upload,
  Trash2,
} from "lucide-react";

import venueService from "../../../services/venueService";
import ownerService from "../../../services/ownerService";

const statusStyles = {
  APPROVED: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  PENDING_APPROVAL: "bg-amber-50 text-amber-700 ring-amber-600/20",
  REJECTED: "bg-rose-50 text-rose-700 ring-rose-600/20",
  DRAFT: "bg-slate-100 text-slate-600 ring-slate-500/20",
};

function InfoCard({ icon: Icon, label, value }) {
  return (
    <div className="rounded-xl border border-slate-100 bg-white p-4 transition-all duration-300 hover:border-indigo-100 hover:shadow-md hover:shadow-indigo-50">
      <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
        <Icon size={17} />
      </div>

      <p className="text-xs font-medium text-slate-400">{label}</p>

      <p className="mt-1 break-words text-sm font-semibold text-slate-800">
        {value || "Not provided"}
      </p>
    </div>
  );
}

function DetailSection({ title, description, children }) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="mb-5">
        <h2 className="text-lg font-bold text-slate-900">{title}</h2>
        {description && (
          <p className="mt-1 text-sm text-slate-500">{description}</p>
        )}
      </div>

      {children}
    </section>
  );
}

export default function OwnerVenueDetails() {
  const { venueId } = useParams();
  const navigate = useNavigate();

  const [venue, setVenue] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitDialog, setSubmitDialog] = useState(null);
  const [venueImage, setVenueImage] = useState(null);
  const [imageLoading, setImageLoading] = useState(true);
  const [imageUploading, setImageUploading] = useState(false);
  const [imageDeleting, setImageDeleting] = useState(false);
  const [imageError, setImageError] = useState("");
  const [confirmDeleteVenueImage, setConfirmDeleteVenueImage] = useState(false);


  const fetchVenue = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await venueService.getVenueById(venueId);
      setVenue(response?.data || null);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load venue details. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const fetchVenueImage = async () => {
    try {
      setImageLoading(true);
      setImageError("");

      const response = await ownerService.getVenueImage(venueId);

      setVenueImage(response?.data || null);
    } catch (err) {
      setImageError(
        err.response?.data?.message ||
        "Failed to load venue image."
      );
    } finally {
      setImageLoading(false);
    }
  };

  const handleVenueImageUpload = async (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    try {
      setImageUploading(true);
      setImageError("");

      const response = await ownerService.uploadVenueImage(
        venueId,
        file
      );

      setVenueImage(response?.data || null);
    } catch (err) {
      setImageError(
        err.response?.data?.message ||
        "Failed to upload venue image."
      );
    } finally {
      setImageUploading(false);
      event.target.value = "";
    }
  };

  const handleVenueImageDelete = () => {
    setConfirmDeleteVenueImage(true);
  };

  const confirmDeleteVenueImageAction = async () => {
    try {
      setImageDeleting(true);
      setImageError("");

      await ownerService.deleteVenueImage(venueId);

      setVenueImage(null);
      setConfirmDeleteVenueImage(false);
    } catch (err) {
      setImageError(
        err.response?.data?.message ||
        "Failed to delete venue image."
      );
    } finally {
      setImageDeleting(false);
    }
  };

  const handleSubmitVenue = async () => {
    try {
      setSubmitting(true);

      const response = await venueService.submitVenueForApproval(
        venue.id
      );

      setVenue(response?.data || {
        ...venue,
        status: "PENDING_APPROVAL",
      });

      setSubmitDialog({
        type: "success",
        title: "Venue Submitted Successfully",
        message:
          "Your venue has been submitted for admin approval. You will be notified once it has been reviewed.",
      });
    } catch (err) {
      setSubmitDialog({
        type: "error",
        title: "Submission Failed",
        message:
          err.response?.data?.message ||
          "Unable to submit your venue. Please try again.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  useEffect(() => {
    fetchVenue();
    fetchVenueImage();
  }, [venueId]);

  const status = venue?.status?.toUpperCase() || "UNKNOWN";

  if (loading) {
    return (
      <div className="px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8 h-5 w-32 animate-pulse rounded bg-slate-200" />
        <div className="mb-6 h-32 animate-pulse rounded-2xl bg-white" />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3, 4].map((item) => (
            <div
              key={item}
              className="h-28 animate-pulse rounded-xl bg-white"
            />
          ))}
        </div>
      </div>
    );
  }

  if (error || !venue) {
    return (
      <div className="px-4 py-8 sm:px-6 lg:px-8">
        <Link
          to="/owner/venues"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-indigo-600"
        >
          <ArrowLeft size={16} />
          Back to My Venues
        </Link>

        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6">
          <div className="flex items-start gap-3">
            <AlertCircle size={20} className="mt-0.5 text-rose-600" />

            <div>
              <h2 className="text-sm font-semibold text-rose-800">
                Unable to load venue
              </h2>

              <p className="mt-1 text-sm text-rose-700">
                {error || "The requested venue could not be found."}
              </p>

              <button
                onClick={fetchVenue}
                className="mt-4 inline-flex items-center gap-2 rounded-lg bg-rose-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-rose-700"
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

  return (
    <div className="min-h-full px-4 py-6 sm:px-6 lg:px-8">
      {/* Back navigation */}
      <Link
        to="/owner/venues"
        className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-indigo-600"
      >
        <ArrowLeft size={16} />
        Back to My Venues
      </Link>

      {/* Venue header */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="relative mb-6 overflow-hidden rounded-2xl border border-indigo-100 bg-white shadow-sm"
      >
        <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-blue-500 via-indigo-500 to-violet-500" />

        <div className="relative flex flex-col justify-between gap-5 p-5 sm:flex-row sm:items-center sm:p-7">
          <div className="flex min-w-0 items-start gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-violet-600 text-white shadow-lg shadow-indigo-200">
              <Building2 size={27} />
            </div>

            <div className="min-w-0">
              <p className="mb-1 text-xs font-semibold uppercase tracking-[0.15em] text-indigo-600">
                Venue overview
              </p>

              <h1 className="break-words text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                {venue.name}
              </h1>

              <div className="mt-2 flex items-start gap-1.5 text-sm text-slate-500">
                <MapPin size={15} className="mt-0.5 shrink-0 text-indigo-500" />
                <span>{venue.full_address || "Address not provided"}</span>
              </div>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-3 sm:self-start">
            <span
              className={`rounded-full px-3 py-1.5 text-xs font-semibold ring-1 ring-inset ${statusStyles[status] ||
                "bg-slate-100 text-slate-600 ring-slate-500/20"
                }`}
            >
              {status}
            </span>
          </div>
        </div>
      </motion.div>

      {/* Venue information */}
      <div className="grid gap-6 xl:grid-cols-3">
        <div className="space-y-6 xl:col-span-2">
          <DetailSection
            title="Venue Information"
            description="Basic information about your registered venue."
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <InfoCard
                icon={Phone}
                label="Contact Number"
                value={venue.phone}
              />

              <InfoCard
                icon={Clock3}
                label="Slot Duration"
                value={
                  venue.slot_duration_minutes
                    ? `${venue.slot_duration_minutes} minutes`
                    : null
                }
              />

              <InfoCard
                icon={CalendarDays}
                label="Registered On"
                value={
                  venue.created_at
                    ? new Date(venue.created_at).toLocaleDateString(
                      "en-GB",
                      {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      }
                    )
                    : null
                }
              />

              <InfoCard
                icon={Building2}
                label="Venue Status"
                value={status}
              />
            </div>
          </DetailSection>

          <DetailSection
            title="Venue Image"
            description="Manage the main image displayed for your venue."
          >
            <div className="space-y-4">
              {imageError && (
                <div className="rounded-xl border border-red-100 bg-red-50 p-3 text-sm text-red-600">
                  {imageError}
                </div>
              )}

              {status !== "APPROVED" ? (
                <div className="rounded-xl border border-amber-100 bg-amber-50 p-4 text-sm leading-6 text-amber-700">
                  Venue image management will be available once your venue is approved.
                </div>
              ) : imageLoading ? (
                <div className="flex h-48 items-center justify-center rounded-xl border border-slate-200 bg-slate-50">
                  <RefreshCw className="animate-spin text-indigo-500" size={22} />
                </div>
              ) : (
                <>
                  {venueImage?.image_url ? (
                    <div className="overflow-hidden rounded-xl border border-slate-200">
                      <img
                        src={venueImage.image_url}
                        alt={`${venue.name} venue`}
                        className="h-64 w-full object-cover"
                      />

                      <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-4">
                        <div>
                          <p className="text-sm font-semibold text-slate-800">
                            Current venue image
                          </p>
                          <p className="mt-1 text-xs text-slate-500">
                            This image represents your venue.
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={handleVenueImageDelete}
                          disabled={imageDeleting || imageUploading}
                          className="flex items-center gap-2 rounded-lg border border-red-200 px-3 py-2 text-sm font-medium text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {imageDeleting ? (
                            <RefreshCw size={15} className="animate-spin" />
                          ) : (
                            <Trash2 size={15} />
                          )}
                          {imageDeleting ? "Deleting..." : "Delete"}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-200 bg-slate-50 px-6 py-10 text-center">
                      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-white text-indigo-500 shadow-sm">
                        <ImagePlus size={23} />
                      </div>

                      <p className="text-sm font-semibold text-slate-800">
                        No venue image uploaded
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        Upload a photo to showcase your venue.
                      </p>
                    </div>
                  )}

                  <label
                    className={`flex cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition ${imageUploading || imageDeleting
                      ? "cursor-not-allowed bg-slate-300 text-white"
                      : "bg-indigo-600 text-white hover:bg-indigo-700"
                      }`}
                  >
                    {imageUploading ? (
                      <RefreshCw size={16} className="animate-spin" />
                    ) : (
                      <Upload size={16} />
                    )}

                    {imageUploading
                      ? "Uploading..."
                      : venueImage?.image_url
                        ? "Replace Venue Image"
                        : "Upload Venue Image"}

                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      disabled={imageUploading || imageDeleting}
                      onChange={handleVenueImageUpload}
                    />
                  </label>

                  <p className="text-xs text-slate-400">
                    Supported formats: JPG, PNG and WebP. Maximum size: 5 MB.
                  </p>
                </>
              )}
            </div>
          </DetailSection>

          <DetailSection
            title="About This Venue"
            description="Your venue description."
          >
            <p className="text-sm leading-7 text-slate-600">
              {venue.description || "No description has been added yet."}
            </p>
          </DetailSection>
        </div>

        {/* Side information */}
        <div className="space-y-6">
          <DetailSection
            title="Venue Management"
            description="Manage different aspects of this venue."
          >
            <div className="space-y-3">
              <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
                <div className="flex items-center gap-2 text-sm font-semibold text-slate-800">
                  <Building2 size={16} className="text-indigo-500" />
                  Venue status
                </div>

                <p className="mt-2 text-xs leading-5 text-slate-500">
                  {status === "APPROVED"
                    ? "Your venue is approved and can be managed."
                    : status === "DRAFT"
                      ? "Complete your venue information and submit it for approval."
                      : status === "PENDING_APPROVAL"
                        ? "Your venue is waiting for administrator approval."
                        : status === "REJECTED"
                          ? "Your venue was rejected. Review the feedback before resubmitting."
                          : "Check your venue status for the latest information."}
                </p>
              </div>
              {["DRAFT", "REJECTED"].includes(status) && (
                <button
                  type="button"
                  onClick={() =>
                    setSubmitDialog({
                      type: "confirm",
                      title: "Submit Venue for Approval?",
                      message: `Are you sure you want to submit "${venue.name}" for admin approval?`,
                    })
                  }
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
                >
                  Submit for Approval
                  <ArrowUpRight size={16} />
                </button>
              )}
              <button
                type="button"
                onClick={() => navigate(`/owner/resources?venueId=${venue.id}`)}
                className="flex w-full items-center justify-between rounded-xl border border-slate-200 p-4 text-left transition hover:border-indigo-200 hover:bg-indigo-50/50"
              >
                <div>
                  <p className="text-sm font-semibold text-slate-800">
                    Resources
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Manage your courts and stations
                  </p>
                </div>

                <ArrowLeft
                  size={16}
                  className="rotate-180 text-indigo-500"
                />
              </button>
            </div>
          </DetailSection>

          <div className="rounded-2xl border border-indigo-100 bg-gradient-to-br from-indigo-50 via-white to-violet-50 p-5">
            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-white text-indigo-600 shadow-sm">
              <Pencil size={18} />
            </div>

            <h3 className="text-sm font-bold text-slate-900">
              Keep your venue updated
            </h3>

            <p className="mt-2 text-xs leading-5 text-slate-500">
              Make sure your contact information and venue description stay accurate.
            </p>
          </div>
        </div>
      </div>
      {/* Submit Venue Confirmation / Result Modal */}

      {/* Delete Venue Image Confirmation Modal */}
      {confirmDeleteVenueImage && (
        <div className="fixed inset-0 z-[210] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
              <Trash2 size={22} />
            </div>

            <h3 className="mt-4 text-lg font-bold text-slate-900">
              Delete Venue Image?
            </h3>

            <p className="mt-2 text-sm leading-6 text-slate-500">
              Are you sure you want to delete this venue image?
              This action cannot be undone.
            </p>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmDeleteVenueImage(false)}
                disabled={imageDeleting}
                className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={confirmDeleteVenueImageAction}
                disabled={imageDeleting}
                className="flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {imageDeleting ? (
                  <RefreshCw size={15} className="animate-spin" />
                ) : (
                  <Trash2 size={15} />
                )}
                {imageDeleting ? "Deleting..." : "Delete Image"}
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {submitDialog && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl"
          >
            <div className="p-6">
              <div className="mb-5 flex items-start justify-between">
                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-xl ${submitDialog.type === "error"
                    ? "bg-rose-50 text-rose-600"
                    : submitDialog.type === "success"
                      ? "bg-emerald-50 text-emerald-600"
                      : "bg-indigo-50 text-indigo-600"
                    }`}
                >
                  {submitDialog.type === "confirm" ? (
                    <Building2 size={23} />
                  ) : submitDialog.type === "success" ? (
                    <CheckCircle2 size={23} />
                  ) : (
                    <AlertCircle size={23} />
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    if (!submitting) setSubmitDialog(null);
                  }}
                  disabled={submitting}
                  className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-40"
                >
                  <X size={19} />
                </button>
              </div>

              <h2 className="text-lg font-bold text-slate-900">
                {submitDialog.title}
              </h2>

              <p className="mt-2 text-sm leading-6 text-slate-600">
                {submitDialog.message}
              </p>

              <div className="mt-6 flex justify-end gap-3">
                {submitDialog.type === "confirm" ? (
                  <>
                    <button
                      type="button"
                      onClick={() => setSubmitDialog(null)}
                      disabled={submitting}
                      className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                    >
                      Cancel
                    </button>

                    <button
                      type="button"
                      onClick={handleSubmitVenue}
                      disabled={submitting}
                      className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {submitting ? (
                        <>
                          <RefreshCw size={15} className="animate-spin" />
                          Submitting...
                        </>
                      ) : (
                        "Confirm Submission"
                      )}
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => setSubmitDialog(null)}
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

