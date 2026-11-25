
import pool from "../db/pool.js";

const createVenue = async ({
  ownerId,
  activityId,
  activityRequestId,
  areaId,
  areaRequestId,
  name,
  description,
  fullAddress,
  phone,
  slotDurationMinutes
}) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // 1. Verify the official Activity, if provided.
    if (activityId !== undefined && activityId !== null) {
      const activityResult = await client.query(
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
    }

    // 2. Verify the Activity request, if provided.
    if (
      activityRequestId !== undefined &&
      activityRequestId !== null
    ) {
      const requestResult = await client.query(
        `
          SELECT id, status
          FROM activity_requests
          WHERE id = $1
            AND requested_by = $2
          FOR UPDATE
        `,
        [activityRequestId, ownerId]
      );

      if (requestResult.rows.length === 0) {
        const error = new Error(
          "Activity request not found or does not belong to you"
        );
        error.statusCode = 404;
        throw error;
      }

      if (requestResult.rows[0].status !== "PENDING") {
        const error = new Error(
          "Activity request is no longer pending"
        );
        error.statusCode = 409;
        throw error;
      }
    }

    // 3. Verify the official Area, if provided.
    if (areaId !== undefined && areaId !== null) {
      const areaResult = await client.query(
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
    }

    // 4. Verify the Area request, if provided.
    if (
      areaRequestId !== undefined &&
      areaRequestId !== null
    ) {
      const requestResult = await client.query(
        `
          SELECT id, status
          FROM area_requests
          WHERE id = $1
            AND requested_by = $2
          FOR UPDATE
        `,
        [areaRequestId, ownerId]
      );

      if (requestResult.rows.length === 0) {
        const error = new Error(
          "Area request not found or does not belong to you"
        );
        error.statusCode = 404;
        throw error;
      }

      if (requestResult.rows[0].status !== "PENDING") {
        const error = new Error(
          "Area request is no longer pending"
        );
        error.statusCode = 409;
        throw error;
      }
    }

    // 5. Create the Venue as a private DRAFT.
    const result = await client.query(
      `
        INSERT INTO venues (
          owner_id,
          activity_id,
          activity_request_id,
          area_id,
          area_request_id,
          name,
          description,
          full_address,
          phone,
          slot_duration_minutes,
          status
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, 'DRAFT')
        RETURNING
          id,
          owner_id,
          activity_id,
          activity_request_id,
          area_id,
          area_request_id,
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
        activityId ?? null,
        activityRequestId ?? null,
        areaId ?? null,
        areaRequestId ?? null,
        name.trim(),
        description?.trim() || null,
        fullAddress.trim(),
        phone?.trim() || null,
        Number(slotDurationMinutes)
      ]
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


const getOwnerVenues = async (ownerId) => {
  const result = await pool.query(
    `
      SELECT
        id,
        owner_id,
        activity_id,
        activity_request_id,
        area_id,
        area_request_id,
        name,
        description,
        full_address,
        phone,
        slot_duration_minutes,
        status,
        created_at,
        updated_at
      FROM venues
      WHERE owner_id = $1
      ORDER BY created_at DESC
    `,
    [ownerId]
  );

  return result.rows;
};

export {
  createVenue,
  getOwnerVenues
};
