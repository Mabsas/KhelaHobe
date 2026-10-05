const validateCreateVenue = ({
  activityId,
  areaId,
  name,
  description,
  fullAddress,
  phone,
  slotDurationMinutes
}) => {
  const errors = {};

  if (
    !activityId ||
    !Number.isInteger(Number(activityId)) ||
    Number(activityId) <= 0
  ) {
    errors.activityId = "Activity ID must be a positive integer";
  }

  if (
    !areaId ||
    !Number.isInteger(Number(areaId)) ||
    Number(areaId) <= 0
  ) {
    errors.areaId = "Area ID must be a positive integer";
  }

  if (!name || name.trim() === "") {
    errors.name = "Venue name is required";
  }

  if (!fullAddress || fullAddress.trim() === "") {
    errors.fullAddress = "Full address is required";
  }

  if (
    !slotDurationMinutes ||
    !Number.isInteger(Number(slotDurationMinutes)) ||
    Number(slotDurationMinutes) <= 0
  ) {
    errors.slotDurationMinutes =
      "Slot duration must be a positive integer";
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};

export {
  validateCreateVenue
};