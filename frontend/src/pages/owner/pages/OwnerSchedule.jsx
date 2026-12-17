
import { useCallback, useEffect, useState } from "react";
import {
    CalendarDays,
    Clock3,
    Building2,
    Save,
    RefreshCw,
    CheckCircle2,
    AlertCircle,
    Moon,
    Ban,
    Trash2,
    Plus,
    X,
} from "lucide-react";
import { motion } from "motion/react";
import ownerService from "../../../services/ownerService";


const getBangladeshDate = () => {
    const parts = new Intl.DateTimeFormat("en-GB", {
        timeZone: "Asia/Dhaka",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
    }).formatToParts(new Date());

    const values = Object.fromEntries(
        parts.map(({ type, value }) => [type, value])
    );

    return `${values.year}-${values.month}-${values.day}`;
};
const WEEKDAYS = [
    { day: 1, name: "Monday", short: "MON" },
    { day: 2, name: "Tuesday", short: "TUE" },
    { day: 3, name: "Wednesday", short: "WED" },
    { day: 4, name: "Thursday", short: "THU" },
    { day: 5, name: "Friday", short: "FRI" },
    { day: 6, name: "Saturday", short: "SAT" },
    { day: 7, name: "Sunday", short: "SUN" },
];

const EDITABLE_STATUSES = ["DRAFT", "APPROVED", "REJECTED"];

