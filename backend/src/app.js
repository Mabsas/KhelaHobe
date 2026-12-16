
import express from "express";
import cors from "cors";
import healthRoutes from "./routes/healthRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import testRoutes from "./routes/testRoutes.js";
import errorMiddleware from "./middleware/errorMiddleware.js";
import superAdminRoutes from "./routes/superAdminRoutes.js";
import activityRequestRoutes from "./routes/activityRequestRoutes.js";
import categoryRoutes from "./routes/categoryRoutes.js";
import activityRoutes from "./routes/activityRoutes.js";
import areaRoutes from "./routes/areaRoutes.js";
import areaRequestRoutes from "./routes/areaRequestRoutes.js";
import areaRequestManagementRoutes from "./routes/areaRequestManagementRoutes.js";
import locationRoutes from "./routes/locationRoutes.js";
import venueRoutes from "./routes/venueRoutes.js";
import activityRequestManagementRoutes from "./routes/activityRequestManagementRoutes.js";
import venueManagementRoutes from "./routes/venueManagementRoutes.js";
import resourceRoutes from "./routes/resourceRoutes.js";
import resourceImageRoutes from "./routes/resourceImageRoutes.js";
import gameRoutes from "./routes/gameRoutes.js";
import resourceGameRoutes from "./routes/resourceGameRoutes.js";
import operatingHoursRoutes from "./routes/operatingHoursRoutes.js";
import blockedSlotRoutes from "./routes/blockedSlotRoutes.js";
import availabilityRoutes from "./routes/availabilityRoutes.js";
import bookingRoutes from "./routes/bookingRoutes.js";
import ownerBookingRoutes from "./routes/ownerBookingRoutes.js";
import reviewRoutes from "./routes/reviewRoutes.js";
import publicActivityRoutes from "./routes/publicActivityRoutes.js";
import publicVenueRoutes from "./routes/publicVenueRoutes.js";
import venueImageRoutes from "./routes/venueImageRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";

const app = express();

// Allow only the known frontend origins to access the backend.
const normalizeOrigin = (value) => {
  if (!value) return null;

  try {
    return new URL(value).origin;
  } catch {
    return null;
  }
};

const allowedOrigins = new Set(
  [
    "http://localhost:5173",
    "https://khela-hobe-two.vercel.app",
    process.env.FRONTEND_URL,
  ]
    .map(normalizeOrigin)
    .filter(Boolean)
);

app.use(
  cors({
    origin: (origin, callback) => {
      // Requests without an Origin header (e.g. server-to-server/health checks)
      // are not browser cross-origin requests and remain allowed.
      if (!origin || allowedOrigins.has(normalizeOrigin(origin))) {
        return callback(null, true);
      }

      console.warn(`[CORS] Rejected origin: ${origin}`);
      return callback(new Error("Not allowed by CORS"));
    },
    methods: ["GET", "POST", "PATCH", "PUT", "DELETE", "OPTIONS"],
    credentials: true,
  })
);

// Lightweight API timing diagnostics. Slow requests are logged so production
// latency can be traced to specific endpoints without logging request data.
app.use((req, res, next) => {
  const startedAt = process.hrtime.bigint();

  res.on("finish", () => {
    const durationMs = Number(process.hrtime.bigint() - startedAt) / 1_000_000;
    const log = durationMs >= 500 ? console.warn : console.info;

    log(
      `[API] ${req.method} ${req.path} ${res.statusCode} ${durationMs.toFixed(1)}ms`
    );
  });

  next();
});

// Parse incoming JSON request bodies
app.use(express.json());

// API routes
app.use("/api/v1", healthRoutes);
app.use("/api/v1/notifications", notificationRoutes);
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/test", testRoutes);
app.use("/api/v1/super-admin", superAdminRoutes);
app.use("/api/v1/owner", activityRequestRoutes);
app.use("/api/v1", categoryRoutes);
app.use("/api/v1/super-admin", activityRoutes);
app.use("/api/v1/super-admin", areaRoutes);
app.use("/api/v1/owner", areaRequestRoutes);
app.use("/api/v1/super-admin", areaRequestManagementRoutes);
app.use("/api/v1/locations", locationRoutes);
app.use("/api/v1/owner", venueRoutes);
app.use("/api/v1/super-admin", activityRequestManagementRoutes);
app.use("/api/v1/super-admin", venueManagementRoutes);
app.use("/api/v1/owner", resourceRoutes);
app.use("/api/v1/owner", resourceImageRoutes);
app.use("/api/v1/owner", gameRoutes);
app.use("/api/v1/owner", resourceGameRoutes);
app.use("/api/v1/owner", operatingHoursRoutes);
app.use("/api/v1/owner", blockedSlotRoutes);
app.use("/api/v1", availabilityRoutes);
app.use("/api/v1/bookings", bookingRoutes);
app.use("/api/v1/owner", ownerBookingRoutes);
app.use("/api/v1", reviewRoutes);
app.use("/api/v1", publicActivityRoutes);
app.use("/api/v1/public", publicVenueRoutes);
app.use("/api/v1/owner", venueImageRoutes);



// Centralized error-handling middleware
app.use(errorMiddleware);

export default app;