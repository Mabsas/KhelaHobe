
import pool from "../db/pool.js";
import { deleteImage } from "../utils/cloudinaryImage.js";

const createResource = async ({
  ownerId,
  venueId,
  name,
  activityId,
  description,
  capacity,
  basePrice,
  pricingType,
  advanceBookingDays
}) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // 1. Find the Venue, verify ownership and lock its row.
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
        "Venue not found or you do not have permission to manage it"
      );
      error.statusCode = 404;
      throw error;
    }

    // 2. Only APPROVED Venues can have Resources.
    if (venueResult.rows[0].status !== "APPROVED") {
      const error = new Error(
        "Resources can only be managed under approved Venues"
      );
      error.statusCode = 409;
      throw error;
    }

    // 3. Ensure the Activity is assigned to this Venue.
    const activityResult = await client.query(
      `
        SELECT activity_id
        FROM venue_activities
        WHERE venue_id = $1
          AND activity_id = $2
      `,
      [venueId, activityId]
    );

    if (activityResult.rows.length === 0) {
      const error = new Error("Selected activity is not assigned to this venue");
      error.statusCode = 400;
      throw error;
    }

    // 4. Create the Resource.
    const result = await client.query(
      `
        INSERT INTO resources (
          venue_id,
          activity_id,
          name,
          description,
          capacity,
          base_price,
          pricing_type,
          advance_booking_days,
          status
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'ACTIVE')
        RETURNING
          id,
          venue_id,
          activity_id,
          name,
          description,
          capacity,
          base_price,
          pricing_type,
          advance_booking_days,
          status,
          created_at,
          updated_at
      `,
      [
        venueId,
        activityId,
        name.trim(),
        description?.trim() || null,
        capacity ?? null,
        Number(basePrice),
        pricingType,
        advanceBookingDays ?? 7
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


const getResourcesByVenue = async ({ ownerId, venueId }) => {
  // 1. Verify that the Venue belongs to this Owner.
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

  // 2. Retrieve all Resources belonging to the Venue.
  const result = await pool.query(
    `
      SELECT
        id,
        venue_id,
        activity_id,
        name,
        description,
        capacity,
        base_price,
        pricing_type,
        advance_booking_days,
        status,
        created_at,
        updated_at
      FROM resources
      WHERE venue_id = $1
      ORDER BY id ASC
    `,
    [venueId]
  );

  return result.rows;
};


const getResourceById = async ({
  ownerId,
  venueId,
  resourceId
}) => {
  // 1. Verify Venue ownership.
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

  // 2. Find the Resource under this Venue.
  const result = await pool.query(
    `
      SELECT
        id,
        venue_id,
        activity_id,
        name,
        description,
        capacity,
        base_price,
        pricing_type,
        advance_booking_days,
        status,
        created_at,
        updated_at
      FROM resources
      WHERE id = $1
        AND venue_id = $2
    `,
    [resourceId, venueId]
  );

  if (result.rows.length === 0) {
    const error = new Error("Resource not found in this Venue");
    error.statusCode = 404;
    throw error;
  }

  return result.rows[0];
};


const updateResource = async ({
  ownerId,
  venueId,
  resourceId,
  updates
}) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // 1. Verify Venue ownership and lock its row.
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
        "Venue not found or you do not have permission to manage it"
      );
      error.statusCode = 404;
      throw error;
    }

    // 2. Only APPROVED Venues can have their Resources updated.
    if (venueResult.rows[0].status !== "APPROVED") {
      const error = new Error(
        "Resources can only be managed under approved Venues"
      );
      error.statusCode = 409;
      throw error;
    }

    // 3. Verify that the Resource belongs to this Venue.
    const resourceResult = await client.query(
      `
        SELECT id
        FROM resources
        WHERE id = $1
          AND venue_id = $2
        FOR UPDATE
      `,
      [resourceId, venueId]
    );

    if (resourceResult.rows.length === 0) {
      const error = new Error("Resource not found in this Venue");
      error.statusCode = 404;
      throw error;
    }

    // 4. If changing Activity, ensure it is assigned to this Venue.
    if (updates.activityId !== undefined) {
      const activityResult = await client.query(
        `
          SELECT activity_id
          FROM venue_activities
          WHERE venue_id = $1
            AND activity_id = $2
        `,
        [venueId, updates.activityId]
      );

      if (activityResult.rows.length === 0) {
        const error = new Error("Selected activity is not assigned to this venue");
        error.statusCode = 400;
        throw error;
      }
    }

    // 5. Map API field names to database column names.
    const columnMap = {
      name: "name",
      activityId: "activity_id",
      description: "description",
      capacity: "capacity",
      basePrice: "base_price",
      pricingType: "pricing_type",
      advanceBookingDays: "advance_booking_days"
    };

    const fields = Object.keys(updates).filter(
      (field) => columnMap[field]
    );

    const values = [];
    const setClauses = [];

    fields.forEach((field, index) => {
      let value = updates[field];

      if (field === "name") {
        value = value.trim();
      }

      if (field === "description") {
        value = value?.trim() || null;
      }

      if (field === "basePrice") {
        value = Number(value);
      }

      if (field === "advanceBookingDays") {
        value = Number(value);
      }

      values.push(value);
      setClauses.push(
        `${columnMap[field]} = $${index + 1}`
      );
    });

    // 5. Update the Resource and its timestamp.
    values.push(resourceId);

    const result = await client.query(
      `
        UPDATE resources
        SET
          ${setClauses.join(", ")},
          updated_at = CURRENT_TIMESTAMP
        WHERE id = $${values.length}
        RETURNING
          id,
          venue_id,
          activity_id,
          name,
          description,
          capacity,
          base_price,
          pricing_type,
          advance_booking_days,
          status,
          created_at,
          updated_at
      `,
      values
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


const updateResourceStatus = async ({
  ownerId,
  venueId,
  resourceId,
  status
}) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // 1. Verify Venue ownership and lock its row.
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
        "Venue not found or you do not have permission to manage it"
      );
      error.statusCode = 404;
      throw error;
    }

    // 2. Only APPROVED Venues can have their Resources managed.
    if (venueResult.rows[0].status !== "APPROVED") {
      const error = new Error(
        "Resources can only be managed under approved Venues"
      );
      error.statusCode = 409;
      throw error;
    }

    // 3. Verify Resource belongs to this Venue.
    const resourceResult = await client.query(
      `
        SELECT id
        FROM resources
        WHERE id = $1
          AND venue_id = $2
        FOR UPDATE
      `,
      [resourceId, venueId]
    );

    if (resourceResult.rows.length === 0) {
      const error = new Error("Resource not found in this Venue");
      error.statusCode = 404;
      throw error;
    }

    // 4. Update Resource status.
    const result = await client.query(
      `
        UPDATE resources
        SET
          status = $1,
          updated_at = CURRENT_TIMESTAMP
        WHERE id = $2
          AND venue_id = $3
        RETURNING
          id,
          venue_id,
          activity_id,
          name,
          description,
          capacity,
          base_price,
          pricing_type,
          advance_booking_days,
          status,
          created_at,
          updated_at
      `,
      [status, resourceId, venueId]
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


const deleteResource = async ({
  ownerId,
  venueId,
  resourceId
}) => {
  const client = await pool.connect();

  let imageStorageKeys = [];
  let deletedResource;

  try {
    await client.query("BEGIN");

    // 1. Verify Venue ownership and lock its row.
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
        "Venue not found or you do not have permission to manage it"
      );
      error.statusCode = 404;
      throw error;
    }

    // 2. Only APPROVED Venues can have their Resources managed.
    if (venueResult.rows[0].status !== "APPROVED") {
      const error = new Error(
        "Resources can only be managed under approved Venues"
      );
      error.statusCode = 409;
      throw error;
    }

    // 3. Verify Resource belongs to this Venue and lock it.
    const resourceResult = await client.query(
      `
        SELECT id
        FROM resources
        WHERE id = $1
          AND venue_id = $2
        FOR UPDATE
      `,
      [resourceId, venueId]
    );

    if (resourceResult.rows.length === 0) {
      const error = new Error("Resource not found in this Venue");
      error.statusCode = 404;
      throw error;
    }

    // 4. Check whether the Resource has any booking history.
    const bookingResult = await client.query(
      `
        SELECT id
        FROM bookings
        WHERE resource_id = $1
        LIMIT 1
      `,
      [resourceId]
    );

    if (bookingResult.rows.length > 0) {
      const error = new Error(
        "This Resource cannot be deleted because it has booking history. Deactivate it instead."
      );
      error.statusCode = 409;
      throw error;
    }

    // 5. Collect Cloudinary storage keys before deleting the Resource.
    const imageResult = await client.query(
      `
        SELECT storage_key
        FROM resource_images
        WHERE resource_id = $1
      `,
      [resourceId]
    );

    imageStorageKeys = imageResult.rows.map(
      (image) => image.storage_key
    );

    // 6. Delete the Resource.
    // PostgreSQL automatically deletes its resource_images records.
    const result = await client.query(
      `
        DELETE FROM resources
        WHERE id = $1
          AND venue_id = $2
        RETURNING id, name
      `,
      [resourceId, venueId]
    );

    deletedResource = result.rows[0];

    await client.query("COMMIT");

  } catch (error) {
    await client.query("ROLLBACK");
    throw error;

  } finally {
    client.release();
  }

  // 7. Delete the actual images from Cloudinary.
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

  return deletedResource;
};


export {
  createResource,
  getResourcesByVenue,
  getResourceById,
  updateResource,
  updateResourceStatus,
  deleteResource
};
