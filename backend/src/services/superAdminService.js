import pool from "../db/pool.js";

const getDashboardStatistics = async () => {
  const [
    usersResult,
    venuesResult,
    bookingsResult,
    activityRequestsResult,
    areaRequestsResult,
    reviewsResult,
    recentUsersResult,
    recentVenueSubmissionsResult
  ] = await Promise.all([
    pool.query(`
      SELECT
        COUNT(*)::int AS total,
        COUNT(*) FILTER (WHERE role = 'CUSTOMER')::int AS customers,
        COUNT(*) FILTER (WHERE role = 'OWNER')::int AS owners,
        COUNT(*) FILTER (WHERE role = 'SUPER_ADMIN')::int AS super_admins,
        COUNT(*) FILTER (WHERE status = 'ACTIVE')::int AS active,
        COUNT(*) FILTER (WHERE status = 'SUSPENDED')::int AS suspended,
        COUNT(*) FILTER (WHERE status = 'DEACTIVATED')::int AS deactivated
      FROM users
    `),
    pool.query(`
      SELECT
        COUNT(*)::int AS total,
        COUNT(*) FILTER (WHERE status = 'DRAFT')::int AS draft,
        COUNT(*) FILTER (WHERE status = 'PENDING_APPROVAL')::int AS pending_approval,
        COUNT(*) FILTER (WHERE status = 'APPROVED')::int AS approved,
        COUNT(*) FILTER (WHERE status = 'REJECTED')::int AS rejected,
        COUNT(*) FILTER (WHERE status = 'SUSPENDED')::int AS suspended
      FROM venues
    `),
    pool.query(`
      SELECT
        COUNT(*)::int AS total,
        COUNT(*) FILTER (WHERE status = 'PENDING')::int AS pending,
        COUNT(*) FILTER (WHERE status = 'CONFIRMED')::int AS confirmed,
        COUNT(*) FILTER (WHERE status = 'REJECTED')::int AS rejected,
        COUNT(*) FILTER (WHERE status = 'COMPLETED')::int AS completed,
        COUNT(*) FILTER (WHERE status = 'CANCELLED')::int AS cancelled,
        COUNT(*) FILTER (WHERE status = 'EXPIRED')::int AS expired
      FROM bookings
    `),
    pool.query(`
      SELECT
        COUNT(*)::int AS total,
        COUNT(*) FILTER (WHERE status = 'PENDING')::int AS pending,
        COUNT(*) FILTER (WHERE status = 'APPROVED')::int AS approved,
        COUNT(*) FILTER (WHERE status = 'REJECTED')::int AS rejected
      FROM activity_requests
    `),
    pool.query(`
      SELECT
        COUNT(*)::int AS total,
        COUNT(*) FILTER (WHERE status = 'PENDING')::int AS pending,
        COUNT(*) FILTER (WHERE status = 'APPROVED')::int AS approved,
        COUNT(*) FILTER (WHERE status = 'REJECTED')::int AS rejected
      FROM area_requests
    `),
    pool.query(`
      SELECT
        COUNT(*)::int AS total,
        COUNT(*) FILTER (WHERE status = 'VISIBLE')::int AS visible,
        COUNT(*) FILTER (WHERE status = 'HIDDEN')::int AS hidden
      FROM reviews
    `),
    pool.query(`
      SELECT id, name, email, role, status, created_at
      FROM users
      ORDER BY created_at DESC, id DESC
      LIMIT 5
    `),
    pool.query(`
      SELECT
        v.id,
        v.name,
        v.status,
        v.created_at,
        v.updated_at,
        u.id AS owner_id,
        u.name AS owner_name,
        u.email AS owner_email
      FROM venues v
      INNER JOIN users u ON u.id = v.owner_id
      WHERE v.status = 'PENDING_APPROVAL'
      ORDER BY v.updated_at DESC, v.id DESC
      LIMIT 5
    `)
  ]);

  return {
    users: usersResult.rows[0],
    venues: venuesResult.rows[0],
    bookings: bookingsResult.rows[0],
    activityRequests: activityRequestsResult.rows[0],
    areaRequests: areaRequestsResult.rows[0],
    reviews: reviewsResult.rows[0],
    recentRegistrations: recentUsersResult.rows,
    recentVenueSubmissions: recentVenueSubmissionsResult.rows
  };
};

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

