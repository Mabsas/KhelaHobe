
import { ArrowRight, ShieldCheck, CalendarDays, Clock3 } from "lucide-react";

function BookingSummary({
    selectedResource,
    selectedDate,
    selectedSlot,
    selectedDuration,
    formatPrice,
    formatTime,
    handleContinueBooking,
    bookingNotice,
}) {
    const hasCompleteSelection =
        selectedResource && selectedSlot && selectedDuration >= 60;

    const totalPrice = hasCompleteSelection
        ? (Number(selectedResource.base_price) * selectedDuration) / 60
        : 0;

    const advanceAmount = totalPrice * 0.5;
    const remainingAmount = totalPrice - advanceAmount;

    const getEndTime = () => {
        if (!selectedSlot) return null;

        const start = new Date(selectedSlot.startTime);
        const end = new Date(
            start.getTime() + selectedDuration * 60 * 1000
        );

        return end.toISOString();
    };

    const formatBookingDate = (date) => {
        if (!date) return "";

        const [year, month, day] = date.split("-").map(Number);

        return new Date(year, month - 1, day).toLocaleDateString(
            "en-BD",
            {
                day: "numeric",
                month: "long",
                year: "numeric",
            }
        );
    };

    return (
        <div className="rounded-2xl border border-white bg-white p-4 shadow-sm sm:p-5">
            <p className="text-sm font-bold text-slate-900">
                Booking summary
            </p>

            {selectedResource ? (
                <>
                    <div className="mt-4 rounded-xl bg-blue-50 p-4">
                        <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
                            Selected resource
                        </p>

                        <p className="mt-2 font-bold text-slate-900">
                            {selectedResource.name}
                        </p>

                        <p className="mt-1 text-sm font-semibold text-blue-700">
                            {formatPrice(selectedResource.base_price)} / hour
                        </p>
                    </div>

                    {hasCompleteSelection ? (
                        <>
                            <div className="mt-5 space-y-4">
                                <div className="flex items-start gap-3">
                                    <CalendarDays
                                        size={18}
                                        className="mt-0.5 text-blue-600"
                                    />
                                    <div>
                                        <p className="text-xs text-slate-400">
                                            Booking date
                                        </p>
                                        <p className="mt-1 min-w-0 break-words text-sm font-semibold text-slate-800">
                                            {formatBookingDate(selectedDate)}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-3">
                                    <Clock3
                                        size={18}
                                        className="mt-0.5 text-blue-600"
                                    />
                                    <div>
                                        <p className="text-xs text-slate-400">
                                            Booking time
                                        </p>
                                        <p className="mt-1 text-sm font-semibold text-slate-800">
                                            {formatTime(selectedSlot.startTime)}
                                            {" – "}
                                            {formatTime(getEndTime())}
                                        </p>
                                        <p className="mt-1 text-xs text-slate-500">
                                            {selectedDuration / 60}{" "}
                                            {selectedDuration === 60 ? "hour" : "hours"}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className="mt-5 border-t border-slate-100 pt-4">
                                <p className="text-sm font-bold text-slate-900">
                                    Price breakdown
                                </p>

                                <div className="mt-3 space-y-2 text-sm">
                                    <div className="flex justify-between text-slate-500">
                                        <span>Booking total</span>
                                        <span>{formatPrice(totalPrice)}</span>
                                    </div>

                                    <div className="flex justify-between font-semibold text-blue-700">
                                        <span>50% advance payment</span>
                                        <span>{formatPrice(advanceAmount)}</span>
                                    </div>

                                    <div className="flex justify-between text-slate-500">
                                        <span>Remaining balance</span>
                                        <span>{formatPrice(remainingAmount)}</span>
                                    </div>
                                </div>
                            </div>

                            <div className="mt-4 rounded-xl border border-blue-100 bg-blue-50/70 p-3">
                                <p className="text-xs leading-5 text-blue-800">
                                    Your booking will remain pending until the
                                    owner verifies your advance payment.
                                </p>
                            </div>
                        </>
                    ) : (
                        <p className="mt-4 rounded-xl bg-slate-50 p-4 text-sm leading-6 text-slate-500">
                            Select a starting time and booking duration to see
                            your booking details and price breakdown.
                        </p>
                    )}
                </>
            ) : (
                <p className="mt-4 rounded-xl bg-slate-50 p-4 text-sm leading-6 text-slate-500">
                    Select a resource to begin your booking.
                </p>
            )}

            <button
                type="button"
                onClick={handleContinueBooking}
                disabled={!hasCompleteSelection}
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:shadow-none"
            >
                Continue to booking
                <ArrowRight size={18} />
            </button>

            {bookingNotice && (
                <p className="mt-3 text-center text-sm font-medium text-blue-600">
                    {bookingNotice}
                </p>
            )}

            <div className="mt-4 flex items-center justify-center gap-2 text-xs font-medium text-slate-400">
                <ShieldCheck size={15} className="text-emerald-500" />
                Secure booking experience
            </div>
        </div>
    );
}

export default BookingSummary;
