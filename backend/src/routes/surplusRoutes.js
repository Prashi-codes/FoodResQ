
const express = require("express");
const router = express.Router();

const {
  createSurplusListing,
  getSurplusListings,
  getMySurplusListings,
} = require("../controllers/surplusController");

const {
  protect,
  authorizeRoles,
} = require("../middleware/authMiddleware");

const uploadFoodImage = require("../middleware/uploadFoodImage");

const providerAdminAuthorization = authorizeRoles("provider", "admin");

const handlers = {
  protect,
  authorizeRoles,
  providerAdminAuthorization,
  uploadFoodImage,
  createSurplusListing,
};

console.log("\n========== FOODRESQ ROUTE DIAGNOSTIC ==========");

for (const [name, handler] of Object.entries(handlers)) {
  console.log(`${name}: ${typeof handler}`);

  if (typeof handler !== "function") {
    throw new Error(
      `FOODRESQ FIX REQUIRED: ${name} is not a function. Check its export/import.`
    );
  }
}

console.log("================================================\n");

router.post(
  "/",
  protect,
  providerAdminAuthorization,
  uploadFoodImage,
  createSurplusListing
);

router.get(
  "/my-listings",
  protect,
  authorizeRoles("provider", "admin"),
  getMySurplusListings
);

router.get(
  "/",
  protect,
  authorizeRoles("customer", "ngo", "volunteer", "provider", "admin"),
  getSurplusListings
);

module.exports = router;
