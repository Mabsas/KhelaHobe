
import pool from "../db/pool.js";

const createArea = async ({ districtId, name }) => {
  // 1. Check whether the District exists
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

  // 2. Check for duplicate Area names within the District
  const existingArea = await pool.query(
    `
      SELECT id
      FROM areas
      WHERE district_id = $1
        AND LOWER(TRIM(name)) = LOWER(TRIM($2))
    `,
    [districtId, name]
  );

  if (existingArea.rows.length > 0) {
    const error = new Error(
      "Area already exists in this District"
    );
    error.statusCode = 409;
    throw error;
  }

  // 3. Create the Area
  const result = await pool.query(
    `
      INSERT INTO areas (
        district_id,
        name
      )
      VALUES ($1, $2)
      RETURNING
        id,
        district_id,
        name,
        created_at,
        updated_at
    `,
    [districtId, name.trim()]
  );

  return result.rows[0];
};

const getSuperAdminAreas = async ({
  page = 1,
  limit = 10,
  search = "",
  districtId,
  divisionId,
  sortBy = "name",
  sortOrder = "ASC"
}) => {
  const conditions = [];
  const values = [];

  if (search) {
    values.push(`%${search}%`);
    conditions.push("a.name ILIKE $" + values.length);
  }

  if (districtId) {
    values.push(districtId);
    conditions.push("a.district_id = $" + values.length);
  }

  if (divisionId) {
    values.push(divisionId);
    conditions.push("d.division_id = $" + values.length);
  }

  const whereClause = conditions.length
    ? `WHERE ${conditions.join(" AND ")}`
    : "";

  const joins = `
    FROM areas a
    INNER JOIN districts d ON d.id = a.district_id
    INNER JOIN divisions dv ON dv.id = d.division_id
  `;

  const countResult = await pool.query(
    `
      SELECT COUNT(*)::int AS total_areas
      ${joins}
      ${whereClause}
    `,
    values
  );

  const sortColumns = {
    name: "a.name",
    created_at: "a.created_at",
    updated_at: "a.updated_at"
  };

  const offset = (page - 1) * limit;
  const listValues = [...values, limit, offset];

  const result = await pool.query(
    `
      SELECT
        a.id,
        a.district_id,
        d.name AS district_name,
        d.division_id,
        dv.name AS division_name,
        a.name,
        a.created_at,
        a.updated_at
      ${joins}
      ${whereClause}
      ORDER BY ${sortColumns[sortBy]} ${sortOrder}, a.id ASC
      LIMIT $${values.length + 1}
      OFFSET $${values.length + 2}
    `,
    listValues
  );

  const totalAreas = countResult.rows[0].total_areas;

  return {
    areas: result.rows,
    pagination: {
      page,
      limit,
      totalAreas,
      totalPages: Math.ceil(totalAreas / limit)
    }
  };
};

const getAllAreas = async () => {
  const result = await pool.query(
    `
      SELECT
        a.id,
        a.district_id,
        d.name AS district_name,
        d.division_id,
        dv.name AS division_name,
        a.name,
        a.created_at,
        a.updated_at
      FROM areas a
      INNER JOIN districts d
        ON a.district_id = d.id
      INNER JOIN divisions dv
        ON d.division_id = dv.id
      ORDER BY
        dv.name ASC,
        d.name ASC,
        a.name ASC
    `
  );

  return result.rows;
};

const updateArea = async ({ areaId, name }) => {
  // 1. Check whether the Area exists
  const existingArea = await pool.query(
    `
      SELECT id, district_id
      FROM areas
      WHERE id = $1
    `,
    [areaId]
  );

  if (existingArea.rows.length === 0) {
    const error = new Error("Area not found");
    error.statusCode = 404;
    throw error;
  }

  const districtId = existingArea.rows[0].district_id;

  // 2. Check for duplicate names in the same District
  const duplicateArea = await pool.query(
    `
      SELECT id
      FROM areas
      WHERE district_id = $1
        AND LOWER(TRIM(name)) = LOWER(TRIM($2))
        AND id <> $3
    `,
    [districtId, name, areaId]
  );

  if (duplicateArea.rows.length > 0) {
    const error = new Error(
      "Area already exists in this District"
    );
    error.statusCode = 409;
    throw error;
  }

  // 3. Update the Area
  const result = await pool.query(
    `
      UPDATE areas
      SET name = $1,
          updated_at = CURRENT_TIMESTAMP
      WHERE id = $2
      RETURNING
        id,
        district_id,
        name,
        created_at,
        updated_at
    `,
    [name.trim(), areaId]
  );

  return result.rows[0];
};

export {
  createArea,
  getAllAreas,\n  getSuperAdminAreas,
  updateArea
};
