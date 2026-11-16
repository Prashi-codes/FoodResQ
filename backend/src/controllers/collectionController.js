
const mongoose = require("mongoose");
const Collection = require("../models/Collection");
const SurplusListing = require("../models/SurplusListing");
const User = require("../models/User");

// CREATE COLLECTION REQUEST
const createCollectionRequest = async (req, res) => {
  try {
    const { surplusListingId, quantityCollected, notes } = req.body;

    if (!surplusListingId || quantityCollected === undefined) {
      return res.status(400).json({
        success: false,
        message: "Listing ID and requested quantity are required"
      });
    }

    if (!mongoose.Types.ObjectId.isValid(surplusListingId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid surplus listing ID"
      });
    }

    const quantity = Number(quantityCollected);

    if (!Number.isFinite(quantity) || quantity <= 0) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid quantity"
      });
    }

    const listing = await SurplusListing.findById(surplusListingId);

    if (!listing) {
      return res.status(404).json({
        success: false,
        message: "Surplus listing not found"
      });
    }

    if (
      !["Available", "Partially Collected"].includes(listing.status) ||
      listing.availableUntil <= new Date() ||
      listing.quantityAvailable <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "This food listing is no longer available"
      });
    }

    if (quantity > listing.quantityAvailable) {
      return res.status(400).json({
        success: false,
        message: "Requested quantity exceeds available food"
      });
    }

    if (String(listing.provider) === String(req.user._id)) {
      return res.status(403).json({
        success: false,
        message: "You cannot request your own food listing"
      });
    }

    const collection = await Collection.create({
      surplusListing: listing._id,
      collector: req.user._id,
      quantityCollected: quantity,
      status: "Requested",
      notes: notes || ""
    });

    return res.status(201).json({
      success: true,
      message: "Collection request submitted successfully",
      collection
    });

  } catch (error) {
    console.error("Create collection request error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to create collection request"
    });
  }
};


// GET COLLECTION REQUESTS
const getCollections = async (req, res) => {
  try {
    let filter = {};

    if (req.user.role === "provider") {
      const providerListings = await SurplusListing.find({
        provider: req.user._id
      }).select("_id");

      filter.surplusListing = {
        $in: providerListings.map(listing => listing._id)
      };

    } else if (req.user.role !== "admin") {
      filter.collector = req.user._id;
    }

    const collections = await Collection.find(filter)
      .populate("collector", "name email")
      .populate("surplusListing")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: collections.length,
      collections
    });

  } catch (error) {
    console.error("Get collections error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve collection requests"
    });
  }
};


// CHECK COLLECTION ACCESS
const checkCollectionAccess = async (collection, user) => {
  const listing = await SurplusListing.findById(
    collection.surplusListing
  );

  if (!listing) {
    return null;
  }

  if (
    user.role !== "admin" &&
    String(listing.provider) !== String(user._id)
  ) {
    return null;
  }

  return listing;
};


// APPROVE COLLECTION REQUEST
const approveCollection = async (req, res) => {
  try {
    const collection = await Collection.findById(req.params.id);

    if (!collection) {
      return res.status(404).json({
        success: false,
        message: "Collection request not found"
      });
    }

    const listing = await checkCollectionAccess(collection, req.user);

    if (!listing) {
      return res.status(403).json({
        success: false,
        message: "You cannot manage this collection request"
      });
    }

    if (collection.status !== "Requested") {
      return res.status(400).json({
        success: false,
        message: "Only requested collections can be approved"
      });
    }

    if (
      listing.availableUntil <= new Date() ||
      !["Available", "Partially Collected"].includes(listing.status) ||
      listing.quantityAvailable < collection.quantityCollected
    ) {
      return res.status(400).json({
        success: false,
        message: "Insufficient or expired surplus food"
      });
    }

    collection.status = "Approved";
    await collection.save();

    return res.status(200).json({
      success: true,
      message: "Collection request approved successfully",
      collection
    });

  } catch (error) {
    console.error("Approve collection error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to approve collection"
    });
  }
};


// REJECT COLLECTION REQUEST
const rejectCollection = async (req, res) => {
  try {
    const collection = await Collection.findById(req.params.id);

    if (!collection) {
      return res.status(404).json({
        success: false,
        message: "Collection request not found"
      });
    }

    const listing = await checkCollectionAccess(collection, req.user);

    if (!listing) {
      return res.status(403).json({
        success: false,
        message: "You cannot manage this collection request"
      });
    }

    if (collection.status !== "Requested") {
      return res.status(400).json({
        success: false,
        message: "Only requested collections can be rejected"
      });
    }

    collection.status = "Cancelled";
    await collection.save();

    return res.status(200).json({
      success: true,
      message: "Collection request rejected successfully",
      collection
    });

  } catch (error) {
    console.error("Reject collection error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to reject collection"
    });
  }
};


