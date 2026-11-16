
const express = require("express");
const router = express.Router();

const { predictSurplus } = require("../controllers/aiController");
const {
  protect,
  authorizeRoles
} = require("../middleware/authMiddleware");

// Protected AI prediction route
router.post(
  "/predict",
  protect,
  authorizeRoles("provider", "admin"),
  predictSurplus
);

module.exports = router;
