
const validateCreateBooking = ({
  startTime,
  durationMinutes
} = {}) => {
  const errors = {};

  // 1. Validate start time.
  if (typeof startTime !== "string") {
    errors.startTime = "Start time is required";
  } else {
    // Require an ISO timestamp with Bangladesh's +06:00 offset.
    const timestampPattern =
      /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:00(?:\.000)?\+06:00$/;

    if (!timestampPattern.test(startTime)) {
      errors.startTime =
        "Start time must be a valid ISO timestamp with +06:00 timezone and zero seconds";
    } else {
      const parsedStartTime = new Date(startTime);

      if (Number.isNaN(parsedStartTime.getTime())) {
        errors.startTime = "Please provide a valid start time";
      } else {
        const datePart = startTime.slice(0, 10);
        const timePart = startTime.slice(11, 16);

        const [year, month, day] = datePart.split("-").map(Number);
        const [hours, minutes] = timePart.split(":").map(Number);

        const parsedDate = new Date(
          Date.UTC(year, month - 1, day)
        );

        const isValidDate =
          parsedDate.getUTCFullYear() === year &&
          parsedDate.getUTCMonth() === month - 1 &&
          parsedDate.getUTCDate() === day;

        if (!isValidDate) {
          errors.startTime = "Please provide a valid calendar date";
        } else if (minutes % 30 !== 0) {
          errors.startTime =
            "Start time must be on a 30-minute interval";
        } else if (hours > 23 || minutes > 59) {
          errors.startTime = "Please provide a valid start time";
        }
      }
    }
  }

  // 2. Validate booking duration.
  if (
    durationMinutes === undefined ||
    durationMinutes === null ||
    String(durationMinutes).trim() === "" ||
    !Number.isInteger(Number(durationMinutes))
  ) {
    errors.durationMinutes =
      "Booking duration must be an integer";
  } else {
    const duration = Number(durationMinutes);

    if (duration < 60) {
      errors.durationMinutes =
        "Minimum booking duration is 60 minutes";
    } else if (duration % 30 !== 0) {
      errors.durationMinutes =
        "Booking duration must increase in 30-minute increments";
    }
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};

export {
  validateCreateBooking
};
