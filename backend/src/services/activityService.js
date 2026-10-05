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
    [
      categoryId,
      name.trim()
    ]
  );

  return result.rows[0];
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
        a.updated_at
      FROM activities a
      INNER JOIN categories c
        ON a.category_id = c.id
      ORDER BY a.id ASC
    `
  );

  return result.rows;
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
    [
      name.trim(),
      activityId
    ]
  );

  return result.rows[0];
};

export {
  createActivity,
  getAllActivities,
  updateActivity
};