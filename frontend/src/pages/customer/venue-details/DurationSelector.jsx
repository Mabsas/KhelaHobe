
import { Clock3 } from "lucide-react";

function DurationSelector({
    selectedSlot,
    selectedDuration,
    setSelectedDuration,
    availability,
}) {
    const getAvailableDurations = () => {
        if (!selectedSlot || !availability?.closingTime) {
            return [];
        }

        const [closingHours, closingMinutes] = availability.closingTime
            .split(":")
            .map(Number);

        const closingTimeInMinutes =
            closingHours * 60 + closingMinutes;

        const [startHours, startMinutes] = selectedSlot.startTime
            .slice(11, 16)
            .split(":")
            .map(Number);

        const startTimeInMinutes = startHours * 60 + startMinutes;

        const remainingMinutes =
            closingTimeInMinutes - startTimeInMinutes;

        const durations = [];

        for (
            let duration = 60;
            duration <= remainingMinutes;
            duration += 30
        ) {
            durations.push(duration);
        }

        return durations;
    };

    const durations = getAvailableDurations();

    const formatDuration = (minutes) => {
        const hours = Math.floor(minutes / 60);
        const remainingMinutes = minutes % 60;

        if (remainingMinutes === 0) {
            return `${hours} ${hours === 1 ? "hour" : "hours"}`;
        }

        return `${hours}h ${remainingMinutes}m`;
    };

    return (
        <div>
            <label
                htmlFor="booking-duration"
                className="mb-2 block text-sm font-semibold text-slate-700"
            >
                Booking duration
            </label>

            {!selectedSlot ? (
                <div className="flex items-center gap-3 rounded-xl border border-dashed border-blue-200 bg-blue-50/50 px-4 py-4">
                    <Clock3 size={20} className="shrink-0 text-blue-500" />

                    <p className="text-sm text-slate-500">
                        Select a starting time first.
                    </p>
                </div>
            ) : durations.length === 0 ? (
                <div className="rounded-xl border border-amber-100 bg-amber-50 px-4 py-4 text-sm text-amber-800">
                    No valid booking duration is available for this starting time.
                </div>
            ) : (
                <>
                    <select
                        id="booking-duration"
                        value={selectedDuration}
                        onChange={(event) =>
                            setSelectedDuration(Number(event.target.value))
                        }
                        className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-800 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                    >
                        {durations.map((duration) => (
                            <option key={duration} value={duration}>
                                {formatDuration(duration)}
                            </option>
                        ))}
                    </select>

                    <p className="mt-2 text-xs text-slate-400">
                        Minimum 1 hour. Additional time is available in 30-minute increments.
                    </p>
                </>
            )}
        </div>
    );
}

export default DurationSelector;
