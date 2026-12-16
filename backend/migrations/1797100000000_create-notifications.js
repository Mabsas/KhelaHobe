export const up = (pgm) => {
  pgm.createTable("notifications", {
    id: "id",
    user_id: {
      type: "bigint",
      notNull: true,
      references: "users(id)",
      onDelete: "CASCADE",
      onUpdate: "CASCADE"
    },
    type: {
      type: "varchar(50)",
      notNull: true
    },
    title: {
      type: "varchar(150)",
      notNull: true
    },
    message: {
      type: "text",
      notNull: true
    },
    related_entity_type: {
      type: "varchar(30)",
      notNull: true
    },
    related_entity_id: {
      type: "bigint",
      notNull: true
    },
    is_read: {
      type: "boolean",
      notNull: true,
      default: false
    },
    created_at: {
      type: "timestamptz",
      notNull: true,
      default: pgm.func("NOW()")
    }
  });

  pgm.createIndex("notifications", ["user_id", "is_read", "created_at"]);
  pgm.createIndex("notifications", ["related_entity_type", "related_entity_id"]);
};

export const down = (pgm) => {
  pgm.dropTable("notifications");
};
