
const validateCreateAreaRequest = ({
  districtId,
  requestedName,
  verificationDescription
}) => {
  const errors = {};

  if (
    !districtId ||
    !Number.isInteger(Number(districtId)) ||
    Number(districtId) <= 0
  ) {
    errors.districtId =
      "District ID must be a positive integer";
  }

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

// Validate the status filter when Super Admin retrieves Area Requests
const validateGetAreaRequestsQuery = ({ status }) => {
  const allowedStatuses = [
    "PENDING",
    "APPROVED",
    "REJECTED",
    "ALL"
  ];

  const normalizedStatus = status
    ? String(status).trim().toUpperCase()
    : "PENDING";

  if (!allowedStatuses.includes(normalizedStatus)) {
    return {
      isValid: false,
      status: null,
      errors: {
        status:
          "Status must be PENDING, APPROVED, REJECTED, or ALL"
      }
    };
  }

  return {
    isValid: true,
    status: normalizedStatus,
    errors: {}
  };
};

// Validate an Area Request ID from the URL
const validateAreaRequestId = ({ requestId }) => {
  const errors = {};

  if (
    !requestId ||
    !Number.isInteger(Number(requestId)) ||
    Number(requestId) <= 0
  ) {
    errors.requestId =
      "Area Request ID must be a positive integer";
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};

// Validate the optional name provided during approval
const validateApproveAreaRequest = ({ approvedName }) => {
  const errors = {};

  if (approvedName !== undefined) {
    if (
      typeof approvedName !== "string" ||
      approvedName.trim() === ""
    ) {
      errors.approvedName =
        "Approved Area name must be a non-empty string";
    } else if (approvedName.trim().length > 100) {
      errors.approvedName =
        "Approved Area name must not exceed 100 characters";
    }
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};

// Validate the mandatory rejection reason
const validateRejectAreaRequest = ({ rejectionReason }) => {
  const errors = {};

  if (
    !rejectionReason ||
    typeof rejectionReason !== "string" ||
    rejectionReason.trim() === ""
  ) {
    errors.rejectionReason =
      "Rejection reason is required";
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};

export {
  validateCreateAreaRequest,
  validateGetAreaRequestsQuery,
  validateAreaRequestId,
  validateApproveAreaRequest,
  validateRejectAreaRequest
};
