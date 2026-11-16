
const mongoose = require("mongoose");

const collectionSchema = new mongoose.Schema(
  {
    surplusListing: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "SurplusListing",
      required: true
    },
    collector: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    quantityCollected: {
      type: Number,
      required: true,
      min: 0
    },
    status: {
      type: String,
      enum: ["Requested", "Approved", "Collected", "Cancelled"],
      default: "Requested"
    },
    collectedAt: {
      type: Date,
      default: null
    },
    notes: {
      type: String,
      default: ""
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Collection", collectionSchema);
