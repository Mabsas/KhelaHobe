
import express from "express";
import healthRoutes from "./routes/healthRoutes.js";
import authRoutes from "./routes/authRoutes.js";

const app = express();

// Parse incoming JSON request bodies
app.use(express.json());

// API routes
app.use("/api/v1", healthRoutes);
app.use("/api/v1/auth", authRoutes);

export default app;