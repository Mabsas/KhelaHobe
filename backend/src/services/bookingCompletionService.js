
import pool from "../db/pool.js";

// Automatically complete confirmed bookings whose end time has passed.
const completeExpiredBookings = async () => {
    const result = await pool.query(
        `
            UPDATE bookings
            SET status = 'COMPLETED'
            WHERE status = 'CONFIRMED'
              AND end_time <= NOW()
        `
    );

    return result.rowCount;
};

export {
    completeExpiredBookings
};
