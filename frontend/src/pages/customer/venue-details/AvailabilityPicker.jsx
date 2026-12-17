
import {
    Clock3,
    ShieldCheck,
    CalendarDays,
    Ban,
    CheckCircle2,
} from "lucide-react";

import DurationSelector from "./DurationSelector";

function getSlotStatus(slot) {
    if (slot.available) {
        return {
            label: "Available",
            className:
                "border-emerald-200 bg-emerald-50 text-emerald-700 hover:border-emerald-400 hover:bg-emerald-100",
            icon: null,
        };
    }

    switch (slot.unavailableReason) {
        case "BOOKED":
            return {
                label: "Booked",
                className:
                    "cursor-not-allowed border-red-200 bg-red-50 text-red-700",
                icon: CalendarDays,
            };

        case "BLOCKED":
            return {
                label: "Blocked by owner",
                className:
                    "cursor-not-allowed border-red-200 bg-red-50 text-red-700",
                icon: Ban,
            };

        case "PAST":
            return {
                label: "Past",
                className:
                    "cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400",
                icon: Clock3,
            };

        case "ADVANCE_BOOKING_LIMIT":
            return {
                label: "Outside booking window",
                className:
                    "cursor-not-allowed border-amber-200 bg-amber-50 text-amber-700",
                icon: Clock3,
            };

        default:
            return {
                label: "Unavailable",
                className:
                    "cursor-not-allowed border-red-200 bg-red-50 text-red-700",
                icon: Ban,
            };
    }
}

