export const up = (pgm) => {
    pgm.createTable("activities", {
        id: {
            type: "bigserial",
            primaryKey: true
        },

        category_id: {
            type: "bigint",
            notNull: true,
            references: "categories(id)",
            onDelete: "RESTRICT",
            onUpdate: "CASCADE"
        },

        name: {
            type: "varchar(100)",
            notNull: true
        },

        description: {
            type: "text"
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
        "activities",
        "activities_category_name_unique",
        {
            unique: ["category_id", "name"]
        }
    );
};

export const down = (pgm) => {
    pgm.dropTable("activities");
};