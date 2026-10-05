import pool from "../db/pool.js";

const createVenue = async ({
  ownerId,
  activityId,
  areaId,
  name,
  description,
  fullAddress,
  phone,
  slotDurationMinutes
}) => {
  // 1. Check whether the activity exists
  const activityResult = await pool.query(
    `
      SELECT id
      FROM activities
      WHERE id = $1
    `,
    [activityId]
  );

  if (activityResult.rows.length === 0) {
    const error = new Error("Activity not found");
    error.statusCode = 404;
    throw error;
  }

  // 2. Check whether the area exists
  const areaResult = await pool.query(
    `
      SELECT id
      FROM areas
      WHERE id = $1
    `,
    [areaId]
  );

  if (areaResult.rows.length === 0) {
    const error = new Error("Area not found");
    error.statusCode = 404;
    throw error;
  }

  // 3. Create the venue
  const result = await pool.query(
    `
      INSERT INTO venues (
        owner_id,
        activity_id,
        area_id,
        name,
        description,
        full_address,
        phone,
        slot_duration_minutes
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING
        id,
        owner_id,
        activity_id,
        area_id,
        name,
        description,
        full_address,
        phone,
        slot_duration_minutes,
        status,
        created_at,
        updated_at
    `,
    [
      ownerId,
      activityId,
      areaId,
      name,
      description || null,
      fullAddress,
      phone || null,
      slotDurationMinutes
    ]
  );

  return result.rows[0];
};

export {
  createVenue
};