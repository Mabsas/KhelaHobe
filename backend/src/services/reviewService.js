
import pool from "../db/pool.js";

const createError = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

// Create a review for a Venue.
export const createReview = async ({
  userId,
  venueId,
  rating,
  comment
}) => {
  // Find a completed booking belonging to this customer at this Venue.
  const bookingResult = await pool.query(
    `
      SELECT b.id
      FROM bookings b
      JOIN resources r ON r.id = b.resource_id
      WHERE b.user_id = $1
        AND r.venue_id = $2
        AND b.status = 'COMPLETED'
      ORDER BY b.end_time DESC
      LIMIT 1
    `,
    [userId, venueId]
  );

  if (bookingResult.rows.length === 0) {
    throw createError(
      "You can review only Venues where you have a completed booking",
      403
    );
  }

  const bookingId = bookingResult.rows[0].id;

  const normalizedComment =
    typeof comment === "string" && comment.trim().length > 0
      ? comment.trim()
      : null;

  const result = await pool.query(
    `
      INSERT INTO reviews (
        booking_id,
        user_id,
        venue_id,
        rating,
        comment
      )
      VALUES ($1, $2, $3, $4, $5)
      RETURNING
        id,
        booking_id AS "bookingId",
        user_id AS "userId",
        venue_id AS "venueId",
        rating,
        comment,
        status,
        created_at AS "createdAt",
        updated_at AS "updatedAt"
    `,
    [bookingId, userId, venueId, rating, normalizedComment]
  );

  return result.rows[0];
};

// Get all publicly visible reviews for a Venue.
export const getVenueReviews = async ({ venueId }) => {
  const venueResult = await pool.query(
    `
      SELECT id
      FROM venues
      WHERE id = $1
    `,
    [venueId]
  );

  if (venueResult.rows.length === 0) {
    throw createError("Venue not found", 404);
  }

  const summaryResult = await pool.query(
    `
      SELECT
        COALESCE(ROUND(AVG(rating), 1), 0) AS "averageRating",
        COUNT(*) AS "totalReviews"
      FROM reviews
      WHERE venue_id = $1
        AND status = 'VISIBLE'
    `,
    [venueId]
  );

  const reviewsResult = await pool.query(
    `
      SELECT
        r.id,
        r.booking_id AS "bookingId",
        r.user_id AS "userId",
        u.name AS "customerName",
        r.venue_id AS "venueId",
        r.rating,
        r.comment,
        r.created_at AS "createdAt",
        r.updated_at AS "updatedAt"
      FROM reviews r
      JOIN users u ON u.id = r.user_id
      WHERE r.venue_id = $1
        AND r.status = 'VISIBLE'
      ORDER BY r.created_at DESC
    `,
    [venueId]
  );

  return {
    summary: summaryResult.rows[0],
    reviews: reviewsResult.rows
  };
};

// Get one customer's review for a Venue.
export const getCustomerReview = async ({
  userId,
  venueId
}) => {
  const result = await pool.query(
    `
      SELECT
        id,
        booking_id AS "bookingId",
        user_id AS "userId",
        venue_id AS "venueId",
        rating,
        comment,
        status,
        created_at AS "createdAt",
        updated_at AS "updatedAt"
      FROM reviews
      WHERE user_id = $1
        AND venue_id = $2
    `,
    [userId, venueId]
  );

  if (result.rows.length === 0) {
    throw createError("Review not found", 404);
  }

  return result.rows[0];
};

// Update a customer's own review.
export const updateCustomerReview = async ({
  userId,
  reviewId,
  rating,
  comment
}) => {
  const hasRating = rating !== undefined;
  const hasComment = comment !== undefined;

  const normalizedComment =
    typeof comment === "string" && comment.trim().length > 0
      ? comment.trim()
      : null;

  const result = await pool.query(
    `
      UPDATE reviews
      SET
        rating = CASE WHEN $3 THEN $4 ELSE rating END,
        comment = CASE WHEN $5 THEN $6 ELSE comment END,
        updated_at = CURRENT_TIMESTAMP
      WHERE id = $1
        AND user_id = $2
      RETURNING
        id,
        booking_id AS "bookingId",
        user_id AS "userId",
        venue_id AS "venueId",
        rating,
        comment,
        status,
        created_at AS "createdAt",
        updated_at AS "updatedAt"
    `,
    [
      reviewId,
      userId,
      hasRating,
      rating ?? null,
      hasComment,
      normalizedComment
    ]
  );

  if (result.rows.length === 0) {
    throw createError("Review not found", 404);
  }

  return result.rows[0];
};

