export const up = (pgm) => {
    pgm.createTable("areas", {
        id: {
            type: "bigserial",
            primaryKey: true
        },

        district_id: {
            type: "bigint",
            notNull: true,
            references: "districts(id)",
            onDelete: "RESTRICT",
            onUpdate: "CASCADE"
        },

        name: {
            type: "varchar(100)",
            notNull: true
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
        "areas",
        "areas_district_name_unique",
        {
            unique: ["district_id", "name"]
        }
    );
};

export const down = (pgm) => {
    pgm.dropTable("areas");
};