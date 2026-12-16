
import pool from "../db/pool.js";
import { deleteImage } from "../utils/cloudinaryImage.js";

const createVenue = async ({
  ownerId,
  activityIds,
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

    // 1. Normalize and verify all selected official Activities.
    const selectedActivityIds = [...new Set(
      (Array.isArray(activityIds) ? activityIds : activityId != null ? [activityId] : [])
        .map(Number)
    )];

    if (selectedActivityIds.some((id) => !Number.isInteger(id) || id <= 0)) {
      const error = new Error("Activity IDs must be positive integers");
      error.statusCode = 400;
      throw error;
    }

    if (selectedActivityIds.length > 0) {
      const activityResult = await client.query(
        `SELECT id FROM activities WHERE id = ANY($1::bigint[])`,
        [selectedActivityIds]
      );

      if (activityResult.rows.length !== selectedActivityIds.length) {
        const error = new Error("One or more Activities were not found");
        error.statusCode = 404;
        throw error;
      }
    }

    if (selectedActivityIds.length === 0 && activityRequestId == null) {
      const error = new Error("Select at least one Activity or submit an Activity request");
      error.statusCode = 400;
      throw error;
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
        selectedActivityIds[0] ?? null,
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

    if (selectedActivityIds.length > 0) {
      await client.query(
        `INSERT INTO venue_activities (venue_id, activity_id)
         SELECT $1, unnest($2::bigint[])
         ON CONFLICT DO NOTHING`,
        [result.rows[0].id, selectedActivityIds]
      );
    }

    await client.query("COMMIT");

    return {
      ...result.rows[0],
      activity_ids: selectedActivityIds
    };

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
        v.id,
        v.owner_id,
        v.activity_id,
        v.activity_request_id,
        v.area_id,
        v.area_request_id,
        COALESCE(activity_data.activities, '[]'::json) AS activities,
        COALESCE(activity_data.activity_ids, ARRAY[]::bigint[]) AS activity_ids,
        v.name,
        v.description,
        v.full_address,
        v.phone,
        v.slot_duration_minutes,
        v.status,
        v.created_at,
        v.updated_at
      FROM venues v
      LEFT JOIN LATERAL (
        SELECT
          json_agg(json_build_object('id', a.id, 'name', a.name) ORDER BY a.name) AS activities,
          array_agg(a.id ORDER BY a.name) AS activity_ids
        FROM venue_activities va
        JOIN activities a ON a.id = va.activity_id
        WHERE va.venue_id = v.id
      ) activity_data ON TRUE
      WHERE v.owner_id = $1
      ORDER BY v.created_at DESC
    `,
    [ownerId]
  );

  return result.rows;
};


const getOwnerVenueById = async (ownerId, venueId) => {
  const result = await pool.query(
    `
      SELECT
        v.id,
        v.owner_id,
        v.activity_id,
        v.activity_request_id,
        v.area_id,
        v.area_request_id,
        COALESCE(activity_data.activities, '[]'::json) AS activities,
        COALESCE(activity_data.activity_ids, ARRAY[]::bigint[]) AS activity_ids,
        a.district_id,
        d.division_id,
        v.name,
        v.description,
        v.full_address,
        v.phone,
        v.slot_duration_minutes,
        v.status,
        v.created_at,
        v.updated_at
      FROM venues v
      LEFT JOIN LATERAL (
        SELECT
          json_agg(json_build_object('id', act.id, 'name', act.name) ORDER BY act.name) AS activities,
          array_agg(act.id ORDER BY act.name) AS activity_ids
        FROM venue_activities va
        JOIN activities act ON act.id = va.activity_id
        WHERE va.venue_id = v.id
      ) activity_data ON TRUE
      LEFT JOIN areas a
        ON a.id = v.area_id
      LEFT JOIN districts d
        ON d.id = a.district_id
      WHERE v.id = $1
        AND v.owner_id = $2
    `,
    [venueId, ownerId]
  );

  if (result.rows.length === 0) {
    const error = new Error(
      "Venue not found or you do not have permission to access it"
    );
    error.statusCode = 404;
    throw error;
  }

  return result.rows[0];
};



const updateOwnerVenue = async (ownerId, venueId, updates) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // 1. Check that the Venue belongs to this Owner.
    const existingVenue = await client.query(
      `
        SELECT id
        FROM venues
        WHERE id = $1
          AND owner_id = $2
      `,
      [venueId, ownerId]
    );

    if (existingVenue.rows.length === 0) {
      const error = new Error(
        "Venue not found or you do not have permission to access it"
      );
      error.statusCode = 404;
      throw error;
    }

    // 2. Verify all replacement Activity references, if provided.
    const hasActivityUpdate =
      updates.activityIds !== undefined || updates.activityId !== undefined;
    const replacementActivityIds = hasActivityUpdate
      ? [...new Set((updates.activityIds ?? [updates.activityId]).map(Number))]
      : null;

    if (hasActivityUpdate) {
      if (!replacementActivityIds.length ||
          replacementActivityIds.some((id) => !Number.isInteger(id) || id <= 0)) {
        const error = new Error("Select one or more valid Activities");
        error.statusCode = 400;
        throw error;
      }

      const activityResult = await client.query(
        `SELECT id FROM activities WHERE id = ANY($1::bigint[])`,
        [replacementActivityIds]
      );

      if (activityResult.rows.length !== replacementActivityIds.length) {
        const error = new Error("One or more Activities were not found");
        error.statusCode = 404;
        throw error;
      }

      const allocatedResourceResult = await client.query(
        `
          SELECT r.id, r.name, a.name AS activity_name
          FROM resources r
          LEFT JOIN activities a ON a.id = r.activity_id
          WHERE r.venue_id = $1
            AND r.activity_id IS NOT NULL
            AND NOT (r.activity_id = ANY($2::bigint[]))
          LIMIT 1
        `,
        [venueId, replacementActivityIds]
      );

      if (allocatedResourceResult.rows.length > 0) {
        const resource = allocatedResourceResult.rows[0];
        const error = new Error(
          `Cannot remove "${resource.activity_name}" because resource "${resource.name}" is allocated to it. Reassign that resource first.`
        );
        error.statusCode = 409;
        throw error;
      }
    }

    // 3. Verify the new Activity request, if provided.
    if (updates.activityRequestId !== undefined) {
      const requestResult = await client.query(
        `
          SELECT id, status
          FROM activity_requests
          WHERE id = $1
            AND requested_by = $2
          FOR UPDATE
        `,
        [updates.activityRequestId, ownerId]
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

    // 4. Verify the new official Area, if provided.
    if (updates.areaId !== undefined) {
      const areaResult = await client.query(
        `
          SELECT id
          FROM areas
          WHERE id = $1
        `,
        [updates.areaId]
      );

      if (areaResult.rows.length === 0) {
        const error = new Error("Area not found");
        error.statusCode = 404;
        throw error;
      }
    }

    // 5. Verify the new Area request, if provided.
    if (updates.areaRequestId !== undefined) {
      const requestResult = await client.query(
        `
          SELECT id, status
          FROM area_requests
          WHERE id = $1
            AND requested_by = $2
          FOR UPDATE
        `,
        [updates.areaRequestId, ownerId]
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

    // 6. Lock the Venue and check its current status.
    const venueResult = await client.query(
      `
        SELECT id, status
        FROM venues
        WHERE id = $1
          AND owner_id = $2
        FOR UPDATE
      `,
      [venueId, ownerId]
    );

    const editableStatuses = [
      "DRAFT",
      "APPROVED",
      "REJECTED"
    ];

    const currentStatus = venueResult.rows[0].status;

    if (!editableStatuses.includes(currentStatus)) {
      const error = new Error(
        "This venue cannot be edited in its current status"
      );
      error.statusCode = 409;
      throw error;
    }

    // Pending requests can only be assigned to DRAFT venues.
    if (
      currentStatus !== "DRAFT" &&
      (
        updates.activityRequestId !== undefined ||
        updates.areaRequestId !== undefined
      )
    ) {
      const error = new Error(
        "Pending Activity or Area requests can only be assigned to DRAFT venues"
      );
      error.statusCode = 409;
      throw error;
    }

    // 7. Build the update using only allowed fields.
    const fields = [];
    const values = [];

    const addField = (column, value) => {
      values.push(value);
      fields.push(`${column} = $${values.length}`);
    };

    if (hasActivityUpdate) {
      addField("activity_id", replacementActivityIds[0]);
      if (updates.activityRequestId === undefined) {
        addField("activity_request_id", null);
      }
    }

    if (updates.activityRequestId !== undefined) {
      addField("activity_request_id", updates.activityRequestId);
    }

    if (updates.areaId !== undefined) {
      addField("area_id", updates.areaId);
      addField("area_request_id", null);
    } else if (updates.areaRequestId !== undefined) {
      addField("area_id", null);
      addField("area_request_id", updates.areaRequestId);
    }

    if (updates.name !== undefined) {
      addField("name", updates.name.trim());
    }

    if (updates.description !== undefined) {
      addField(
        "description",
        updates.description === null
          ? null
          : updates.description.trim() || null
      );
    }

    if (updates.fullAddress !== undefined) {
      addField("full_address", updates.fullAddress.trim());
    }

    if (updates.phone !== undefined) {
      addField(
        "phone",
        updates.phone === null
          ? null
          : updates.phone.trim() || null
      );
    }

    if (updates.slotDurationMinutes !== undefined) {
      addField(
        "slot_duration_minutes",
        Number(updates.slotDurationMinutes)
      );
    }

    // 8. Save the changes.
    values.push(venueId, ownerId);

    const result = await client.query(
      `
        UPDATE venues
        SET
          ${fields.join(", ")},
          updated_at = NOW()
        WHERE id = $${values.length - 1}
          AND owner_id = $${values.length}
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
      values
    );

    if (hasActivityUpdate) {
      await client.query(
        `DELETE FROM venue_activities WHERE venue_id = $1`,
        [venueId]
      );
      await client.query(
        `INSERT INTO venue_activities (venue_id, activity_id)
         SELECT $1, unnest($2::bigint[])`,
        [venueId, replacementActivityIds]
      );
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


const submitVenueForApproval = async (ownerId, venueId) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // 1. Find and lock the Owner's Venue.
    const venueResult = await client.query(
      `
        SELECT
          id,
          owner_id,
          activity_id,
          activity_request_id,
          area_id,
          area_request_id,
          name,
          full_address,
          slot_duration_minutes,
          status,
          EXISTS (
            SELECT 1 FROM venue_activities va WHERE va.venue_id = venues.id
          ) AS has_activities
        FROM venues
        WHERE id = $1
          AND owner_id = $2
        FOR UPDATE
      `,
      [venueId, ownerId]
    );

    if (venueResult.rows.length === 0) {
      const error = new Error(
        "Venue not found or you do not have permission to access it"
      );
      error.statusCode = 404;
      throw error;
    }

    const venue = venueResult.rows[0];

    // 2. Only DRAFT & REJECTED Venues can be submitted.
    if (!["DRAFT", "REJECTED"].includes(venue.status)) {
      const error = new Error(
        "Only draft or rejected venues can be submitted for approval"
      );
      error.statusCode = 409;
      throw error;
    }

    // 3. Check that official Activity and Area exist.
    if (
      !venue.has_activities ||
      venue.activity_request_id !== null
    ) {
      const error = new Error(
        "Venue must have an approved Activity before submission"
      );
      error.statusCode = 400;
      throw error;
    }

    if (
      venue.area_id === null ||
      venue.area_request_id !== null
    ) {
      const error = new Error(
        "Venue must have an approved Area before submission"
      );
      error.statusCode = 400;
      throw error;
    }

    // 4. Check required text fields.
    if (
      !venue.name?.trim() ||
      !venue.full_address?.trim() ||
      !Number.isInteger(Number(venue.slot_duration_minutes)) ||
      Number(venue.slot_duration_minutes) <= 0
    ) {
      const error = new Error(
        "Venue is missing required information"
      );
      error.statusCode = 400;
      throw error;
    }

    // 5. Change the Venue status.
    const result = await client.query(
      `
       UPDATE venues
       SET
          status = 'PENDING_APPROVAL',
          rejection_reason = NULL,
          updated_at = NOW()
       WHERE id = $1
           AND owner_id = $2
       RETURNING *
      `,
      [venueId, ownerId]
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

const deleteOwnerVenue = async (ownerId, venueId) => {
  const client = await pool.connect();

  let imageStorageKeys = [];

  try {
    await client.query("BEGIN");

    // 1. Find and lock the Owner's Venue.
    const venueResult = await client.query(
      `
        SELECT id, status
        FROM venues
        WHERE id = $1
          AND owner_id = $2
        FOR UPDATE
      `,
      [venueId, ownerId]
    );

    if (venueResult.rows.length === 0) {
      const error = new Error(
        "Venue not found or you do not have permission to delete it"
      );
      error.statusCode = 404;
      throw error;
    }

    const venue = venueResult.rows[0];

    // 2. Prevent deletion while awaiting admin review.
    if (venue.status === "PENDING_APPROVAL") {
      const error = new Error(
        "A venue pending approval cannot be deleted"
      );
      error.statusCode = 409;
      throw error;
    }

    // 3. Check for booking history across all Resources.
    const bookingResult = await client.query(
      `
        SELECT b.id
        FROM bookings b
        INNER JOIN resources r
          ON r.id = b.resource_id
        WHERE r.venue_id = $1
        LIMIT 1
      `,
      [venueId]
    );

    if (bookingResult.rows.length > 0) {
      const error = new Error(
        "This venue cannot be deleted because it has booking history"
      );
      error.statusCode = 409;
      throw error;
    }

    // 4. Check for Venue reviews.
    const reviewResult = await client.query(
      `
        SELECT id
        FROM reviews
        WHERE venue_id = $1
        LIMIT 1
      `,
      [venueId]
    );

    if (reviewResult.rows.length > 0) {
      const error = new Error(
        "This venue cannot be deleted because it has review history"
      );
      error.statusCode = 409;
      throw error;
    }

    // 5. Collect Resource image keys before deleting Resources.
    const imageResult = await client.query(
      `
        SELECT ri.storage_key
        FROM resource_images ri
        INNER JOIN resources r
          ON r.id = ri.resource_id
        WHERE r.venue_id = $1
      `,
      [venueId]
    );

    imageStorageKeys = imageResult.rows.map(
      (image) => image.storage_key
    );

    // 6. Delete Resources.
    // Their dependent records are handled by existing CASCADE rules.
    await client.query(
      `
        DELETE FROM resources
        WHERE venue_id = $1
      `,
      [venueId]
    );

    // 7. Delete the Venue.
    const deletedResult = await client.query(
      `
        DELETE FROM venues
        WHERE id = $1
          AND owner_id = $2
        RETURNING id, name
      `,
      [venueId, ownerId]
    );

    await client.query("COMMIT");

    // 8. Clean up Resource images from Cloudinary.
    for (const storageKey of imageStorageKeys) {
      try {
        await deleteImage(storageKey);
      } catch (cleanupError) {
        console.error(
          `Failed to delete Cloudinary image ${storageKey}:`,
          cleanupError.message
        );
      }
    }

    return deletedResult.rows[0];

  } catch (error) {
    await client.query("ROLLBACK");
    throw error;

  } finally {
    client.release();
  }
};

export {
  createVenue,
  getOwnerVenues,
  getOwnerVenueById,
  updateOwnerVenue,
  submitVenueForApproval,
  deleteOwnerVenue
};