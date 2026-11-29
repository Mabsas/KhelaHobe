
export const up = (pgm) => {
    // Add payment information to bookings.
    pgm.addColumns("bookings", {
        advance_amount: {
            type: "numeric(10, 2)",
            notNull: true,
            default: 0
        },

        payment_method: {
            type: "varchar(30)"
        },

        transaction_id: {
            type: "varchar(150)"
        },

        payment_status: {
            type: "varchar(20)",
            notNull: true,
            default: "PENDING"
        }
    });

    // Preserve existing bookings.
    pgm.sql(`
        UPDATE bookings
        SET payment_status = 'NOT_REQUIRED'
    `);

    // Update allowed booking statuses.
    pgm.dropConstraint(
        "bookings",
        "bookings_status_check"
    );

    pgm.addConstraint(
        "bookings",
        "bookings_status_check",
        {
            check: `
                status IN (
                    'PENDING',
                    'CONFIRMED',
                    'REJECTED',
                    'COMPLETED',
                    'CANCELLED',
                    'EXPIRED'
                )
            `
        }
    );

    // Validate payment statuses.
    pgm.addConstraint(
        "bookings",
        "bookings_payment_status_check",
        {
            check: `
                payment_status IN (
                    'PENDING',
                    'PAID',
                    'REJECTED',
                    'NOT_REQUIRED'
                )
            `
        }
    );

    // Advance payment cannot exceed total price.
    pgm.addConstraint(
        "bookings",
        "bookings_advance_amount_check",
        {
            check: "advance_amount >= 0 AND advance_amount <= total_price"
        }
    );

    // New bookings start as pending.
    pgm.alterColumn("bookings", "status", {
        default: "PENDING"
    });

    // Pending bookings must also prevent overlapping bookings.
    pgm.sql(`
        ALTER TABLE bookings
        DROP CONSTRAINT bookings_no_overlap;

        ALTER TABLE bookings
        ADD CONSTRAINT bookings_no_overlap
        EXCLUDE USING gist (
            resource_id WITH =,
            tstzrange(start_time, end_time, '[)') WITH &&
        )
        WHERE (status IN ('PENDING', 'CONFIRMED', 'COMPLETED'));
    `);
};

export const down = (pgm) => {
    // Remove the updated overlap constraint.
    pgm.sql(`
        ALTER TABLE bookings
        DROP CONSTRAINT bookings_no_overlap;
    `);

    // Restore original overlap protection.
    pgm.sql(`
        ALTER TABLE bookings
        ADD CONSTRAINT bookings_no_overlap
        EXCLUDE USING gist (
            resource_id WITH =,
            tstzrange(start_time, end_time, '[)') WITH &&
        )
        WHERE (status IN ('CONFIRMED', 'COMPLETED'));
    `);

    // Restore original booking status rules.
    pgm.dropConstraint(
        "bookings",
        "bookings_advance_amount_check"
    );

    pgm.dropConstraint(
        "bookings",
        "bookings_payment_status_check"
    );

    pgm.dropConstraint(
        "bookings",
        "bookings_status_check"
    );

    pgm.addConstraint(
        "bookings",
        "bookings_status_check",
        {
            check: "status IN ('CONFIRMED', 'COMPLETED', 'CANCELLED', 'EXPIRED')"
        }
    );

    // Restore original default status.
    pgm.alterColumn("bookings", "status", {
        default: "CONFIRMED"
    });

    // Remove payment columns.
    pgm.dropColumns("bookings", [
        "advance_amount",
        "payment_method",
        "transaction_id",
        "payment_status"
    ]);
};
