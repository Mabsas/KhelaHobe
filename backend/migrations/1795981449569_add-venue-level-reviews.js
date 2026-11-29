
/**
 * Add Venue-level review uniqueness.
 *
 * Each customer can submit only one review per Venue,
 * regardless of how many bookings they complete there.
 */

exports.up = (pgm) => {
  // Add venue_id as nullable initially.
  pgm.addColumn("reviews", {
    venue_id: {
      type: "bigint"
    }
  });

  // Populate venue_id using the booking's Resource and Venue.
  pgm.sql(`
    UPDATE reviews r
    SET venue_id = res.venue_id
    FROM bookings b
    JOIN resources res ON res.id = b.resource_id
    WHERE r.booking_id = b.id;
  `);

  // Every review must belong to a Venue.
  pgm.alterColumn("reviews", "venue_id", {
    notNull: true
  });

  // Add Venue foreign key.
  pgm.addConstraint("reviews", "reviews_venue_id_fkey", {
    foreignKeys: {
      columns: "venue_id",
      references: "venues(id)",
      onUpdate: "CASCADE",
      onDelete: "RESTRICT"
    }
  });

  // Remove the old one-review-per-booking restriction.
  pgm.dropConstraint(
    "reviews",
    "reviews_booking_id_key"
  );

  // Allow only one review per customer per Venue.
  pgm.addConstraint("reviews", "reviews_user_id_venue_id_key", {
    unique: ["user_id", "venue_id"]
  });

  // Restrict comment length to 1000 characters.
  pgm.addConstraint("reviews", "reviews_comment_length_check", {
    check: "comment IS NULL OR char_length(comment) <= 1000"
  });
};

exports.down = (pgm) => {
  pgm.dropConstraint(
    "reviews",
    "reviews_comment_length_check"
  );

  pgm.dropConstraint(
    "reviews",
    "reviews_user_id_venue_id_key"
  );

  // Restore the previous one-review-per-booking restriction.
  pgm.addConstraint("reviews", "reviews_booking_id_key", {
    unique: ["booking_id"]
  });

  pgm.dropConstraint(
    "reviews",
    "reviews_venue_id_fkey"
  );

  pgm.dropColumn("reviews", "venue_id");
};
