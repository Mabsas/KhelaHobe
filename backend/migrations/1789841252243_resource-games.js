export const up = (pgm) => {
    pgm.createTable("resource_games", {
        resource_id: {
            type: "bigint",
            notNull: true,
            references: "resources(id)",
            onDelete: "CASCADE",
            onUpdate: "CASCADE"
        },

        game_id: {
            type: "bigint",
            notNull: true,
            references: "games(id)",
            onDelete: "CASCADE",
            onUpdate: "CASCADE"
        }
    });

    pgm.addConstraint(
        "resource_games",
        "resource_games_pkey",
        {
            primaryKey: ["resource_id", "game_id"]
        }
    );
};

export const down = (pgm) => {
    pgm.dropTable("resource_games");
};