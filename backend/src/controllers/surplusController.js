const SurplusListing = require("../models/SurplusListing");

// CREATE SURPLUS LISTING
const createSurplusListing = async (req, res) => {
  try {
    const {
      foodName,
      category,
      quantityAvailable,
      unit,
      price,
      pickupAddress,
      location,
      preparedAt,
      availableUntil,
      description,
    } = req.body;

    if (
      !foodName ||
      !category ||
      quantityAvailable === undefined ||
      !pickupAddress ||
      !availableUntil
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required listing details",
      });
    }

    // Validate selected map coordinates
    if (
      !location ||
      location.latitude === undefined ||
      location.longitude === undefined
    ) {
      return res.status(400).json({
        success: false,
        message: "Please select a pickup location on the map",
      });
    }

    const latitude = Number(location.latitude);
    const longitude = Number(location.longitude);

    if (
      !Number.isFinite(latitude) ||
      !Number.isFinite(longitude) ||
      latitude < -90 ||
      latitude > 90 ||
      longitude < -180 ||
      longitude > 180
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid pickup location coordinates",
      });
    }

    const quantity = Number(quantityAvailable);
    const listingPrice = Number(price ?? 0);
    const expiry = new Date(availableUntil);

    if (
      !Number.isFinite(quantity) ||
      quantity <= 0 ||
      !Number.isFinite(listingPrice) ||
      listingPrice < 0 ||
      !Number.isFinite(expiry.getTime()) ||
      expiry <= new Date()
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid quantity, price or availability deadline",
      });
    }

    const listing = await SurplusListing.create({
      provider: req.user._id,
      foodName,
      category,
      quantityAvailable: quantity,
      unit: unit || "plates",
      price: listingPrice,
      pickupAddress,

      location: {
        latitude,
        longitude,
      },

      preparedAt: preparedAt || new Date(),
      availableUntil: expiry,
      description,
    });

    return res.status(201).json({
      success: true,
      message: "Surplus listing created successfully",
      listing,
    });
  } catch (error) {
    console.error("Create listing error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to create surplus listing",
    });
  }
};

// GET AVAILABLE SURPLUS LISTINGS
const getSurplusListings = async (req, res) => {
  try {
    const listings = await SurplusListing.find({
      status: { $in: ["Available", "Partially Collected"] },
      availableUntil: { $gt: new Date() },
      quantityAvailable: { $gt: 0 },
    })
      .populate(
        "provider",
        "name email businessName businessType businessAddress businessPhone"
      )
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: listings.length,
      listings,
    });
  } catch (error) {
    console.error("Get listings error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve surplus listings",
    });
  }
};

// GET ALL LISTINGS CREATED BY LOGGED-IN PROVIDER
const getMySurplusListings = async (req, res) => {
  try {
    const listings = await SurplusListing.find({
      provider: req.user._id,
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: listings.length,
      listings,
    });
  } catch (error) {
    console.error("Get provider listings error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve your food listings",
    });
  }
};

module.exports = {
  createSurplusListing,
  getSurplusListings,
  getMySurplusListings,
};