function AvailabilityPicker({
    selectedResource,
    user,
    navigate,
    routerLocation,
    selectedDate,
    setSelectedDate,
    getBangladeshDate,
    availability,
    addDaysToDate,
    availabilityLoading,
    availabilityError,
    selectedSlot,
    setSelectedSlot,
    formatTime,
    selectedDuration,
    setSelectedDuration,
}) {
    return (
        <div className="rounded-2xl border border-white bg-white p-4 shadow-sm sm:p-5 lg:col-span-2">
            <p className="text-sm font-bold text-slate-900">
                Booking availability
            </p>

            <div className="mt-4 space-y-5">
                {!selectedResource ? (
                    <div className="rounded-xl border border-dashed border-blue-200 bg-blue-50/50 px-5 py-10 text-center">
                        <Clock3 size={28} className="mx-auto text-blue-500" />

                        <h3 className="mt-3 font-bold text-slate-800">
                            Choose a resource first
                        </h3>

                        <p className="mt-2 text-sm text-slate-500">
                            Select a resource above to see its booking availability.
                        </p>
                    </div>
                ) : !user || user.role !== "CUSTOMER" ? (
                    <div className="rounded-xl border border-dashed border-blue-200 bg-blue-50/50 px-5 py-10 text-center">
                        <ShieldCheck size={28} className="mx-auto text-blue-500" />

                        <h3 className="mt-3 font-bold text-slate-800">
                            Customer login required
                        </h3>

                        <p className="mt-2 text-sm text-slate-500">
                            Log in with a customer account to check live availability.
                        </p>

                        <button
                            type="button"
                            onClick={() =>
                                navigate("/login", {
                                    state: { from: routerLocation },
                                })
                            }
                            className="mt-4 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-blue-700"
                        >
                            Log in
                        </button>
                    </div>
                ) : (
                    <>
                        <div>
                            <label
                                htmlFor="booking-date"
                                className="mb-2 block text-sm font-semibold text-slate-700"
                            >
                                Select booking date
                            </label>

                            <input
                                id="booking-date"
                                type="date"
                                value={selectedDate}
                                min={getBangladeshDate()}
                                max={addDaysToDate(
                                    getBangladeshDate(),
                                    availability?.advanceBookingDays ??
                                        selectedResource.advance_booking_days ??
                                        7
                                )}
                                onChange={(event) => {
                                    setSelectedDate(event.target.value);
                                    setSelectedSlot(null);
                                    setSelectedDuration(60);
                                }}
                                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-800 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100 sm:max-w-xs"
                            />
                        </div>

                        {availabilityLoading && (
                            <div className="rounded-xl bg-blue-50 px-5 py-8 text-center">
                                <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-blue-100 border-t-blue-600" />

                                <p className="mt-3 text-sm font-medium text-slate-600">
                                    Checking live availability...
                                </p>
                            </div>
                        )}

                        {availabilityError && (
                            <div className="rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-700">
                                {availabilityError}
                            </div>
                        )}

                        {!availabilityLoading && availability && (
                            <>
                                {!availability.isOpen ? (
                                    <div className="rounded-xl border border-amber-100 bg-amber-50 p-5 text-center">
                                        <Clock3
                                            className="mx-auto text-amber-600"
                                            size={26}
                                        />

                                        <h3 className="mt-2 font-bold text-amber-900">
                                            Venue closed on this date
                                        </h3>

                                        <p className="mt-1 text-sm text-amber-700">
                                            Please choose another date.
                                        </p>
                                    </div>
                                ) : (
                                    <>
                                        <div className="rounded-xl bg-blue-50 px-4 py-3 text-sm text-blue-800">
                                            Operating hours:{" "}
                                            <strong>
                                                {availability.openingTime?.slice(0, 5)}
                                                {" – "}
                                                {availability.closingTime?.slice(0, 5)}
                                            </strong>
                                        </div>

                                        <div>
                                            <h3 className="text-sm font-bold text-slate-900">
                                                Available starting times
                                            </h3>

                                            <div className="mt-3 grid grid-cols-2 gap-2 min-[420px]:grid-cols-3 xl:grid-cols-4">
                                                {availability.slots.map((slot) => {
                                                    const status = getSlotStatus(slot);
                                                    const StatusIcon = status.icon;

                                                    const isSelected =
                                                        selectedSlot?.startTime ===
                                                        slot.startTime;

                                                    return (
                                                        <button
                                                            type="button"
                                                            key={slot.startTime}
                                                            disabled={!slot.available}
                                                            onClick={() => {
                                                                setSelectedSlot(slot);
                                                                setSelectedDuration(60);
                                                            }}
                                                            title={
                                                                slot.unavailableReason ||
                                                                slot.blockReason ||
                                                                ""
                                                            }
                                                            className={`rounded-xl border px-2 py-2.5 text-center transition duration-200 sm:px-3 sm:py-3 ${
                                                                isSelected
                                                                    ? "border-blue-600 bg-blue-600 text-white shadow-lg shadow-blue-600/20 ring-2 ring-blue-200"
                                                                    : status.className
                                                            }`}
                                                        >
                                                            <span className="block text-sm font-semibold">
                                                                {formatTime(slot.startTime)}
                                                            </span>

                                                            <span
                                                                className={`mt-1 flex items-center justify-center gap-1 text-[10px] font-medium ${
                                                                    isSelected
                                                                        ? "text-blue-100"
                                                                        : ""
                                                                }`}
                                                            >
                                                                {isSelected ? (
                                                                    <>
                                                                        <CheckCircle2 size={11} />
                                                                        Selected
                                                                    </>
                                                                ) : (
                                                                    <>
                                                                        {StatusIcon && (
                                                                            <StatusIcon size={11} />
                                                                        )}
                                                                        {status.label}
                                                                    </>
                                                                )}
                                                            </span>
                                                        </button>
                                                    );
                                                })}
                                            </div>

                                            {availability.slots.length === 0 && (
                                                <p className="mt-4 rounded-xl bg-slate-50 p-4 text-sm text-slate-500">
                                                    No booking slots are available for this date.
                                                </p>
                                            )}

                                            {/* Availability legend */}
                                            {availability.slots.length > 0 && (
                                                <div className="mt-5 flex flex-wrap gap-x-5 gap-y-3 border-t border-slate-100 pt-4">
                                                    <div className="flex items-center gap-2">
                                                        <span className="h-3 w-3 rounded-sm border border-emerald-300 bg-emerald-100" />
                                                        <span className="text-xs text-slate-600">
                                                            Available
                                                        </span>
                                                    </div>

                                                    <div className="flex items-center gap-2">
                                                        <span className="h-3 w-3 rounded-sm border border-red-300 bg-red-100" />
                                                        <span className="text-xs text-slate-600">
                                                            Booked
                                                        </span>
                                                    </div>

                                                    <div className="flex items-center gap-2">
                                                        <Ban size={13} className="text-red-600" />
                                                        <span className="text-xs text-slate-600">
                                                            Blocked by owner
                                                        </span>
                                                    </div>

                                                    <div className="flex items-center gap-2">
                                                        <span className="h-3 w-3 rounded-sm border border-blue-500 bg-blue-600" />
                                                        <span className="text-xs text-slate-600">
                                                            Selected
                                                        </span>
                                                    </div>
                                                </div>
                                            )}
                                        </div>

                                        <div className="border-t border-slate-100 pt-5">
                                            <DurationSelector
                                                selectedSlot={selectedSlot}
                                                selectedDuration={selectedDuration}
                                                setSelectedDuration={setSelectedDuration}
                                                availability={availability}
                                            />
                                        </div>
                                    </>
                                )}
                            </>
                        )}
                    </>
                )}
            </div>
        </div>
    );
}

export default AvailabilityPicker;
