import pool from "../db/pool.js";
import normalizeName from "../utils/normalizeName.js";

// Helper: Create an error with an HTTP status code.
const createError = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

// 1. Get Activity Requests with filtering, search, sorting, and pagination.
const getActivityRequests = async ({
  status,
  page,
  limit,
  search,
  categoryId,
  sortBy,
  sortOrder
}) => {
  const conditions = [];
  const values = [];

  const addCondition = (sql, value) => {
    values.push(value);
    conditions.push(sql.replace("?", `$${values.length}`));
  };

  if (status !== "ALL") {
    addCondition("ar.status = ?", status);
  }

  if (categoryId !== undefined) {
    addCondition("ar.category_id = ?", categoryId);
  }

  if (search) {
    values.push(`%${search}%`);
    const placeholder = `$${values.length}`;
    conditions.push(`(
      ar.requested_name ILIKE ${placeholder}
      OR u.name ILIKE ${placeholder}
      OR u.email ILIKE ${placeholder}
    )`);
  }

  const whereClause = conditions.length
    ? `WHERE ${conditions.join(" AND ")}`
    : "";

  const countResult = await pool.query(
    `
      SELECT COUNT(*)::int AS total_requests
      FROM activity_requests ar
      JOIN users u ON u.id = ar.requested_by
      JOIN categories c ON c.id = ar.category_id
      ${whereClause}
    `,
    values
  );

  const totalRequests = countResult.rows[0].total_requests;
  const offset = (page - 1) * limit;
  const dataValues = [...values, limit, offset];
  const limitPlaceholder = `$${values.length + 1}`;
  const offsetPlaceholder = `$${values.length + 2}`;

  const result = await pool.query(
    `
      SELECT
        ar.id,
        ar.requested_by,
        u.name AS owner_name,
        u.email AS owner_email,
        u.phone AS owner_phone,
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
      JOIN users u ON u.id = ar.requested_by
      JOIN categories c ON c.id = ar.category_id
      ${whereClause}
      ORDER BY ar.${sortBy} ${sortOrder}, ar.id DESC
      LIMIT ${limitPlaceholder}
      OFFSET ${offsetPlaceholder}
    `,
    dataValues
  );

  return {
    activityRequests: result.rows,
    pagination: {
      page,
      limit,
      totalRequests,
      totalPages: Math.ceil(totalRequests / limit)
    }
  };
};

// 2. Approve an Activity Request.
const approveActivityRequest = async ({
  requestId,
  approvedName
}) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const requestResult = await client.query(
      `
        SELECT
          id,
          category_id,
          requested_name,
          status
        FROM activity_requests
        WHERE id = $1
        FOR UPDATE
      `,
      [requestId]
    );

    if (requestResult.rows.length === 0) {
      throw createError("Activity request not found", 404);
    }

    const activityRequest = requestResult.rows[0];

    if (activityRequest.status !== "PENDING") {
      throw createError(
        "Only pending activity requests can be approved",
        409
      );
    }

    const finalName =
      approvedName !== undefined
        ? approvedName.trim()
        : activityRequest.requested_name;

    const normalizedName = normalizeName(finalName);

    const existingActivity = await client.query(
      `
        SELECT id
        FROM activities
        WHERE category_id = $1
          AND LOWER(TRIM(name)) = $2
      `,
      [activityRequest.category_id, normalizedName]
    );

    if (existingActivity.rows.length > 0) {
      throw createError(
        "Activity already exists under this category",
        409
      );
    }

    const activityResult = await client.query(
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
      [activityRequest.category_id, finalName]
    );

    const activity = activityResult.rows[0];

    const updatedVenues = await client.query(
      `
        UPDATE venues
        SET
          activity_id = COALESCE(activity_id, $1),
          activity_request_id = NULL,
          updated_at = NOW()
        WHERE activity_request_id = $2
          AND status = 'DRAFT'
        RETURNING id
      `,
      [activity.id, requestId]
    );

    if (updatedVenues.rows.length > 0) {
      await client.query(
        `
          INSERT INTO venue_activities (venue_id, activity_id)
          SELECT venue_id, $1
          FROM unnest($2::bigint[]) AS ids(venue_id)
          ON CONFLICT (venue_id, activity_id) DO NOTHING
        `,
        [activity.id, updatedVenues.rows.map((venue) => venue.id)]
      );
    }

    const updatedRequest = await client.query(
      `
        UPDATE activity_requests
        SET
          status = 'APPROVED',
          approved_name = $1,
          updated_at = NOW()
        WHERE id = $2
        RETURNING *
      `,
      [finalName, requestId]
    );

    await client.query("COMMIT");

    return {
      activity,
      activityRequest: updatedRequest.rows[0],
      updatedVenueCount: updatedVenues.rowCount
    };
  } catch (error) {
    await client.query("ROLLBACK");

    if (error.code === "23505") {
      throw createError(
        "Activity already exists under this category",
        409
      );
    }

    throw error;
  } finally {
    client.release();
  }
};

// 3. Reject an Activity Request.
const rejectActivityRequest = async ({
  requestId,
  rejectionReason
}) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const requestResult = await client.query(
      `
        SELECT id, status
        FROM activity_requests
        WHERE id = $1
        FOR UPDATE
      `,
      [requestId]
    );

    if (requestResult.rows.length === 0) {
      throw createError("Activity request not found", 404);
    }

    if (requestResult.rows[0].status !== "PENDING") {
      throw createError(
        "Only pending activity requests can be rejected",
        409
      );
    }

    const result = await client.query(
      `
        UPDATE activity_requests
        SET
          status = 'REJECTED',
          rejection_reason = $1,
          updated_at = NOW()
        WHERE id = $2
        RETURNING *
      `,
      [rejectionReason.trim(), requestId]
    );

    await client.query("COMMIT");
    return result.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

export {
  getActivityRequests,
  approveActivityRequest,
  rejectActivityRequest
};
