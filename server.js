/* ===========================================
 *  Server Entry Point
 *  - Loads environment variables
 *  - Configures Express middlewares
 *  - Connects to PostgreSQL & initializes tables
 *  - Starts the HTTP server
 * =========================================== */

require("dotenv").config();

const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const path = require("path");
const fs = require("fs");

const { initializeDatabase } = require("./config/db");
const studentRoutes = require("./routes/studentRoutes");

// ───────────────────────────────────────────
// Initialize Express App
// ───────────────────────────────────────────
const app = express();
const PORT = process.env.PORT || 5000;

// ───────────────────────────────────────────
// Ensure uploads directory exists
// ───────────────────────────────────────────
const uploadsDir = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
  console.log("📁 Created uploads directory");
}

// ───────────────────────────────────────────
// Middlewares
// ───────────────────────────────────────────

// CORS — allow frontend origin
app.use(
  cors({
    origin: process.env.CORS_ORIGIN || "http://localhost:3000",
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

// Request logging (dev mode)
app.use(morgan("dev"));

// Parse JSON & URL-encoded bodies
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve uploaded files as static assets
app.use("/uploads", express.static(uploadsDir));

// ───────────────────────────────────────────
// API Routes
// ───────────────────────────────────────────
app.use("/api/students", studentRoutes);

// ───────────────────────────────────────────
// Health Check Endpoint
// ───────────────────────────────────────────
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Student Management System API is running",
    timestamp: new Date().toISOString(),
  });
});

// ───────────────────────────────────────────
// 404 Handler — Catch unmatched routes
// ───────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.method} ${req.originalUrl} not found`,
  });
});

// ───────────────────────────────────────────
// Global Error Handler
// ───────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error("🔥 Unhandled Error:", err.message);

  // Multer file-size error
  if (err.code === "LIMIT_FILE_SIZE") {
    return res.status(413).json({
      success: false,
      message: "File too large. Maximum size is 5 MB",
    });
  }

  // Multer file-type error
  if (err.message && err.message.includes("Only image files are allowed")) {
    return res.status(400).json({
      success: false,
      message: err.message,
    });
  }

  res.status(500).json({
    success: false,
    message:
      process.env.NODE_ENV === "development"
        ? err.message
        : "Internal server error",
  });
});

// ───────────────────────────────────────────
// Start Server
// ───────────────────────────────────────────
const startServer = async () => {
  try {
    // Initialize database tables
    await initializeDatabase();

    app.listen(PORT, () => {
      console.log(`\nServer is running on http://localhost:${PORT}`);
      console.log(`API Base URL: http://localhost:${PORT}/api`);
      console.log(`Health Check: http://localhost:${PORT}/api/health`);
      console.log(`Environment: ${process.env.NODE_ENV || "development"}\n`);
    });
  } catch (error) {
    console.error("Failed to start server:", error.message);
    process.exit(1);
  }
};

startServer();
