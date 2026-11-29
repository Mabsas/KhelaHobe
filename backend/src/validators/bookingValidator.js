
const validateCreateBooking = ({
  startTime,
  durationMinutes,
  paymentMethod,
  transactionId
} = {}) => {
  const errors = {};

  // 1. Validate start time.
  if (typeof startTime !== "string") {
    errors.startTime = "Start time is required";
  } else {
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
        } else if (minutes % 15 !== 0) {
          errors.startTime =
            "Start time must be on a 15-minute interval";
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

  // 3. Validate payment method.
  if (
    typeof paymentMethod !== "string" ||
    paymentMethod.trim() === ""
  ) {
    errors.paymentMethod = "Payment method is required";
  } else if (paymentMethod.trim().length > 30) {
    errors.paymentMethod =
      "Payment method cannot exceed 30 characters";
  }

  // 4. Validate transaction ID.
  if (
    typeof transactionId !== "string" ||
    transactionId.trim() === ""
  ) {
    errors.transactionId = "Transaction ID is required";
  } else if (transactionId.trim().length > 150) {
    errors.transactionId =
      "Transaction ID cannot exceed 150 characters";
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};


const validateGetBookings = ({
  status,
  period
} = {}) => {
  const errors = {};

  const allowedStatuses = [
    "PENDING",
    "CONFIRMED",
    "REJECTED",
    "COMPLETED",
    "CANCELLED",
    "EXPIRED"
  ];

  const allowedPeriods = [
    "upcoming",
    "past"
  ];

  if (status !== undefined) {
    if (
      typeof status !== "string" ||
      !allowedStatuses.includes(status)
    ) {
      errors.status =
        "Invalid booking status";
    }
  }

  if (period !== undefined) {
    if (
      typeof period !== "string" ||
      !allowedPeriods.includes(period)
    ) {
      errors.period =
        "Period must be either upcoming or past";
    }
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};


const validateBookingId = (bookingId) => {
  const errors = {};

  const parsedBookingId = Number(bookingId);

  if (
    !Number.isInteger(parsedBookingId) ||
    parsedBookingId <= 0
  ) {
    errors.bookingId = "Invalid Booking ID";
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};


export {
  validateCreateBooking,
  validateGetBookings,
  validateBookingId
};
