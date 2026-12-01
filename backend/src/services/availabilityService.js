
import pool from "../db/pool.js";

const TIME_ZONE = "Asia/Dhaka";
const TIME_ZONE_OFFSET = "+06:00";
const BOOKING_INTERVAL_MINUTES = 15;
const MINIMUM_BOOKING_DURATION_MINUTES = 60;

const createError = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};


// Get today's date according to Bangladesh local time.
const getBangladeshDate = () => {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).format(new Date());
};


// Convert a time such as 09:00:00 into total minutes.
const timeToMinutes = (time) => {
  const [hours, minutes, seconds = 0] = time
    .split(":")
    .map(Number);

  return hours * 60 + minutes + seconds / 60;
};


// Format minutes as HH:MM:SS.
const minutesToTime = (totalMinutes) => {
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  return [
    String(hours).padStart(2, "0"),
    String(minutes).padStart(2, "0"),
    "00"
  ].join(":");
};


// Convert Bangladesh local date and time into an ISO timestamp.
const createBangladeshTimestamp = (date, time) => {
  return `${date}T${time}${TIME_ZONE_OFFSET}`;
};


// Get weekday using Monday = 1 and Sunday = 7.
const getDayOfWeek = (date) => {
  const day = new Date(`${date}T00:00:00Z`).getUTCDay();

  return day === 0 ? 7 : day;
};


// Check whether two time intervals overlap.
const hasOverlap = (slotStart, slotEnd, periodStart, periodEnd) => {
  return (
    new Date(slotStart) < new Date(periodEnd) &&
    new Date(slotEnd) > new Date(periodStart)
  );
};


