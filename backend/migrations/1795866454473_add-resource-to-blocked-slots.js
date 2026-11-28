
export const up = (pgm) => {
    pgm.addColumn("blocked_slots", {
        resource_id: {
            type: "bigint",
            references: "resources(id)",
            onDelete: "CASCADE",
            onUpdate: "CASCADE"
        }
    });

    pgm.createIndex("blocked_slots", "resource_id");
};

export const down = (pgm) => {
    pgm.dropIndex("blocked_slots", "resource_id");
    pgm.dropColumn("blocked_slots", "resource_id");
};
