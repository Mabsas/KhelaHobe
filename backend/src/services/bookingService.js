
import pool from "../db/pool.js";

const TIME_ZONE = "Asia/Dhaka";
const BOOKING_INTERVAL_MINUTES = 15;
const MINIMUM_BOOKING_DURATION_MINUTES = 60;
const DURATION_INCREMENT_MINUTES = 30;
const ADVANCE_PAYMENT_PERCENTAGE = 50;

const createError = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

// Get Bangladesh's weekday as a number.
// Monday = 1, Tuesday = 2, ..., Sunday = 7.
const getBangladeshDayOfWeek = (date) => {
  const weekday = new Intl.DateTimeFormat("en-US", {
    timeZone: TIME_ZONE,
    weekday: "long"
  }).format(date);

  const weekdays = {
    Monday: 1,
    Tuesday: 2,
    Wednesday: 3,
    Thursday: 4,
    Friday: 5,
    Saturday: 6,
    Sunday: 7
  };

  return weekdays[weekday];
};

// Get a time's hour and minute in Bangladesh.
const getBangladeshTimeInMinutes = (date) => {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: TIME_ZONE,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23"
  }).formatToParts(date);

  const hours = Number(
    parts.find((part) => part.type === "hour").value
  );

  const minutes = Number(
    parts.find((part) => part.type === "minute").value
  );

  return hours * 60 + minutes;
};

// Get a date's calendar date in Bangladesh.
const getBangladeshDate = (date) => {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).formatToParts(date);

  const year = parts.find((part) => part.type === "year").value;
  const month = parts.find((part) => part.type === "month").value;
  const day = parts.find((part) => part.type === "day").value;

  return `${year}-${month}-${day}`;
};

// Convert a PostgreSQL TIME value into minutes after midnight.
const timeToMinutes = (time) => {
  const [hours, minutes] = String(time)
    .split(":")
    .map(Number);

  return hours * 60 + minutes;
};

