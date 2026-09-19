export const up = (pgm) => {
    pgm.createTable("venue_images", {
        id: {
            type: "bigserial",
            primaryKey: true
        },

        venue_id: {
            type: "bigint",
            notNull: true,
            references: "venues(id)",
            onDelete: "CASCADE",
            onUpdate: "CASCADE"
        },

        image_url: {
            type: "text",
            notNull: true
        },

        is_primary: {
            type: "boolean",
            notNull: true,
            default: false
        },

        created_at: {
            type: "timestamptz",
            notNull: true,
            default: pgm.func("CURRENT_TIMESTAMP")
        }
    });
};

export const down = (pgm) => {
    pgm.dropTable("venue_images");
};