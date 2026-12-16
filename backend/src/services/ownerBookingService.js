
import pool from "../db/pool.js";

const createError = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

// Get bookings belonging to the authenticated Owner's Venues.

// Get bookings belonging to the authenticated Owner's Venues.
const getOwnerBookings = async ({ ownerId }) => {
  const result = await pool.query(
    `
      SELECT
        b.id,
        u.name AS "customerName",
        b.user_id AS "customerId",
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
      JOIN users u
        ON u.id = b.user_id
      JOIN resources r
        ON r.id = b.resource_id
      JOIN venues v
        ON v.id = r.venue_id
      WHERE v.owner_id = $1
      ORDER BY b.start_time DESC
    `,
    [ownerId]
  );

  return result.rows;
};



// Verify a customer's advance payment.
const verifyBookingPayment = async ({
  ownerId,
  bookingId
}) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // Find the booking and lock it during verification.
    const bookingResult = await client.query(
      `
        SELECT
          b.id,
          b.user_id,
          r.name AS resource_name,
          v.name AS venue_name,
          b.status,
          b.payment_status
        FROM bookings b
        JOIN resources r
          ON r.id = b.resource_id
        JOIN venues v
          ON v.id = r.venue_id
        WHERE b.id = $1
          AND v.owner_id = $2
        FOR UPDATE OF b
      `,
      [bookingId, ownerId]
    );

    if (bookingResult.rows.length === 0) {
      throw createError("Booking not found", 404);
    }

    const booking = bookingResult.rows[0];

    if (
      booking.status !== "PENDING" ||
      booking.payment_status !== "PENDING"
    ) {
      throw createError(
        "Only pending bookings with pending payment can be verified",
        409
      );
    }

    const updateResult = await client.query(
      `
        UPDATE bookings
        SET
          status = 'CONFIRMED',
          payment_status = 'PAID'
        WHERE id = $1
        RETURNING
          id,
          status,
          payment_status AS "paymentStatus"
      `,
      [bookingId]
    );

    await client.query(
      `INSERT INTO notifications (user_id, type, title, message, related_entity_type, related_entity_id)
       VALUES ($1, 'BOOKING_CONFIRMED', 'Booking confirmed',
         'Your booking for ' || $2 || ' at ' || $3 || ' is confirmed. Your 50% advance payment has been verified.',
         'BOOKING', $4)` ,
      [booking.user_id, booking.resource_name, booking.venue_name, bookingId]
    );


    await client.query("COMMIT");

    return updateResult.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};


// Reject a customer's advance payment.
const rejectBookingPayment = async ({
  ownerId,
  bookingId
}) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // Find the booking and lock it during rejection.
    const bookingResult = await client.query(
      `
        SELECT
          b.id,
          b.user_id,
          r.name AS resource_name,
          v.name AS venue_name,
          b.status,
          b.payment_status
        FROM bookings b
        JOIN resources r
          ON r.id = b.resource_id
        JOIN venues v
          ON v.id = r.venue_id
        WHERE b.id = $1
          AND v.owner_id = $2
        FOR UPDATE OF b
      `,
      [bookingId, ownerId]
    );

    if (bookingResult.rows.length === 0) {
      throw createError("Booking not found", 404);
    }

    const booking = bookingResult.rows[0];

    if (
      booking.status !== "PENDING" ||
      booking.payment_status !== "PENDING"
    ) {
      throw createError(
        "Only pending bookings with pending payment can be rejected",
        409
      );
    }

    const updateResult = await client.query(
      `
        UPDATE bookings
        SET
          status = 'REJECTED',
          payment_status = 'REJECTED'
        WHERE id = $1
        RETURNING
          id,
          status,
          payment_status AS "paymentStatus"
      `,
      [bookingId]
    );

    await client.query(
      `INSERT INTO notifications (user_id, type, title, message, related_entity_type, related_entity_id)
       VALUES ($1, 'BOOKING_REJECTED', 'Booking rejected',
         'Your booking for ' || $2 || ' at ' || $3 || ' was rejected because the advance payment could not be verified.',
         'BOOKING', $4)` ,
      [booking.user_id, booking.resource_name, booking.venue_name, bookingId]
    );

    await client.query("COMMIT");

    return updateResult.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};


export {
  getOwnerBookings,
  verifyBookingPayment,
  rejectBookingPayment
};
