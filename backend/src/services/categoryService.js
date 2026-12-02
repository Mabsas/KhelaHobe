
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

export {
  createCategory,
  getAllCategories,
  updateCategory
};
