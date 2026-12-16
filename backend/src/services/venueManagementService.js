import pool from "../db/pool.js";

// 1. Retrieve submitted/reviewed venues with pagination and filters.
// Draft venues are intentionally excluded from every result and count.
const getVenues = async ({
  page = 1,
  limit = 10,
  search = "",
  status = "PENDING_APPROVAL",
  divisionId,
  districtId,
  areaId,
  sortBy = "created_at",
  sortOrder = "DESC"
}) => {
  const conditions = ["v.status <> 'DRAFT'"];
  const values = [];

  if (status !== "ALL") {
    values.push(status);
    conditions.push(`v.status = $${values.length}`);
  }

  if (search) {
    values.push(`%${search}%`);
    conditions.push(`(
      v.name ILIKE $${values.length}
      OR u.name ILIKE $${values.length}
      OR u.email ILIKE $${values.length}
    )`);
  }

  if (divisionId) {
    values.push(divisionId);
    conditions.push(`dv.id = $${values.length}`);
  }

  if (districtId) {
    values.push(districtId);
    conditions.push(`d.id = $${values.length}`);
  }

  if (areaId) {
    values.push(areaId);
    conditions.push(`ar.id = $${values.length}`);
  }

  const whereClause = `WHERE ${conditions.join(" AND ")}`;

  const joins = `
    FROM venues v
    INNER JOIN users u ON u.id = v.owner_id
    LEFT JOIN areas ar ON ar.id = v.area_id
    LEFT JOIN districts d ON d.id = ar.district_id
    LEFT JOIN divisions dv ON dv.id = d.division_id
  `;

  const countResult = await pool.query(
    `
      SELECT COUNT(*)::int AS total
      ${joins}
      ${whereClause}
    `,
    values
  );

  const totalVenues = countResult.rows[0].total;
  const offset = (page - 1) * limit;

  const sortColumns = {
    name: "v.name",
    created_at: "v.created_at",
    updated_at: "v.updated_at"
  };
  const safeSortColumn = sortColumns[sortBy];

  const listValues = [...values, limit, offset];

  const venuesResult = await pool.query(
    `
      SELECT
        v.id,
        v.owner_id,
        u.name AS owner_name,
        u.email AS owner_email,

        v.activity_id,
        COALESCE(activity_data.activities, '[]'::json) AS activities,
        COALESCE(activity_data.activity_ids, ARRAY[]::bigint[]) AS activity_ids,
        activity_data.activity_names,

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

      ${joins}
      LEFT JOIN LATERAL (
        SELECT
          json_agg(json_build_object('id', a.id, 'name', a.name) ORDER BY a.name) AS activities,
          array_agg(a.id ORDER BY a.name) AS activity_ids,
          string_agg(a.name, ', ' ORDER BY a.name) AS activity_names
        FROM venue_activities va
        JOIN activities a ON a.id = va.activity_id
        WHERE va.venue_id = v.id
      ) activity_data ON TRUE
      ${whereClause}

      ORDER BY ${safeSortColumn} ${sortOrder}, v.id DESC
      LIMIT $${values.length + 1}
      OFFSET $${values.length + 2}
    `,
    listValues
  );

  return {
    venues: venuesResult.rows,
    pagination: {
      page,
      limit,
      totalVenues,
      totalPages: Math.ceil(totalVenues / limit)
    }
  };
};


// 2. Retrieve complete details of one Venue, including its owner,
// uploaded image, selected facilities, and operating hours.
const getVenueById = async (venueId) => {
  const result = await pool.query(
    `
      SELECT
        v.id,
        v.owner_id,
        u.name AS owner_name,
        u.email AS owner_email,
        u.phone AS owner_phone,
        u.role AS owner_role,
        u.status AS owner_status,

        v.activity_id,
        COALESCE(activity_data.activities, '[]'::json) AS activities,
        COALESCE(activity_data.activity_ids, ARRAY[]::bigint[]) AS activity_ids,
        activity_data.activity_names,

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

      LEFT JOIN LATERAL (
        SELECT
          json_agg(json_build_object('id', a.id, 'name', a.name) ORDER BY a.name) AS activities,
          array_agg(a.id ORDER BY a.name) AS activity_ids,
          string_agg(a.name, ', ' ORDER BY a.name) AS activity_names
        FROM venue_activities va
        JOIN activities a ON a.id = va.activity_id
        WHERE va.venue_id = v.id
      ) activity_data ON TRUE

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

  const row = result.rows[0];

  const [imagesResult, facilitiesResult, operatingHoursResult] =
    await Promise.all([
      pool.query(
        `
          SELECT id, image_url, storage_key, is_primary, created_at
          FROM venue_images
          WHERE venue_id = $1
          ORDER BY is_primary DESC, id ASC
        `,
        [venueId]
      ),
      pool.query(
        `
          SELECT f.id, f.name, f.description
          FROM facilities f
          INNER JOIN venue_facilities vf
            ON vf.facility_id = f.id
          WHERE vf.venue_id = $1
          ORDER BY f.name ASC
        `,
        [venueId]
      ),
      pool.query(
        `
          SELECT day_of_week, opening_time, closing_time
          FROM operating_hours
          WHERE venue_id = $1
          ORDER BY day_of_week ASC
        `,
        [venueId]
      )
    ]);

  const {
    owner_phone,
    owner_role,
    owner_status,
    ...venue
  } = row;

  return {
    ...venue,
    owner: {
      id: venue.owner_id,
      name: venue.owner_name,
      email: venue.owner_email,
      phone: owner_phone,
      role: owner_role,
      status: owner_status
    },
    images: imagesResult.rows,
    facilities: facilitiesResult.rows,
    operatingHours: operatingHoursResult.rows
  };
};

const approveVenue = async (venueId) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const venueResult = await client.query(
      `
        SELECT id, owner_id, name, status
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

    if (venue.status !== "PENDING_APPROVAL") {
      const error = new Error("Only pending venues can be approved");
      error.statusCode = 409;
      throw error;
    }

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

    await client.query(
      `INSERT INTO notifications (user_id, type, title, message, related_entity_type, related_entity_id)
       VALUES ($1, 'VENUE_APPROVED', 'Venue approved',
         'Your venue "' || $2 || '" has been approved and is now available on KhelaHobe.',
         'VENUE', $3)` ,
      [venue.owner_id, venue.name, venueId]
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


const rejectVenue = async (venueId, rejectionReason) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const venueResult = await client.query(
      `
        SELECT id, owner_id, name, status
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

    if (venue.status !== "PENDING_APPROVAL") {
      const error = new Error("Only pending venues can be rejected");
      error.statusCode = 409;
      throw error;
    }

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
      const error = new Error("Only approved venues can be suspended");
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
      const error = new Error("Only suspended venues can be reactivated");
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

    await client.query(
      `INSERT INTO notifications (user_id, type, title, message, related_entity_type, related_entity_id)
       VALUES ($1, 'VENUE_REJECTED', 'Venue rejected',
         'Your venue "' || $2 || '" was not approved. Reason: ' || $3,
         'VENUE', $4)` ,
      [venue.owner_id, venue.name, rejectionReason, venueId]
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