const getUserDetails = async (userId) => {
  const userResult = await pool.query(
    `
      SELECT
        id,
        name,
        email,
        phone,
        role,
        status,
        created_at,
        updated_at
      FROM users
      WHERE id = $1
    `,
    [userId]
  );

  if (userResult.rows.length === 0) {
    const error = new Error("User not found");
    error.statusCode = 404;
    throw error;
  }

  const [bookingsResult, reviewsResult, venuesResult] = await Promise.all([
    pool.query(
      `
        SELECT
          COUNT(*)::int AS total,
          COUNT(*) FILTER (WHERE status = 'PENDING')::int AS pending,
          COUNT(*) FILTER (WHERE status = 'CONFIRMED')::int AS confirmed,
          COUNT(*) FILTER (WHERE status = 'REJECTED')::int AS rejected,
          COUNT(*) FILTER (WHERE status = 'COMPLETED')::int AS completed,
          COUNT(*) FILTER (WHERE status = 'CANCELLED')::int AS cancelled,
          COUNT(*) FILTER (WHERE status = 'EXPIRED')::int AS expired
        FROM bookings
        WHERE user_id = $1
      `,
      [userId]
    ),
    pool.query(
      `
        SELECT
          COUNT(*)::int AS total,
          COUNT(*) FILTER (WHERE status = 'VISIBLE')::int AS visible,
          COUNT(*) FILTER (WHERE status = 'HIDDEN')::int AS hidden
        FROM reviews
        WHERE user_id = $1
      `,
      [userId]
    ),
    pool.query(
      `
        SELECT
          COUNT(*)::int AS total,
          COUNT(*) FILTER (WHERE status = 'DRAFT')::int AS draft,
          COUNT(*) FILTER (WHERE status = 'PENDING_APPROVAL')::int AS pending_approval,
          COUNT(*) FILTER (WHERE status = 'APPROVED')::int AS approved,
          COUNT(*) FILTER (WHERE status = 'REJECTED')::int AS rejected,
          COUNT(*) FILTER (WHERE status = 'SUSPENDED')::int AS suspended
        FROM venues
        WHERE owner_id = $1
      `,
      [userId]
    )
  ]);

  return {
    user: userResult.rows[0],
    activity: {
      bookings: bookingsResult.rows[0],
      reviews: reviewsResult.rows[0],
      venues: venuesResult.rows[0]
    }
  };
};

const getAllUsers = async ({
  page = 1,
  limit = 10,
  search = "",
  role,
  status,
  sortBy = "created_at",
  sortOrder = "DESC"
}) => {
  const conditions = [];
  const values = [];

  if (search) {
    values.push(`%${search}%`);
    conditions.push(`(name ILIKE $${values.length} OR email ILIKE $${values.length})`);
  }

  if (role) {
    values.push(role);
    conditions.push(`role = $${values.length}`);
  }

  if (status) {
    values.push(status);
    conditions.push(`status = $${values.length}`);
  }

  const whereClause = conditions.length
    ? `WHERE ${conditions.join(" AND ")}`
    : "";

  const countResult = await pool.query(
    `SELECT COUNT(*)::int AS total FROM users ${whereClause}`,
    values
  );

  const totalUsers = countResult.rows[0].total;
  const offset = (page - 1) * limit;
  const sortColumns = {
    id: "id",
    name: "name",
    email: "email",
    created_at: "created_at"
  };
  const safeSortColumn = sortColumns[sortBy];

  const listValues = [...values, limit, offset];
  const usersResult = await pool.query(
    `
      SELECT id, name, email, role, status, created_at, updated_at
      FROM users
      ${whereClause}
      ORDER BY ${safeSortColumn} ${sortOrder}, id DESC
      LIMIT $${values.length + 1}
      OFFSET $${values.length + 2}
    `,
    listValues
  );

  return {
    users: usersResult.rows,
    pagination: {
      page,
      limit,
      totalUsers,
      totalPages: Math.ceil(totalUsers / limit)
    }
  };
};

export {
  getDashboardStatistics,
  suspendUser,
  reactivateUser,
  getAllUsers,
  getUserDetails
};
