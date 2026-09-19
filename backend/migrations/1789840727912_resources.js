export const up = (pgm) => {
    pgm.createTable("resources", {
        id: {
            type: "bigserial",
            primaryKey: true
        },

        venue_id: {
            type: "bigint",
            notNull: true,
            references: "venues(id)",
            onDelete: "RESTRICT",
            onUpdate: "CASCADE"
        },

        name: {
            type: "varchar(100)",
            notNull: true
        },

        description: {
            type: "text"
        },

        base_price: {
            type: "numeric(10, 2)",
            notNull: true
        },

        status: {
            type: "varchar(20)",
            notNull: true,
            default: "ACTIVE"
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
        "resources",
        "resources_status_check",
        {
            check: "status IN ('ACTIVE', 'INACTIVE')"
        }
    );

    pgm.addConstraint(
        "resources",
        "resources_base_price_check",
        {
            check: "base_price >= 0"
        }
    );

    pgm.addConstraint(
        "resources",
        "resources_venue_name_unique",
        {
            unique: ["venue_id", "name"]
        }
    );
};

export const down = (pgm) => {
    pgm.dropTable("resources");
};