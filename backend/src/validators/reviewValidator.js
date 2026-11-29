
const validateReviewId = (reviewId) => {
  const errors = [];

  const id = Number(reviewId);

  if (
    !Number.isInteger(id) ||
    id <= 0
  ) {
    errors.push("Review ID must be a positive integer");
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};

const validateVenueId = (venueId) => {
  const errors = [];

  const id = Number(venueId);

  if (
    !Number.isInteger(id) ||
    id <= 0
  ) {
    errors.push("Venue ID must be a positive integer");
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};

const validateRating = (rating, errors) => {
  if (
    !Number.isInteger(rating) ||
    rating < 1 ||
    rating > 5
  ) {
    errors.push("Rating must be an integer between 1 and 5");
  }
};

const validateComment = (comment, errors) => {
  if (comment === undefined || comment === null) {
    return;
  }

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

  return {
    isValid: errors.length === 0,
    errors
  };
};

// Validate an existing review update.
const validateUpdateReview = (data) => {
  const errors = [];

  const hasRating = data.rating !== undefined;
  const hasComment = data.comment !== undefined;

  if (!hasRating && !hasComment) {
    errors.push("At least one field must be provided for update");
  }

  if (hasRating) {
    validateRating(data.rating, errors);
  }

  if (hasComment) {
    validateComment(data.comment, errors);
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};

export {
  validateReviewId,
  validateVenueId,
  validateCreateReview,
  validateUpdateReview
};
