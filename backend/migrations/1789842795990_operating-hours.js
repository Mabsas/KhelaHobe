export const up = (pgm) => {
    pgm.createTable("operating_hours", {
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

        day_of_week: {
            type: "integer",
            notNull: true
        },

        opening_time: {
            type: "time",
            notNull: true
        },

        closing_time: {
            type: "time",
            notNull: true
        }
    });

    pgm.addConstraint(
        "operating_hours",
        "operating_hours_day_check",
        {
            check: "day_of_week BETWEEN 1 AND 7"
        }
    );

    pgm.addConstraint(
        "operating_hours",
        "operating_hours_time_check",
        {
            check: "opening_time < closing_time"
        }
    );

    pgm.addConstraint(
        "operating_hours",
        "operating_hours_venue_day_unique",
        {
            unique: ["venue_id", "day_of_week"]
        }
    );
};

export const down = (pgm) => {
    pgm.dropTable("operating_hours");
};