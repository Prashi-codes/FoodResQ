
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const connectDB = require("./config/db");

const authRoutes = require("./routes/authRoutes");
const foodRoutes = require("./routes/foodRoutes");
const surplusRoutes = require("./routes/surplusRoutes");
const collectionRoutes = require("./routes/collectionRoutes");
const aiRoutes = require("./routes/aiRoutes");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Main route
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "FOODRESQ Backend is running!"
  });
});

// Health check
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "FOODRESQ API is healthy",
    status: "Running"
  });
});

// Authentication routes
app.use("/api/auth", authRoutes);

// Food records routes
app.use("/api/food-records", foodRoutes);

// Surplus routes
app.use("/api/surplus", surplusRoutes);

// Collection routes
app.use("/api/collections", collectionRoutes);

// AI prediction routes
app.use("/api/ai", aiRoutes);

// Start server after database connection
const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`FOODRESQ server running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();
