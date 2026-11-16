
const mongoose = require("mongoose");

const foodRecordSchema = new mongoose.Schema(
  {
    provider: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    foodName: {
      type: String,
      required: true,
      trim: true
    },
    category: {
      type: String,
      enum: ["Meals", "Fruits", "Vegetables", "Bakery", "Other"],
      required: true
    },
    preparedQuantity: {
      type: Number,
      required: true,
      min: 0
    },
    consumedQuantity: {
      type: Number,
      default: 0,
      min: 0
    },
    expectedConsumption: {
      type: Number,
      required: true,
      min: 0
    },
    unit: {
      type: String,
      enum: ["kg", "plates", "items"],
      default: "plates"
    },
    mealPeriod: {
      type: String,
      enum: ["Breakfast", "Lunch", "Snacks", "Dinner"],
      required: true
    },
    recordDate: {
      type: Date,
      required: true
    },
    location: {
      type: String,
      required: true
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("FoodRecord", foodRecordSchema);
