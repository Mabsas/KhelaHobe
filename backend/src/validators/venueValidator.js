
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

    // Optional phone: exactly 11 digits.
  if (
  phone !== undefined &&
  phone !== null &&
  (
    typeof phone !== "string" ||
    !/^\d{11}$/.test(phone.trim())
  )
) {
  errors.phone = "Phone number must contain exactly 11 digits";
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


const validateUpdateVenue = (data = {}) => {
  const errors = {};

  const hasField = (field) =>
    Object.prototype.hasOwnProperty.call(data, field);

  const isValidId = (id) =>
    id !== undefined &&
    id !== null &&
    String(id).trim() !== "" &&
    Number.isInteger(Number(id)) &&
    Number(id) > 0;

  // At least one field must be provided.
  const allowedFields = [
    "activityId",
    "activityRequestId",
    "areaId",
    "areaRequestId",
    "name",
    "description",
    "fullAddress",
    "phone",
    "slotDurationMinutes"
  ];

  const hasUpdateField = allowedFields.some(hasField);

  if (!hasUpdateField) {
    errors.body = "Provide at least one field to update";
  }

  // Activity references: validate only if either is provided.
  const hasActivityId = hasField("activityId");
  const hasActivityRequestId = hasField("activityRequestId");

  if (hasActivityId || hasActivityRequestId) {
    const validActivityId = isValidId(data.activityId);
    const validActivityRequestId = isValidId(
      data.activityRequestId
    );

    if (validActivityId === validActivityRequestId) {
      errors.activityId =
        "Provide exactly one valid Activity ID or Activity Request ID";
    }
  }

  // Area references: validate only if either is provided.
  const hasAreaId = hasField("areaId");
  const hasAreaRequestId = hasField("areaRequestId");

  if (hasAreaId || hasAreaRequestId) {
    const validAreaId = isValidId(data.areaId);
    const validAreaRequestId = isValidId(data.areaRequestId);

    if (validAreaId === validAreaRequestId) {
      errors.areaId =
        "Provide exactly one valid Area ID or Area Request ID";
    }
  }

  // Venue name
  if (hasField("name")) {
    if (
      typeof data.name !== "string" ||
      data.name.trim() === ""
    ) {
      errors.name = "Venue name cannot be empty";
    } else if (data.name.trim().length > 150) {
      errors.name = "Venue name cannot exceed 150 characters";
    }
  }

  // Optional description
  if (
    hasField("description") &&
    data.description !== null &&
    typeof data.description !== "string"
  ) {
    errors.description = "Description must be a string or null";
  }

  // Full address
  if (hasField("fullAddress")) {
    if (
      typeof data.fullAddress !== "string" ||
      data.fullAddress.trim() === ""
    ) {
      errors.fullAddress = "Full address cannot be empty";
    }
  }

  // Optional phone: exactly 11 digits.
 if (
  hasField("phone") &&
  data.phone !== null &&
  (
    typeof data.phone !== "string" ||
    !/^\d{11}$/.test(data.phone.trim())
  )
) {
  errors.phone = "Phone number must contain exactly 11 digits";
}
  // Slot duration
  if (hasField("slotDurationMinutes")) {
    if (
      data.slotDurationMinutes === null ||
      String(data.slotDurationMinutes).trim() === "" ||
      !Number.isInteger(Number(data.slotDurationMinutes)) ||
      Number(data.slotDurationMinutes) <= 0
    ) {
      errors.slotDurationMinutes =
        "Slot duration must be a positive integer";
    }
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};

export {
  validateCreateVenue,
  validateUpdateVenue
};
