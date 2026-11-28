import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import rateLimit from "express-rate-limit";
import authRoutes from "./routes/authRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import permitRoutes from "./routes/permitRoutes.js";
import safetyRoutes from "./routes/safetyRoutes.js";
import referenceRoutes from "./routes/referenceRoutes.js";
import companyRoutes from "./routes/companyRoutes.js";
import profileRoutes from "./routes/profileRoutes.js";
import kioskRoutes from "./routes/kioskRoutes.js";
import { notFound, errorHandler } from "./middleware/error.js";

const app = express();
app.use(helmet());
app.use(
  cors({ origin: process.env.CLIENT_URL?.split(",") || [], credentials: true }),
);
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: false, limit: "1mb" }));
if (process.env.NODE_ENV !== "production") app.use(morgan("dev"));
app.use(
  "/api",
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 500,
    standardHeaders: true,
    legacyHeaders: false,
  }),
);
app.get("/api/health", (req, res) =>
  res.json({
    status: "ok",
    service: "SAFI API",
    time: new Date().toISOString(),
  }),
);
app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/permits", permitRoutes);
app.use("/api/safety", safetyRoutes);
app.use("/api/reference", referenceRoutes);
app.use("/api/companies", companyRoutes);
app.use("/api/profiles", profileRoutes);
app.use("/api/kiosk", kioskRoutes);
app.use(notFound);
app.use(errorHandler);
export default app;
