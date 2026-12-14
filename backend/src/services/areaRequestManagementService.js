import pool from "../db/pool.js";
import normalizeName from "../utils/normalizeName.js";

const createError = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

const getAreaRequests = async ({
  status = "PENDING",
  page = 1,
  limit = 10,
  search = "",
  districtId,
  divisionId,
  sortBy = "created_at",
  sortOrder = "DESC"
}) => {
  const conditions = [];
  const values = [];

  if (status !== "ALL") {
    values.push(status);
    conditions.push(`ar.status = $${values.length}`);
  }

  if (search) {
    values.push(`%${search}%`);
    conditions.push(`(
      ar.requested_name ILIKE $${values.length}
      OR ar.approved_name ILIKE $${values.length}
      OR u.name ILIKE $${values.length}
      OR u.email ILIKE $${values.length}
      OR d.name ILIKE $${values.length}
    )`);
  }

  if (districtId !== undefined) {
    values.push(districtId);
    conditions.push(`ar.district_id = $${values.length}`);
  }

  if (divisionId !== undefined) {
    values.push(divisionId);
    conditions.push(`di.id = $${values.length}`);
  }

  const whereClause = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
  const fromClause = `
    FROM area_requests ar
    JOIN districts d ON d.id = ar.district_id
    JOIN divisions di ON di.id = d.division_id
    JOIN users u ON u.id = ar.requested_by
    ${whereClause}
  `;

  const countResult = await pool.query(
    `SELECT COUNT(*)::int AS total ${fromClause}`,
    values
  );

  const totalRequests = countResult.rows[0].total;
  const offset = (page - 1) * limit;
  const sortColumns = {
    created_at: "ar.created_at",
    updated_at: "ar.updated_at",
    requested_name: "ar.requested_name"
  };
  const safeSortColumn = sortColumns[sortBy];

  const listValues = [...values, limit, offset];
  const result = await pool.query(
    `
      SELECT
        ar.id,
        ar.requested_by,
        u.name AS owner_name,
        u.email AS owner_email,
        u.phone AS owner_phone,
        ar.district_id,
        d.name AS district_name,
        di.id AS division_id,
        di.name AS division_name,
        ar.requested_name,
        ar.verification_description,
        ar.approved_name,
        ar.status,
        ar.rejection_reason,
        ar.created_at,
        ar.updated_at
      ${fromClause}
      ORDER BY ${safeSortColumn} ${sortOrder}, ar.id DESC
      LIMIT $${values.length + 1}
      OFFSET $${values.length + 2}
    `,
    listValues
  );

  return {
    areaRequests: result.rows,
    pagination: {
      page,
      limit,
      totalRequests,
      totalPages: Math.ceil(totalRequests / limit)
    }
  };
};

const approveAreaRequest = async ({ requestId, approvedName }) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const requestResult = await client.query(
      `
        SELECT id, district_id, requested_name, status
        FROM area_requests
        WHERE id = $1
        FOR UPDATE
      `,
      [requestId]
    );

    if (requestResult.rows.length === 0) {
      throw createError("Area request not found", 404);
    }

    const areaRequest = requestResult.rows[0];

    if (areaRequest.status !== "PENDING") {
      throw createError("This area request has already been processed", 409);
    }

    // Serialize area creation for this district with Area Management operations.
    const districtResult = await client.query(
      "SELECT id FROM districts WHERE id = $1 FOR UPDATE",
      [areaRequest.district_id]
    );

    if (districtResult.rows.length === 0) {
      throw createError("District not found", 404);
    }

    const finalName = approvedName !== undefined
      ? approvedName.trim()
      : areaRequest.requested_name.trim();

    const normalizedName = normalizeName(finalName);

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
        "An area with this name already exists in the selected district",
        409
      );
    }

    const areaResult = await client.query(
      `
        INSERT INTO areas (district_id, name)
        VALUES ($1, $2)
        RETURNING id, district_id, name, created_at, updated_at
      `,
      [areaRequest.district_id, finalName]
    );

    const newArea = areaResult.rows[0];

    const updatedVenues = await client.query(
      `
        UPDATE venues
        SET area_id = $1, area_request_id = NULL, updated_at = NOW()
        WHERE area_request_id = $2 AND status = 'DRAFT'
        RETURNING id
      `,
      [newArea.id, requestId]
    );

    const updatedRequest = await client.query(
      `
        UPDATE area_requests
        SET status = 'APPROVED', approved_name = $1, updated_at = NOW()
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

    if (error.code === "23505") {
      throw createError(
        "An area with this name already exists in the selected district",
        409
      );
    }

    throw error;
  } finally {
    client.release();
  }
};

const rejectAreaRequest = async ({ requestId, rejectionReason }) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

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
      throw createError("Area request not found", 404);
    }

    if (requestResult.rows[0].status !== "PENDING") {
      throw createError("This area request has already been processed", 409);
    }

    const result = await client.query(
      `
        UPDATE area_requests
        SET status = 'REJECTED', rejection_reason = $1, updated_at = NOW()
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
