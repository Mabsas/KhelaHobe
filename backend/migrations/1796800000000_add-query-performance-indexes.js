/**
 * Add indexes for the most common venue discovery, detail, booking,
 * and owner dashboard query patterns.
 *
 * These indexes are additive and do not change application behaviour.
 */
export const up = (pgm) => {
  // Public venue discovery and owner venue lists.
  pgm.createIndex("venues", ["status", { name: "created_at", sort: "DESC" }], {
    name: "venues_status_created_at_idx"
  });
  pgm.createIndex("venues", "activity_id", {
    name: "venues_activity_id_idx"
  });
  pgm.createIndex("venues", "area_id", {
    name: "venues_area_id_idx"
  });
  pgm.createIndex("venues", "owner_id", {
    name: "venues_owner_id_idx"
  });

  // Resource summaries and venue detail pages.
  pgm.createIndex("resources", ["venue_id", "status"], {
    name: "resources_venue_status_idx"
  });
  pgm.createIndex("venue_images", [
    "venue_id",
    { name: "is_primary", sort: "DESC" },
    { name: "created_at", sort: "ASC" },
    { name: "id", sort: "ASC" }
  ], {
    name: "venue_images_primary_lookup_idx"
  });
  pgm.createIndex("resource_images", [
    "resource_id",
    { name: "is_primary", sort: "DESC" },
    { name: "display_order", sort: "ASC" },
    { name: "id", sort: "ASC" }
  ], {
    name: "resource_images_lookup_idx"
  });

  // Booking lists and availability lookups.
  pgm.createIndex("bookings", ["user_id", { name: "start_time", sort: "DESC" }], {
    name: "bookings_user_start_time_idx"
  });
  pgm.createIndex("bookings", ["resource_id", { name: "start_time", sort: "ASC" }], {
    name: "bookings_resource_start_time_idx"
  });
  pgm.createIndex("bookings", "status", {
    name: "bookings_status_idx"
  });

  // Owner and moderation lists.
  pgm.createIndex("reviews", [{ name: "venue_id" }, { name: "created_at", sort: "DESC" }], {
    name: "reviews_venue_created_at_idx"
  });
  pgm.createIndex("reviews", [{ name: "user_id" }, { name: "created_at", sort: "DESC" }], {
    name: "reviews_user_created_at_idx"
  });
  pgm.createIndex("activity_requests", "status", {
    name: "activity_requests_status_idx"
  });
  pgm.createIndex("area_requests", "status", {
    name: "area_requests_status_idx"
  });
};

export const down = (pgm) => {
  pgm.dropIndex("area_requests", "status", { name: "area_requests_status_idx" });
  pgm.dropIndex("activity_requests", "status", { name: "activity_requests_status_idx" });
  pgm.dropIndex("reviews", ["user_id", "created_at"], { name: "reviews_user_created_at_idx" });
  pgm.dropIndex("reviews", ["venue_id", "created_at"], { name: "reviews_venue_created_at_idx" });
  pgm.dropIndex("bookings", "status", { name: "bookings_status_idx" });
  pgm.dropIndex("bookings", ["resource_id", "start_time"], { name: "bookings_resource_start_time_idx" });
  pgm.dropIndex("bookings", ["user_id", "start_time"], { name: "bookings_user_start_time_idx" });
  pgm.dropIndex("resource_images", ["resource_id", "is_primary", "display_order", "id"], { name: "resource_images_lookup_idx" });
  pgm.dropIndex("venue_images", ["venue_id", "is_primary", "created_at", "id"], { name: "venue_images_primary_lookup_idx" });
  pgm.dropIndex("resources", ["venue_id", "status"], { name: "resources_venue_status_idx" });
  pgm.dropIndex("venues", "owner_id", { name: "venues_owner_id_idx" });
  pgm.dropIndex("venues", "area_id", { name: "venues_area_id_idx" });
  pgm.dropIndex("venues", "activity_id", { name: "venues_activity_id_idx" });
  pgm.dropIndex("venues", ["status", "created_at"], { name: "venues_status_created_at_idx" });
};
