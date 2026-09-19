export const up = (pgm) => {
    pgm.createTable("blocked_slots", {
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

        start_time: {
            type: "timestamptz",
            notNull: true
        },

        end_time: {
            type: "timestamptz",
            notNull: true
        },

        reason: {
            type: "text"
        },

        created_at: {
            type: "timestamptz",
            notNull: true,
            default: pgm.func("CURRENT_TIMESTAMP")
        }
    });

    pgm.addConstraint(
        "blocked_slots",
        "blocked_slots_time_check",
        {
            check: "start_time < end_time"
        }
    );
};

export const down = (pgm) => {
    pgm.dropTable("blocked_slots");
};