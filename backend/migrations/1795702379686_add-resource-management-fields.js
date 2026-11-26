
/**
 * Add Resource Management fields and Resource Images table.
 */

exports.up = (pgm) => {
  // 1. Add optional capacity to Resources.
  pgm.addColumn("resources", {
    capacity: {
      type: "integer",
      notNull: false,
    },
  });

  // Capacity must be a positive integer when provided.
  pgm.addConstraint("resources", "resources_capacity_positive", {
    check: "capacity IS NULL OR capacity >= 1",
  });

  // 2. Add the required pricing type.
  // Existing resources table is empty, so no default is necessary.
  pgm.addColumn("resources", {
    pricing_type: {
      type: "varchar(20)",
      notNull: true,
    },
  });

  pgm.addConstraint("resources", "resources_pricing_type_valid", {
    check: "pricing_type IN ('PER_SLOT', 'PER_HOUR')",
  });

  // 3. Create Resource Images table.
  pgm.createTable("resource_images", {
    id: {
      type: "bigserial",
      primaryKey: true,
    },
    resource_id: {
      type: "bigint",
      notNull: true,
      references: "resources(id)",
      onUpdate: "CASCADE",
      onDelete: "CASCADE",
    },
    image_url: {
      type: "text",
      notNull: true,
    },
    storage_key: {
      type: "text",
      notNull: true,
    },
    is_primary: {
      type: "boolean",
      notNull: true,
      default: false,
    },
    display_order: {
      type: "integer",
      notNull: true,
      default: 0,
    },
    created_at: {
      type: "timestamptz",
      notNull: true,
      default: pgm.func("CURRENT_TIMESTAMP"),
    },
    updated_at: {
      type: "timestamptz",
      notNull: true,
      default: pgm.func("CURRENT_TIMESTAMP"),
    },
  });

  // 4. Add image table constraints.
  pgm.addConstraint("resource_images", "resource_images_display_order_nonnegative", {
    check: "display_order >= 0",
  });

  // 5. Each Resource can have at most one primary image.
  pgm.createIndex("resource_images", "resource_id", {
    name: "resource_images_one_primary_per_resource",
    unique: true,
    where: "is_primary = TRUE",
  });

  // 6. Index for retrieving images belonging to a Resource.
  pgm.createIndex("resource_images", ["resource_id", "display_order"], {
    name: "resource_images_resource_display_order_idx",
  });
};

exports.down = (pgm) => {
  // Remove Resource Images table and its indexes/constraints.
  pgm.dropTable("resource_images");

  // Remove Resource constraints and columns.
  pgm.dropConstraint("resources", "resources_pricing_type_valid");
  pgm.dropConstraint("resources", "resources_capacity_positive");

  pgm.dropColumns("resources", ["pricing_type", "capacity"]);
};
