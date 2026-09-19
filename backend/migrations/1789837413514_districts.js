export const up = (pgm) => {
    pgm.createTable("districts", {
        id: {
            type: "bigserial",
            primaryKey: true
        },

        division_id: {
            type: "bigint",
            notNull: true,
            references: "divisions(id)",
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
        "districts",
        "districts_division_name_unique",
        {
            unique: ["division_id", "name"]
        }
    );
};

export const down = (pgm) => {
    pgm.dropTable("districts");
};