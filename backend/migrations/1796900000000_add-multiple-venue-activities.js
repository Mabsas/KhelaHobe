export const up = (pgm) => {
  // A venue can now be associated with multiple approved Activities.
  // Keep venues.activity_id temporarily for backwards compatibility while
  // all application reads move to venue_activities.
  pgm.createTable("venue_activities", {
    venue_id: {
      type: "bigint",
      notNull: true,
      references: "venues(id)",
      onDelete: "CASCADE",
      onUpdate: "CASCADE"
    },
    activity_id: {
      type: "bigint",
      notNull: true,
      references: "activities(id)",
      onDelete: "RESTRICT",
      onUpdate: "CASCADE"
    },
    created_at: {
      type: "timestamptz",
      notNull: true,
      default: pgm.func("NOW()")
    }
  });

  pgm.addConstraint("venue_activities", "venue_activities_pkey", {
    primaryKey: ["venue_id", "activity_id"]
  });

  pgm.createIndex("venue_activities", "activity_id");
  pgm.createIndex("venue_activities", "venue_id");

  // Preserve every existing venue-to-activity association.
  pgm.sql(`
    INSERT INTO venue_activities (venue_id, activity_id)
    SELECT id, activity_id
    FROM venues
    WHERE activity_id IS NOT NULL
    ON CONFLICT (venue_id, activity_id) DO NOTHING
  `);

  // The old constraint required exactly one of activity_id or
  // activity_request_id. Multiple approved Activities may now coexist
  // with a pending request on a DRAFT venue.
  pgm.dropConstraint("venues", "venues_activity_reference_check");

  // The legacy single-activity column is no longer required for new venues.
  pgm.alterColumn("venues", "activity_id", { notNull: false });
};

export const down = (pgm) => {
  // Restore the legacy column from the first associated Activity.
  pgm.sql(`
    UPDATE venues v
    SET activity_id = (
      SELECT va.activity_id
      FROM venue_activities va
      WHERE va.venue_id = v.id
      ORDER BY va.activity_id
      LIMIT 1
    )
  `);

  // The legacy schema allowed either an Activity or a pending request, not both.
  // When rolling back, retain the approved Activity association and detach
  // any simultaneous pending request from the Venue.
  pgm.sql(`UPDATE venues SET activity_request_id = NULL WHERE activity_id IS NOT NULL`);

  pgm.addConstraint("venues", "venues_activity_reference_check", {
    check: "(activity_id IS NOT NULL) <> (activity_request_id IS NOT NULL)"
  });

  // A venue backed only by a pending request has no official Activity
  // to restore into the legacy NOT NULL activity_id column. Refuse rollback
  // explicitly rather than failing later with an opaque NOT NULL violation.
  pgm.sql(`
    DO $
    BEGIN
      IF EXISTS (
        SELECT 1
        FROM venues
        WHERE activity_id IS NULL
      ) THEN
        RAISE EXCEPTION
          'Cannot roll back multiple venue activities while venues without an approved Activity still exist. Resolve or remove those venues first.';
      END IF;
    END
    $;
  `);

  pgm.alterColumn("venues", "activity_id", { notNull: true });
  pgm.dropTable("venue_activities");
};
