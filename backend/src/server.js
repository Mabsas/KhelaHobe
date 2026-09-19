import "./config/env.js";
import app from "./app.js";
import pool from "./db/pool.js";

const PORT = process.env.PORT || 5000;

const startServer = async () => {
    try {
        await pool.query("SELECT NOW()");

        console.log("PostgreSQL database connected successfully");

        app.listen(PORT, () => {
            console.log(`KhelaHobe backend running on port ${PORT}`);
        });
    } catch (error) {
        console.error("Database connection failed:", error.message);
        process.exit(1);
    }
};

startServer();