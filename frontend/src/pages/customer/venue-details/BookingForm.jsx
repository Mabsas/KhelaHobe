
import { ArrowLeft, ArrowRight, CreditCard, ShieldCheck } from "lucide-react";

function BookingForm({
    advanceAmount,
    formatPrice,
    paymentMethod,
    setPaymentMethod,
    transactionId,
    setTransactionId,
    onSubmit,
    onBack,
    submitting,
    error,
}) {
    const handleSubmit = (event) => {
        event.preventDefault();
        onSubmit();
    };

    return (
        <div className="rounded-2xl border border-white bg-white p-4 shadow-sm sm:p-5">
            <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                    <CreditCard size={20} />
                </div>

                <div>
                    <h3 className="font-bold text-slate-900">
                        Advance payment
                    </h3>
                    <p className="mt-0.5 text-xs text-slate-500">
                        Submit your payment details to request this booking.
                    </p>
                </div>
            </div>

            <div className="mt-5 rounded-xl border border-blue-100 bg-blue-50/70 p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
                    Amount to pay
                </p>

                <p className="mt-1 text-xl font-extrabold text-slate-950 sm:text-2xl">
                    {formatPrice(advanceAmount)}
                </p>

                <p className="mt-1 text-xs text-slate-500">
                    50% advance payment of your booking total
                </p>
            </div>

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                <div>
                    <label
                        htmlFor="payment-method"
                        className="mb-2 block text-sm font-semibold text-slate-700"
                    >
                        Payment method
                    </label>

                    <select
                        id="payment-method"
                        value={paymentMethod}
                        onChange={(event) =>
                            setPaymentMethod(event.target.value)
                        }
                        required
                        className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                    >
                        <option value="">Choose payment method</option>
                        <option value="BKASH">bKash</option>
                        <option value="NAGAD">Nagad</option>
                        <option value="ROCKET">Rocket</option>
                    </select>
                </div>

                <div>
                    <label
                        htmlFor="transaction-id"
                        className="mb-2 block text-sm font-semibold text-slate-700"
                    >
                        Transaction ID
                    </label>

                    <input
                        id="transaction-id"
                        type="text"
                        value={transactionId}
                        onChange={(event) =>
                            setTransactionId(event.target.value)
                        }
                        placeholder="Enter your payment transaction ID"
                        maxLength={150}
                        required
                        className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                    />

                    <p className="mt-2 text-xs text-slate-400">
                        Enter the transaction ID received after making your
                        advance payment.
                    </p>
                </div>

                {error && (
                    <div
                        role="alert"
                        className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                    >
                        {error}
                    </div>
                )}

                <div className="flex items-start gap-2 rounded-xl bg-slate-50 p-3">
                    <ShieldCheck
                        size={16}
                        className="mt-0.5 shrink-0 text-emerald-600"
                    />
                    <p className="text-xs leading-5 text-slate-500">
                        Your booking will remain pending until the venue owner
                        verifies your advance payment. The advance payment is
                        non-refundable.
                    </p>
                </div>

                <div className="flex flex-col gap-3 pt-1 sm:flex-row">
                    <button
                        type="button"
                        onClick={onBack}
                        disabled={submitting}
                        className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                    >
                        <ArrowLeft size={17} />
                        Back to summary
                    </button>

                    <button
                        type="submit"
                        disabled={submitting}
                        className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-bold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {submitting ? "Submitting..." : "Confirm booking"}
                        {!submitting && <ArrowRight size={17} />}
                    </button>
                </div>
            </form>
        </div>
    );
}

export default BookingForm;
