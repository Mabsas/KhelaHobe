
const validateCreateResource = ({
  name,
  activityId,
  description,
  capacity,
  basePrice,
  pricingType,
  advanceBookingDays
} = {}) => {
  const errors = {};

  // Resource name: required.
  if (typeof name !== "string" || name.trim() === "") {
    errors.name = "Resource name is required";
  } else if (name.trim().length > 150) {
    errors.name = "Resource name cannot exceed 150 characters";
  }

  if (!Number.isInteger(Number(activityId)) || Number(activityId) < 1) {
    errors.activityId = "A valid activity must be selected";
  }

  // Description: optional.
  if (
    description !== undefined &&
    description !== null &&
    typeof description !== "string"
  ) {
    errors.description = "Description must be a string or null";
  }

  // Capacity: optional, but must be a positive integer.
  if (
    capacity !== undefined &&
    capacity !== null &&
    (
      String(capacity).trim() === "" ||
      !Number.isInteger(Number(capacity)) ||
      Number(capacity) < 1
    )
  ) {
    errors.capacity = "Capacity must be a positive integer";
  }

  // Base price: required, zero or higher.
  if (
    basePrice === undefined ||
    basePrice === null ||
    String(basePrice).trim() === "" ||
    !Number.isFinite(Number(basePrice)) ||
    Number(basePrice) < 0
  ) {
    errors.basePrice = "Base price must be a number greater than or equal to zero";
  }

  // Pricing type: PER_HOUR only.
  if (pricingType !== "PER_HOUR") {
    errors.pricingType = "Pricing type must be PER_HOUR";
  }

  // Advance booking days: optional, defaults to 7 in the database.
  if (
    advanceBookingDays !== undefined &&
    (
      String(advanceBookingDays).trim() === "" ||
      !Number.isInteger(Number(advanceBookingDays)) ||
      Number(advanceBookingDays) < 1
    )
  ) {
    errors.advanceBookingDays = "Advance booking days must be a positive integer";
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};


const validateVenueId = (venueId) => {
  return (
    typeof venueId === "string" &&
    /^[1-9]\d*$/.test(venueId)
  );
};


const validateUpdateResource = (data = {}) => {
  const errors = {};

  const allowedFields = [
    "name",
    "activityId",
    "description",
    "capacity",
    "basePrice",
    "pricingType",
    "advanceBookingDays"
  ];

  // Reject empty request bodies.
  if (Object.keys(data).length === 0) {
    errors.body = "At least one field must be provided";
  }

  // Reject unsupported fields.
  for (const field of Object.keys(data)) {
    if (!allowedFields.includes(field)) {
      errors[field] = "This field cannot be updated";
    }
  }

  // Validate name if provided.
  if (data.name !== undefined) {
    if (
      typeof data.name !== "string" ||
      data.name.trim() === ""
    ) {
      errors.name = "Resource name cannot be empty";
    } else if (data.name.trim().length > 150) {
      errors.name = "Resource name cannot exceed 150 characters";
    }
  }

  if (data.activityId !== undefined &&
    (!Number.isInteger(Number(data.activityId)) || Number(data.activityId) < 1)
  ) {
    errors.activityId = "A valid activity must be selected";
  }

  // Validate description if provided.
  if (
    data.description !== undefined &&
    data.description !== null &&
    typeof data.description !== "string"
  ) {
    errors.description = "Description must be a string or null";
  }

  // Validate capacity if provided.
  if (
    data.capacity !== undefined &&
    data.capacity !== null &&
    (
      String(data.capacity).trim() === "" ||
      !Number.isInteger(Number(data.capacity)) ||
      Number(data.capacity) < 1
    )
  ) {
    errors.capacity = "Capacity must be a positive integer or null";
  }

  // Validate base price if provided.
  if (
    data.basePrice !== undefined &&
    (
      data.basePrice === null ||
      String(data.basePrice).trim() === "" ||
      !Number.isFinite(Number(data.basePrice)) ||
      Number(data.basePrice) < 0
    )
  ) {
    errors.basePrice = "Base price must be a number greater than or equal to zero";
  }

  // Validate pricing type if provided.
  if (
    data.pricingType !== undefined &&
    data.pricingType !== "PER_HOUR"
  ) {
    errors.pricingType = "Pricing type must be PER_HOUR";
  }

  // Validate advance booking days if provided.
  if (
    data.advanceBookingDays !== undefined &&
    (
      String(data.advanceBookingDays).trim() === "" ||
      !Number.isInteger(Number(data.advanceBookingDays)) ||
      Number(data.advanceBookingDays) < 1
    )
  ) {
    errors.advanceBookingDays = "Advance booking days must be a positive integer";
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};


const validateResourceStatus = ({ status } = {}) => {
  const errors = {};

  if (!["ACTIVE", "INACTIVE"].includes(status)) {
    errors.status = "Status must be ACTIVE or INACTIVE";
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};

export {
  validateCreateResource,
  validateUpdateResource,
  validateVenueId,
  validateResourceStatus
};
