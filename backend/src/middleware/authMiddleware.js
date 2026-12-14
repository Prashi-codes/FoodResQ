
const jwt = require("jsonwebtoken");
const User = require("../models/User");

// PROTECT ROUTES USING JWT AUTHENTICATION
const protect = async (req, res, next) => {
  try {
    console.log("\n========== FOODRESQ AUTH DEBUG ==========");
    console.log("Request URL:", req.originalUrl);
    console.log("Request Method:", req.method);
    console.log(
      "Authorization header exists:",
      !!req.headers.authorization
    );

    console.log(
      "Bearer prefix exists:",
      req.headers.authorization?.startsWith("Bearer ") || false
    );

    let token = null;

    // EXTRACT TOKEN FROM AUTHORIZATION HEADER
    const authHeader = req.headers.authorization;

    if (authHeader && authHeader.startsWith("Bearer ")) {
      token = authHeader.split(" ")[1];
    }

    console.log("Token extracted:", !!token);
    console.log("JWT_SECRET configured:", !!process.env.JWT_SECRET);
    console.log("========================================\n");

    // CHECK TOKEN
    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Not authorized. Please login first.",
      });
    }

    // CHECK JWT SECRET
    if (!process.env.JWT_SECRET) {
      console.error("FOODRESQ ERROR: JWT_SECRET is missing.");

      return res.status(500).json({
        success: false,
        message: "Authentication configuration error.",
      });
    }

    // VERIFY TOKEN
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (!decoded.id) {
      return res.status(401).json({
        success: false,
        message: "Invalid authentication token.",
      });
    }

    // FIND USER
    const user = await User.findById(decoded.id);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User not found.",
      });
    }

    if (!user.isActive) {
      return res.status(401).json({
        success: false,
        message: "Your account is inactive.",
      });
    }

    // ATTACH USER TO REQUEST
    req.user = user;

    console.log("Authenticated user:", user.email);
    console.log("Authenticated role:", user.role);

    next();

  } catch (error) {
    console.error("FOODRESQ AUTH ERROR:", error.name);
    console.error("Authentication message:", error.message);

    return res.status(401).json({
      success: false,
      message:
        error.name === "TokenExpiredError"
          ? "Your login session has expired. Please login again."
          : "Invalid or expired authentication token.",
    });
  }
};

// RESTRICT ACCESS BY ROLE
const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: "You do not have permission to access this resource.",
      });
    }

    next();
  };
};

module.exports = {
  protect,
  authorizeRoles,
};
