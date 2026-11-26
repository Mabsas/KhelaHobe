
import pool from "../db/pool.js";
import {
  uploadImage,
  deleteImage,
} from "../utils/cloudinaryImage.js";

const uploadResourceImage = async ({
  ownerId,
  venueId,
  resourceId,
  file,
}) => {
  const client = await pool.connect();

  let uploadedImage = null;

  try {
    await client.query("BEGIN");

    // 1. Verify Venue ownership and approval status.
    const venueResult = await client.query(
      `
        SELECT id, status
        FROM venues
        WHERE id = $1 AND owner_id = $2
        FOR UPDATE
      `,
      [venueId, ownerId]
    );

    if (venueResult.rows.length === 0) {
      const error = new Error("Venue not found.");
      error.statusCode = 404;
      throw error;
    }

    if (venueResult.rows[0].status !== "APPROVED") {
      const error = new Error(
        "Images can only be managed for approved Venues."
      );
      error.statusCode = 409;
      throw error;
    }

    // 2. Verify Resource belongs to this Venue.
    const resourceResult = await client.query(
      `
        SELECT id
        FROM resources
        WHERE id = $1 AND venue_id = $2
        FOR UPDATE
      `,
      [resourceId, venueId]
    );

    if (resourceResult.rows.length === 0) {
      const error = new Error("Resource not found.");
      error.statusCode = 404;
      throw error;
    }

    // 3. Check the maximum of 10 images.
    const countResult = await client.query(
      `
        SELECT
          COUNT(*)::integer AS image_count,
          COALESCE(MAX(display_order), -1) + 1 AS next_display_order
        FROM resource_images
        WHERE resource_id = $1
      `,
      [resourceId]
    );

    const imageCount = countResult.rows[0].image_count;

    if (imageCount >= 5) {
      const error = new Error(
        "A Resource cannot have more than 5 images."
      );
      error.statusCode = 409;
      throw error;
    }

    // 4. The first image automatically becomes primary.
    const isPrimary = imageCount === 0;

    // 5. Upload the actual image to Cloudinary.
    uploadedImage = await uploadImage(
      file.buffer,
      `khelahobe/resources/${resourceId}`
    );

    // 6. Save image metadata in PostgreSQL.
    const imageResult = await client.query(
      `
        INSERT INTO resource_images (
          resource_id,
          image_url,
          storage_key,
          is_primary,
          display_order
        )
        VALUES ($1, $2, $3, $4, $5)
        RETURNING
          id,
          resource_id,
          image_url,
          storage_key,
          is_primary,
          display_order,
          created_at,
          updated_at
      `,
      [
        resourceId,
        uploadedImage.secure_url,
        uploadedImage.public_id,
        isPrimary,
        countResult.rows[0].next_display_order,
      ]
    );

    await client.query("COMMIT");

    return imageResult.rows[0];

  } catch (error) {
    await client.query("ROLLBACK");

    // Remove the Cloudinary image if the database operation failed.
    if (uploadedImage?.public_id) {
      try {
        await deleteImage(uploadedImage.public_id);
      } catch (cleanupError) {
        console.error(
          "Failed to clean up Cloudinary image:",
          cleanupError.message
        );
      }
    }

    throw error;

  } finally {
    client.release();
  }
};

const getResourceImages = async ({
  ownerId,
  venueId,
  resourceId,
}) => {
  // 1. Verify Venue ownership.
  const venueResult = await pool.query(
    `
      SELECT id
      FROM venues
      WHERE id = $1 AND owner_id = $2
    `,
    [venueId, ownerId]
  );

  if (venueResult.rows.length === 0) {
    const error = new Error("Venue not found.");
    error.statusCode = 404;
    throw error;
  }

  // 2. Verify Resource belongs to this Venue.
  const resourceResult = await pool.query(
    `
      SELECT id
      FROM resources
      WHERE id = $1 AND venue_id = $2
    `,
    [resourceId, venueId]
  );

  if (resourceResult.rows.length === 0) {
    const error = new Error("Resource not found.");
    error.statusCode = 404;
    throw error;
  }

  // 3. Retrieve Resource images.
  const imageResult = await pool.query(
    `
      SELECT
        id,
        resource_id,
        image_url,
        storage_key,
        is_primary,
        display_order,
        created_at,
        updated_at
      FROM resource_images
      WHERE resource_id = $1
      ORDER BY is_primary DESC, display_order ASC, id ASC
    `,
    [resourceId]
  );

  return imageResult.rows;
};

