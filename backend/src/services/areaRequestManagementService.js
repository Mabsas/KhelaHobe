
import pool from "../db/pool.js";
import normalizeName from "../utils/normalizeName.js";

// Helper: create consistent errors with HTTP status codes
const createError = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

// 1. Retrieve Area Requests based on status
const getAreaRequests = async (status) => {
  let query = `
    SELECT
      id,
      requested_by,
      district_id,
      requested_name,
      verification_description,
      approved_name,
      status,
      rejection_reason,
      created_at,
      updated_at
    FROM area_requests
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

// 2. Approve an Area Request
const approveAreaRequest = async ({
  requestId,
  approvedName
}) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // Find and lock the request
    const requestResult = await client.query(
      `
        SELECT
          id,
          district_id,
          requested_name,
          status
        FROM area_requests
        WHERE id = $1
        FOR UPDATE
      `,
      [requestId]
    );

    if (requestResult.rows.length === 0) {
      throw createError("Area Request not found", 404);
    }

    const areaRequest = requestResult.rows[0];

    // Only pending requests can be approved
    if (areaRequest.status !== "PENDING") {
      throw createError(
        "This Area Request has already been processed",
        409
      );
    }

    // Use the standardized name if provided.
    // Otherwise, use the original requested name.
    const finalName =
      approvedName !== undefined
        ? approvedName.trim()
        : areaRequest.requested_name;

    const normalizedName = normalizeName(finalName);

    // Check whether this Area already exists in the District
    const existingArea = await client.query(
      `
        SELECT id
        FROM areas
        WHERE district_id = $1
          AND LOWER(TRIM(name)) = $2
      `,
      [areaRequest.district_id, normalizedName]
    );

    if (existingArea.rows.length > 0) {
      throw createError(
        "An Area with this name already exists in the selected District",
        409
      );
    }

    // Create the official Area
    const areaResult = await client.query(
      `
        INSERT INTO areas (
          district_id,
          name
        )
        VALUES ($1, $2)
        RETURNING id, district_id, name, created_at, updated_at
      `,
      [areaRequest.district_id, finalName]
    );

    const newArea = areaResult.rows[0];

    // Update all linked Venue drafts
    const updatedVenues = await client.query(
      `
        UPDATE venues
        SET
          area_id = $1,
          area_request_id = NULL,
          updated_at = NOW()
        WHERE area_request_id = $2
          AND status = 'DRAFT'
        RETURNING id
      `,
      [newArea.id, requestId]
    );

    // Update the Area Request
    const updatedRequest = await client.query(
      `
        UPDATE area_requests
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
      area: newArea,
      areaRequest: updatedRequest.rows[0],
      updatedVenueCount: updatedVenues.rowCount
    };
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

// 3. Reject an Area Request
const rejectAreaRequest = async ({
  requestId,
  rejectionReason
}) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // Find and lock the request
    const requestResult = await client.query(
      `
        SELECT id, status
        FROM area_requests
        WHERE id = $1
        FOR UPDATE
      `,
      [requestId]
    );

    if (requestResult.rows.length === 0) {
      throw createError("Area Request not found", 404);
    }

    const areaRequest = requestResult.rows[0];

    // Only pending requests can be rejected
    if (areaRequest.status !== "PENDING") {
      throw createError(
        "This Area Request has already been processed",
        409
      );
    }

    // Update the request status and rejection reason
    const result = await client.query(
      `
        UPDATE area_requests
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
  getAreaRequests,
  approveAreaRequest,
  rejectAreaRequest
};
