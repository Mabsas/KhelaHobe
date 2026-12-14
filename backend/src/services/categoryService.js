import pool from "../db/pool.js";

const createCategory = async ({ name }) => {
  // 1. Normalize and validate the category name
  const normalizedName =
    typeof name === "string" ? name.trim().toLowerCase() : "";

  if (!["indoor", "outdoor"].includes(normalizedName)) {
    const error = new Error(
      "Category must be either Indoor or Outdoor"
    );
    error.statusCode = 400;
    throw error;
  }

  // 2. Use the canonical category name
  const categoryName =
    normalizedName === "indoor" ? "Indoor" : "Outdoor";

  // 3. Check whether the category already exists
  const existingCategory = await pool.query(
    `
      SELECT id
      FROM categories
      WHERE LOWER(TRIM(name)) = LOWER(TRIM($1))
    `,
    [categoryName]
  );

  if (existingCategory.rows.length > 0) {
    const error = new Error("Category already exists");
    error.statusCode = 409;
    throw error;
  }

  // 4. Create the category
  const result = await pool.query(
    `
      INSERT INTO categories (name)
      VALUES ($1)
      RETURNING
        id,
        name,
        created_at,
        updated_at
    `,
    [categoryName]
  );

  return result.rows[0];
};

const getAllCategories = async () => {
  const result = await pool.query(
    `
      SELECT
        id,
        name,
        created_at,
        updated_at
      FROM categories
      ORDER BY id ASC
    `
  );

  return result.rows;
};

const getSuperAdminCategories = async ({
  page,
  limit,
  search
}) => {
  const offset = (page - 1) * limit;
  const values = [];
  const conditions = [];

  if (search) {
    values.push(`%${search}%`);
    conditions.push(`name ILIKE $1`);
  }

  const whereClause = conditions.length
    ? `WHERE ${conditions.join(" AND ")}`
    : "";

  const countResult = await pool.query(
    `
      SELECT COUNT(*)::int AS total_categories
      FROM categories
      ${whereClause}
    `,
    values
  );

  const queryValues = [...values, limit, offset];
  const limitPosition = values.length + 1;
  const offsetPosition = values.length + 2;

  const result = await pool.query(
    `
      SELECT
        id,
        name,
        created_at,
        updated_at
      FROM categories
      ${whereClause}
      ORDER BY id ASC
      LIMIT $${limitPosition}
      OFFSET $${offsetPosition}
    `,
    queryValues
  );

  const totalCategories = countResult.rows[0].total_categories;

  return {
    categories: result.rows,
    pagination: {
      page,
      limit,
      totalCategories,
      totalPages: Math.ceil(totalCategories / limit)
    }
  };
};

const updateCategory = async ({ categoryId, name }) => {
  // 1. Normalize and validate the category name
  const normalizedName =
    typeof name === "string" ? name.trim().toLowerCase() : "";

  if (!["indoor", "outdoor"].includes(normalizedName)) {
    const error = new Error(
      "Category must be either Indoor or Outdoor"
    );
    error.statusCode = 400;
    throw error;
  }

  // 2. Use the canonical category name
  const categoryName =
    normalizedName === "indoor" ? "Indoor" : "Outdoor";

  // 3. Check whether the category exists
  const existingCategory = await pool.query(
    `
      SELECT id, name
      FROM categories
      WHERE id = $1
    `,
    [categoryId]
  );

  if (existingCategory.rows.length === 0) {
    const error = new Error("Category not found");
    error.statusCode = 404;
    throw error;
  }

  // 4. Check whether another category already has this name
  const duplicateCategory = await pool.query(
    `
      SELECT id
      FROM categories
      WHERE LOWER(TRIM(name)) = LOWER(TRIM($1))
        AND id <> $2
    `,
    [categoryName, categoryId]
  );

  if (duplicateCategory.rows.length > 0) {
    const error = new Error("Category already exists");
    error.statusCode = 409;
    throw error;
  }

  // 5. Update the category
  const result = await pool.query(
    `
      UPDATE categories
      SET name = $1,
          updated_at = CURRENT_TIMESTAMP
      WHERE id = $2
      RETURNING
        id,
        name,
        created_at,
        updated_at
    `,
    [categoryName, categoryId]
  );

  return result.rows[0];
};

const deleteCategory = async ({ categoryId }) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // Lock the category row so concurrent requests cannot add references
    // while the deletion checks are being performed.
    const categoryResult = await client.query(
      `
        SELECT id, name
        FROM categories
        WHERE id = $1
        FOR UPDATE
      `,
      [categoryId]
    );

    if (categoryResult.rows.length === 0) {
      const error = new Error("Category not found");
      error.statusCode = 404;
      throw error;
    }

    const activityResult = await client.query(
      `
        SELECT EXISTS (
          SELECT 1
          FROM activities
          WHERE category_id = $1
        ) AS has_activities
      `,
      [categoryId]
    );

    const requestResult = await client.query(
      `
        SELECT EXISTS (
          SELECT 1
          FROM activity_requests
          WHERE category_id = $1
        ) AS has_activity_requests
      `,
      [categoryId]
    );

    const hasActivities = activityResult.rows[0].has_activities;
    const hasActivityRequests = requestResult.rows[0].has_activity_requests;

    if (hasActivities || hasActivityRequests) {
      const reasons = [];

      if (hasActivities) {
        reasons.push("existing activities");
      }

      if (hasActivityRequests) {
        reasons.push("activity requests");
      }

      const error = new Error(
        `Category cannot be deleted because it is referenced by ${reasons.join(" and ")}.`
      );
      error.statusCode = 409;
      throw error;
    }

    await client.query(
      `
        DELETE FROM categories
        WHERE id = $1
      `,
      [categoryId]
    );

    await client.query("COMMIT");

    return {
      id: categoryResult.rows[0].id,
      name: categoryResult.rows[0].name
    };
  } catch (error) {
    await client.query("ROLLBACK");

    // Keep the database foreign-key constraint as the final protection
    // against deletion if a reference is added concurrently.
    if (error.code === "23503") {
      const conflictError = new Error(
        "Category cannot be deleted because it is still in use."
      );
      conflictError.statusCode = 409;
      throw conflictError;
    }

    throw error;
  } finally {
    client.release();
  }
};

export {
  createCategory,
  deleteCategory,
  getAllCategories,
  getSuperAdminCategories,
  updateCategory
};
