import pool from "../db/pool.js";

// 1. Retrieve Venues by status.
const getVenues = async (status) => {
  let query = `
    SELECT
      v.id,
      v.owner_id,
      u.name AS owner_name,
      u.email AS owner_email,

      v.activity_id,
      a.name AS activity_name,

      v.area_id,
      ar.name AS area_name,

      d.id AS district_id,
      d.name AS district_name,

      dv.id AS division_id,
      dv.name AS division_name,

      v.name,
      v.description,
      v.full_address,
      v.phone,
      v.slot_duration_minutes,
      v.status,
      v.rejection_reason,
      v.created_at,
      v.updated_at

    FROM venues v

    INNER JOIN users u
      ON u.id = v.owner_id

    LEFT JOIN activities a
      ON a.id = v.activity_id

    LEFT JOIN areas ar
      ON ar.id = v.area_id

    LEFT JOIN districts d
      ON d.id = ar.district_id

    LEFT JOIN divisions dv
      ON dv.id = d.division_id

    WHERE v.status <> 'DRAFT'
  `;

  const values = [];

  if (status !== "ALL") {
    query += ` AND v.status = $1`;
    values.push(status);
  }

  query += ` ORDER BY v.created_at DESC`;

  const result = await pool.query(query, values);

  return result.rows;
};


// 2. Retrieve complete details of one Venue.
const getVenueById = async (venueId) => {
  const result = await pool.query(
    `
      SELECT
        v.id,
        v.owner_id,
        u.name AS owner_name,
        u.email AS owner_email,

        v.activity_id,
        a.name AS activity_name,

        v.area_id,
        ar.name AS area_name,

        d.id AS district_id,
        d.name AS district_name,

        dv.id AS division_id,
        dv.name AS division_name,

        v.name,
        v.description,
        v.full_address,
        v.phone,
        v.slot_duration_minutes,
        v.status,
        v.rejection_reason,
        v.created_at,
        v.updated_at

      FROM venues v

      INNER JOIN users u
        ON u.id = v.owner_id

      LEFT JOIN activities a
        ON a.id = v.activity_id

      LEFT JOIN areas ar
        ON ar.id = v.area_id

      LEFT JOIN districts d
        ON d.id = ar.district_id

      LEFT JOIN divisions dv
        ON dv.id = d.division_id

      WHERE v.id = $1
        AND v.status <> 'DRAFT'
    `,
    [venueId]
  );

  if (result.rows.length === 0) {
    const error = new Error("Venue not found");
    error.statusCode = 404;
    throw error;
  }

  return result.rows[0];
};


const approveVenue = async (venueId) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // Find and lock the Venue.
    const venueResult = await client.query(
      `
        SELECT id, status
        FROM venues
        WHERE id = $1
        AND status <> 'DRAFT'
        FOR UPDATE
      `,
      [venueId]
    );

    if (venueResult.rows.length === 0) {
      const error = new Error("Venue not found");
      error.statusCode = 404;
      throw error;
    }

    const venue = venueResult.rows[0];

    // Only pending venues can be approved.
    if (venue.status !== "PENDING_APPROVAL") {
      const error = new Error(
        "Only pending venues can be approved"
      );
      error.statusCode = 409;
      throw error;
    }

    // Update Venue status.
    const updatedResult = await client.query(
      `
        UPDATE venues
        SET
          status = 'APPROVED',
          rejection_reason = NULL,
          updated_at = NOW()
        WHERE id = $1
        RETURNING *
      `,
      [venueId]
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


// Reject a Venue.
const rejectVenue = async (venueId, rejectionReason) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // Find and lock the Venue.
    const venueResult = await client.query(
      `
        SELECT id, status
        FROM venues
        WHERE id = $1
        AND status <> 'DRAFT'
        FOR UPDATE
      `,
      [venueId]
    );

    if (venueResult.rows.length === 0) {
      const error = new Error("Venue not found");
      error.statusCode = 404;
      throw error;
    }

    const venue = venueResult.rows[0];

    // Only pending venues can be rejected.
    if (venue.status !== "PENDING_APPROVAL") {
      const error = new Error(
        "Only pending venues can be rejected"
      );
      error.statusCode = 409;
      throw error;
    }

    // Update Venue status and rejection reason.
    const updatedResult = await client.query(
      `
        UPDATE venues
        SET
          status = 'REJECTED',
          rejection_reason = $1,
          updated_at = NOW()
        WHERE id = $2
        RETURNING *
      `,
      [rejectionReason, venueId]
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


const suspendVenue = async (venueId) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const venueResult = await client.query(
      `
        SELECT id, status
        FROM venues
        WHERE id = $1
          AND status <> 'DRAFT'
        FOR UPDATE
      `,
      [venueId]
    );

    if (venueResult.rows.length === 0) {
      const error = new Error("Venue not found");
      error.statusCode = 404;
      throw error;
    }

    const venue = venueResult.rows[0];

    if (venue.status !== "APPROVED") {
      const error = new Error(
        "Only approved venues can be suspended"
      );
      error.statusCode = 409;
      throw error;
    }

    const updatedResult = await client.query(
      `
        UPDATE venues
        SET
          status = 'SUSPENDED',
          updated_at = NOW()
        WHERE id = $1
        RETURNING *
      `,
      [venueId]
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


const reactivateVenue = async (venueId) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const venueResult = await client.query(
      `
        SELECT id, status
        FROM venues
        WHERE id = $1
          AND status <> 'DRAFT'
        FOR UPDATE
      `,
      [venueId]
    );

    if (venueResult.rows.length === 0) {
      const error = new Error("Venue not found");
      error.statusCode = 404;
      throw error;
    }

    const venue = venueResult.rows[0];

    if (venue.status !== "SUSPENDED") {
      const error = new Error(
        "Only suspended venues can be reactivated"
      );
      error.statusCode = 409;
      throw error;
    }

    const updatedResult = await client.query(
      `
        UPDATE venues
        SET
          status = 'APPROVED',
          updated_at = NOW()
        WHERE id = $1
        RETURNING *
      `,
      [venueId]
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


export {
  getVenues,
  getVenueById,
  approveVenue,
  rejectVenue,
  suspendVenue,
  reactivateVenue
};