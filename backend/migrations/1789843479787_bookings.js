export const up = (pgm) => {
    pgm.createTable("bookings", {
        id: {
            type: "bigserial",
            primaryKey: true
        },

        user_id: {
            type: "bigint",
            notNull: true,
            references: "users(id)",
            onDelete: "RESTRICT",
            onUpdate: "CASCADE"
        },

        resource_id: {
            type: "bigint",
            notNull: true,
            references: "resources(id)",
            onDelete: "RESTRICT",
            onUpdate: "CASCADE"
        },

        start_time: {
            type: "timestamptz",
            notNull: true
        },

        end_time: {
            type: "timestamptz",
            notNull: true
        },

        total_price: {
            type: "numeric(10, 2)",
            notNull: true
        },

        status: {
            type: "varchar(20)",
            notNull: true,
            default: "CONFIRMED"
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
        "bookings",
        "bookings_status_check",
        {
            check: "status IN ('CONFIRMED', 'COMPLETED', 'CANCELLED', 'EXPIRED')"
        }
    );

    pgm.addConstraint(
        "bookings",
        "bookings_time_check",
        {
            check: "start_time < end_time"
        }
    );

    pgm.addConstraint(
        "bookings",
        "bookings_total_price_check",
        {
            check: "total_price >= 0"
        }
    );
};

export const down = (pgm) => {
    pgm.dropTable("bookings");
};