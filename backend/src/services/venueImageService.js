
import pool from "../db/pool.js";
import {
    uploadImage,
    deleteImage,
} from "../utils/cloudinaryImage.js";

const uploadVenueImage = async ({ ownerId, venueId, file }) => {
    const client = await pool.connect();

    let uploadedImage = null;
    let oldStorageKey = null;
    let imageResult = null;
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

        const imageEditableStatuses = ["DRAFT", "REJECTED", "APPROVED"];

        if (!imageEditableStatuses.includes(venueResult.rows[0].status)) {
            const error = new Error(
                "Venue images can only be managed for draft, rejected, or approved venues."
            );
            error.statusCode = 409;
            throw error;
        }

        // 2. Find the existing Venue image, if any.
        const existingImageResult = await client.query(
            `
                SELECT id, storage_key
                FROM venue_images
                WHERE venue_id = $1
                FOR UPDATE
            `,
            [venueId]
        );

        const existingImage = existingImageResult.rows[0] || null;

        if (existingImage) {
            oldStorageKey = existingImage.storage_key;
        }

        // 3. Upload the new image to Cloudinary.
        uploadedImage = await uploadImage(
            file.buffer,
            `khelahobe/venues/${venueId}`
        );

        // 4. Insert or replace the Venue image.


        if (existingImage) {
            imageResult = await client.query(
                `
                    UPDATE venue_images
                    SET image_url = $1,
                        storage_key = $2,
                        is_primary = TRUE
                    WHERE venue_id = $3
                    RETURNING
                        id,
                        venue_id,
                        image_url,
                        storage_key,
                        is_primary,
                        created_at
                `,
                [
                    uploadedImage.secure_url,
                    uploadedImage.public_id,
                    venueId,
                ]
            );
        } else {
            imageResult = await client.query(
                `
                    INSERT INTO venue_images (
                        venue_id,
                        image_url,
                        storage_key,
                        is_primary
                    )
                    VALUES ($1, $2, $3, TRUE)
                    RETURNING
                        id,
                        venue_id,
                        image_url,
                        storage_key,
                        is_primary,
                        created_at
                `,
                [
                    venueId,
                    uploadedImage.secure_url,
                    uploadedImage.public_id,
                ]
            );
        }

        await client.query("COMMIT");

    } catch (error) {
        await client.query("ROLLBACK");

        // Remove the newly uploaded image if the database operation failed.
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

    // 5. Delete the previous Cloudinary image after successful replacement.
    if (oldStorageKey) {
        try {
            await deleteImage(oldStorageKey);
        } catch (cleanupError) {
            console.error(
                "Failed to delete previous Venue image from Cloudinary:",
                cleanupError.message
            );
        }
    }

    return imageResult.rows[0];
};


const getVenueImage = async ({ ownerId, venueId }) => {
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

    // 2. Retrieve the Venue image.
    const imageResult = await pool.query(
        `
            SELECT
                id,
                venue_id,
                image_url,
                storage_key,
                is_primary,
                created_at
            FROM venue_images
            WHERE venue_id = $1
            LIMIT 1
        `,
        [venueId]
    );

    return imageResult.rows[0] || null;
};


const deleteVenueImage = async ({ ownerId, venueId }) => {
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

        const imageEditableStatuses = ["DRAFT", "REJECTED", "APPROVED"];

        if (!imageEditableStatuses.includes(venueResult.rows[0].status)) {
            const error = new Error(
                "Venue images can only be managed for draft, rejected, or approved venues."
            );
            error.statusCode = 409;
            throw error;
        }

        // 2. Find the Venue image.
        const imageResult = await client.query(
            `
                SELECT id, storage_key
                FROM venue_images
                WHERE venue_id = $1
                FOR UPDATE
            `,
            [venueId]
        );

        if (imageResult.rows.length === 0) {
            const error = new Error("Venue image not found.");
            error.statusCode = 404;
            throw error;
        }

        storageKey = imageResult.rows[0].storage_key;

        // 3. Delete the image metadata.
        await client.query(
            `
                DELETE FROM venue_images
                WHERE venue_id = $1
            `,
            [venueId]
        );

        await client.query("COMMIT");

    } catch (error) {
        await client.query("ROLLBACK");
        throw error;

    } finally {
        client.release();
    }

    // 4. Delete the actual image from Cloudinary.
    try {
        await deleteImage(storageKey);
    } catch (cleanupError) {
        console.error(
            "Failed to delete Venue image from Cloudinary:",
            cleanupError.message
        );
    }

    return {
        message: "Venue image deleted successfully.",
    };
};


export {
    uploadVenueImage,
    getVenueImage,
    deleteVenueImage,
};