// MARK FOOD AS COLLECTED
const markAsCollected = async (req, res) => {
  const session = await mongoose.startSession();

  try {
    let updatedCollection;

    await session.withTransaction(async () => {

      const collection = await Collection.findById(
        req.params.id
      ).session(session);

      if (!collection) {
        const error = new Error("Collection request not found");
        error.statusCode = 404;
        throw error;
      }

      const listing = await SurplusListing.findById(
        collection.surplusListing
      ).session(session);

      if (!listing) {
        const error = new Error("Surplus listing not found");
        error.statusCode = 404;
        throw error;
      }

      if (
        req.user.role !== "admin" &&
        String(listing.provider) !== String(req.user._id)
      ) {
        const error = new Error(
          "You cannot manage this collection request"
        );
        error.statusCode = 403;
        throw error;
      }

      if (collection.status !== "Approved") {
        const error = new Error(
          "Only approved requests can be marked as collected"
        );
        error.statusCode = 400;
        throw error;
      }

      const quantity = collection.quantityCollected;
      const remaining = listing.quantityAvailable - quantity;

      if (
        listing.availableUntil <= new Date() ||
        !["Available", "Partially Collected"].includes(listing.status) ||
        remaining < 0
      ) {
        const error = new Error(
          "Insufficient or expired surplus food"
        );
        error.statusCode = 400;
        throw error;
      }

      // UPDATE AVAILABLE FOOD QUANTITY
      const listingUpdate = await SurplusListing.updateOne(
        {
          _id: listing._id,
          quantityAvailable: { $gte: quantity },
          status: { $in: ["Available", "Partially Collected"] }
        },
        {
          $inc: {
            quantityAvailable: -quantity
          },
          $set: {
            status: remaining === 0
              ? "Collected"
              : "Partially Collected"
          }
        },
        { session }
      );

      if (listingUpdate.modifiedCount !== 1) {
        const error = new Error(
          "Unable to update available food quantity"
        );
        error.statusCode = 409;
        throw error;
      }

      // UPDATE COLLECTION STATUS
      const collectionUpdate = await Collection.updateOne(
        {
          _id: collection._id,
          status: "Approved"
        },
        {
          $set: {
            status: "Collected",
            collectedAt: new Date()
          }
        },
        { session }
      );

      if (collectionUpdate.modifiedCount !== 1) {
        const error = new Error(
          "Collection status could not be updated"
        );
        error.statusCode = 409;
        throw error;
      }

      updatedCollection = await Collection.findById(
        collection._id
      ).session(session);

    });

    return res.status(200).json({
      success: true,
      message: "Food collection completed successfully",
      collection: updatedCollection
    });

  } catch (error) {
    console.error("Mark collected error:", error.message);

    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.statusCode
        ? error.message
        : "Unable to complete food collection"
    });

  } finally {
    await session.endSession();
  }
};

// GET FOOD RESCUE IMPACT STATISTICS
const getImpactStats = async (req, res) => {
  try {
    const now = new Date();

    const [
      successfulCollections,
      pendingRequests,
      activeProviderIds
    ] = await Promise.all([
      Collection.find({ status: "Collected" })
        .populate("surplusListing", "unit")
        .lean(),

      Collection.countDocuments({ status: "Requested" }),

      SurplusListing.distinct("provider", {
        status: { $in: ["Available", "Partially Collected"] },
        availableUntil: { $gt: now },
        quantityAvailable: { $gt: 0 }
      })
    ]);

    let rescued = {
      kg: 0,
      plates: 0,
      items: 0
    };

    const uniqueCollectors = new Set();

    successfulCollections.forEach((collection) => {
      const unit = collection.surplusListing?.unit;

      if (unit && Object.prototype.hasOwnProperty.call(rescued, unit)) {
        rescued[unit] += Number(collection.quantityCollected) || 0;
      }

      if (collection.collector) {
        uniqueCollectors.add(String(collection.collector));
      }
    });

    return res.status(200).json({
      success: true,
      impact: {
        successfulCollections: successfulCollections.length,
        foodRescued: rescued,
        activeProviders: activeProviderIds.length,
        participatingCollectors: uniqueCollectors.size,
        pendingRequests
      }
    });

  } catch (error) {
    console.error("Impact statistics error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve impact statistics"
    });
  }
};

// EXPORT ALL FUNCTIONS
module.exports = {
  createCollectionRequest,
  getCollections,
  approveCollection,
  rejectCollection,
  markAsCollected,
  getImpactStats
};
