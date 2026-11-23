
import pool from "../db/pool.js";

// 1. Retrieve all Divisions
const getDivisions = async () => {
  const result = await pool.query(
    `
      SELECT
        id,
        name
      FROM divisions
      ORDER BY name ASC
    `
  );

  return result.rows;
};

// 2. Retrieve Districts belonging to a Division
const getDistrictsByDivision = async (divisionId) => {
  const result = await pool.query(
    `
      SELECT
        id,
        name
      FROM districts
      WHERE division_id = $1
      ORDER BY name ASC
    `,
    [divisionId]
  );

  return result.rows;
};

// 3. Retrieve Areas belonging to a District
const getAreasByDistrict = async (districtId) => {
  const result = await pool.query(
    `
      SELECT
        id,
        name
      FROM areas
      WHERE district_id = $1
      ORDER BY name ASC
    `,
    [districtId]
  );

  return result.rows;
};

export {
  getDivisions,
  getDistrictsByDivision,
  getAreasByDistrict
};
