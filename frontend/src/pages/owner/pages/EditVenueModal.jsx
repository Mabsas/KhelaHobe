import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { Save, X } from "lucide-react";
import api from "../../../services/api";
import venueService from "../../../services/venueService";
import LocationSelector from "../../../components/LocationSelector";

export default function EditVenueModal({ venue, onClose, onUpdated }) {
  const [activities, setActivities] = useState([]);
  const [loadingActivities, setLoadingActivities] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    name: venue.name || "",
    description: venue.description || "",
    fullAddress: venue.full_address || "",
    phone: venue.phone || "",
    slotDurationMinutes: String(venue.slot_duration_minutes || 60),
    activityIds: (venue.activity_ids || venue.activities?.map((item) => item.id) || []).map(String),
  });

  const [location, setLocation] = useState({
    divisionId: String(venue.division_id || ""),
    districtId: String(venue.district_id || ""),
    areaId: String(venue.area_id || ""),
  });

  const [locationChanged, setLocationChanged] = useState(false);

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

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  };

  const handleLocationChange = (values) => {
    setLocation(values);
    setLocationChanged(true);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (!form.name.trim() || !form.fullAddress.trim()) {
      setError("Venue name and full address are required.");
      return;
    }

    if (form.phone && !/^\d{11}$/.test(form.phone.trim())) {
      setError("Phone number must contain exactly 11 digits.");
      return;
    }

    if (locationChanged && !location.areaId) {
      setError("Please select an area for the venue.");
      return;
    }

    const updates = {};

    // Only send fields that have actually changed.
    if (form.name.trim() !== (venue.name || "")) {
      updates.name = form.name.trim();
    }

    if (form.description.trim() !== (venue.description || "")) {
      updates.description = form.description.trim();
    }

    if (form.fullAddress.trim() !== (venue.full_address || "")) {
      updates.fullAddress = form.fullAddress.trim();
    }

    if (form.phone.trim() !== (venue.phone || "")) {
      updates.phone = form.phone.trim();
    }

    if (
      Number(form.slotDurationMinutes) !==
      Number(venue.slot_duration_minutes)
    ) {
      updates.slotDurationMinutes = Number(form.slotDurationMinutes);
    }

    const currentActivityIds = (venue.activity_ids || venue.activities?.map((item) => item.id) || []).map(String).sort();
    const nextActivityIds = [...form.activityIds].sort();
    if (JSON.stringify(currentActivityIds) !== JSON.stringify(nextActivityIds) && nextActivityIds.length > 0) {
      updates.activityIds = nextActivityIds.map(Number);
    }

    if (locationChanged && location.areaId) {
      updates.areaId = Number(location.areaId);
    }

    if (Object.keys(updates).length === 0) {
      onClose();
      return;
    }

    try {
      setSubmitting(true);

      await venueService.updateVenue(venue.id, updates);

      await onUpdated();
      onClose();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to update venue. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const fieldClass =
    "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50 disabled:bg-slate-50";

  const labelClass = "mb-2 block text-xs font-semibold text-slate-600";

  return (
    <div
      className="fixed inset-0 z-[110] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !submitting) {
          onClose();
        }
      }}
    >
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl"
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white px-5 py-4 sm:px-7">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Edit Venue
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Update the details of {venue.name}.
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

        <form onSubmit={handleSubmit} className="space-y-5 p-5 sm:p-7">
          <div>
            <label className={labelClass}>Venue Name *</label>
            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              required
              maxLength={150}
              className={fieldClass}
            />
          </div>

          <div>
            <label className={labelClass}>Activity</label>

            <select
              name="activityIds"
              multiple
              value={form.activityIds}
              onChange={(event) => setForm((previous) => ({
                ...previous,
                activityIds: Array.from(event.target.selectedOptions, (option) => option.value)
              }))}
              disabled={loadingActivities || submitting}
              className={fieldClass + " min-h-32"}
            >
              {activities.map((activity) => (
                <option key={activity.id} value={String(activity.id)}>
                  {activity.name}
                </option>
              ))}
            </select>
            <p className="mt-1 text-xs text-slate-500">
              Select one or more activities. Use Ctrl/Cmd to select multiple.
              {venue.activity_request_id ? " A pending activity request remains separate." : ""}
            </p>
          </div>

          <div>
            <label className={labelClass}>Venue Location</label>

            {venue.area_id ? (
              <LocationSelector
                key={venue.id}
                initialDivisionId={venue.division_id || ""}
                initialDistrictId={venue.district_id || ""}
                initialAreaId={venue.area_id || ""}
                includeArea={true}
                onChange={handleLocationChange}
              />
            ) : (
              <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-5 text-amber-800">
                This venue is linked to an Area Request. Its current request
                will remain unchanged while you edit the other details.
              </div>
            )}
          </div>

          <div>
            <label className={labelClass}>Full Address *</label>
            <textarea
              name="fullAddress"
              value={form.fullAddress}
              onChange={handleChange}
              required
              rows={2}
              className={fieldClass}
            />
          </div>

          <div>
            <label className={labelClass}>Description</label>
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              rows={3}
              className={fieldClass}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className={labelClass}>Contact Number</label>
              <input
                name="phone"
                value={form.phone}
                onChange={handleChange}
                maxLength={11}
                inputMode="numeric"
                placeholder="01XXXXXXXXX"
                className={fieldClass}
              />
            </div>

            <div>
              <label className={labelClass}>Slot Duration</label>
              <select
                name="slotDurationMinutes"
                value={form.slotDurationMinutes}
                onChange={handleChange}
                className={fieldClass}
              >
                <option value="30">30 minutes</option>
                <option value="60">60 minutes</option>
                <option value="90">90 minutes</option>
                <option value="120">120 minutes</option>
              </select>
            </div>
          </div>

          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {error}
            </div>
          )}

          <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={submitting || loadingActivities}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-200 transition hover:from-blue-700 hover:to-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Save size={16} />
              {submitting ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}