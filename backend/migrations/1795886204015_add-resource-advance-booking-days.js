export const up = (pgm) => {
    pgm.addColumn("resources", {
        advance_booking_days: {
            type: "integer",
            notNull: true,
            default: 7
        }
    });

    pgm.addConstraint(
        "resources",
        "resources_advance_booking_days_positive",
        {
            check: "advance_booking_days >= 1"
        }
    );
};

export const down = (pgm) => {
    pgm.dropConstraint(
        "resources",
        "resources_advance_booking_days_positive"
    );

    pgm.dropColumn("resources", "advance_booking_days");
};