const createBooking = async ({
  userId,
  resourceId,
  startTime,
  durationMinutes,
  paymentMethod,
  transactionId
}) => {
  const parsedResourceId = Number(resourceId);
  const parsedDuration = Number(durationMinutes);

  if (
    !Number.isInteger(parsedResourceId) ||
    parsedResourceId <= 0
  ) {
    throw createError("Invalid Resource ID", 400);
  }

  // Validate booking duration independently of the validator.
  if (
    !Number.isInteger(parsedDuration) ||
    parsedDuration < MINIMUM_BOOKING_DURATION_MINUTES ||
    parsedDuration % DURATION_INCREMENT_MINUTES !== 0
  ) {
    throw createError(
      "Booking duration must be at least 60 minutes and increase in 30-minute increments",
      400
    );
  }

  // Validate payment information.
  if (
    typeof paymentMethod !== "string" ||
    !paymentMethod.trim() ||
    paymentMethod.trim().length > 30
  ) {
    throw createError("Valid payment method is required", 400);
  }

  if (
    typeof transactionId !== "string" ||
    !transactionId.trim() ||
    transactionId.trim().length > 150
  ) {
    throw createError("Valid transaction ID is required", 400);
  }

  const parsedPaymentMethod = paymentMethod.trim();
  const parsedTransactionId = transactionId.trim();

  const bookingStart = new Date(startTime);

  if (
    typeof startTime !== "string" ||
    Number.isNaN(bookingStart.getTime())
  ) {
    throw createError("Invalid booking start time", 400);
  }

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // 1. Find the Resource and its parent Venue.
    const resourceResult = await client.query(
      `
        SELECT
          r.id,
          r.name,
          r.base_price,
          r.status AS resource_status,
          r.advance_booking_days,
          v.id AS venue_id,
          v.name AS venue_name,
          v.owner_id,
          v.status AS venue_status
        FROM resources r
        JOIN venues v
          ON v.id = r.venue_id
        WHERE r.id = $1
      `,
      [parsedResourceId]
    );

    if (resourceResult.rows.length === 0) {
      throw createError("Resource not found", 404);
    }

    const resource = resourceResult.rows[0];

    // 2. Check whether the Venue is approved.
    if (resource.venue_status !== "APPROVED") {
      throw createError(
        "This Resource is not available for booking",
        404
      );
    }

    // 3. Check whether the Resource is active.
    if (resource.resource_status !== "ACTIVE") {
      throw createError(
        "This Resource is currently inactive",
        409
      );
    }

    // 4. Calculate the booking's end time.
    const bookingEnd = new Date(
      bookingStart.getTime() + parsedDuration * 60 * 1000
    );

    // 5. Make sure the booking is in the future.
    const now = new Date();

    if (bookingStart <= now) {
      throw createError(
        "Booking start time must be in the future",
        400
      );
    }

    // 6. Check the Resource's advance booking limit.
    const advanceBookingLimit = new Date(
      now.getTime() +
        Number(resource.advance_booking_days) *
          24 * 60 * 60 * 1000
    );

    if (bookingEnd > advanceBookingLimit) {
      throw createError(
        "Booking exceeds the Resource's advance booking limit",
        400
      );
    }

    // 7. Make sure the booking stays within the same
    // Bangladesh calendar date.
    if (
      getBangladeshDate(bookingStart) !==
      getBangladeshDate(bookingEnd)
    ) {
      throw createError(
        "Bookings cannot extend beyond the Venue's closing day",
        400
      );
    }

    // 8. Find the Venue's operating hours for that weekday.
    const dayOfWeek = getBangladeshDayOfWeek(bookingStart);

    const operatingHoursResult = await client.query(
      `
        SELECT opening_time, closing_time
        FROM operating_hours
        WHERE venue_id = $1
          AND day_of_week = $2
      `,
      [resource.venue_id, dayOfWeek]
    );

    if (operatingHoursResult.rows.length === 0) {
      throw createError(
        "The Venue is closed on the selected day",
        409
      );
    }

    const operatingHours = operatingHoursResult.rows[0];

    const openingMinutes = timeToMinutes(
      operatingHours.opening_time
    );

    const closingMinutes = timeToMinutes(
      operatingHours.closing_time
    );

    const bookingStartMinutes =
      getBangladeshTimeInMinutes(bookingStart);

    const bookingEndMinutes =
      getBangladeshTimeInMinutes(bookingEnd);

    // 9. Check that the booking starts within operating hours.
    if (
      bookingStartMinutes < openingMinutes ||
      bookingStartMinutes >= closingMinutes
    ) {
      throw createError(
        "Booking must start within the Venue's operating hours",
        400
      );
    }

    // 10. Check that the complete booking fits within
    // the Venue's operating hours.
    if (bookingEndMinutes > closingMinutes) {
      throw createError(
        "Booking must finish before the Venue closes",
        400
      );
    }

    // 11. Make sure the start time follows the 15-minute
    // interval used by this Venue's availability schedule.
    if (
      (bookingStartMinutes - openingMinutes) %
        BOOKING_INTERVAL_MINUTES !== 0
    ) {
      throw createError(
        "Booking start time must follow the available 15-minute intervals",
        400
      );
    }

    // 12. Check for overlapping Venue-wide or
    // Resource-specific blocked periods.
    const blockedSlotResult = await client.query(
      `
        SELECT id, reason
        FROM blocked_slots
        WHERE venue_id = $1
          AND (
            resource_id IS NULL
            OR resource_id = $2
          )
          AND start_time < $4
          AND end_time > $3
        LIMIT 1
      `,
      [
        resource.venue_id,
        parsedResourceId,
        startTime,
        bookingEnd.toISOString()
      ]
    );

    if (blockedSlotResult.rows.length > 0) {
      const reason = blockedSlotResult.rows[0].reason;

      throw createError(
        reason
          ? `This time is blocked: ${reason}`
          : "This time is blocked and cannot be booked",
        409
      );
    }

    // 13. Check for existing overlapping bookings.
    // PENDING bookings also reserve their selected slots.
    const existingBookingResult = await client.query(
      `
        SELECT id
        FROM bookings
        WHERE resource_id = $1
          AND status IN ('PENDING', 'CONFIRMED', 'COMPLETED')
          AND start_time < $3
          AND end_time > $2
        LIMIT 1
      `,
      [
        parsedResourceId,
        startTime,
        bookingEnd.toISOString()
      ]
    );

    if (existingBookingResult.rows.length > 0) {
      throw createError(
        "This Resource is already booked during the selected time",
        409
      );
    }

    // 14. Calculate the total price and 50% advance payment.
    const priceResult = await client.query(
      `
        SELECT
          ROUND(
            $1::numeric * $2::numeric / 60,
            2
          ) AS total_price,

          ROUND(
            ROUND(
              $1::numeric * $2::numeric / 60,
              2
            ) * $3::numeric / 100,
            2
          ) AS advance_amount
      `,
      [
        resource.base_price,
        parsedDuration,
        ADVANCE_PAYMENT_PERCENTAGE
      ]
    );

    const totalPrice = priceResult.rows[0].total_price;
    const advanceAmount = priceResult.rows[0].advance_amount;

    // 15. Create a pending booking with submitted payment details.
    const bookingResult = await client.query(
      `
        INSERT INTO bookings (
          user_id,
          resource_id,
          start_time,
          end_time,
          total_price,
          advance_amount,
          payment_method,
          transaction_id,
          payment_status,
          status
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'PENDING', 'PENDING')
        RETURNING
          id,
          resource_id AS "resourceId",
          start_time AS "startTime",
          end_time AS "endTime",
          total_price AS "totalPrice",
          advance_amount AS "advanceAmount",
          payment_method AS "paymentMethod",
          transaction_id AS "transactionId",
          payment_status AS "paymentStatus",
          status,
          created_at AS "createdAt"
      `,
      [
        userId,
        parsedResourceId,
        startTime,
        bookingEnd.toISOString(),
        totalPrice,
        advanceAmount,
        parsedPaymentMethod,
        parsedTransactionId
      ]
    );

    await client.query(
      `INSERT INTO notifications (user_id, type, title, message, related_entity_type, related_entity_id)
       VALUES ($1, 'NEW_BOOKING', 'New booking received',
         'A customer submitted a booking for ' || $2 || ' at ' || $3 || '. Review the payment details.',
         'BOOKING', $4)` ,
      [resource.owner_id, resource.name, resource.venue_name, bookingResult.rows[0].id]
    );

    await client.query("COMMIT");

    return {
      ...bookingResult.rows[0],
      resourceName: resource.name
    };
  } catch (error) {
    await client.query("ROLLBACK");

    // PostgreSQL error 23P01 means an exclusion constraint
    // prevented overlapping bookings.
    if (error.code === "23P01") {
      throw createError(
        "This Resource has just been booked by someone else. Please choose another time",
        409
      );
    }

    throw error;
  } finally {
    client.release();
  }
};

export {
  createBooking
};
