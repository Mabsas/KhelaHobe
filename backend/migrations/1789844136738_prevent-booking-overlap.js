export const up = (pgm) => {
    pgm.sql(`
        ALTER TABLE "bookings"
        ADD CONSTRAINT "bookings_no_overlap"
        EXCLUDE USING gist (
            resource_id WITH =,
            tstzrange(start_time, end_time, '[)') WITH &&
        )
        WHERE (status IN ('CONFIRMED', 'COMPLETED'));
    `);
};

export const down = (pgm) => {
    pgm.sql(`
        ALTER TABLE "bookings"
        DROP CONSTRAINT "bookings_no_overlap";
    `);
};