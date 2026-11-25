
import pool from "../db/pool.js";
import normalizeName from "../utils/normalizeName.js";

// Helper: Create an error with an HTTP status code.
const createError = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

// 1. Get Activity Requests by status.
const getActivityRequests = async (status) => {
  let query = `
    SELECT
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
    FROM activity_requests
  `;

  const values = [];

  if (status !== "ALL") {
    query += ` WHERE status = $1`;
    values.push(status);
  }

  query += ` ORDER BY created_at DESC`;

  const result = await pool.query(query, values);

  return result.rows;
};

// 2. Approve an Activity Request.
const approveActivityRequest = async ({
  requestId,
  approvedName
}) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // Lock the request so another operation cannot
    // approve or reject it simultaneously.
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

    // Use the standardized name if provided.
    // Otherwise, use the originally requested name.
    const finalName =
      approvedName !== undefined
        ? approvedName.trim()
        : activityRequest.requested_name;

    const normalizedName = normalizeName(finalName);

    // Check for duplicate official Activities
    // within the same Category.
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

    // Create the official Activity.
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
      [
        activityRequest.category_id,
        finalName
      ]
    );

    const activity = activityResult.rows[0];

    // Automatically link every associated Venue draft
    // to the newly created official Activity.
    const updatedVenues = await client.query(
      `
        UPDATE venues
        SET
          activity_id = $1,
          activity_request_id = NULL,
          updated_at = NOW()
        WHERE activity_request_id = $2
          AND status = 'DRAFT'
        RETURNING id
      `,
      [
        activity.id,
        requestId
      ]
    );

    // Mark the Activity Request as approved.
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
      [
        finalName,
        requestId
      ]
    );

    await client.query("COMMIT");

    return {
      activity,
      activityRequest: updatedRequest.rows[0],
      updatedVenueCount: updatedVenues.rowCount
    };

  } catch (error) {
    await client.query("ROLLBACK");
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

    // Reject the request.
    // Any Venue drafts linked to it remain unchanged.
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
      [
        rejectionReason.trim(),
        requestId
      ]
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
