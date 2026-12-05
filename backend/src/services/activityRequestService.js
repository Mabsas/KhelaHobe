import pool from "../db/pool.js";
import normalizeName from "../utils/normalizeName.js";

const createActivityRequest = async ({
  ownerId,
  categoryId,
  requestedName,
  verificationDescription
}) => {
  // 1. Check whether the category exists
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

  // Normalize the requested name only for comparison
  const normalizedName = normalizeName(requestedName);

  // 2. Check whether the Activity already exists
  const activityResult = await pool.query(
    `
      SELECT id, name
      FROM activities
      WHERE category_id = $1
        AND LOWER(TRIM(name)) = $2
    `,
    [categoryId, normalizedName]
  );

  if (activityResult.rows.length > 0) {
    const error = new Error(
      "This activity already exists under the selected category"
    );
    error.statusCode = 409;
    throw error;
  }

  // 3. Check whether a PENDING request already exists
  const pendingRequestResult = await pool.query(
    `
      SELECT id, requested_name, status
      FROM activity_requests
      WHERE category_id = $1
        AND LOWER(TRIM(requested_name)) = $2
        AND status = 'PENDING'
    `,
    [categoryId, normalizedName]
  );

  if (pendingRequestResult.rows.length > 0) {
    const error = new Error(
      "This activity has already been requested and is pending review"
    );
    error.statusCode = 409;
    throw error;
  }

  // 4. Create the Activity Request
  const result = await pool.query(
    `
      INSERT INTO activity_requests (
        requested_by,
        category_id,
        requested_name,
        verification_description
      )
      VALUES ($1, $2, $3, $4)
      RETURNING
        id,
        requested_by,
        category_id,
        requested_name,
        verification_description,
        approved_name,
        status,
        rejection_reason,
        created_at,
        updated_at
    `,
    [
      ownerId,
      categoryId,
      requestedName.trim(),
      verificationDescription.trim()
    ]
  );

  return result.rows[0];
};


const getPendingActivityRequests = async () => {
  const result = await pool.query(
    `
      SELECT
        ar.id,
        ar.category_id,
        c.name AS category_name,
        ar.requested_name,
        ar.verification_description,
        ar.status,
        ar.created_at
      FROM activity_requests ar
      JOIN categories c ON c.id = ar.category_id
      WHERE ar.status = 'PENDING'
      ORDER BY ar.created_at DESC
    `
  );

  return result.rows;
};


const getOwnerActivityRequests = async (ownerId) => {
  const result = await pool.query(
    `
      SELECT
        ar.id,
        ar.category_id,
        c.name AS category_name,
        ar.requested_name,
        ar.verification_description,
        ar.approved_name,
        ar.status,
        ar.rejection_reason,
        ar.created_at,
        ar.updated_at
      FROM activity_requests ar
      JOIN categories c
        ON c.id = ar.category_id
      WHERE ar.requested_by = $1
      ORDER BY ar.created_at DESC
    `,
    [ownerId]
  );

  return result.rows;
};

export {
  createActivityRequest,
  getPendingActivityRequests,
  getOwnerActivityRequests
};