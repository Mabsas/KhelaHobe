export const up = (pgm) => {
  pgm.addColumn("resources", {
    activity_id: {
      type: "bigint",
      references: "activities(id)",
      onDelete: "RESTRICT",
      onUpdate: "CASCADE"
    }
  });

  // Existing resources can be assigned automatically only when their venue
  // has exactly one activity. Multi-activity venues need an owner decision.
  pgm.sql(`
    UPDATE resources r
    SET activity_id = selected.activity_id
    FROM (
      SELECT venue_id, MIN(activity_id) AS activity_id
      FROM venue_activities
      GROUP BY venue_id
      HAVING COUNT(*) = 1
    ) selected
    WHERE selected.venue_id = r.venue_id
  `);

  pgm.createIndex("resources", "activity_id");
};

export const down = (pgm) => {
  pgm.dropColumn("resources", "activity_id");
};
