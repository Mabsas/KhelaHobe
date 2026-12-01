import { ArrowRight, ShieldCheck } from "lucide-react";

function BookingSummary({
    selectedResource,
    formatPrice,
    handleContinueBooking,
    bookingNotice,
}) {
    return (
        <div className="rounded-2xl border border-white bg-white p-5 shadow-sm">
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

                    <p className="mt-4 text-sm leading-6 text-slate-500">
                        Select a date, time and duration to calculate your
                        booking total and 50% advance payment.
                    </p>
                </>
            ) : (
                <p className="mt-4 rounded-xl bg-slate-50 p-4 text-sm leading-6 text-slate-500">
                    Your selected resource, booking duration and price
                    breakdown will appear here.
                </p>
            )}

            <button
                type="button"
                onClick={handleContinueBooking}
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700"
            >
                {selectedResource
                    ? "Continue to booking"
                    : "Select a resource"}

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