
import pandas as pd

from sklearn.compose import ColumnTransformer
from sklearn.ensemble import RandomForestRegressor
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder


# Demonstration data used only when there are not enough
# valid historical records from the provider.
DEMO_DATA = [
    ["Meals", "Breakfast", "plates", 100, 75],
    ["Meals", "Breakfast", "plates", 80, 60],
    ["Meals", "Lunch", "plates", 150, 120],
    ["Meals", "Lunch", "plates", 100, 80],
    ["Meals", "Dinner", "plates", 120, 90],
    ["Meals", "Dinner", "plates", 80, 60],
    ["Meals", "Snacks", "plates", 60, 40],
    ["Meals", "Snacks", "plates", 100, 70],
    ["Bakery", "Breakfast", "items", 50, 35],
    ["Bakery", "Breakfast", "items", 80, 55],
    ["Bakery", "Lunch", "items", 40, 25],
    ["Bakery", "Snacks", "items", 100, 65],
    ["Bakery", "Dinner", "items", 60, 35],
    ["Fruits", "Breakfast", "kg", 50, 40],
    ["Fruits", "Lunch", "kg", 80, 60],
    ["Fruits", "Snacks", "kg", 100, 75],
    ["Fruits", "Dinner", "kg", 60, 45],
    ["Vegetables", "Lunch", "kg", 100, 75],
    ["Vegetables", "Dinner", "kg", 80, 55],
    ["Vegetables", "Breakfast", "kg", 40, 25],
    ["Other", "Breakfast", "items", 50, 30],
    ["Other", "Lunch", "items", 70, 45],
    ["Other", "Snacks", "items", 80, 50],
    ["Other", "Dinner", "items", 100, 65],
]

COLUMNS = [
    "category",
    "meal_period",
    "unit",
    "prepared_quantity",
    "consumed_quantity"
]

FEATURES = [
    "category",
    "meal_period",
    "unit",
    "prepared_quantity"
]


def train_model(records=None):
    valid_records = []

    if isinstance(records, list):
        for record in records:
            try:
                category = record.get("category")
                meal_period = record.get("mealPeriod")
                unit = record.get("unit", "plates")
                prepared = float(record.get("preparedQuantity"))
                consumed = float(record.get("consumedQuantity", 0))

                if (
                    category not in ["Meals", "Fruits", "Vegetables", "Bakery", "Other"]
                    or meal_period not in ["Breakfast", "Lunch", "Snacks", "Dinner"]
                    or unit not in ["kg", "plates", "items"]
                    or prepared <= 0
                    or consumed < 0
                    or consumed > prepared
                ):
                    continue

                valid_records.append([
                    category,
                    meal_period,
                    unit,
                    prepared,
                    consumed
                ])

            except (TypeError, ValueError):
                continue

    # Require at least 5 valid historical records.
    if len(valid_records) >= 5:
        training_rows = valid_records
        source = "provider_historical_records"
    else:
        training_rows = DEMO_DATA
        source = "demonstration_data"

    df = pd.DataFrame(training_rows, columns=COLUMNS)

    X = df[FEATURES]
    y = df["consumed_quantity"]

    preprocessor = ColumnTransformer(
        transformers=[
            (
                "categorical",
                OneHotEncoder(handle_unknown="ignore"),
                ["category", "meal_period", "unit"]
            )
        ],
        remainder="passthrough"
    )

    model = Pipeline(
        steps=[
            ("preprocessor", preprocessor),
            (
                "regressor",
                RandomForestRegressor(
                    n_estimators=100,
                    random_state=42
                )
            )
        ]
    )

    model.fit(X, y)

    return model, source, len(valid_records)


def predict_surplus(
    category,
    meal_period,
    prepared_quantity,
    unit="plates",
    records=None
):
    model, source, record_count = train_model(records)

    input_data = pd.DataFrame([
        {
            "category": category,
            "meal_period": meal_period,
            "unit": unit,
            "prepared_quantity": prepared_quantity
        }
    ])

    predicted_consumption = float(model.predict(input_data)[0])

    predicted_consumption = max(
        0,
        min(predicted_consumption, prepared_quantity)
    )

    predicted_surplus = max(
        0,
        prepared_quantity - predicted_consumption
    )

    return {
        "prepared_quantity": round(prepared_quantity, 2),
        "predicted_consumption": round(predicted_consumption, 2),
        "predicted_surplus": round(predicted_surplus, 2),
        "unit": unit,
        "prediction_source": source,
        "historical_records_used": record_count
    }