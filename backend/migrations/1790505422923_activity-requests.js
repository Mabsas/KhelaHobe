export const up = (pgm) => {
  pgm.createTable("activity_requests", {
    id: {
      type: "bigserial",
      primaryKey: true
    },

    requested_by: {
      type: "bigint",
      notNull: true,
      references: "users(id)",
      onDelete: "RESTRICT",
      onUpdate: "CASCADE"
    },

    category_id: {
      type: "bigint",
      notNull: true,
      references: "categories(id)",
      onDelete: "RESTRICT",
      onUpdate: "CASCADE"
    },

    requested_name: {
      type: "varchar(100)",
      notNull: true
    },

    verification_description: {
      type: "text",
      notNull: true
    },

    approved_name: {
      type: "varchar(100)"
    },

    status: {
      type: "varchar(20)",
      notNull: true,
      default: "PENDING"
    },

    rejection_reason: {
      type: "text"
    },

    created_at: {
      type: "timestamptz",
      notNull: true,
      default: pgm.func("CURRENT_TIMESTAMP")
    },

    updated_at: {
      type: "timestamptz",
      notNull: true,
      default: pgm.func("CURRENT_TIMESTAMP")
    }
  });

  pgm.addConstraint(
    "activity_requests",
    "activity_requests_status_check",
    {
      check: "status IN ('PENDING', 'APPROVED', 'REJECTED')"
    }
  );
};

export const down = (pgm) => {
  pgm.dropTable("activity_requests");
};