
import pool from "../db/pool.js";
import normalizeName from "../utils/normalizeName.js";

const createAreaRequest = async ({
  requestedBy,
  districtId,
  requestedName,
  verificationDescription
}) => {
  //* 1. Check whether the District exists
  const districtResult = await pool.query(
    `
      SELECT id
      FROM districts
      WHERE id = $1
    `,
    [districtId]
  );

  if (districtResult.rows.length === 0) {
    const error = new Error("District not found");
    error.statusCode = 404;
    throw error;
  }

  const normalizedName = normalizeName(requestedName);

  //* 2. Check whether the Area already exists
  const existingArea = await pool.query(
    `
      SELECT id
      FROM areas
      WHERE district_id = $1
        AND LOWER(TRIM(name)) = $2
    `,
    [districtId, normalizedName]
  );

  if (existingArea.rows.length > 0) {
    const error = new Error(
      "This Area already exists in the selected District"
    );
    error.statusCode = 409;
    throw error;
  }

  //* 3. Check for an existing pending request
  const existingRequest = await pool.query(
    `
      SELECT id
      FROM area_requests
      WHERE district_id = $1
        AND LOWER(TRIM(requested_name)) = $2
        AND status = 'PENDING'
    `,
    [districtId, normalizedName]
  );

  if (existingRequest.rows.length > 0) {
    const error = new Error(
      "This Area has already been requested and is pending review"
    );
    error.statusCode = 409;
    throw error;
  }

  //* 4. Create the Area Request
  const result = await pool.query(
    `
      INSERT INTO area_requests (
        requested_by,
        district_id,
        requested_name,
        verification_description,
        status
      )
      VALUES ($1, $2, $3, $4, 'PENDING')
      RETURNING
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
    `,
    [
      requestedBy,
      districtId,
      requestedName.trim(),
      verificationDescription.trim()
    ]
  );

  return result.rows[0];
};

const getOwnerAreaRequests = async (ownerId) => {
  const result = await pool.query(
    `
      SELECT
        ar.id,
        ar.district_id,
        d.name AS district_name,
        ar.requested_name,
        ar.verification_description,
        ar.approved_name,
        ar.status,
        ar.rejection_reason,
        ar.created_at,
        ar.updated_at
      FROM area_requests ar
      JOIN districts d
        ON d.id = ar.district_id
      WHERE ar.requested_by = $1
      ORDER BY ar.created_at DESC
    `,
    [ownerId]
  );

  return result.rows;
};

export {
  createAreaRequest,
  getOwnerAreaRequests
};
