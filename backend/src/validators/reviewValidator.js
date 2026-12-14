const validateReviewId = (reviewId) => {
  const errors = [];
  const id = Number(reviewId);

  if (!Number.isInteger(id) || id <= 0) {
    errors.push("Review ID must be a positive integer");
  }

  return { isValid: errors.length === 0, errors };
};

const validateVenueId = (venueId) => {
  const errors = [];
  const id = Number(venueId);

  if (!Number.isInteger(id) || id <= 0) {
    errors.push("Venue ID must be a positive integer");
  }

  return { isValid: errors.length === 0, errors };
};

const validateRating = (rating, errors) => {
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    errors.push("Rating must be an integer between 1 and 5");
  }
};

const validateComment = (comment, errors) => {
  if (comment === undefined || comment === null) return;

  if (typeof comment !== "string") {
    errors.push("Comment must be a string");
    return;
  }

  if (comment.trim().length > 1000) {
    errors.push("Comment cannot exceed 1000 characters");
  }
};

// Validate a new review.
const validateCreateReview = (data) => {
  const errors = [];

  if (data.rating === undefined) {
    errors.push("Rating is required");
  } else {
    validateRating(data.rating, errors);
  }

  validateComment(data.comment, errors);

  return { isValid: errors.length === 0, errors };
};

// Validate an existing review update.
const validateUpdateReview = (data) => {
  const errors = [];
  const hasRating = data.rating !== undefined;
  const hasComment = data.comment !== undefined;

  if (!hasRating && !hasComment) {
    errors.push("At least one field must be provided for update");
  }

  if (hasRating) validateRating(data.rating, errors);
  if (hasComment) validateComment(data.comment, errors);

  return { isValid: errors.length === 0, errors };
};

// Validate Super Admin review moderation listing filters.
const validateGetReviewsForModerationQuery = (query = {}) => {
  const errors = [];

  const page = query.page === undefined ? 1 : Number(query.page);
  const limit = query.limit === undefined ? 10 : Number(query.limit);
  const status = query.status === undefined
    ? "ALL"
    : String(query.status).trim().toUpperCase();
  const search = query.search === undefined ? "" : query.search.trim();
  const rating = query.rating === undefined ? undefined : Number(query.rating);
  const sortBy = query.sortBy === undefined
    ? "created_at"
    : String(query.sortBy).trim().toLowerCase();
  const sortOrder = query.sortOrder === undefined
    ? "DESC"
    : String(query.sortOrder).trim().toUpperCase();

  if (!Number.isInteger(page) || page < 1) {
    errors.push("Page must be a positive integer");
  }

  if (![10, 20, 50].includes(limit)) {
    errors.push("Limit must be 10, 20, or 50");
  }

  if (!["VISIBLE", "HIDDEN", "ALL"].includes(status)) {
    errors.push("Status must be VISIBLE, HIDDEN, or ALL");
  }

  if (typeof query.search !== "undefined") {
    if (typeof query.search !== "string") {
      errors.push("Search must be a string");
    } else if (search.length > 100) {
      errors.push("Search cannot exceed 100 characters");
    }
  }

  if (rating !== undefined && (!Number.isInteger(rating) || rating < 1 || rating > 5)) {
    errors.push("Rating must be an integer between 1 and 5");
  }

  if (!["created_at", "rating"].includes(sortBy)) {
    errors.push("Sort by must be created_at or rating");
  }

  if (!["ASC", "DESC"].includes(sortOrder)) {
    errors.push("Sort order must be ASC or DESC");
  }

  return {
    isValid: errors.length === 0,
    errors,
    data: {
      page,
      limit,
      status,
      search,
      rating,
      sortBy,
      sortOrder
    }
  };
};

export {
  validateReviewId,
  validateVenueId,
  validateCreateReview,
  validateUpdateReview,
  validateGetReviewsForModerationQuery
};
