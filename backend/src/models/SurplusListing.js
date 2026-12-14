
const mongoose = require("mongoose");

const surplusListingSchema = new mongoose.Schema(
  {
    foodRecord: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "FoodRecord",
      default: null,
    },

    provider: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    foodName: {
      type: String,
      required: true,
      trim: true,
    },

    category: {
      type: String,
      enum: ["Meals", "Fruits", "Vegetables", "Bakery", "Other"],
      required: true,
    },

    quantityAvailable: {
      type: Number,
      required: true,
      min: 0,
    },

    unit: {
      type: String,
      enum: ["kg", "plates", "items"],
      default: "plates",
    },

    price: {
      type: Number,
      default: 0,
      min: 0,
    },

    pickupAddress: {
      type: String,
      required: true,
    },

    location: {
      latitude: {
        type: Number,
        min: -90,
        max: 90,
      },
      longitude: {
        type: Number,
        min: -180,
        max: 180,
      },
    },

    preparedAt: {
      type: Date,
      required: true,
    },

    availableUntil: {
      type: Date,
      required: true,
    },

    status: {
      type: String,
      enum: [
        "Available",
        "Partially Collected",
        "Collected",
        "Expired",
      ],
      default: "Available",
    },

    description: {
      type: String,
      default: "",
    },

    // Food image uploaded by provider
    image: {
      url: {
        type: String,
        default: "",
      },
      publicId: {
        type: String,
        default: "",
      },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model(
  "SurplusListing",
  surplusListingSchema
);
