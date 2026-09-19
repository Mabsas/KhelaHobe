export const up = (pgm) => {
    pgm.createTable("users", {
        id: {
            type: "bigserial",
            primaryKey: true
        },

        name: {
            type: "varchar(100)",
            notNull: true
        },

        email: {
            type: "varchar(255)",
            notNull: true,
            unique: true
        },

        password_hash: {
            type: "varchar(255)",
            notNull: true
        },

        role: {
            type: "varchar(20)",
            notNull: true,
            default: "CUSTOMER"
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
        "users",
        "users_role_check",
        {
            check: "role IN ('CUSTOMER', 'OWNER', 'SUPER_ADMIN')"
        }
    );

    pgm.addConstraint(
        "users",
        "users_status_check",
        {
            check: "status IN ('ACTIVE', 'SUSPENDED')"
        }
    );
};

export const down = (pgm) => {
    pgm.dropTable("users");
};