const OwnerSchedule = () => {
    const [venues, setVenues] = useState([]);
    const [selectedVenueId, setSelectedVenueId] = useState("");
    const [hours, setHours] = useState({});
    const [loadingVenues, setLoadingVenues] = useState(true);
    const [loadingHours, setLoadingHours] = useState(false);
    const [savingDay, setSavingDay] = useState(null);
    const [notice, setNotice] = useState(null);
    const [blockNotice, setBlockNotice] = useState(null);
    const [blockedSlots, setBlockedSlots] = useState([]);
    const [loadingBlockedSlots, setLoadingBlockedSlots] = useState(false);
    const [showBlockForm, setShowBlockForm] = useState(false);
    const [resources, setResources] = useState([]);
    const [creatingBlock, setCreatingBlock] = useState(false);
    const [deleteDialog, setDeleteDialog] = useState(null);
    const [deletingBlockId, setDeletingBlockId] = useState(null);

    const [blockForm, setBlockForm] = useState({
        date: "",
        startTime: "09:00",
        endTime: "10:00",
        resourceId: "",
        reason: "",
    });

    const selectedVenue = venues.find(
        (venue) => String(venue.id) === String(selectedVenueId)
    );

    const canEdit = EDITABLE_STATUSES.includes(
        selectedVenue?.status?.toUpperCase()
    );

    const fetchVenues = useCallback(async () => {
        try {
            setLoadingVenues(true);

            const response = await ownerService.getVenues();
            const venueData = Array.isArray(response?.data)
                ? response.data
                : [];

            setVenues(venueData);

            if (venueData.length > 0) {
                setSelectedVenueId(String(venueData[0].id));
            }
        } catch (err) {
            setNotice({
                type: "error",
                message:
                    err.response?.data?.message ||
                    "Unable to load your venues.",
            });
        } finally {
            setLoadingVenues(false);
        }
    }, []);

    const fetchOperatingHours = useCallback(async (venueId) => {
        if (!venueId) return;

        try {
            setLoadingHours(true);
            setNotice(null);

            const response = await ownerService.getOperatingHours(venueId);
            const records = Array.isArray(response?.data)
                ? response.data
                : [];

            const hoursMap = {};

            WEEKDAYS.forEach(({ day }) => {
                const record = records.find(
                    (item) => Number(item.day_of_week) === day
                );

                hoursMap[day] = record
                    ? {
                        isOpen: true,
                        openingTime: record.opening_time?.slice(0, 5) || "09:00",
                        closingTime: record.closing_time?.slice(0, 5) || "23:00",
                    }
                    : {
                        isOpen: false,
                        openingTime: "09:00",
                        closingTime: "23:00",
                    };
            });

            setHours(hoursMap);
        } catch (err) {
            setNotice({
                type: "error",
                message:
                    err.response?.data?.message ||
                    "Unable to load operating hours.",
            });
        } finally {
            setLoadingHours(false);
        }
    }, []);

    const fetchBlockedSlots = useCallback(async (venueId) => {
        if (!venueId) {
            setBlockedSlots([]);
            return;
        }

        try {
            setLoadingBlockedSlots(true);

            const response = await ownerService.getBlockedSlots(venueId);

            setBlockedSlots(
                Array.isArray(response?.data) ? response.data : []
            );
        } catch (error) {
            console.error("Failed to fetch blocked slots:", error);
            setBlockedSlots([]);
        } finally {
            setLoadingBlockedSlots(false);
        }
    }, []);

    const fetchVenueResources = useCallback(async (venueId) => {
        if (!venueId) {
            setResources([]);
            return;
        }

        try {
            const response = await ownerService.getResources(venueId);

            setResources(
                Array.isArray(response?.data) ? response.data : []
            );
        } catch (error) {
            console.error("Failed to fetch venue resources:", error);
            setResources([]);
        }
    }, []);

    const handleDeleteBlockedSlot = (slot) => {
        setDeleteDialog({ type: "confirm", slot });
    };

    const confirmDeleteBlockedSlot = async () => {
        const slot = deleteDialog?.slot;

        if (!slot) return;

        try {
            setDeletingBlockId(slot.id);

            await ownerService.deleteBlockedSlot(selectedVenueId, slot.id);

            setBlockedSlots((previous) =>
                previous.filter((item) => item.id !== slot.id)
            );

            setDeleteDialog({
                type: "success",
                title: "Blocked Slot Removed",
                message: "The blocked slot has been successfully removed.",
            });
        } catch (error) {
            setDeleteDialog({
                type: "error",
                title: "Unable to Remove Blocked Slot",
                message:
                    error.response?.data?.message ||
                    "Something went wrong. Please try again.",
            });
        } finally {
            setDeletingBlockId(null);
        }
    };



    useEffect(() => {
        fetchVenues();
    }, [fetchVenues]);

    useEffect(() => {
        if (selectedVenueId) {
            fetchOperatingHours(selectedVenueId);
            fetchBlockedSlots(selectedVenueId);
            fetchVenueResources(selectedVenueId);
        } else {
            setBlockedSlots([]);
            setResources([]);
        }
    }, [
        selectedVenueId,
        fetchOperatingHours,
        fetchBlockedSlots,
        fetchVenueResources,
    ]);

    const updateDay = (day, field, value) => {
        setHours((previous) => ({
            ...previous,
            [day]: {
                ...previous[day],
                [field]: value,
            },
        }));
    };

    const handleSaveDay = async (day) => {
        const dayHours = hours[day];

        try {
            setSavingDay(day);
            setNotice(null);

            if (dayHours.isOpen) {
                if (dayHours.openingTime >= dayHours.closingTime) {
                    setNotice({
                        type: "error",
                        message: "Closing time must be later than opening time.",
                    });
                    return;
                }

                await ownerService.saveOperatingHours(selectedVenueId, {
                    dayOfWeek: day,
                    openingTime: dayHours.openingTime,
                    closingTime: dayHours.closingTime,
                });

                setNotice({
                    type: "success",
                    message: `${WEEKDAYS[day - 1].name} operating hours saved successfully.`,
                });
            } else {
                const existingHours = await ownerService.getOperatingHours(
                    selectedVenueId
                );

                const recordExists = existingHours?.data?.some(
                    (item) => Number(item.day_of_week) === day
                );

                if (recordExists) {
                    await ownerService.deleteOperatingHours(
                        selectedVenueId,
                        day
                    );
                }

                setNotice({
                    type: "success",
                    message: `${WEEKDAYS[day - 1].name} marked as closed.`,
                });
            }

            await fetchOperatingHours(selectedVenueId);
        } catch (err) {
            setNotice({
                type: "error",
                message:
                    err.response?.data?.message ||
                    "Unable to save operating hours.",
            });
        } finally {
            setSavingDay(null);
        }
    };

    const handleCreateBlockedSlot = async (event) => {
        event.preventDefault();

        if (!selectedVenueId) return;

        const { date, startTime, endTime, resourceId, reason } = blockForm;

        if (!date || !startTime || !endTime || !reason.trim()) {
            setBlockNotice({
                type: "error",
                message: "Please fill in all required fields.",
            });
            return;
        }

        if (date < getBangladeshDate()) {
            setBlockNotice({
                type: "error",
                message: "You cannot create blocked slots for past dates.",
            });
            return;
        }

        if (startTime >= endTime) {
            setBlockNotice({
                type: "error",
                message: "End time must be later than start time.",
            });
            return;
        }

        try {
            setCreatingBlock(true);
            setBlockNotice(null);

            await ownerService.createBlockedSlot(selectedVenueId, {
                startTime: `${date}T${startTime}:00+06:00`,
                endTime: `${date}T${endTime}:00+06:00`,
                resourceId: resourceId || null,
                reason: reason.trim(),
            });

            setBlockNotice({
                type: "success",
                message: "Blocked slot created successfully.",
            });

            setBlockForm({
                date: "",
                startTime: "09:00",
                endTime: "10:00",
                resourceId: "",
                reason: "",
            });

            setShowBlockForm(false);

            await fetchBlockedSlots(selectedVenueId);
        } catch (error) {
            setBlockNotice({
                type: "error",
                message:
                    error.response?.data?.message ||
                    "Unable to create blocked slot.",
            });
        } finally {
            setCreatingBlock(false);
        }
    };

    const openDays = Object.values(hours).filter(
        (item) => item.isOpen
    ).length;

    return (
        <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-slate-50 via-white to-indigo-50/40 px-4 py-6 sm:px-8 sm:py-8 lg:px-10">
            <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-indigo-200/20 blur-3xl" />

            <div className="relative mx-auto max-w-[1500px] space-y-7 pb-10">

                {/* Page heading */}
                <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
                    <div>
                        <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.15em] text-indigo-600">
                            <CalendarDays size={15} />
                            Venue Management
                        </div>

                        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                            Operating Hours
                        </h1>

                        <p className="mt-2 text-sm text-slate-500">
                            Configure the weekly opening and closing times of your venues.
                        </p>
                    </div>
                </div>

                {/* Venue selector and summary */}
                <div className="grid min-w-0 gap-3 sm:gap-4 lg:grid-cols-[1fr_220px]">
                    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                        <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700">
                            <Building2 size={16} className="text-indigo-500" />
                            Select Venue
                        </label>

                        {loadingVenues ? (
                            <div className="h-11 animate-pulse rounded-xl bg-slate-100" />
                        ) : venues.length === 0 ? (
                            <p className="text-sm text-slate-500">
                                You haven't created any venues yet.
                            </p>
                        ) : (
                            <select
                                value={selectedVenueId}
                                onChange={(event) =>
                                    setSelectedVenueId(event.target.value)
                                }
                                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-800 outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100"
                            >
                                {venues.map((venue) => (
                                    <option key={venue.id} value={venue.id}>
                                        {venue.name}
                                    </option>
                                ))}
                            </select>
                        )}

                        {selectedVenue && (
                            <div className="mt-3 flex items-center gap-2">
                                <span className="text-xs text-slate-400">
                                    Venue status:
                                </span>
                                <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600">
                                    {selectedVenue.status}
                                </span>
                            </div>
                        )}
                    </div>

                    <div className="flex items-center gap-4 rounded-2xl border border-indigo-100 bg-gradient-to-br from-white to-indigo-50 p-5 shadow-sm">
                        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600">
                            <Clock3 size={23} />
                        </div>

                        <div>
                            <p className="text-3xl font-bold text-slate-900">
                                {openDays}/7
                            </p>
                            <p className="text-xs font-medium text-slate-500">
                                Operating days
                            </p>
                        </div>
                    </div>
                </div>

                {/* Notice */}
                {notice && (
                    <motion.div
                        initial={{ opacity: 0, y: -8 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={`flex items-center gap-3 rounded-xl border px-4 py-3 text-sm ${notice.type === "success"
                            ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                            : "border-rose-200 bg-rose-50 text-rose-700"
                            }`}
                    >
                        {notice.type === "success" ? (
                            <CheckCircle2 size={18} />
                        ) : (
                            <AlertCircle size={18} />
                        )}
                        {notice.message}
                    </motion.div>
                )}

                {/* Editing restriction */}
                {selectedVenue && !canEdit && (
                    <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
                        Operating hours cannot be changed while this venue is{" "}
                        <strong>{selectedVenue.status}</strong>.
                    </div>
                )}

                {/* Weekly schedule */}
                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                    <div className="flex flex-col justify-between gap-2 border-b border-slate-100 px-4 py-4 sm:px-5 sm:py-5 sm:flex-row sm:items-center">
                        <div>
                            <h2 className="text-lg font-bold text-slate-900">
                                Weekly Schedule
                            </h2>
                            <p className="mt-1 text-xs text-slate-500">
                                Set individual operating hours for each day.
                            </p>
                        </div>

                        <span className="rounded-full bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700">
                            Bangladesh Time · UTC+6
                        </span>
                    </div>

                    {loadingVenues || loadingHours ? (
                        <div className="space-y-3 p-5">
                            {[1, 2, 3, 4, 5, 6, 7].map((item) => (
                                <div
                                    key={item}
                                    className="h-20 animate-pulse rounded-xl bg-slate-100"
                                />
                            ))}
                        </div>
                    ) : !selectedVenue ? (
                        <div className="p-10 text-center text-sm text-slate-500">
                            Select a venue to manage its schedule.
                        </div>
                    ) : (
                        <div className="divide-y divide-slate-100">
                            {WEEKDAYS.map((weekday, index) => {
                                const dayHours = hours[weekday.day] || {
                                    isOpen: false,
                                    openingTime: "09:00",
                                    closingTime: "23:00",
                                };

                                const isSaving = savingDay === weekday.day;

                                return (
                                    <motion.div
                                        key={weekday.day}
                                        initial={{ opacity: 0, y: 8 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: index * 0.035 }}
                                        className="flex flex-col gap-4 px-4 py-4 transition sm:px-5 sm:py-5 hover:bg-slate-50/70 lg:flex-row lg:items-center lg:justify-between"
                                    >
                                        <div className="flex items-center gap-4 lg:w-48">
                                            <div className={`flex h-11 w-11 items-center justify-center rounded-xl text-xs font-bold ${dayHours.isOpen
                                                ? "bg-indigo-50 text-indigo-600"
                                                : "bg-slate-100 text-slate-400"
                                                }`}>
                                                {weekday.short}
                                            </div>

                                            <div>
                                                <p className="text-sm font-bold text-slate-800">
                                                    {weekday.name}
                                                </p>
                                                <p className={`mt-1 text-xs font-medium ${dayHours.isOpen
                                                    ? "text-emerald-600"
                                                    : "text-slate-400"
                                                    }`}>
                                                    {dayHours.isOpen ? "Open" : "Closed"}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex flex-1 flex-wrap items-center gap-3">
                                            <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-600">
                                                <input
                                                    type="checkbox"
                                                    checked={dayHours.isOpen}
                                                    disabled={!canEdit || isSaving}
                                                    onChange={(event) =>
                                                        updateDay(
                                                            weekday.day,
                                                            "isOpen",
                                                            event.target.checked
                                                        )
                                                    }
                                                    className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                                                />
                                                Open
                                            </label>

                                            {dayHours.isOpen ? (
                                                <>
                                                    <div className="flex items-center gap-2">
                                                        <span className="text-xs text-slate-400">
                                                            From
                                                        </span>
                                                        <input
                                                            type="time"
                                                            value={dayHours.openingTime}
                                                            disabled={!canEdit || isSaving}
                                                            onChange={(event) =>
                                                                updateDay(
                                                                    weekday.day,
                                                                    "openingTime",
                                                                    event.target.value
                                                                )
                                                            }
                                                            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 disabled:bg-slate-100"
                                                        />
                                                    </div>

                                                    <div className="flex items-center gap-2">
                                                        <span className="text-xs text-slate-400">
                                                            To
                                                        </span>
                                                        <input
                                                            type="time"
                                                            value={dayHours.closingTime}
                                                            disabled={!canEdit || isSaving}
                                                            onChange={(event) =>
                                                                updateDay(
                                                                    weekday.day,
                                                                    "closingTime",
                                                                    event.target.value
                                                                )
                                                            }
                                                            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 disabled:bg-slate-100"
                                                        />
                                                    </div>
                                                </>
                                            ) : (
                                                <div className="flex items-center gap-2 text-xs text-slate-400">
                                                    <Moon size={15} />
                                                    Venue is closed
                                                </div>
                                            )}
                                        </div>

                                        <button
                                            type="button"
                                            onClick={() =>
                                                handleSaveDay(weekday.day)
                                            }
                                            disabled={!canEdit || isSaving || !selectedVenueId}
                                            className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-40"
                                        >
                                            {isSaving ? (
                                                <RefreshCw
                                                    size={14}
                                                    className="animate-spin"
                                                />
                                            ) : (
                                                <Save size={14} />
                                            )}
                                            {isSaving ? "Saving..." : "Save"}
                                        </button>
                                    </motion.div>
                                );
                            })}
                        </div>
                    )}
                </div>


                {/* Blocked Slots */}
                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                    <div className="flex flex-col justify-between gap-3 border-b border-slate-100 px-4 py-4 sm:px-5 sm:py-5 sm:flex-row sm:items-center">
                        <div>
                            <div className="flex items-center gap-2">
                                <Ban size={19} className="text-rose-500" />
                                <h2 className="text-lg font-bold text-slate-900">
                                    Blocked Slots
                                </h2>
                            </div>
                            <p className="mt-1 text-xs text-slate-500">
                                Block unavailable time slots for your venue or individual resources.
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={() => setShowBlockForm((previous) => !previous)}
                            disabled={!canEdit || !selectedVenueId}
                            className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            <Plus size={15} />
                            {showBlockForm ? "Close Form" : "Add Blocked Slot"}
                        </button>
                    </div>
                    {blockNotice && (
                        <motion.div
                            initial={{ opacity: 0, y: -8 }}
                            animate={{ opacity: 1, y: 0 }}
                            className={`mx-5 mt-4 flex items-start gap-3 rounded-xl border px-4 py-3 text-sm sm:mx-6 ${blockNotice.type === "success"
                                ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                                : "border-rose-200 bg-rose-50 text-rose-700"
                                }`}
                        >
                            {blockNotice.type === "success" ? (
                                <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
                            ) : (
                                <AlertCircle size={18} className="mt-0.5 shrink-0" />
                            )}

                            <p className="flex-1">{blockNotice.message}</p>

                            <button
                                type="button"
                                onClick={() => setBlockNotice(null)}
                                className="rounded-md p-1 opacity-60 transition hover:bg-black/5 hover:opacity-100"
                                aria-label="Dismiss notification"
                            >
                                <X size={16} />
                            </button>
                        </motion.div>
                    )}

                    {showBlockForm && (
                        <form
                            onSubmit={handleCreateBlockedSlot}
                            className="space-y-5 border-b border-slate-100 bg-slate-50/70 p-5"
                        >
                            <div className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 sm:gap-4">
                                <div>
                                    <label className="mb-2 block text-xs font-semibold text-slate-700">
                                        Date
                                    </label>
                                    <input
                                        type="date"
                                        required
                                        min={getBangladeshDate()}
                                        value={blockForm.date}
                                        onChange={(event) =>
                                            setBlockForm((previous) => ({
                                                ...previous,
                                                date: event.target.value,
                                            }))
                                        }
                                        className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                                    />
                                </div>

                                <div>
                                    <label className="mb-2 block text-xs font-semibold text-slate-700">
                                        Apply To
                                    </label>
                                    <select
                                        value={blockForm.resourceId}
                                        onChange={(event) =>
                                            setBlockForm((previous) => ({
                                                ...previous,
                                                resourceId: event.target.value,
                                            }))
                                        }
                                        className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                                    >
                                        <option value="">Entire Venue</option>
                                        {resources.map((resource) => (
                                            <option key={resource.id} value={resource.id}>
                                                {resource.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className="mb-2 block text-xs font-semibold text-slate-700">
                                        Start Time
                                    </label>
                                    <input
                                        type="time"
                                        required
                                        value={blockForm.startTime}
                                        onChange={(event) =>
                                            setBlockForm((previous) => ({
                                                ...previous,
                                                startTime: event.target.value,
                                            }))
                                        }
                                        className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                                    />
                                </div>

                                <div>
                                    <label className="mb-2 block text-xs font-semibold text-slate-700">
                                        End Time
                                    </label>
                                    <input
                                        type="time"
                                        required
                                        value={blockForm.endTime}
                                        onChange={(event) =>
                                            setBlockForm((previous) => ({
                                                ...previous,
                                                endTime: event.target.value,
                                            }))
                                        }
                                        className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="mb-2 block text-xs font-semibold text-slate-700">
                                    Reason
                                </label>
                                <input
                                    type="text"
                                    required
                                    maxLength={250}
                                    placeholder="e.g. Maintenance, private event..."
                                    value={blockForm.reason}
                                    onChange={(event) =>
                                        setBlockForm((previous) => ({
                                            ...previous,
                                            reason: event.target.value,
                                        }))
                                    }
                                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                                />
                            </div>

                            <div className="flex justify-end gap-3">
                                <button
                                    type="button"
                                    onClick={() => setShowBlockForm(false)}
                                    className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={creatingBlock}
                                    className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
                                >
                                    {creatingBlock ? (
                                        <RefreshCw size={14} className="animate-spin" />
                                    ) : (
                                        <Plus size={14} />
                                    )}
                                    {creatingBlock ? "Creating..." : "Create Block"}
                                </button>
                            </div>
                        </form>
                    )}

                    <div className="p-5">
                        {loadingBlockedSlots ? (
                            <div className="space-y-3">
                                {[1, 2].map((item) => (
                                    <div
                                        key={item}
                                        className="h-20 animate-pulse rounded-xl bg-slate-100"
                                    />
                                ))}
                            </div>
                        ) : blockedSlots.length === 0 ? (
                            <div className="py-10 text-center">
                                <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-400">
                                    <CalendarDays size={22} />
                                </div>
                                <p className="text-sm font-semibold text-slate-700">
                                    No blocked slots
                                </p>
                                <p className="mt-1 text-xs text-slate-400">
                                    Your venue currently has no blocked time slots.
                                </p>
                            </div>
                        ) : (
                            <div className="space-y-3">
                                {blockedSlots.map((slot) => (
                                    <div
                                        key={slot.id}
                                        className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 p-4 sm:flex-row sm:items-center"
                                    >
                                        <div className="min-w-0">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <p className="text-sm font-bold text-slate-800">
                                                    {slot.reason || "Blocked Slot"}
                                                </p>
                                                <span className="rounded-full bg-rose-50 px-2.5 py-1 text-[10px] font-semibold text-rose-600">
                                                    BLOCKED
                                                </span>
                                            </div>

                                            <p className="mt-1 text-xs text-slate-500">
                                                {new Date(slot.start_time).toLocaleDateString("en-GB", {
                                                    day: "2-digit",
                                                    month: "short",
                                                    year: "numeric",
                                                    timeZone: "Asia/Dhaka",
                                                })}
                                            </p>

                                            <p className="mt-1 text-xs text-slate-500">
                                                {new Date(slot.start_time).toLocaleTimeString("en-GB", {
                                                    hour: "2-digit",
                                                    minute: "2-digit",
                                                    hour12: true,
                                                    timeZone: "Asia/Dhaka",
                                                })}
                                                {" – "}
                                                {new Date(slot.end_time).toLocaleTimeString("en-GB", {
                                                    hour: "2-digit",
                                                    minute: "2-digit",
                                                    hour12: true,
                                                    timeZone: "Asia/Dhaka",
                                                })}
                                            </p>

                                            <p className="mt-1 text-xs font-medium text-indigo-600">
                                                {slot.resource_id
                                                    ? resources.find(
                                                        (resource) =>
                                                            String(resource.id) === String(slot.resource_id)
                                                    )?.name || "Specific Resource"
                                                    : "Entire Venue"}
                                            </p>
                                            <button
                                                type="button"
                                                onClick={() => handleDeleteBlockedSlot(slot)}
                                                disabled={deletingBlockId === slot.id}
                                                className="mt-3 inline-flex items-center gap-2 rounded-lg border border-rose-200 px-3 py-2 text-xs font-semibold text-rose-600 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-50"
                                            >
                                                <Trash2 size={14} />
                                                Remove Block
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                <div className="flex items-start gap-3 rounded-xl border border-blue-100 bg-blue-50/70 p-4">
                    <AlertCircle size={17} className="mt-0.5 shrink-0 text-blue-600" />
                    <p className="text-xs leading-5 text-blue-800">
                        A closed day has no operating-hours record. Saving a closed day removes its existing schedule. Changes are saved separately for each weekday.
                    </p>
                </div>
            </div>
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
                                        if (deletingBlockId === null) setDeleteDialog(null);
                                    }}
                                    disabled={deletingBlockId !== null}
                                    className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
                                >
                                    <X size={19} />
                                </button>
                            </div>

                            <h2 className="text-lg font-bold text-slate-900">
                                {deleteDialog.type === "confirm"
                                    ? "Remove Blocked Slot?"
                                    : deleteDialog.title}
                            </h2>

                            <p className="mt-2 text-sm leading-6 text-slate-500">
                                {deleteDialog.type === "confirm"
                                    ? "Are you sure you want to remove this blocked slot? The time will become available for booking again."
                                    : deleteDialog.message}
                            </p>

                            <div className="mt-6 flex justify-end gap-3">
                                {deleteDialog.type === "confirm" ? (
                                    <>
                                        <button
                                            type="button"
                                            onClick={() => setDeleteDialog(null)}
                                            disabled={deletingBlockId !== null}
                                            className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                                        >
                                            Cancel
                                        </button>

                                        <button
                                            type="button"
                                            onClick={confirmDeleteBlockedSlot}
                                            disabled={deletingBlockId !== null}
                                            className="rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-60"
                                        >
                                            {deletingBlockId !== null ? "Removing..." : "Yes, Remove"}
                                        </button>
                                    </>
                                ) : (
                                    <button
                                        type="button"
                                        onClick={() => setDeleteDialog(null)}
                                        className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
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

};

export default OwnerSchedule;
