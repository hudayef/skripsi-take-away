/**
 * =========================================
 * Skripizee — Express Application Entry
 * -----------------------------------------
 * Main Express application with middleware
 * stack, module routes, and error handling.
 * =========================================
 */

import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import cookieParser from "cookie-parser";
import dotenv from "dotenv";
import { rateLimit } from "express-rate-limit";

// Load environment variables
dotenv.config();

// Import routes
import authRoutes from "./modules/auth/auth.routes";
import userRoutes from "./modules/user/user.routes";
import thesisRoutes from "./modules/thesis/thesis.routes";
import aiRoutes from "./modules/ai/ai.routes";

const app = express();
const PORT = process.env.PORT || 4000;

// =========================================
// Middleware Stack
// =========================================

// Security headers
app.use(helmet());

// CORS configuration
app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:3000",
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: {
    success: false,
    error: "Too many requests. Please try again later.",
  },
  standardHeaders: true,
  legacyHeaders: false,
});
app.use("/api/", limiter);

// Body parsing
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Logging
if (process.env.NODE_ENV !== "test") {
  app.use(morgan("dev"));
}

// =========================================
// Routes
// =========================================

// Health check
app.get("/api/health", (_req, res) => {
  res.json({
    success: true,
    message: "Skripizee API is running",
    timestamp: new Date().toISOString(),
    version: "1.0.0",
  });
});

// Module routes
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/thesis", thesisRoutes);
app.use("/api/ai", aiRoutes);

// =========================================
// Error Handling
// =========================================

// 404 handler
app.use((_req, res) => {
  res.status(404).json({
    success: false,
    error: "Endpoint not found",
  });
});

// Global error handler
app.use(
  (
    err: Error & { statusCode?: number },
    _req: express.Request,
    res: express.Response,
    _next: express.NextFunction
  ) => {
    console.error("Error:", err.message);
    const statusCode = err.statusCode || 500;
    res.status(statusCode).json({
      success: false,
      error:
        process.env.NODE_ENV === "production"
          ? "Internal server error"
          : err.message,
    });
  }
);

// =========================================
// Start Server
// =========================================

app.listen(PORT, () => {
  console.log(`
  ╔══════════════════════════════════════╗
  ║       🎓 Skripizee API Server       ║
  ║──────────────────────────────────────║
  ║  Port: ${PORT}                          ║
  ║  Env:  ${process.env.NODE_ENV || "development"}                  ║
  ║  URL:  http://localhost:${PORT}          ║
  ╚══════════════════════════════════════╝
  `);
});

export default app;
