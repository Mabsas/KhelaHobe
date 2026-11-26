
import pool from "../db/pool.js";

const createResource = async ({
  ownerId,
  venueId,
  name,
  description,
  capacity,
  basePrice,
  pricingType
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

    // 3. Create the Resource.
    const result = await client.query(
      `
        INSERT INTO resources (
          venue_id,
          name,
          description,
          capacity,
          base_price,
          pricing_type,
          status
        )
        VALUES ($1, $2, $3, $4, $5, $6, 'ACTIVE')
        RETURNING
          id,
          venue_id,
          name,
          description,
          capacity,
          base_price,
          pricing_type,
          status,
          created_at,
          updated_at
      `,
      [
        venueId,
        name.trim(),
        description?.trim() || null,
        capacity ?? null,
        Number(basePrice),
        pricingType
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


export {
  createResource
};
