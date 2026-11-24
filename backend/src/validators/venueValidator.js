
const validateCreateVenue = ({
  activityId,
  activityRequestId,
  areaId,
  areaRequestId,
  name,
  description,
  fullAddress,
  phone,
  slotDurationMinutes
} = {}) => {
  const errors = {};

  // Helper: validate a positive integer ID.
  const isValidId = (id) =>
    id !== undefined &&
    id !== null &&
    String(id).trim() !== "" &&
    Number.isInteger(Number(id)) &&
    Number(id) > 0;

  // Exactly one Activity reference must be provided.
  const hasActivityId = isValidId(activityId);
  const hasActivityRequestId = isValidId(activityRequestId);

  if (hasActivityId === hasActivityRequestId) {
    errors.activityId =
      "Provide exactly one of Activity ID or Activity Request ID";
  } else if (activityId !== undefined && !hasActivityId) {
    errors.activityId = "Activity ID must be a positive integer";
  } else if (
    activityRequestId !== undefined &&
    !hasActivityRequestId
  ) {
    errors.activityRequestId =
      "Activity Request ID must be a positive integer";
  }

  // Exactly one Area reference must be provided.
  const hasAreaId = isValidId(areaId);
  const hasAreaRequestId = isValidId(areaRequestId);

  if (hasAreaId === hasAreaRequestId) {
    errors.areaId =
      "Provide exactly one of Area ID or Area Request ID";
  } else if (areaId !== undefined && !hasAreaId) {
    errors.areaId = "Area ID must be a positive integer";
  } else if (
    areaRequestId !== undefined &&
    !hasAreaRequestId
  ) {
    errors.areaRequestId =
      "Area Request ID must be a positive integer";
  }

  // Venue name.
  if (typeof name !== "string" || name.trim() === "") {
    errors.name = "Venue name is required";
  } else if (name.trim().length > 150) {
    errors.name = "Venue name cannot exceed 150 characters";
  }

  // Optional description.
  if (
    description !== undefined &&
    description !== null &&
    typeof description !== "string"
  ) {
    errors.description = "Description must be a string";
  }

  // Full address.
  if (
    typeof fullAddress !== "string" ||
    fullAddress.trim() === ""
  ) {
    errors.fullAddress = "Full address is required";
  }

  // Optional phone.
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

  // Slot duration.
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
