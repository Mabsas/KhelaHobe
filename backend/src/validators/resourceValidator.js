
const validateCreateResource = ({
  name,
  description,
  capacity,
  basePrice,
  pricingType
} = {}) => {
  const errors = {};

  // Resource name: required.
  if (typeof name !== "string" || name.trim() === "") {
    errors.name = "Resource name is required";
  } else if (name.trim().length > 150) {
    errors.name = "Resource name cannot exceed 150 characters";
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

  // Pricing type: required.
  const allowedPricingTypes = ["PER_SLOT", "PER_HOUR"];

  if (
    typeof pricingType !== "string" ||
    !allowedPricingTypes.includes(pricingType)
  ) {
    errors.pricingType = "Pricing type must be PER_SLOT or PER_HOUR";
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


export {
  validateCreateResource,
  validateVenueId
};
