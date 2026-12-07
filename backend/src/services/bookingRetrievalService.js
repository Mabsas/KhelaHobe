
import pool from "../db/pool.js";

const createError = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

// Get all bookings belonging to a customer.
const getCustomerBookings = async ({
  userId,
  status,
  period
}) => {
  const conditions = ["b.user_id = $1"];
  const values = [userId];

  // Optional status filter.
  if (status) {
    values.push(status);
    conditions.push(`b.status = $${values.length}`);
  }

  // Optional upcoming/past filter.
  if (period === "upcoming") {
    conditions.push("b.start_time >= NOW()");
  } else if (period === "past") {
    conditions.push("b.start_time < NOW()");
  }

  const result = await pool.query(
    `
      SELECT
        b.id,
        b.resource_id AS "resourceId",
        r.name AS "resourceName",
        v.id AS "venueId",
        v.name AS "venueName",
        b.start_time AS "startTime",
        b.end_time AS "endTime",
        b.total_price AS "totalPrice",
        b.advance_amount AS "advanceAmount",
        b.payment_method AS "paymentMethod",
        b.transaction_id AS "transactionId",
        b.payment_status AS "paymentStatus",
        b.status,
        b.created_at AS "createdAt"
      FROM bookings b
      JOIN resources r
        ON r.id = b.resource_id
      JOIN venues v
      ON v.id = r.venue_id
      WHERE ${conditions.join(" AND ")}
      ORDER BY b.start_time DESC
    `,
    values
  );

  return result.rows;
};

// Get one specific booking belonging to a customer.
const getCustomerBookingById = async ({
  userId,
  bookingId
}) => {
  const result = await pool.query(
    `
      SELECT
        b.id,
        b.resource_id AS "resourceId",
        r.name AS "resourceName",
        b.start_time AS "startTime",
        b.end_time AS "endTime",
        b.total_price AS "totalPrice",
        b.advance_amount AS "advanceAmount",
        b.payment_method AS "paymentMethod",
        b.transaction_id AS "transactionId",
        b.payment_status AS "paymentStatus",
        b.status,
        b.created_at AS "createdAt"
      FROM bookings b
      JOIN resources r
        ON r.id = b.resource_id
      WHERE b.id = $1
        AND b.user_id = $2
    `,
    [bookingId, userId]
  );

  if (result.rows.length === 0) {
    throw createError("Booking not found", 404);
  }

  return result.rows[0];
};

export {
  getCustomerBookings,
  getCustomerBookingById
};
