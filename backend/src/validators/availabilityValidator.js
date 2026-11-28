
import {
  validateVenueId
} from "./resourceValidator.js";


const validateAvailabilityInput = ({
  venueId,
  resourceId,
  date
}) => {
  const errors = {};

  // Validate Venue ID.
  if (!validateVenueId(venueId)) {
    errors.venueId = "Venue ID must be a positive integer";
  }

  // Validate Resource ID.
  if (!validateVenueId(resourceId)) {
    errors.resourceId = "Resource ID must be a positive integer";
  }

  // Validate date format.
  if (
    typeof date !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(date)
  ) {
    errors.date = "Date must follow YYYY-MM-DD format";
  } else {
    // Validate that the date actually exists.
    const [year, month, day] = date.split("-").map(Number);

    const parsedDate = new Date(
      Date.UTC(year, month - 1, day)
    );

    const isValidDate =
      parsedDate.getUTCFullYear() === year &&
      parsedDate.getUTCMonth() === month - 1 &&
      parsedDate.getUTCDate() === day;

    if (!isValidDate) {
      errors.date = "Please provide a valid calendar date";
    }
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};


export {
  validateAvailabilityInput
};
