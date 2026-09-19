export const up = (pgm) => {
    pgm.createTable("venues", {
        id: {
            type: "bigserial",
            primaryKey: true
        },

        owner_id: {
            type: "bigint",
            notNull: true,
            references: "users(id)",
            onDelete: "RESTRICT",
            onUpdate: "CASCADE"
        },

        activity_id: {
            type: "bigint",
            notNull: true,
            references: "activities(id)",
            onDelete: "RESTRICT",
            onUpdate: "CASCADE"
        },

        area_id: {
            type: "bigint",
            notNull: true,
            references: "areas(id)",
            onDelete: "RESTRICT",
            onUpdate: "CASCADE"
        },

        name: {
            type: "varchar(150)",
            notNull: true
        },

        description: {
            type: "text"
        },

        full_address: {
            type: "text",
            notNull: true
        },

        phone: {
            type: "varchar(20)"
        },

        slot_duration_minutes: {
            type: "integer",
            notNull: true
        },

        status: {
            type: "varchar(30)",
            notNull: true,
            default: "DRAFT"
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
        "venues",
        "venues_status_check",
        {
            check: "status IN ('DRAFT', 'PENDING_APPROVAL', 'APPROVED', 'REJECTED', 'SUSPENDED')"
        }
    );

    pgm.addConstraint(
        "venues",
        "venues_slot_duration_check",
        {
            check: "slot_duration_minutes > 0"
        }
    );
};

export const down = (pgm) => {
    pgm.dropTable("venues");
};