const getResourceAvailability = async ({
  venueId,
  resourceId,
  date
}) => {

  // 1. Reject past dates.
  const today = getBangladeshDate();

  if (date < today) {
    throw createError(
      "Availability cannot be requested for a past date",
      400
    );
  }


  // 2. Retrieve Venue and Resource information.
  const resourceResult = await pool.query(
    `
      SELECT
        v.id AS venue_id,
        v.status AS venue_status,

        r.id AS resource_id,
        r.name AS resource_name,
        r.status AS resource_status,
        r.advance_booking_days

      FROM venues v

      JOIN resources r
        ON r.venue_id = v.id

      WHERE v.id = $1
        AND r.id = $2
    `,
    [venueId, resourceId]
  );

  if (resourceResult.rows.length === 0) {
    throw createError(
      "Venue or Resource not found",
      404
    );
  }

  const resource = resourceResult.rows[0];


  // 3. Only approved Venues can provide public availability.
  if (resource.venue_status !== "APPROVED") {
    throw createError(
      "Resources under this Venue are not available for booking",
      404
    );
  }


  // 4. Only active Resources can be booked.
  if (resource.resource_status !== "ACTIVE") {
    throw createError(
      "This Resource is not available for booking",
      404
    );
  }


  // 5. Retrieve operating hours for the requested weekday.
  const dayOfWeek = getDayOfWeek(date);

  const operatingHoursResult = await pool.query(
    `
      SELECT
        opening_time,
        closing_time

      FROM operating_hours

      WHERE venue_id = $1
        AND day_of_week = $2
    `,
    [venueId, dayOfWeek]
  );


  // No operating hours means the Venue is closed.
  if (operatingHoursResult.rows.length === 0) {
    return {
      date,
      resourceId: resource.resource_id,
      resourceName: resource.resource_name,
      bookingIntervalMinutes: BOOKING_INTERVAL_MINUTES,
      minimumBookingDurationMinutes: MINIMUM_BOOKING_DURATION_MINUTES,
      advanceBookingDays: resource.advance_booking_days,
      isOpen: false,
      openingTime: null,
      closingTime: null,
      slots: []
    };
  }


  const { opening_time, closing_time } =
    operatingHoursResult.rows[0];


  // 6. Calculate the operating period.
  const openingMinutes = timeToMinutes(opening_time);
  const closingMinutes = timeToMinutes(closing_time);

  const operatingStart = createBangladeshTimestamp(
    date,
    opening_time
  );

  const operatingEnd = createBangladeshTimestamp(
    date,
    closing_time
  );


  // 7. Retrieve Venue-wide and Resource-specific blocks.
  const blockedSlotsResult = await pool.query(
    `
      SELECT
        start_time,
        end_time,
        reason

      FROM blocked_slots

      WHERE venue_id = $1

        AND (
          resource_id IS NULL
          OR resource_id = $2
        )

        AND start_time < $4::timestamptz
        AND end_time > $3::timestamptz

      ORDER BY start_time ASC, id ASC
    `,
    [
      venueId,
      resourceId,
      operatingStart,
      operatingEnd
    ]
  );


  // 8. Retrieve existing bookings.
  const bookingsResult = await pool.query(
    `
      SELECT
        start_time,
        end_time

      FROM bookings

      WHERE resource_id = $1

        AND status IN ('PENDING','CONFIRMED', 'COMPLETED')

        AND start_time < $3::timestamptz
        AND end_time > $2::timestamptz
    `,
    [
      resourceId,
      operatingStart,
      operatingEnd
    ]
  );


  // 9. Calculate the rolling advance-booking limit.
  const now = new Date();

  const advanceBookingLimit = new Date(
    now.getTime() +
    Number(resource.advance_booking_days) * 24 * 60 * 60 * 1000
  );


  // 10. Generate 15-minute starting intervals.
  // Each starting interval must allow at least
  // 60 minutes of booking before Venue closing.
  const slots = [];

  for (
    let currentMinutes = openingMinutes;
    currentMinutes + MINIMUM_BOOKING_DURATION_MINUTES <= closingMinutes;
    currentMinutes += BOOKING_INTERVAL_MINUTES
  ) {

    // This is the 15-minute starting interval shown in availability.
    const intervalEndMinutes =
      currentMinutes + BOOKING_INTERVAL_MINUTES;

    // This is the earliest possible complete booking period.
    const minimumBookingEndMinutes =
      currentMinutes + MINIMUM_BOOKING_DURATION_MINUTES;

    const startTime = createBangladeshTimestamp(
      date,
      minutesToTime(currentMinutes)
    );

    const endTime = createBangladeshTimestamp(
      date,
      minutesToTime(intervalEndMinutes)
    );

    // Used internally to check whether a minimum 60-minute
    // booking can fit from this starting time.
    const minimumBookingEndTime = createBangladeshTimestamp(
      date,
      minutesToTime(minimumBookingEndMinutes)
    );

    const slotStart = new Date(startTime);
    const minimumBookingEnd = new Date(minimumBookingEndTime);

    let available = true;
    let unavailableReason = null;
    let blockReason = null;


    // Reject starting intervals that have already started.
    if (slotStart < now) {
      available = false;
      unavailableReason = "PAST";
    }


    // The minimum 60-minute booking must finish within
    // the advance-booking window.
    else if (minimumBookingEnd > advanceBookingLimit) {
      available = false;
      unavailableReason = "ADVANCE_BOOKING_LIMIT";
    }


    // Check blocks against the complete minimum booking period.
    else {
      const matchingBlock = blockedSlotsResult.rows.find((block) =>
        hasOverlap(
          startTime,
          minimumBookingEndTime,
          block.start_time,
          block.end_time
        )
      );

      if (matchingBlock) {
        available = false;
        unavailableReason = "BLOCKED";
        blockReason = matchingBlock.reason;
      }
    }


    // Check existing bookings against the complete minimum
    // booking period.
    if (available) {
      const isBooked = bookingsResult.rows.some((booking) =>
        hasOverlap(
          startTime,
          minimumBookingEndTime,
          booking.start_time,
          booking.end_time
        )
      );

      if (isBooked) {
        available = false;
        unavailableReason = "BOOKED";
      }
    }


    slots.push({
      startTime,
      endTime,
      available,
      unavailableReason,
      blockReason
    });
  }


  // 11. Return the calculated availability.
  return {
    date,
    resourceId: resource.resource_id,
    resourceName: resource.resource_name,
    bookingIntervalMinutes: BOOKING_INTERVAL_MINUTES,
    minimumBookingDurationMinutes: MINIMUM_BOOKING_DURATION_MINUTES,
    advanceBookingDays: resource.advance_booking_days,
    isOpen: true,
    openingTime: opening_time,
    closingTime: closing_time,
    slots
  };
};


export {
  getResourceAvailability
};
