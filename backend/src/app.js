
import express from "express";
import healthRoutes from "./routes/healthRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import testRoutes from "./routes/testRoutes.js";
import errorMiddleware from "./middleware/errorMiddleware.js";

const app = express();

// Parse incoming JSON request bodies
app.use(express.json());

// API routes
app.use("/api/v1", healthRoutes);
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/test", testRoutes);





// Centralized error-handling middleware
app.use(errorMiddleware);

export default app;