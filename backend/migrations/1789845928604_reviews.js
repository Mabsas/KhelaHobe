export const up = (pgm) => {
    pgm.createTable("reviews", {
        id: {
            type: "bigserial",
            primaryKey: true
        },

        booking_id: {
            type: "bigint",
            notNull: true,
            references: "bookings(id)",
            onDelete: "RESTRICT",
            onUpdate: "CASCADE",
            unique: true
        },

        user_id: {
            type: "bigint",
            notNull: true,
            references: "users(id)",
            onDelete: "RESTRICT",
            onUpdate: "CASCADE"
        },

        rating: {
            type: "integer",
            notNull: true
        },

        comment: {
            type: "text"
        },

        status: {
            type: "varchar(20)",
            notNull: true,
            default: "VISIBLE"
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
        "reviews",
        "reviews_rating_check",
        {
            check: "rating BETWEEN 1 AND 5"
        }
    );

    pgm.addConstraint(
        "reviews",
        "reviews_status_check",
        {
            check: "status IN ('VISIBLE', 'HIDDEN')"
        }
    );
};

export const down = (pgm) => {
    pgm.dropTable("reviews");
};