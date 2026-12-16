const isValidId = (id) =>
  id !== undefined &&
  id !== null &&
  String(id).trim() !== "" &&
  Number.isInteger(Number(id)) &&
  Number(id) > 0;

const validateActivityIds = (activityIds) => {
  if (!Array.isArray(activityIds) || activityIds.length === 0) return false;
  const normalized = activityIds.map(Number);
  return normalized.every((id) => Number.isInteger(id) && id > 0) &&
    new Set(normalized).size === normalized.length;
};

const validateCreateVenue = ({
  activityIds,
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
  const hasActivities = activityIds !== undefined
    ? validateActivityIds(activityIds)
    : isValidId(activityId);
  const hasActivityRequest = isValidId(activityRequestId);

  if (!hasActivities && !hasActivityRequest) {
    errors.activityIds = "Select at least one Activity or provide an Activity Request ID";
  }
  if (activityIds !== undefined && !hasActivities && !(Array.isArray(activityIds) && activityIds.length === 0 && hasActivityRequest)) {
    errors.activityIds = "Activity IDs must be an array of unique positive integers";
  }
  if (activityRequestId !== undefined && !hasActivityRequest) {
    errors.activityRequestId = "Activity Request ID must be a positive integer";
  }

  const hasArea = isValidId(areaId);
  const hasAreaRequest = isValidId(areaRequestId);
  if (hasArea === hasAreaRequest) {
    errors.areaId = "Provide exactly one of Area ID or Area Request ID";
  }
  if (areaId !== undefined && !hasArea) errors.areaId = "Area ID must be a positive integer";
  if (areaRequestId !== undefined && !hasAreaRequest) errors.areaRequestId = "Area Request ID must be a positive integer";

  if (typeof name !== "string" || !name.trim()) errors.name = "Venue name is required";
  else if (name.trim().length > 150) errors.name = "Venue name cannot exceed 150 characters";

  if (description !== undefined && description !== null && typeof description !== "string") {
    errors.description = "Description must be a string";
  }
  if (typeof fullAddress !== "string" || !fullAddress.trim()) {
    errors.fullAddress = "Full address is required";
  }
  if (phone !== undefined && phone !== null &&
      (typeof phone !== "string" || !/^\\d{11}$/.test(phone.trim()))) {
    errors.phone = "Phone number must contain exactly 11 digits";
  }
  if (slotDurationMinutes === undefined || slotDurationMinutes === null ||
      String(slotDurationMinutes).trim() === "" ||
      !Number.isInteger(Number(slotDurationMinutes)) || Number(slotDurationMinutes) <= 0) {
    errors.slotDurationMinutes = "Slot duration must be a positive integer";
  }

  return { isValid: Object.keys(errors).length === 0, errors };
};

const validateUpdateVenue = (data = {}) => {
  const errors = {};
  const hasField = (field) => Object.prototype.hasOwnProperty.call(data, field);
  const allowedFields = [
    "activityIds", "activityId", "activityRequestId", "areaId", "areaRequestId",
    "name", "description", "fullAddress", "phone", "slotDurationMinutes"
  ];

  if (!allowedFields.some(hasField)) errors.body = "Provide at least one field to update";

  if (hasField("activityIds") && !validateActivityIds(data.activityIds)) {
    errors.activityIds = "Activity IDs must be a non-empty array of unique positive integers";
  }
  if (hasField("activityId") && !isValidId(data.activityId)) {
    errors.activityId = "Activity ID must be a positive integer";
  }
  if (hasField("activityRequestId") && !isValidId(data.activityRequestId)) {
    errors.activityRequestId = "Activity Request ID must be a positive integer";
  }

  if (hasField("areaId") && !isValidId(data.areaId)) errors.areaId = "Area ID must be a positive integer";
  if (hasField("areaRequestId") && !isValidId(data.areaRequestId)) errors.areaRequestId = "Area Request ID must be a positive integer";
  if (hasField("areaId") && hasField("areaRequestId")) {
    errors.areaId = "Provide only one Area reference";
  }

  if (hasField("name")) {
    if (typeof data.name !== "string" || !data.name.trim()) errors.name = "Venue name cannot be empty";
    else if (data.name.trim().length > 150) errors.name = "Venue name cannot exceed 150 characters";
  }
  if (hasField("description") && data.description !== null && typeof data.description !== "string") {
    errors.description = "Description must be a string or null";
  }
  if (hasField("fullAddress") && (typeof data.fullAddress !== "string" || !data.fullAddress.trim())) {
    errors.fullAddress = "Full address cannot be empty";
  }
  if (hasField("phone") && data.phone !== null &&
      (typeof data.phone !== "string" || !/^\\d{11}$/.test(data.phone.trim()))) {
    errors.phone = "Phone number must contain exactly 11 digits";
  }
  if (hasField("slotDurationMinutes") &&
      (data.slotDurationMinutes === null || String(data.slotDurationMinutes).trim() === "" ||
       !Number.isInteger(Number(data.slotDurationMinutes)) || Number(data.slotDurationMinutes) <= 0)) {
    errors.slotDurationMinutes = "Slot duration must be a positive integer";
  }

  return { isValid: Object.keys(errors).length === 0, errors };
};

export { validateCreateVenue, validateUpdateVenue };
