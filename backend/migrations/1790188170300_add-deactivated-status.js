export const up = (pgm) => {
    pgm.dropConstraint(
        "users",
        "users_status_check"
    );

    pgm.addConstraint(
        "users",
        "users_status_check",
        {
            check: "status IN ('ACTIVE', 'SUSPENDED', 'DEACTIVATED')"
        }
    );
};

export const down = (pgm) => {
    pgm.sql(`
        UPDATE users
        SET status = 'ACTIVE'
        WHERE status = 'DEACTIVATED';
    `);

    pgm.dropConstraint(
        "users",
        "users_status_check"
    );

    pgm.addConstraint(
        "users",
        "users_status_check",
        {
            check: "status IN ('ACTIVE', 'SUSPENDED')"
        }
    );
};