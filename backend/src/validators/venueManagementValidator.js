const validateGetVenuesQuery = (query = {}) => {
  const errors = {};

  const status = (query.status || "PENDING_APPROVAL").toUpperCase();

  const allowedStatuses = [
    "PENDING_APPROVAL",
    "APPROVED",
    "REJECTED",
    "SUSPENDED",
    "ALL"
  ];

  if (!allowedStatuses.includes(status)) {
    errors.status =
      "Status must be PENDING_APPROVAL, APPROVED, REJECTED, SUSPENDED, or ALL";
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    status
  };
};


const validateVenueId = (venueId) => {
  const errors = {};

  if (!venueId || !/^[1-9]\d*$/.test(venueId)) {
    errors.venueId = "Venue ID must be a positive integer";
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};


export {
  validateGetVenuesQuery,
  validateVenueId
};