const validateDayOfWeek = (dayOfWeek) => {
  return (
    Number.isInteger(Number(dayOfWeek)) &&
    Number(dayOfWeek) >= 1 &&
    Number(dayOfWeek) <= 7
  );
};

const validateOperatingHours = (data = {}) => {
  const errors = {};

  const { dayOfWeek, openingTime, closingTime } = data;

  // Validate day of week.
  if (!validateDayOfWeek(dayOfWeek)) {
    errors.dayOfWeek = "Day of week must be an integer between 1 and 7";
  }

  // Validate opening time format.
  if (
    typeof openingTime !== "string" ||
    !/^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/.test(openingTime)
  ) {
    errors.openingTime = "Opening time must be in HH:MM or HH:MM:SS format";
  }

  // Validate closing time format.
  if (
    typeof closingTime !== "string" ||
    !/^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/.test(closingTime)
  ) {
    errors.closingTime = "Closing time must be in HH:MM or HH:MM:SS format";
  }

  // Closing time must be later than opening time.
  if (
    typeof openingTime === "string" &&
    typeof closingTime === "string" &&
    /^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/.test(openingTime) &&
    /^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/.test(closingTime) &&
    openingTime >= closingTime
  ) {
    errors.closingTime = "Closing time must be later than opening time";
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};

export {
  validateDayOfWeek,
  validateOperatingHours
};