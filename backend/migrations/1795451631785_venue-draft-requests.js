
export const up = (pgm) => {
  // Allow a draft to reference either an official record or a pending request.
  pgm.alterColumn("venues", "activity_id", {
    notNull: false
  });

  pgm.alterColumn("venues", "area_id", {
    notNull: false
  });

  // Add request reference columns.
  pgm.addColumn("venues", {
    activity_request_id: {
      type: "bigint",
    },
    area_request_id: {
      type: "bigint",
    }
  });

  // PostgreSQL requires a unique constraint on the exact referenced
  // column combination for the composite foreign keys.
  pgm.addConstraint("activity_requests", "activity_requests_id_requested_by_unique", {
    unique: ["id", "requested_by"]
  });

  pgm.addConstraint("area_requests", "area_requests_id_requested_by_unique", {
    unique: ["id", "requested_by"]
  });

  // Ensure a Venue can only reference a request submitted by its Owner.
  pgm.addConstraint("venues", "venues_activity_request_owner_fk", {
    foreignKeys: {
      columns: ["activity_request_id", "owner_id"],
      references: "activity_requests(id, requested_by)",
      onDelete: "RESTRICT",
      onUpdate: "CASCADE"
    }
  });

  pgm.addConstraint("venues", "venues_area_request_owner_fk", {
    foreignKeys: {
      columns: ["area_request_id", "owner_id"],
      references: "area_requests(id, requested_by)",
      onDelete: "RESTRICT",
      onUpdate: "CASCADE"
    }
  });

  // Exactly one reference must exist for Activity and Area.
  pgm.addConstraint("venues", "venues_activity_reference_check", {
    check: "(activity_id IS NOT NULL) <> (activity_request_id IS NOT NULL)"
  });

  pgm.addConstraint("venues", "venues_area_reference_check", {
    check: "(area_id IS NOT NULL) <> (area_request_id IS NOT NULL)"
  });

  // Request references are allowed only while the Venue is a draft.
  pgm.addConstraint("venues", "venues_request_references_draft_only_check", {
    check: "status = 'DRAFT' OR (activity_request_id IS NULL AND area_request_id IS NULL)"
  });
};

export const down = (pgm) => {
  pgm.dropConstraint("venues", "venues_request_references_draft_only_check");
  pgm.dropConstraint("venues", "venues_area_reference_check");
  pgm.dropConstraint("venues", "venues_activity_reference_check");

  pgm.dropConstraint("venues", "venues_area_request_owner_fk");
  pgm.dropConstraint("venues", "venues_activity_request_owner_fk");

  pgm.dropConstraint("area_requests", "area_requests_id_requested_by_unique");
  pgm.dropConstraint("activity_requests", "activity_requests_id_requested_by_unique");

  pgm.dropColumn("venues", "area_request_id");
  pgm.dropColumn("venues", "activity_request_id");

  pgm.alterColumn("venues", "area_id", {
    notNull: true
  });

  pgm.alterColumn("venues", "activity_id", {
    notNull: true
  });
};
