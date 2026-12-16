import pool from "../db/pool.js";

const createActivity = async ({
  categoryId,
  name
}) => {
  // 1. Check whether the Category exists
  const categoryResult = await pool.query(
    `
      SELECT id
      FROM categories
      WHERE id = $1
    `,
    [categoryId]
  );

  if (categoryResult.rows.length === 0) {
    const error = new Error("Category not found");
    error.statusCode = 404;
    throw error;
  }

  // 2. Check whether the Activity already exists
  //    under this Category
  const existingActivity = await pool.query(
    `
      SELECT id
      FROM activities
      WHERE category_id = $1
        AND LOWER(TRIM(name)) = LOWER(TRIM($2))
    `,
    [categoryId, name]
  );

  if (existingActivity.rows.length > 0) {
    const error = new Error(
      "Activity already exists under this category"
    );
    error.statusCode = 409;
    throw error;
  }

  // 3. Create the Activity
  try {
    const result = await pool.query(
      `
        INSERT INTO activities (
          category_id,
          name
        )
        VALUES ($1, $2)
        RETURNING
          id,
          category_id,
          name,
          created_at,
          updated_at
      `,
      [categoryId, name.trim()]
    );

    return result.rows[0];
  } catch (error) {
    if (error.code === "23505") {
      const conflictError = new Error(
        "Activity already exists under this category"
      );
      conflictError.statusCode = 409;
      throw conflictError;
    }

    throw error;
  }
};

const getAllActivities = async () => {
  const result = await pool.query(
    `
      SELECT
        a.id,
        a.category_id,
        c.name AS category_name,
        a.name,
        a.created_at,
        a.updated_at,
        COUNT(DISTINCT b.id)::int AS booking_count,
        COUNT(DISTINCT r.id)::int AS resource_count,
        COALESCE(
          jsonb_agg(
            DISTINCT jsonb_build_object(
              'id', r.id,
              'name', r.name,
              'description', r.description,
              'base_price', r.base_price,
              'images', COALESCE(
                (
                  SELECT jsonb_agg(
                    jsonb_build_object(
                      'image_url', ri.image_url,
                      'is_primary', ri.is_primary
                    )
                    ORDER BY ri.is_primary DESC, ri.display_order ASC, ri.id ASC
                  )
                  FROM resource_images ri
                  WHERE ri.resource_id = r.id
                ),
                '[]'::jsonb
              ),
              'venue_id', v.id,
              'venue_name', v.name,
              'venue_address', v.full_address,
              'area_name', ar.name
            )
          ) FILTER (WHERE r.id IS NOT NULL),
          '[]'::jsonb
        ) AS resources
      FROM activities a
      INNER JOIN categories c
        ON c.id = a.category_id
      LEFT JOIN resources r
        ON r.activity_id = a.id
       AND r.status = 'ACTIVE'
       AND EXISTS (
         SELECT 1
         FROM venues approved_venue
         WHERE approved_venue.id = r.venue_id
           AND approved_venue.status = 'APPROVED'
       )
      LEFT JOIN venues v
        ON v.id = r.venue_id
      LEFT JOIN areas ar
        ON ar.id = v.area_id
      LEFT JOIN bookings b
        ON b.resource_id = r.id
       AND b.status IN ('CONFIRMED', 'COMPLETED')
      GROUP BY a.id, c.name
      ORDER BY resource_count DESC, booking_count DESC, a.id ASC
    `
  );

  return result.rows;
};


