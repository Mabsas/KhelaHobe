import "./config/env.js";
import app from "./app.js";
import pool from "./db/pool.js";
import { completeExpiredBookings } from "./services/bookingCompletionService.js";

const PORT = process.env.PORT || 5000;

const startServer = async () => {
    try {
        await pool.query("SELECT NOW()");

        console.log("PostgreSQL database connected successfully");

        // Run once when the server starts.
        const completedCount = await completeExpiredBookings();

        console.log(
            `Automatically completed ${completedCount} expired bookings`
        );

        // Check for expired confirmed bookings every 60 seconds.
        setInterval(async () => {
            try {
                const count = await completeExpiredBookings();

                if (count > 0) {
                    console.log(
                        `Automatically completed ${count} expired bookings`
                    );
                }
            } catch (error) {
                console.error(
                    "Booking completion check failed:",
                    error.message
                );
            }
        }, 60 * 1000);

        app.listen(PORT, () => {
            console.log(`KhelaHobe backend running on port ${PORT}`);
        });
    } catch (error) {
        console.error("Database connection failed:", error.message);
        process.exit(1);
    }
};

startServer();