import pool from "../db/pool.js";


const verifyVenueForBlocking = async (
    client,
    ownerId,
    venueId
) => {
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

    if (venueResult.rows[0].status !== "APPROVED") {
        const error = new Error(
            "Blocked slots can only be managed under approved Venues"
        );
        error.statusCode = 409;
        throw error;
    }

    return venueResult.rows[0];
};




const createBlockedSlot = async ({
    ownerId,
    venueId,
    resourceId,
    startTime,
    endTime,
    reason
}) => {
    const client = await pool.connect();

    try {
        await client.query("BEGIN");

        // 1. Verify Venue ownership and status.
        await verifyVenueForBlocking(
            client,
            ownerId,
            venueId
        );

        // 2. If Resource ID is provided, verify Resource ownership.
        if (resourceId !== undefined && resourceId !== null) {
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
                const error = new Error(
                    "Resource not found in this Venue"
                );
                error.statusCode = 404;
                throw error;
            }
        }

        // 3. Create the blocked period.
        const result = await client.query(
            `
                INSERT INTO blocked_slots (
                    venue_id,
                    resource_id,
                    start_time,
                    end_time,
                    reason
                )
                VALUES ($1, $2, $3, $4, $5)
                RETURNING
                    id,
                    venue_id,
                    resource_id,
                    start_time,
                    end_time,
                    reason,
                    created_at
            `,
            [
                venueId,
                resourceId ?? null,
                startTime,
                endTime,
                reason?.trim() || null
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



const getBlockedSlots = async ({ ownerId, venueId }) => {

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

    // 2. Retrieve all blocked periods for this Venue.
    const result = await pool.query(
        `
            SELECT
                bs.id,
                bs.venue_id,
                bs.resource_id,
                r.name AS resource_name,
                bs.start_time,
                bs.end_time,
                bs.reason,
                bs.created_at
            FROM blocked_slots bs
            LEFT JOIN resources r
                ON bs.resource_id = r.id
            WHERE bs.venue_id = $1
            ORDER BY bs.start_time ASC
        `,
        [venueId]
    );

    return result.rows;
};



const getBlockedSlotById = async ({
    ownerId,
    venueId,
    blockedSlotId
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

    // 2. Retrieve the requested blocked period.
    const result = await pool.query(
        `
            SELECT
                bs.id,
                bs.venue_id,
                bs.resource_id,
                r.name AS resource_name,
                bs.start_time,
                bs.end_time,
                bs.reason,
                bs.created_at
            FROM blocked_slots bs
            LEFT JOIN resources r
                ON bs.resource_id = r.id
            WHERE bs.id = $1
              AND bs.venue_id = $2
        `,
        [blockedSlotId, venueId]
    );

    if (result.rows.length === 0) {
        const error = new Error(
            "Blocked slot not found in this Venue"
        );
        error.statusCode = 404;
        throw error;
    }

    return result.rows[0];
};



const deleteBlockedSlot = async ({
    ownerId,
    venueId,
    blockedSlotId
}) => {
    const client = await pool.connect();

    try {
        await client.query("BEGIN");

        // 1. Verify Venue ownership and status.
        await verifyVenueForBlocking(
            client,
            ownerId,
            venueId
        );

        // 2. Find and lock the blocked period.
        const blockedSlotResult = await client.query(
            `
                SELECT id
                FROM blocked_slots
                WHERE id = $1
                  AND venue_id = $2
                FOR UPDATE
            `,
            [blockedSlotId, venueId]
        );

        if (blockedSlotResult.rows.length === 0) {
            const error = new Error(
                "Blocked slot not found in this Venue"
            );
            error.statusCode = 404;
            throw error;
        }

        // 3. Delete the blocked period.
        const result = await client.query(
            `
                DELETE FROM blocked_slots
                WHERE id = $1
                  AND venue_id = $2
                RETURNING
                    id,
                    venue_id,
                    resource_id,
                    start_time,
                    end_time,
                    reason,
                    created_at
            `,
            [blockedSlotId, venueId]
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


export {
    createBlockedSlot,
    getBlockedSlots,
    getBlockedSlotById,
    deleteBlockedSlot
};