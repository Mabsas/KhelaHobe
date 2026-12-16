import pool from "../db/pool.js";

const getPublicVenueDetails = async (venueId) => {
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
        COALESCE(activity_data.activities, '[]'::json) AS activities,
        COALESCE(activity_data.activity_ids, ARRAY[]::bigint[]) AS activity_ids,
        activity_data.activity_names,
        ar.id AS area_id,
        ar.name AS area_name,
        d.id AS district_id,
        d.name AS district_name,
        dv.id AS division_id,
        dv.name AS division_name
      FROM venues v
      LEFT JOIN LATERAL (
        SELECT
          json_agg(json_build_object('id', a.id, 'name', a.name) ORDER BY a.name) AS activities,
          array_agg(a.id ORDER BY a.name) AS activity_ids,
          string_agg(a.name, ', ' ORDER BY a.name) AS activity_names
        FROM venue_activities va
        JOIN activities a ON a.id = va.activity_id
        WHERE va.venue_id = v.id
      ) activity_data ON TRUE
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

  // Fetch venue images and active resources together.
  const [venueImagesResult, resourcesResult] = await Promise.all([
    pool.query(
      `
        SELECT id, image_url, is_primary
        FROM venue_images
        WHERE venue_id = $1
        ORDER BY is_primary DESC, id ASC
      `,
      [venueId]
    ),
    pool.query(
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
    )
  ]);

  const resources = resourcesResult.rows;

  // Batch-load all resource images and games instead of issuing two
  // additional queries for every resource (the previous N+1 pattern).
  if (resources.length > 0) {
    const resourceIds = resources.map((resource) => resource.id);

    const [resourceImagesResult, resourceGamesResult] = await Promise.all([
      pool.query(
        `
          SELECT
            id,
            resource_id,
            image_url,
            is_primary,
            display_order
          FROM resource_images
          WHERE resource_id = ANY($1::bigint[])
          ORDER BY resource_id ASC, is_primary DESC, display_order ASC, id ASC
        `,
        [resourceIds]
      ),
      pool.query(
        `
          SELECT
            rg.resource_id,
            g.id,
            g.name,
            g.description
          FROM resource_games rg
          JOIN games g ON g.id = rg.game_id
          WHERE rg.resource_id = ANY($1::bigint[])
          ORDER BY rg.resource_id ASC, g.name ASC
        `,
        [resourceIds]
      )
    ]);

    const imagesByResource = new Map();
    for (const image of resourceImagesResult.rows) {
      if (!imagesByResource.has(image.resource_id)) {
        imagesByResource.set(image.resource_id, []);
      }
      imagesByResource.get(image.resource_id).push({
        id: image.id,
        image_url: image.image_url,
        is_primary: image.is_primary,
        display_order: image.display_order
      });
    }

    const gamesByResource = new Map();
    for (const game of resourceGamesResult.rows) {
      if (!gamesByResource.has(game.resource_id)) {
        gamesByResource.set(game.resource_id, []);
      }
      gamesByResource.get(game.resource_id).push({
        id: game.id,
        name: game.name,
        description: game.description
      });
    }

    for (const resource of resources) {
      resource.images = imagesByResource.get(resource.id) || [];
      resource.games = gamesByResource.get(resource.id) || [];
    }
  }

  return {
    ...venue,
    images: venueImagesResult.rows,
    resources
  };
};

export { getPublicVenueDetails };
