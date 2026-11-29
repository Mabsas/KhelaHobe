
import pool from "../db/pool.js";

const createError = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

export const cancelCustomerBooking = async ({ userId, bookingId }) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // Find the booking belonging to this customer and lock its row.
    const bookingResult = await client.query(
      `
        SELECT
          id,
          user_id,
          status,
          payment_status
        FROM bookings
        WHERE id = $1
          AND user_id = $2
        FOR UPDATE
      `,
      [bookingId, userId]
    );

    if (bookingResult.rows.length === 0) {
      throw createError("Booking not found", 404);
    }

    const booking = bookingResult.rows[0];

    // Customers can cancel only pending bookings.
    if (booking.status !== "PENDING") {
      throw createError(
        "Only pending bookings can be cancelled",
        409
      );
    }

    // Change booking status only.
    // Payment status remains unchanged.
    const updateResult = await client.query(
      `
        UPDATE bookings
        SET status = 'CANCELLED'
        WHERE id = $1
        RETURNING
          id,
          status,
          payment_status AS "paymentStatus"
      `,
      [bookingId]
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
