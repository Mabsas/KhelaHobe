
import pool from "../db/pool.js";

const getResourceGames = async ({
  ownerId,
  venueId,
  resourceId
}) => {
  // 1. Verify Venue ownership and approval, and check its Activity.
  const venueResult = await pool.query(
    `
      SELECT v.id
      FROM venues v
      JOIN activities a
        ON a.id = v.activity_id
      WHERE v.id = $1
        AND v.owner_id = $2
        AND v.status = 'APPROVED'
        AND LOWER(TRIM(a.name)) = 'gaming hub'
    `,
    [venueId, ownerId]
  );

  if (venueResult.rows.length === 0) {
    const error = new Error(
      "Gaming Hub Venue not found or you do not have permission to manage it"
    );
    error.statusCode = 404;
    throw error;
  }

  // 2. Verify that the Resource belongs to this Venue.
  const resourceResult = await pool.query(
    `
      SELECT id
      FROM resources
      WHERE id = $1
        AND venue_id = $2
    `,
    [resourceId, venueId]
  );

  if (resourceResult.rows.length === 0) {
    const error = new Error("Resource not found in this Venue");
    error.statusCode = 404;
    throw error;
  }

  // 3. Retrieve all Games assigned to this Resource.
  const result = await pool.query(
    `
      SELECT
        g.id,
        g.name,
        g.description
      FROM resource_games rg
      JOIN games g
        ON g.id = rg.game_id
      WHERE rg.resource_id = $1
        AND g.owner_id = $2
      ORDER BY g.name ASC, g.id ASC
    `,
    [resourceId, ownerId]
  );

  return result.rows;
};


const assignGamesToResource = async ({
  ownerId,
  venueId,
  resourceId,
  gameIds
}) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // 1. Verify Venue ownership, approval and Activity.
    const venueResult = await client.query(
      `
        SELECT v.id
        FROM venues v
        JOIN activities a
          ON a.id = v.activity_id
        WHERE v.id = $1
          AND v.owner_id = $2
          AND v.status = 'APPROVED'
          AND LOWER(TRIM(a.name)) = 'gaming hub'
        FOR UPDATE OF v
      `,
      [venueId, ownerId]
    );

    if (venueResult.rows.length === 0) {
      const error = new Error(
        "Gaming Hub Venue not found or you do not have permission to manage it"
      );
      error.statusCode = 404;
      throw error;
    }

    // 2. Verify and lock the Resource.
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

    // 3. Verify that all Games belong to this Owner.
    const gameResult = await client.query(
      `
        SELECT id
        FROM games
        WHERE owner_id = $1
          AND id = ANY($2::bigint[])
      `,
      [ownerId, gameIds]
    );

    if (gameResult.rows.length !== gameIds.length) {
      const error = new Error(
        "One or more Games were not found in your catalogue"
      );
      error.statusCode = 404;
      throw error;
    }

    // 4. Assign the Games to the Resource.
    const result = await client.query(
      `
        INSERT INTO resource_games (
          resource_id,
          game_id
        )
        SELECT $1, unnest($2::bigint[])
        ON CONFLICT (resource_id, game_id) DO NOTHING
        RETURNING resource_id, game_id
      `,
      [resourceId, gameIds]
    );

    await client.query("COMMIT");

    return result.rows;

  } catch (error) {
    await client.query("ROLLBACK");
    throw error;

  } finally {
    client.release();
  }
};


const removeGameFromResource = async ({
  ownerId,
  venueId,
  resourceId,
  gameId
}) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // 1. Verify Venue ownership, approval and Activity.
    const venueResult = await client.query(
      `
        SELECT v.id
        FROM venues v
        JOIN activities a
          ON a.id = v.activity_id
        WHERE v.id = $1
          AND v.owner_id = $2
          AND v.status = 'APPROVED'
          AND LOWER(TRIM(a.name)) = 'gaming hub'
        FOR UPDATE OF v
      `,
      [venueId, ownerId]
    );

    if (venueResult.rows.length === 0) {
      const error = new Error(
        "Gaming Hub Venue not found or you do not have permission to manage it"
      );
      error.statusCode = 404;
      throw error;
    }

    // 2. Verify Resource ownership.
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

    // 3. Verify Game ownership.
    const gameResult = await client.query(
      `
        SELECT id
        FROM games
        WHERE id = $1
          AND owner_id = $2
      `,
      [gameId, ownerId]
    );

    if (gameResult.rows.length === 0) {
      const error = new Error("Game not found in your catalogue");
      error.statusCode = 404;
      throw error;
    }

    // 4. Remove the assignment only.
    const result = await client.query(
      `
        DELETE FROM resource_games
        WHERE resource_id = $1
          AND game_id = $2
        RETURNING resource_id, game_id
      `,
      [resourceId, gameId]
    );

    if (result.rows.length === 0) {
      const error = new Error(
        "This Game is not assigned to this Resource"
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
  getResourceGames,
  assignGamesToResource,
  removeGameFromResource
};