const getSuperAdminActivities = async ({
  page = 1,
  limit = 10,
  search = "",
  categoryId,
  sortBy = "name",
  sortOrder = "ASC"
}) => {
  const conditions = [];
  const values = [];

  if (search) {
    values.push(`%${search}%`);
    conditions.push(`(
      a.name ILIKE $${values.length}
      OR c.name ILIKE $${values.length}
    )`);
  }

  if (categoryId) {
    values.push(categoryId);
    conditions.push(`a.category_id = $${values.length}`);
  }

  const whereClause = conditions.length
    ? `WHERE ${conditions.join(" AND ")}`
    : "";

  const joins = `
    FROM activities a
    INNER JOIN categories c ON c.id = a.category_id
  `;

  const countResult = await pool.query(
    `
      SELECT COUNT(*)::int AS total_activities
      ${joins}
      ${whereClause}
    `,
    values
  );

  const sortColumns = {
    name: "a.name",
    created_at: "a.created_at",
    updated_at: "a.updated_at"
  };

  const offset = (page - 1) * limit;
  const listValues = [...values, limit, offset];

  const result = await pool.query(
    `
      SELECT
        a.id,
        a.category_id,
        c.name AS category_name,
        a.name,
        a.created_at,
        a.updated_at
      ${joins}
      ${whereClause}
      ORDER BY ${sortColumns[sortBy]} ${sortOrder}, a.id ASC
      LIMIT $${values.length + 1}
      OFFSET $${values.length + 2}
    `,
    listValues
  );

  const totalActivities = countResult.rows[0].total_activities;

  return {
    activities: result.rows,
    pagination: {
      page,
      limit,
      totalActivities,
      totalPages: Math.ceil(totalActivities / limit)
    }
  };
};

const deleteActivity = async (activityId) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // Lock the activity row while checking references and deleting.
    const activityResult = await client.query(
      `SELECT id FROM activities WHERE id = $1 FOR UPDATE`,
      [activityId]
    );

    if (activityResult.rows.length === 0) {
      const error = new Error("Activity not found");
      error.statusCode = 404;
      throw error;
    }

    const venueResult = await client.query(
      `SELECT venue_id FROM venue_activities WHERE activity_id = $1 LIMIT 1`,
      [activityId]
    );

    if (venueResult.rows.length > 0) {
      const error = new Error(
        "Activity cannot be deleted because it is assigned to one or more venues"
      );
      error.statusCode = 409;
      throw error;
    }

    const deleteResult = await client.query(
      `DELETE FROM activities WHERE id = $1 RETURNING id, name`,
      [activityId]
    );

    await client.query("COMMIT");
    return deleteResult.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");

    // Retain the database foreign-key constraint as a final safeguard.
    if (error.code === "23503") {
      const conflictError = new Error(
        "Activity cannot be deleted because it is referenced by another record"
      );
      conflictError.statusCode = 409;
      throw conflictError;
    }

    throw error;
  } finally {
    client.release();
  }
};

const updateActivity = async ({
  activityId,
  name
}) => {
  // 1. Check whether the Activity exists
  const existingActivity = await pool.query(
    `
      SELECT id, category_id, name
      FROM activities
      WHERE id = $1
    `,
    [activityId]
  );

  if (existingActivity.rows.length === 0) {
    const error = new Error("Activity not found");
    error.statusCode = 404;
    throw error;
  }

  const categoryId = existingActivity.rows[0].category_id;

  // 2. Check whether another Activity with the
  //    same name already exists under this Category
  const duplicateActivity = await pool.query(
    `
      SELECT id
      FROM activities
      WHERE category_id = $1
        AND LOWER(TRIM(name)) = LOWER(TRIM($2))
        AND id <> $3
    `,
    [categoryId, name, activityId]
  );

  if (duplicateActivity.rows.length > 0) {
    const error = new Error(
      "Activity already exists under this category"
    );
    error.statusCode = 409;
    throw error;
  }

  // 3. Update the Activity
  try {
    const result = await pool.query(
      `
        UPDATE activities
        SET name = $1,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = $2
        RETURNING
          id,
          category_id,
          name,
          created_at,
          updated_at
      `,
      [name.trim(), activityId]
    );

    return result.rows[0];
  } catch (error) {
    if (error.code === "23505") {
      const conflictError = new Error(
        "Activity already exists under this category"
      );
      conflictError.statusCode = 409;
      throw conflictError;
    }

    throw error;
  }
};

export {
  createActivity,
  getAllActivities,
  getSuperAdminActivities,
  updateActivity,
  deleteActivity
};