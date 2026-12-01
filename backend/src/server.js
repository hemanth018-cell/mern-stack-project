const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const path = require("path");
const fs = require("fs");
const mongoose = require("mongoose");
const connectDB = require("./config/db");

// Load Environment Variables
dotenv.config();

if (!process.env.JWT_SECRET) {
  console.warn("⚠️ JWT_SECRET environment variable is not set");
}

// Connect Database
connectDB();

const app = express();

// Trust Render's reverse proxy for accurate client IP / protocol headers
app.set("trust proxy", 1);

// Configure CORS for single-origin and optional separate frontend origin(s)
const allowedOrigins = process.env.CLIENT_URL
  ? process.env.CLIENT_URL.split(",")
      .map((origin) => origin.trim())
      .filter(Boolean)
  : [];

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(
  cors({
    origin: allowedOrigins.length > 0 ? allowedOrigins : true,
    credentials: true,
  })
);

// Import Routes
const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");
const startupRoutes = require("./routes/startupRoutes");
const investorRoutes = require("./routes/investorRoutes");
const matchRoutes = require("./routes/matchRoutes");

// Health Check Route for Render
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    status: "ok",
    uptime: process.uptime(),
    dbConnected: mongoose.connection.readyState === 1,
  });
});

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/user", userRoutes);

// Startup Routes
app.use("/api/startup", startupRoutes);

// Investor Routes
app.use("/api/investor", investorRoutes);

// Match Routes
app.use("/api/match", matchRoutes);

// Handle Unknown API Routes
app.use("/api", (req, res) => {
  res.status(404).json({
    success: false,
    message: "Route Not Found",
  });
});

// Serve Frontend Static Build in Production when available
const frontendDistPath = path.resolve(__dirname, "../../frontend/dist");
const frontendIndexPath = path.join(frontendDistPath, "index.html");

if (fs.existsSync(frontendIndexPath)) {
  app.use(express.static(frontendDistPath));

  app.get("/{*splat}", (req, res) => {
    res.sendFile("index.html", { root: frontendDistPath });
  });
} else {
  // Home Route when running API standalone
  app.get("/", (req, res) => {
    res.send("🚀 AI Startup Funding Platform API is Running...");
  });

  // Handle Unknown Routes
  app.use((req, res) => {
    res.status(404).json({
      success: false,
      message: "Route Not Found",
    });
  });
}

// Global Error Handler
app.use((err, req, res, next) => {
  console.error(err.stack);

  res.status(500).json({
    success: false,
    message: err.message || "Internal Server Error",
  });
});

// Start Server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
