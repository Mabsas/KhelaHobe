
export const up = (pgm) => {
    pgm.addColumn("venue_images", {
        storage_key: {
            type: "text",
            notNull: true,
            default: "",
        },
    });

    pgm.createIndex("venue_images", "venue_id", {
        unique: true,
        name: "venue_images_venue_id_unique",
    });
};

export const down = (pgm) => {
    pgm.dropIndex("venue_images", "venue_id", {
        name: "venue_images_venue_id_unique",
    });

    pgm.dropColumn("venue_images", "storage_key");
};
