
import pool from "../db/pool.js";

const getPublicVenues = async ({
  activityId,
  divisionId,
  districtId,
  areaId,
  search,
}) => {
  const conditions = ["v.status = 'APPROVED'"];
  const values = [];

  const addFilter = (condition, value) => {
    values.push(value);
    conditions.push(condition.replace("?", `$${values.length}`));
  };

  if (activityId) {
    addFilter("v.activity_id = ?", activityId);
  }

  if (divisionId) {
    addFilter("d.division_id = ?", divisionId);
  }

  if (districtId) {
    addFilter("a.district_id = ?", districtId);
  }

  if (areaId) {
    addFilter("v.area_id = ?", areaId);
  }

  if (search) {
    values.push(`%${search}%`);
    const parameter = `$${values.length}`;

    conditions.push(`(
      v.name ILIKE ${parameter}
      OR v.full_address ILIKE ${parameter}
      OR a.name ILIKE ${parameter}
    )`);
  }

  const result = await pool.query(
    `
      SELECT
        v.id,
        v.name,
        v.description,
        v.full_address,
        v.activity_id,
        act.name AS activity_name,
        v.area_id,
        a.name AS area_name,
        d.id AS district_id,
        d.name AS district_name,
        dv.id AS division_id,
        dv.name AS division_name,

        image.image_url AS primary_image,

        COALESCE(resource_summary.resource_count, 0)
          AS resource_count,

        resource_summary.starting_price

      FROM venues v

      INNER JOIN activities act
        ON act.id = v.activity_id

      INNER JOIN areas a
        ON a.id = v.area_id

      INNER JOIN districts d
        ON d.id = a.district_id

      INNER JOIN divisions dv
        ON dv.id = d.division_id

      LEFT JOIN LATERAL (
        SELECT image_url
        FROM venue_images
        WHERE venue_id = v.id
        ORDER BY is_primary DESC, created_at ASC, id ASC
        LIMIT 1
      ) image ON TRUE

      LEFT JOIN LATERAL (
        SELECT
          COUNT(*) AS resource_count,
          MIN(base_price) AS starting_price
        FROM resources
        WHERE venue_id = v.id
          AND status = 'ACTIVE'
      ) resource_summary ON TRUE

      WHERE ${conditions.join(" AND ")}

      ORDER BY v.created_at DESC
    `,
    values
  );

  return result.rows;
};

export { getPublicVenues };