// Delete a customer's own review.
export const deleteCustomerReview = async ({
  userId,
  reviewId
}) => {
  const result = await pool.query(
    `
      DELETE FROM reviews
      WHERE id = $1
        AND user_id = $2
      RETURNING id
    `,
    [reviewId, userId]
  );

  if (result.rows.length === 0) {
    throw createError("Review not found", 404);
  }

  return result.rows[0];
};

// Get paginated reviews for Super Admin moderation, including hidden reviews.
export const getReviewsForModeration = async ({
  page,
  limit,
  status,
  search,
  rating,
  sortBy,
  sortOrder
}) => {
  const conditions = [];
  const values = [];

  const addCondition = (sql, value) => {
    values.push(value);
    conditions.push(sql.replace("?", `$${values.length}`));
  };

  if (status !== "ALL") {
    addCondition("r.status = ?", status);
  }

  if (rating !== undefined) {
    addCondition("r.rating = ?", rating);
  }

  if (search) {
    values.push(`%${search}%`);
    const placeholder = `$${values.length}`;
    conditions.push(`(
      u.name ILIKE ${placeholder}
      OR u.email ILIKE ${placeholder}
      OR v.name ILIKE ${placeholder}
    )`);
  }

  const whereClause = conditions.length
    ? `WHERE ${conditions.join(" AND ")}`
    : "";

  const countResult = await pool.query(
    `
      SELECT COUNT(*) AS "totalReviews"
      FROM reviews r
      JOIN users u ON u.id = r.user_id
      JOIN venues v ON v.id = r.venue_id
      ${whereClause}
    `,
    values
  );

  const sortColumn = sortBy === "rating" ? "r.rating" : "r.created_at";
  const offset = (page - 1) * limit;
  const dataValues = [...values, limit, offset];

  const result = await pool.query(
    `
      SELECT
        r.id,
        r.booking_id AS "bookingId",
        r.user_id AS "userId",
        u.name AS "reviewerName",
        u.email AS "reviewerEmail",
        r.venue_id AS "venueId",
        v.name AS "venueName",
        r.rating,
        r.comment,
        r.status,
        r.created_at AS "createdAt",
        r.updated_at AS "updatedAt"
      FROM reviews r
      JOIN users u ON u.id = r.user_id
      JOIN venues v ON v.id = r.venue_id
      ${whereClause}
      ORDER BY ${sortColumn} ${sortOrder}, r.id DESC
      LIMIT $${values.length + 1}
      OFFSET $${values.length + 2}
    `,
    dataValues
  );

  const totalReviews = Number(countResult.rows[0].totalReviews);

  return {
    reviews: result.rows,
    pagination: {
      page,
      limit,
      totalReviews,
      totalPages: Math.ceil(totalReviews / limit)
    }
  };
};

// Hide or restore a review.
export const updateReviewModerationStatus = async ({
  reviewId,
  status
}) => {
  if (!["VISIBLE", "HIDDEN"].includes(status)) {
    throw createError(
      "Review status must be VISIBLE or HIDDEN",
      400
    );
  }

  const result = await pool.query(
    `
      UPDATE reviews
      SET
        status = $2,
        updated_at = CURRENT_TIMESTAMP
      WHERE id = $1
      RETURNING
        id,
        venue_id AS "venueId",
        status,
        updated_at AS "updatedAt"
    `,
    [reviewId, status]
  );

  if (result.rows.length === 0) {
    throw createError("Review not found", 404);
  }

  return result.rows[0];
};

export const deleteReviewByAdmin = async ({ reviewId }) => {
  const result = await pool.query(
    `
      DELETE FROM reviews
      WHERE id = $1
      RETURNING id
    `,
    [reviewId]
  );

  if (result.rows.length === 0) {
    throw createError("Review not found", 404);
  }

  return result.rows[0];
};
