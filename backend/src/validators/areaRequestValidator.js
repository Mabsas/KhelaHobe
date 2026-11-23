
const validateCreateAreaRequest = ({
  districtId,
  requestedName,
  verificationDescription
}) => {
  const errors = {};

  // Validate District ID
  if (
    !districtId ||
    !Number.isInteger(Number(districtId)) ||
    Number(districtId) <= 0
  ) {
    errors.districtId =
      "District ID must be a positive integer";
  }

  // Validate requested Area name
  if (
    !requestedName ||
    typeof requestedName !== "string" ||
    requestedName.trim() === ""
  ) {
    errors.requestedName =
      "Requested Area name is required";
  } else if (requestedName.trim().length > 100) {
    errors.requestedName =
      "Requested Area name must not exceed 100 characters";
  }

  // Validate verification description
  if (
    !verificationDescription ||
    typeof verificationDescription !== "string" ||
    verificationDescription.trim() === ""
  ) {
    errors.verificationDescription =
      "Verification description is required";
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};

export {
  validateCreateAreaRequest
};
