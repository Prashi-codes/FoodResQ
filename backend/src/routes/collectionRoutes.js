
const express = require("express");
const router = express.Router();

const {
  createCollectionRequest,
  getCollections,
  approveCollection,
  rejectCollection,
  markAsCollected,
  getImpactStats
} = require("../controllers/collectionController");
const {
  protect,
  authorizeRoles
} = require("../middleware/authMiddleware");

// CREATE COLLECTION REQUEST
router.post(
  "/",
  protect,
  authorizeRoles("customer", "ngo", "volunteer"),
  createCollectionRequest
);

// FOOD RESCUE IMPACT STATISTICS
router.get(
  "/impact",
  protect,
  authorizeRoles("customer", "ngo", "volunteer", "provider", "admin"),
  getImpactStats
);

// VIEW COLLECTION REQUESTS
router.get(
  "/",
  protect,
  authorizeRoles("customer", "ngo", "volunteer", "provider", "admin"),
  getCollections
);

// PROVIDER APPROVES REQUEST
router.patch(
  "/:id/approve",
  protect,
  authorizeRoles("provider", "admin"),
  approveCollection
);

// PROVIDER REJECTS REQUEST
router.patch(
  "/:id/reject",
  protect,
  authorizeRoles("provider", "admin"),
  rejectCollection
);

// CONFIRM FOOD COLLECTION
router.patch(
  "/:id/collected",
  protect,
  authorizeRoles("provider", "admin"),
  markAsCollected
);

module.exports = router;