const setPrimaryResourceImage = async ({
  ownerId,
  venueId,
  resourceId,
  imageId,
}) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // 1. Verify Venue ownership and approval status.
    const venueResult = await client.query(
      `
        SELECT id, status
        FROM venues
        WHERE id = $1 AND owner_id = $2
        FOR UPDATE
      `,
      [venueId, ownerId]
    );

    if (venueResult.rows.length === 0) {
      const error = new Error("Venue not found.");
      error.statusCode = 404;
      throw error;
    }

    if (venueResult.rows[0].status !== "APPROVED") {
      const error = new Error(
        "Images can only be managed for approved Venues."
      );
      error.statusCode = 409;
      throw error;
    }

    // 2. Verify Resource belongs to this Venue.
    const resourceResult = await client.query(
      `
        SELECT id
        FROM resources
        WHERE id = $1 AND venue_id = $2
        FOR UPDATE
      `,
      [resourceId, venueId]
    );

    if (resourceResult.rows.length === 0) {
      const error = new Error("Resource not found.");
      error.statusCode = 404;
      throw error;
    }

    // 3. Verify the image belongs to this Resource.
    const imageResult = await client.query(
      `
        SELECT id
        FROM resource_images
        WHERE id = $1 AND resource_id = $2
      `,
      [imageId, resourceId]
    );

    if (imageResult.rows.length === 0) {
      const error = new Error("Resource image not found.");
      error.statusCode = 404;
      throw error;
    }

    // 4. Remove the current primary designation.
    await client.query(
      `
        UPDATE resource_images
        SET is_primary = FALSE,
            updated_at = CURRENT_TIMESTAMP
        WHERE resource_id = $1
          AND is_primary = TRUE
      `,
      [resourceId]
    );

    // 5. Set the selected image as primary.
    const updatedResult = await client.query(
      `
        UPDATE resource_images
        SET is_primary = TRUE,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = $1 AND resource_id = $2
        RETURNING *
      `,
      [imageId, resourceId]
    );

    await client.query("COMMIT");

    return updatedResult.rows[0];

  } catch (error) {
    await client.query("ROLLBACK");
    throw error;

  } finally {
    client.release();
  }
};

const deleteResourceImage = async ({
  ownerId,
  venueId,
  resourceId,
  imageId,
}) => {
  const client = await pool.connect();

  let storageKey = null;

  try {
    await client.query("BEGIN");

    // 1. Verify Venue ownership and approval status.
    const venueResult = await client.query(
      `
        SELECT id, status
        FROM venues
        WHERE id = $1 AND owner_id = $2
        FOR UPDATE
      `,
      [venueId, ownerId]
    );

    if (venueResult.rows.length === 0) {
      const error = new Error("Venue not found.");
      error.statusCode = 404;
      throw error;
    }

    if (venueResult.rows[0].status !== "APPROVED") {
      const error = new Error(
        "Images can only be managed for approved Venues."
      );
      error.statusCode = 409;
      throw error;
    }

    // 2. Verify Resource ownership.
    const resourceResult = await client.query(
      `
        SELECT id
        FROM resources
        WHERE id = $1 AND venue_id = $2
        FOR UPDATE
      `,
      [resourceId, venueId]
    );

    if (resourceResult.rows.length === 0) {
      const error = new Error("Resource not found.");
      error.statusCode = 404;
      throw error;
    }

    // 3. Find the image.
    const imageResult = await client.query(
      `
        SELECT id, storage_key, is_primary
        FROM resource_images
        WHERE id = $1 AND resource_id = $2
        FOR UPDATE
      `,
      [imageId, resourceId]
    );

    if (imageResult.rows.length === 0) {
      const error = new Error("Resource image not found.");
      error.statusCode = 404;
      throw error;
    }

    const image = imageResult.rows[0];
    storageKey = image.storage_key;

    // 4. Find a replacement if the deleted image is primary.
    let replacementImage = null;

    if (image.is_primary) {
      const replacementResult = await client.query(
        `
          SELECT id
          FROM resource_images
          WHERE resource_id = $1
            AND id != $2
          ORDER BY display_order ASC, id ASC
          LIMIT 1
        `,
        [resourceId, imageId]
      );

      replacementImage = replacementResult.rows[0] || null;
    }

    // 5. Delete the image metadata.
    await client.query(
      `
        DELETE FROM resource_images
        WHERE id = $1 AND resource_id = $2
      `,
      [imageId, resourceId]
    );

    // 6. Promote the replacement image if necessary.
    if (replacementImage) {
      await client.query(
        `
          UPDATE resource_images
          SET is_primary = TRUE,
              updated_at = CURRENT_TIMESTAMP
          WHERE id = $1
        `,
        [replacementImage.id]
      );
    }

    await client.query("COMMIT");

  } catch (error) {
    await client.query("ROLLBACK");
    throw error;

  } finally {
    client.release();
  }

  // 7. Delete the actual image from Cloudinary.
  try {
    await deleteImage(storageKey);
  } catch (cleanupError) {
    console.error(
      "Failed to delete image from Cloudinary:",
      cleanupError.message
    );
  }

  return {
    message: "Resource image deleted successfully.",
  };
};
export { 
      uploadResourceImage,
      getResourceImages,
      setPrimaryResourceImage,
      deleteResourceImage,
 };
