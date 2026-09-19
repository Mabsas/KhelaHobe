export const up = (pgm) => {
    pgm.createTable("complaints", {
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

        booking_id: {
            type: "bigint",
            notNull: true,
            references: "bookings(id)",
            onDelete: "RESTRICT",
            onUpdate: "CASCADE"
        },

        subject: {
            type: "varchar(200)",
            notNull: true
        },

        description: {
            type: "text",
            notNull: true
        },

        status: {
            type: "varchar(20)",
            notNull: true,
            default: "OPEN"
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
        "complaints",
        "complaints_status_check",
        {
            check: "status IN ('OPEN', 'IN_REVIEW', 'RESOLVED', 'CLOSED')"
        }
    );
};

export const down = (pgm) => {
    pgm.dropTable("complaints");
};