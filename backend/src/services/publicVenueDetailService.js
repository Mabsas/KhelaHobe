
import pool from "../db/pool.js";

const getPublicVenueDetails = async (venueId) => {
  // 1. Retrieve the approved Venue and its location details.
  const venueResult = await pool.query(
    `
      SELECT
        v.id,
        v.name,
        v.description,
        v.full_address,
        v.phone,
        v.slot_duration_minutes,
        v.activity_id,
        a.name AS activity_name,
        ar.id AS area_id,
        ar.name AS area_name,
        d.id AS district_id,
        d.name AS district_name,
        dv.id AS division_id,
        dv.name AS division_name
      FROM venues v
      JOIN activities a ON a.id = v.activity_id
      JOIN areas ar ON ar.id = v.area_id
      JOIN districts d ON d.id = ar.district_id
      JOIN divisions dv ON dv.id = d.division_id
      WHERE v.id = $1
        AND v.status = 'APPROVED'
    `,
    [venueId]
  );

  if (venueResult.rows.length === 0) {
    const error = new Error("Venue not found");
    error.statusCode = 404;
    throw error;
  }

  const venue = venueResult.rows[0];

  // 2. Retrieve the Venue's images.
const imagesResult = await pool.query(
  `
    SELECT id, image_url, is_primary
    FROM venue_images
    WHERE venue_id = $1
    ORDER BY is_primary DESC, id ASC
  `,
  [venueId]
);

  // 3. Retrieve active Resources belonging to this Venue.
  const resourcesResult = await pool.query(
    `
      SELECT
        r.id,
        r.name,
        r.description,
        r.capacity,
        r.base_price,
        r.pricing_type,
        r.advance_booking_days
      FROM resources r
      WHERE r.venue_id = $1
        AND r.status = 'ACTIVE'
      ORDER BY r.id ASC
    `,
    [venueId]
  );

  const resources = resourcesResult.rows;

  // 4. Retrieve images and assigned Games for each Resource.
  for (const resource of resources) {
    const [imagesResult, gamesResult] = await Promise.all([
      pool.query(
        `
          SELECT
            id,
            image_url,
            is_primary,
            display_order
          FROM resource_images
          WHERE resource_id = $1
          ORDER BY is_primary DESC, display_order ASC, id ASC
        `,
        [resource.id]
      ),

      pool.query(
        `
          SELECT
            g.id,
            g.name,
            g.description
          FROM resource_games rg
          JOIN games g ON g.id = rg.game_id
          WHERE rg.resource_id = $1
          ORDER BY g.name ASC
        `,
        [resource.id]
      )
    ]);

    resource.images = imagesResult.rows;
    resource.games = gamesResult.rows;
  }

  return {
    ...venue,
    images: imagesResult.rows,
    resources
  };
};

export { getPublicVenueDetails };
