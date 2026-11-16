
const express = require("express");
const router = express.Router();

const {
  createSurplusListing,
  getSurplusListings,
  getMySurplusListings
} = require("../controllers/surplusController");

const {
  protect,
  authorizeRoles
} = require("../middleware/authMiddleware");

// PROVIDER CREATES A SURPLUS LISTING
router.post(
  "/",
  protect,
  authorizeRoles("provider", "admin"),
  createSurplusListing
);

// PROVIDER VIEWS THEIR OWN LISTINGS
router.get(
  "/my-listings",
  protect,
  authorizeRoles("provider", "admin"),
  getMySurplusListings
);

// CUSTOMERS, NGOS AND PROVIDERS VIEW AVAILABLE LISTINGS
router.get(
  "/",
  protect,
  authorizeRoles("customer", "ngo", "volunteer", "provider", "admin"),
  getSurplusListings
);

module.exports = router;
