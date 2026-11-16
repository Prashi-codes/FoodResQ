
const FoodRecord = require("../models/FoodRecord");

const predictSurplus = async (req, res) => {
  try {
    const { category, meal_period, prepared_quantity, unit } = req.body;

    // VALIDATE REQUIRED FIELDS
    if (!category || !meal_period || prepared_quantity === undefined) {
      return res.status(400).json({
        success: false,
        message: "Category, meal period and prepared quantity are required"
      });
    }

    // VALIDATE PREPARED QUANTITY
    if (
      typeof prepared_quantity !== "number" ||
      !Number.isFinite(prepared_quantity) ||
      prepared_quantity <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Prepared quantity must be a number greater than zero"
      });
    }

    // VALIDATE UNIT
    const selectedUnit = unit || "plates";

    if (!["kg", "plates", "items"].includes(selectedUnit)) {
      return res.status(400).json({
        success: false,
        message: "Invalid quantity unit"
      });
    }

    // FETCH LOGGED-IN PROVIDER'S HISTORICAL RECORDS
    const historicalRecords = await FoodRecord.find({
      provider: req.user._id
    })
      .select(
        "category mealPeriod preparedQuantity consumedQuantity unit"
      )
      .lean();

    // DEBUG INFORMATION
    console.log("----------------------------------");
    console.log("FOODRESQ AI HISTORICAL DATA");
    console.log("Provider ID:", req.user._id);
    console.log("Historical records found:", historicalRecords.length);
    console.log("Historical records:", historicalRecords);
    console.log("----------------------------------");

    // SEND DATA TO PYTHON AI SERVICE
    const response = await fetch("http://127.0.0.1:8000/predict", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        category,
        meal_period,
        prepared_quantity,
        unit: selectedUnit,
        historical_records: historicalRecords
      })
    });

    const data = await response.json();

    // HANDLE PYTHON AI ERRORS
    if (!response.ok) {
      console.error("Python AI error:", data);

      return res.status(response.status).json({
        success: false,
        message: data.detail || "AI prediction failed"
      });
    }

    // RETURN PREDICTION
    return res.status(200).json(data);

  } catch (error) {
    console.error("AI prediction error:", error.message);

    return res.status(503).json({
      success: false,
      message: "AI service is unavailable. Please check whether Python AI service is running."
    });
  }
};

module.exports = {
  predictSurplus
};
