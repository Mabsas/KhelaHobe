
import pool from "../db/pool.js";

// Verify Venue ownership and whether its schedule can be changed.
const verifyVenueForUpdate = async (client, ownerId, venueId) => {
  const result = await client.query(
    `
      SELECT id, status
      FROM venues
      WHERE id = $1
        AND owner_id = $2
      FOR UPDATE
    `,
    [venueId, ownerId]
  );

  if (result.rows.length === 0) {
    const error = new Error(
      "Venue not found or you do not have permission to manage it"
    );
    error.statusCode = 404;
    throw error;
  }

  const editableStatuses = ["DRAFT", "APPROVED", "REJECTED"];

  if (!editableStatuses.includes(result.rows[0].status)) {
    const error = new Error(
      "Operating hours cannot be changed while the Venue is pending approval or suspended"
    );
    error.statusCode = 409;
    throw error;
  }
};


// Add operating hours or replace an existing day's schedule.
const saveOperatingHours = async ({
  ownerId,
  venueId,
  dayOfWeek,
  openingTime,
  closingTime
}) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    await verifyVenueForUpdate(client, ownerId, venueId);

    const result = await client.query(
      `
        INSERT INTO operating_hours (
          venue_id,
          day_of_week,
          opening_time,
          closing_time
        )
        VALUES ($1, $2, $3, $4)
        ON CONFLICT (venue_id, day_of_week)
        DO UPDATE SET
          opening_time = EXCLUDED.opening_time,
          closing_time = EXCLUDED.closing_time
        RETURNING *
      `,
      [venueId, dayOfWeek, openingTime, closingTime]
    );

    await client.query("COMMIT");

    return result.rows[0];

  } catch (error) {
    await client.query("ROLLBACK");
    throw error;

  } finally {
    client.release();
  }
};


// Retrieve all operating hours for an Owner's Venue.
const getOperatingHours = async ({ ownerId, venueId }) => {
  const venueResult = await pool.query(
    `
      SELECT id
      FROM venues
      WHERE id = $1
        AND owner_id = $2
    `,
    [venueId, ownerId]
  );

  if (venueResult.rows.length === 0) {
    const error = new Error(
      "Venue not found or you do not have permission to view it"
    );
    error.statusCode = 404;
    throw error;
  }

  const result = await pool.query(
    `
      SELECT
        id,
        venue_id,
        day_of_week,
        opening_time,
        closing_time
      FROM operating_hours
      WHERE venue_id = $1
      ORDER BY day_of_week ASC
    `,
    [venueId]
  );

  return result.rows;
};


// Retrieve operating hours for one specific day.
const getOperatingHoursByDay = async ({
  ownerId,
  venueId,
  dayOfWeek
}) => {
  const result = await pool.query(
    `
      SELECT
        oh.id,
        oh.venue_id,
        oh.day_of_week,
        oh.opening_time,
        oh.closing_time
      FROM operating_hours oh
      INNER JOIN venues v
        ON v.id = oh.venue_id
      WHERE v.id = $1
        AND v.owner_id = $2
        AND oh.day_of_week = $3
    `,
    [venueId, ownerId, dayOfWeek]
  );

  if (result.rows.length === 0) {
    const error = new Error(
      "Venue or operating hours for this day were not found"
    );
    error.statusCode = 404;
    throw error;
  }

  return result.rows[0];
};


// Delete operating hours for one day.
const deleteOperatingHours = async ({
  ownerId,
  venueId,
  dayOfWeek
}) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    await verifyVenueForUpdate(client, ownerId, venueId);

    const result = await client.query(
      `
        DELETE FROM operating_hours
        WHERE venue_id = $1
          AND day_of_week = $2
        RETURNING *
      `,
      [venueId, dayOfWeek]
    );

    if (result.rows.length === 0) {
      const error = new Error(
        "Operating hours for this day were not found"
      );
      error.statusCode = 404;
      throw error;
    }

    await client.query("COMMIT");

    return result.rows[0];

  } catch (error) {
    await client.query("ROLLBACK");
    throw error;

  } finally {
    client.release();
  }
};


export {
  saveOperatingHours,
  getOperatingHours,
  getOperatingHoursByDay,
  deleteOperatingHours
};
