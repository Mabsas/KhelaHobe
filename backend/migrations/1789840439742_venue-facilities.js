export const up = (pgm) => {
    pgm.createTable("venue_facilities", {
        venue_id: {
            type: "bigint",
            notNull: true,
            references: "venues(id)",
            onDelete: "CASCADE",
            onUpdate: "CASCADE"
        },

        facility_id: {
            type: "bigint",
            notNull: true,
            references: "facilities(id)",
            onDelete: "CASCADE",
            onUpdate: "CASCADE"
        }
    });

    pgm.addConstraint(
        "venue_facilities",
        "venue_facilities_pkey",
        {
            primaryKey: ["venue_id", "facility_id"]
        }
    );
};

export const down = (pgm) => {
    pgm.dropTable("venue_facilities");
};