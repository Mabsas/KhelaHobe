
const validateCreateVenue = ({
  activityId,
  areaId,
  name,
  description,
  fullAddress,
  phone,
  slotDurationMinutes
} = {}) => {
  const errors = {};

  // Validate Activity ID
  if (
    activityId === undefined ||
    activityId === null ||
    String(activityId).trim() === "" ||
    !Number.isInteger(Number(activityId)) ||
    Number(activityId) <= 0
  ) {
    errors.activityId = "Activity ID must be a positive integer";
  }

  // Validate Area ID
  if (
    areaId === undefined ||
    areaId === null ||
    String(areaId).trim() === "" ||
    !Number.isInteger(Number(areaId)) ||
    Number(areaId) <= 0
  ) {
    errors.areaId = "Area ID must be a positive integer";
  }

  // Validate Venue Name
  if (typeof name !== "string" || name.trim() === "") {
    errors.name = "Venue name is required";
  } else if (name.trim().length > 150) {
    errors.name = "Venue name cannot exceed 150 characters";
  }

  // Validate Description (optional)
  if (
    description !== undefined &&
    description !== null &&
    typeof description !== "string"
  ) {
    errors.description = "Description must be a string";
  }

  // Validate Full Address
  if (
    typeof fullAddress !== "string" ||
    fullAddress.trim() === ""
  ) {
    errors.fullAddress = "Full address is required";
  }

  // Validate Phone (optional)
  if (
    phone !== undefined &&
    phone !== null &&
    typeof phone !== "string"
  ) {
    errors.phone = "Phone must be a string";
  } else if (
    typeof phone === "string" &&
    phone.trim().length > 20
  ) {
    errors.phone = "Phone cannot exceed 20 characters";
  }

  // Validate Slot Duration
  if (
    slotDurationMinutes === undefined ||
    slotDurationMinutes === null ||
    String(slotDurationMinutes).trim() === "" ||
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
