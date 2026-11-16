
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import List, Dict, Any

from prediction_model import predict_surplus


app = FastAPI(
    title="FOODRESQ AI Service",
    description="AI-powered surplus food prediction service",
    version="1.1.0"
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:5000"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)


class PredictionRequest(BaseModel):
    category: str
    meal_period: str
    prepared_quantity: float = Field(gt=0)
    unit: str = "plates"
    historical_records: List[Dict[str, Any]] = []


@app.get("/")
def home():
    return {
        "success": True,
        "message": "FOODRESQ AI Service is running!"
    }


@app.get("/health")
def health():
    return {
        "success": True,
        "service": "FOODRESQ AI",
        "status": "healthy"
    }


@app.post("/predict")
def predict_food_surplus(request: PredictionRequest):

    allowed_categories = [
        "Meals",
        "Fruits",
        "Vegetables",
        "Bakery",
        "Other"
    ]

    allowed_meals = [
        "Breakfast",
        "Lunch",
        "Snacks",
        "Dinner"
    ]

    allowed_units = [
        "kg",
        "plates",
        "items"
    ]

    if request.category not in allowed_categories:
        raise HTTPException(
            status_code=400,
            detail="Invalid food category"
        )

    if request.meal_period not in allowed_meals:
        raise HTTPException(
            status_code=400,
            detail="Invalid meal period"
        )

    if request.unit not in allowed_units:
        raise HTTPException(
            status_code=400,
            detail="Invalid unit"
        )

    try:
        prediction = predict_surplus(
            category=request.category,
            meal_period=request.meal_period,
            prepared_quantity=request.prepared_quantity,
            unit=request.unit,
            records=request.historical_records
        )

        return {
            "success": True,
            "message": "Surplus food prediction completed",
            "prediction": prediction
        }

    except Exception as error:
        print("Prediction error:", str(error))

        raise HTTPException(
            status_code=500,
            detail="Prediction failed"
        ) from error