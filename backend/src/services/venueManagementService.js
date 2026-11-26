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


export {
  getVenues,
  getVenueById
};