export const up = (pgm) => {
    pgm.createTable("divisions", {
        id: {
            type: "bigserial",
            primaryKey: true
        },

        name: {
            type: "varchar(100)",
            notNull: true,
            unique: true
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
};

export const down = (pgm) => {
    pgm.dropTable("divisions");
};