
const express = require("express");
const router = express.Router();

const {
  createFoodRecord,
  getFoodRecords
} = require("../controllers/foodController");

const {
  protect,
  authorizeRoles
} = require("../middleware/authMiddleware");

// Create food record
router.post(
  "/",
  protect,
  authorizeRoles("provider", "admin"),
  createFoodRecord
);

// Get food records
router.get(
  "/",
  protect,
  authorizeRoles("provider", "admin"),
  getFoodRecords
);

module.exports = router;
