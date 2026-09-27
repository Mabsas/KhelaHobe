import pool from "../db/pool.js";

const suspendUser = async (userId) => {
  // 1. Find the target user
  const result = await pool.query(
    `
      SELECT id, name, email, role, status, created_at, updated_at
      FROM users
      WHERE id = $1
    `,
    [userId]
  );

  // 2. User doesn't exist
  if (result.rows.length === 0) {
    const error = new Error("User not found");
    error.statusCode = 404;
    throw error;
  }

  const user = result.rows[0];

  // 3. Prevent one SUPER_ADMIN from suspending another SUPER_ADMIN
  if (user.role === "SUPER_ADMIN") {
    const error = new Error("Super Admin accounts cannot be suspended");
    error.statusCode = 403;
    throw error;
  }

  // 4. Only ACTIVE accounts can be suspended
  if (user.status !== "ACTIVE") {
    const error = new Error("Only active accounts can be suspended");
    error.statusCode = 400;
    throw error;
  }

  // 5. Suspend the user
  const updateResult = await pool.query(
    `
      UPDATE users
      SET status = 'SUSPENDED',
          updated_at = CURRENT_TIMESTAMP
      WHERE id = $1
      RETURNING id, name, email, role, status, created_at, updated_at
    `,
    [userId]
  );

  return updateResult.rows[0];
};

const reactivateUser = async (userId) => {
  // 1. Find the target user
  const result = await pool.query(
    `
      SELECT id, name, email, role, status, created_at, updated_at
      FROM users
      WHERE id = $1
    `,
    [userId]
  );

  // 2. User doesn't exist
  if (result.rows.length === 0) {
    const error = new Error("User not found");
    error.statusCode = 404;
    throw error;
  }

  const user = result.rows[0];

  // 3. Prevent Super Admin account management
  if (user.role === "SUPER_ADMIN") {
    const error = new Error("Super Admin accounts cannot be reactivated");
    error.statusCode = 403;
    throw error;
  }

  // 4. Only SUSPENDED accounts can be reactivated
  if (user.status !== "SUSPENDED") {
    const error = new Error("Only suspended accounts can be reactivated");
    error.statusCode = 400;
    throw error;
  }

  // 5. Reactivate the user
  const updateResult = await pool.query(
    `
      UPDATE users
      SET status = 'ACTIVE',
          updated_at = CURRENT_TIMESTAMP
      WHERE id = $1
      RETURNING id, name, email, role, status, created_at, updated_at
    `,
    [userId]
  );

  return updateResult.rows[0];
};

const getAllUsers = async () => {
  const result = await pool.query(
    `
      SELECT id, name, email, role, status, created_at, updated_at
      FROM users
      ORDER BY id ASC
    `
  );

  return result.rows;
};

export {
  suspendUser,
  reactivateUser,
  getAllUsers
};
