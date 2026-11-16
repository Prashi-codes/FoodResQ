
const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },

    password: {
      type: String,
      required: true,
      select: false
    },

    phone: {
      type: String,
      default: ""
    },

    role: {
      type: String,
      enum: ["admin", "provider", "ngo", "volunteer", "customer"],
      default: "customer"
    },

    address: {
      type: String,
      default: ""
    },

    // PROVIDER BUSINESS DETAILS
    businessName: {
      type: String,
      trim: true,
      default: ""
    },

    businessType: {
      type: String,
      enum: [
        "",
        "Hotel",
        "Restaurant",
        "Bakery",
        "Canteen",
        "Catering Service",
        "Other"
      ],
      default: ""
    },

    businessAddress: {
      type: String,
      trim: true,
      default: ""
    },

    businessPhone: {
      type: String,
      trim: true,
      default: ""
    },

    isActive: {
      type: Boolean,
      default: true
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);
