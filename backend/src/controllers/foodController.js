
const FoodRecord = require("../models/FoodRecord");

// CREATE FOOD RECORD
const createFoodRecord = async (req, res) => {
  try {
    const {
      foodName,
      category,
      preparedQuantity,
      consumedQuantity,
      expectedConsumption,
      unit,
      mealPeriod,
      recordDate,
      location
    } = req.body;

    // Required field validation
    if (
      !foodName ||
      !category ||
      preparedQuantity === undefined ||
      expectedConsumption === undefined ||
      !mealPeriod ||
      !recordDate ||
      !location
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required food record details"
      });
    }

    const prepared = Number(preparedQuantity);
    const consumed = Number(consumedQuantity ?? 0);
    const expected = Number(expectedConsumption);
    const date = new Date(recordDate);

    if (
      !Number.isFinite(prepared) ||
      !Number.isFinite(consumed) ||
      !Number.isFinite(expected) ||
      prepared <= 0 ||
      consumed < 0 ||
      expected < 0 ||
      consumed > prepared ||
      !Number.isFinite(date.getTime())
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid quantities or record date"
      });
    }

    // Create record
    const foodRecord = await FoodRecord.create({
      provider: req.user._id,
      foodName,
      category,
      preparedQuantity: prepared,
      consumedQuantity: consumed,
      expectedConsumption: expected,
      unit: unit || "plates",
      mealPeriod,
      recordDate: date,
      location
    });

    return res.status(201).json({
      success: true,
      message: "Food record created successfully",
      foodRecord
    });

  } catch (error) {
    console.error("Create food record error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to create food record"
    });
  }
};

// GET FOOD RECORDS
const getFoodRecords = async (req, res) => {
  try {
    const filter = {};

    // Providers see only their own records.
    // Admins can see all records.
    if (req.user.role !== "admin") {
      filter.provider = req.user._id;
    }

    const records = await FoodRecord.find(filter)
      .populate("provider", "name email")
      .sort({ recordDate: -1 });

    return res.status(200).json({
      success: true,
      count: records.length,
      foodRecords: records
    });

  } catch (error) {
    console.error("Get food records error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve food records"
    });
  }
};

module.exports = {
  createFoodRecord,
  getFoodRecords
};
