
export const up = (pgm) => {
    pgm.addColumn("users", {
        phone: {
            type: "varchar(11)",
            notNull: false
        }
    });

    pgm.addConstraint("users", "users_phone_length_check", {
        check: "phone IS NULL OR phone ~ '^[0-9]{11}$'"
    });
};

export const down = (pgm) => {
    pgm.dropConstraint("users", "users_phone_length_check");
    pgm.dropColumn("users", "phone");
};
