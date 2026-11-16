
import { useEffect, useState, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import API_BASE_URL from "../services/api";
import "./Dashboard.css";

function ProviderDashboard() {
  const navigate = useNavigate();

  const [collections, setCollections] = useState([]);
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionLoading, setActionLoading] = useState("");

  // AI PREDICTION STATE
  const [predictionInput, setPredictionInput] = useState({
    category: "Meals",
    meal_period: "Lunch",
    prepared_quantity: "100",
    unit: "plates"
  });

  const [prediction, setPrediction] = useState(null);
  const [predictionLoading, setPredictionLoading] = useState(false);
  const [predictionError, setPredictionError] = useState("");

  // LOAD PROVIDER DASHBOARD
  const loadDashboard = useCallback(async () => {
    const token = localStorage.getItem("foodresq_token");

    if (!token) {
      navigate("/login");
      return;
    }

    try {
      const headers = {
        Authorization: `Bearer ${token}`
      };

      const [collectionResponse, listingResponse] =
        await Promise.all([
          fetch(`${API_BASE_URL}/collections`, { headers }),
          fetch(`${API_BASE_URL}/surplus/my-listings`, { headers })
        ]);

      if (
        collectionResponse.status === 401 ||
        listingResponse.status === 401
      ) {
        localStorage.removeItem("foodresq_token");
        navigate("/login");
        return;
      }

      const collectionData = await collectionResponse.json();
      const listingData = await listingResponse.json();

      if (!collectionResponse.ok) {
        throw new Error(
          collectionData.message ||
          "Unable to load collection requests."
        );
      }

      if (!listingResponse.ok) {
        throw new Error(
          listingData.message ||
          "Unable to load your food listings."
        );
      }

      setCollections(
        collectionData.collections ||
        collectionData.data?.collections ||
        []
      );

      setListings(
        listingData.listings ||
        listingData.data?.listings ||
        []
      );

      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  // INITIAL DASHBOARD LOAD
  useEffect(() => {
    async function fetchDashboard() {
      await loadDashboard();
    }

    fetchDashboard();
  }, [loadDashboard]);

  // AI SURPLUS PREDICTION
  async function handlePrediction(event) {
    event.preventDefault();

    const token = localStorage.getItem("foodresq_token");
    const quantity = Number(predictionInput.prepared_quantity);

    setPrediction(null);
    setPredictionError("");

    if (!token) {
      navigate("/login");
      return;
    }

    if (!Number.isFinite(quantity) || quantity <= 0) {
      setPredictionError(
        "Enter a valid prepared quantity greater than zero."
      );
      return;
    }

    setPredictionLoading(true);

    try {
      const response = await fetch(
        `${API_BASE_URL}/ai/predict`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            category: predictionInput.category,
            meal_period: predictionInput.meal_period,
            prepared_quantity: quantity,
            unit: predictionInput.unit
          })
        }
      );

      const data = await response.json();

      if (response.status === 401) {
        localStorage.removeItem("foodresq_token");
        navigate("/login");
        return;
      }

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Unable to generate food prediction."
        );
      }

      setPrediction(data.prediction);
    } catch (err) {
      setPredictionError(err.message);
    } finally {
      setPredictionLoading(false);
    }
  }

  // UPDATE COLLECTION REQUEST
  async function updateRequest(collectionId, action) {
    const token = localStorage.getItem("foodresq_token");

    setActionLoading(collectionId);
    setError("");

    try {
      const response = await fetch(
        `${API_BASE_URL}/collections/${collectionId}/${action}`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (response.status === 401) {
        localStorage.removeItem("foodresq_token");
        navigate("/login");
        return;
      }

      if (!response.ok) {
        throw new Error(
          data.message ||
          "Unable to update collection request."
        );
      }

      await loadDashboard();
    } catch (err) {
      setError(err.message);
    } finally {
      setActionLoading("");
    }
  }

  // LOGOUT
  function handleLogout() {
    localStorage.removeItem("foodresq_token");
    navigate("/login");
  }

  // COLLECTION STATUS STYLE
  function getCollectionStatusClass(status) {
    switch (status) {
      case "Requested":
        return "status-requested";
      case "Approved":
        return "status-approved";
      case "Collected":
        return "status-collected";
      case "Cancelled":
        return "status-cancelled";
      default:
        return "";
    }
  }

  // LISTING STATUS STYLE
  function getListingStatusClass(status) {
    switch (status) {
      case "Available":
        return "status-available";
      case "Partially Collected":
        return "status-partial";
      case "Collected":
        return "status-collected";
      case "Expired":
        return "status-expired";
      default:
        return "";
    }
  }

  // LISTING STATISTICS
  const availableCount = listings.filter(
    (item) => item.status === "Available"
  ).length;

  const partialCount = listings.filter(
    (item) => item.status === "Partially Collected"
  ).length;

  const collectedCount = listings.filter(
    (item) => item.status === "Collected"
  ).length;

  const expiredCount = listings.filter(
    (item) =>
      item.status === "Expired" ||
      new Date(item.availableUntil) <= new Date()
  ).length;

  // LOADING SCREEN
  if (loading) {
    return (
      <div className="dashboard-loading">
        <h2>Loading Provider Dashboard...</h2>
      </div>
    );
  }

  return (
    <div className="dashboard-page">

      {/* NAVBAR */}
      <header className="dashboard-navbar">
        <Link to="/" className="brand">
          <span className="brand-icon">F</span>
          FOOD<span>RESQ</span>
        </Link>

        <div className="dashboard-nav-right">
          <Link
            to="/provider-profile"
            className="provider-profile-link"
          >
            <span>👤</span> My Profile
          </Link>

          <span>Provider Dashboard</span>

          <button onClick={handleLogout} className="logout-btn">
            Logout
          </button>
        </div>
      </header>

      <main className="dashboard-main">

        {/* WELCOME SECTION */}
        <section className="dashboard-welcome">
          <div>
            <span className="dashboard-eyebrow">
              FOOD PROVIDER DASHBOARD
            </span>

            <h1>Manage Your Food Rescue</h1>

            <p>
              Manage your surplus food, track customer requests
              and help good food reach people who need it.
            </p>
          </div>

          <div className="welcome-icon">🍱</div>
        </section>

        {/* ERROR MESSAGE */}
        {error && (
          <div className="dashboard-error">
            {error}
          </div>
        )}

        {/* AI SURPLUS PREDICTION */}
        <section className="dashboard-section ai-prediction-section">

          <div className="dashboard-section-heading">
            <div>
              <span>ARTIFICIAL INTELLIGENCE</span>
              <h2>AI Surplus Food Prediction</h2>
              <p>
                Estimate food consumption and identify possible surplus
                before publishing a food listing.
              </p>
            </div>

            <div className="ai-prediction-icon">🤖</div>
          </div>

          <form
            className="ai-prediction-form"
            onSubmit={handlePrediction}
          >

            <div className="ai-form-grid">

              <div className="ai-form-group">
                <label htmlFor="ai-category">
                  Food Category
                </label>

                <select
                  id="ai-category"
                  value={predictionInput.category}
                  onChange={(event) =>
                    setPredictionInput({
                      ...predictionInput,
                      category: event.target.value
                    })
                  }
                >
                  <option value="Meals">Meals</option>
                  <option value="Fruits">Fruits</option>
                  <option value="Vegetables">Vegetables</option>
                  <option value="Bakery">Bakery</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div className="ai-form-group">
                <label htmlFor="ai-meal-period">
                  Meal Period
                </label>

                <select
                  id="ai-meal-period"
                  value={predictionInput.meal_period}
                  onChange={(event) =>
                    setPredictionInput({
                      ...predictionInput,
                      meal_period: event.target.value
                    })
                  }
                >
                  <option value="Breakfast">Breakfast</option>
                  <option value="Lunch">Lunch</option>
                  <option value="Snacks">Snacks</option>
                  <option value="Dinner">Dinner</option>
                </select>
              </div>

              <div className="ai-form-group">
                <label htmlFor="ai-quantity">
                  Prepared Quantity
                </label>

                <input
                  id="ai-quantity"
                  type="number"
                  min="0.01"
                  step="any"
                  required
                  value={predictionInput.prepared_quantity}
                  onChange={(event) =>
                    setPredictionInput({
                      ...predictionInput,
                      prepared_quantity: event.target.value
                    })
                  }
                  placeholder="Enter quantity"
                />
              </div>

              <div className="ai-form-group">
                <label htmlFor="ai-unit">
                  Quantity Unit
                </label>

                <select
                  id="ai-unit"
                  value={predictionInput.unit}
                  onChange={(event) =>
                    setPredictionInput({
                      ...predictionInput,
                      unit: event.target.value
                    })
                  }
                >
                  <option value="plates">Plates</option>
                  <option value="kg">Kilograms (kg)</option>
                  <option value="items">Items</option>
                </select>
              </div>

            </div>

            <button
              type="submit"
              className="ai-predict-btn"
              disabled={predictionLoading}
            >
              {predictionLoading
                ? "Generating Prediction..."
                : "🤖 Predict Food Surplus"}
            </button>

          </form>

          {predictionError && (
            <div className="dashboard-error">
              {predictionError}
            </div>
          )}

          {prediction && (
            <div className="ai-prediction-results">

              <h3>Prediction Results</h3>

              <p>
                Estimated results for{" "}
                <strong>{predictionInput.category}</strong> during{" "}
                <strong>{predictionInput.meal_period}</strong>.
              </p>

              <div className="ai-result-grid">

                <div className="ai-result-card">
                  <span>Prepared Quantity</span>
                  <h2>
                    {prediction.prepared_quantity}{" "}
                    {prediction.unit || predictionInput.unit}
                  </h2>
                </div>

                <div className="ai-result-card">
                  <span>Predicted Consumption</span>
                  <h2>
                    {prediction.predicted_consumption}{" "}
                    {prediction.unit || predictionInput.unit}
                  </h2>
                </div>

                <div className="ai-result-card ai-surplus-result">
                  <span>Predicted Surplus</span>
                  <h2>
                    {prediction.predicted_surplus}{" "}
                    {prediction.unit || predictionInput.unit}
                  </h2>
                </div>

              </div>

              {/* PREDICTION SOURCE */}
              {prediction.prediction_source === "provider_historical_records" ? (
                <div className="ai-disclaimer">
                  <strong>Historical Data Prediction</strong>
                  <p>
                    This estimate uses your saved food consumption
                    records to train the prediction model.
                  </p>
                  <p>
                    Historical records used:{" "}
                    <strong>{prediction.historical_records_used}</strong>
                  </p>
                  Actual food consumption may differ from the prediction.
                </div>
              ) : (
                <div className="ai-disclaimer">
                  <strong>Demonstration Prediction</strong>
                  <p>
                    This estimate is based on synthetic demonstration
                    training data because there are not enough valid
                    historical records.
                  </p>
                  Actual food consumption may differ from the prediction.
                </div>
              )}

            </div>
          )}

        </section>

        {/* LISTING SUMMARY */}
        <section className="provider-stats-grid">

          <div className="provider-stat-card">
            <span>Total Listings</span>
            <h2>{listings.length}</h2>
          </div>

          <div className="provider-stat-card">
            <span>Available</span>
            <h2>{availableCount}</h2>
          </div>

          <div className="provider-stat-card">
            <span>Partially Collected</span>
            <h2>{partialCount}</h2>
          </div>

          <div className="provider-stat-card">
            <span>Collected</span>
            <h2>{collectedCount}</h2>
          </div>

          <div className="provider-stat-card">
            <span>Expired</span>
            <h2>{expiredCount}</h2>
          </div>

        </section>

        {/* MY FOOD LISTINGS */}
        <section className="dashboard-section">

          <div className="dashboard-section-heading">
            <div>
              <span>YOUR FOOD INVENTORY</span>
              <h2>My Surplus Food Listings</h2>
              <p>
                View every surplus food listing you have published.
              </p>
            </div>

            <Link
              to="/create-surplus"
              className="create-surplus-btn"
            >
              + Add Surplus Food
            </Link>
          </div>

          {listings.length === 0 ? (

            <div className="empty-food">
              <div>🥗</div>
              <h3>No food listings yet</h3>
              <p>
                Publish your first surplus food listing to get started.
              </p>

              <Link
                to="/create-surplus"
                className="create-surplus-btn"
              >
                Publish Food
              </Link>
            </div>

          ) : (

            <div className="provider-listings-grid">

              {listings.map((item) => (

                <article
                  className="provider-listing-card"
                  key={item._id}
                >

                  <div className="provider-listing-header">
                    <div>
                      <span className="collection-label">
                        {item.category}
                      </span>

                      <h3>{item.foodName}</h3>
                    </div>

                    <span
                      className={`collection-status ${getListingStatusClass(
                        item.status
                      )}`}
                    >
                      {new Date(item.availableUntil) <= new Date() &&
                      item.status !== "Collected"
                        ? "Expired"
                        : item.status}
                    </span>
                  </div>

                  <div className="provider-listing-details">

                    <div>
                      <span>Remaining Quantity</span>
                      <strong>
                        {item.quantityAvailable} {item.unit}
                      </strong>
                    </div>

                    <div>
                      <span>Price</span>
                      <strong>
                        {Number(item.price) === 0
                          ? "Free"
                          : `₹${item.price}`}
                      </strong>
                    </div>

                    <div>
                      <span>Pickup Address</span>
                      <strong>{item.pickupAddress}</strong>
                    </div>

                    <div>
                      <span>Available Until</span>
                      <strong>
                        {new Date(
                          item.availableUntil
                        ).toLocaleString("en-IN")}
                      </strong>
                    </div>

                    <div>
                      <span>Published On</span>
                      <strong>
                        {item.createdAt
                          ? new Date(
                              item.createdAt
                            ).toLocaleDateString("en-IN")
                          : "Not available"}
                      </strong>
                    </div>

                  </div>

                  {item.description && (
                    <p className="provider-listing-description">
                      {item.description}
                    </p>
                  )}

                </article>

              ))}

            </div>
          )}

        </section>

        {/* CUSTOMER COLLECTION REQUESTS */}
        <section className="dashboard-section">

          <div className="dashboard-section-heading">
            <div>
              <span>CUSTOMER ACTIVITY</span>
              <h2>Collection Requests</h2>
              <p>
                Review and manage requests for your surplus food.
              </p>
            </div>

            <div className="food-count">
              {collections.length} Requests
            </div>
          </div>

          {collections.length === 0 ? (

            <div className="empty-food">
              <div>📦</div>
              <h3>No collection requests yet</h3>
              <p>
                Customer requests for your food listings will appear here.
              </p>
            </div>

          ) : (

            <div className="collections-list">

              {collections.map((item) => (

                <article
                  className="collection-card"
                  key={item._id}
                >

                  <div className="collection-card-header">
                    <div>
                      <span className="collection-label">
                        CUSTOMER REQUEST
                      </span>

                      <h3>
                        {item.surplusListing?.foodName ||
                          "Food Listing"}
                      </h3>
                    </div>

                    <span
                      className={`collection-status ${getCollectionStatusClass(
                        item.status
                      )}`}
                    >
                      {item.status}
                    </span>
                  </div>

                  <div className="collection-info-grid">

                    <div>
                      <span>Quantity Requested</span>
                      <strong>
                        {item.quantityCollected}{" "}
                        {item.surplusListing?.unit || ""}
                      </strong>
                    </div>

                    <div>
                      <span>Pickup Location</span>
                      <strong>
                        {item.surplusListing?.pickupAddress ||
                          "Not available"}
                      </strong>
                    </div>

                    <div>
                      <span>Request Date</span>
                      <strong>
                        {item.createdAt
                          ? new Date(
                              item.createdAt
                            ).toLocaleDateString("en-IN")
                          : "Not available"}
                      </strong>
                    </div>

                  </div>

                  {item.notes && (
                    <p className="collection-notes">
                      Customer Notes: {item.notes}
                    </p>
                  )}

                  <div className="provider-request-actions">

                    {item.status === "Requested" && (
                      <>
                        <button
                          className="approve-btn"
                          disabled={actionLoading === item._id}
                          onClick={() =>
                            updateRequest(item._id, "approve")
                          }
                        >
                          {actionLoading === item._id
                            ? "Please wait..."
                            : "Approve Request"}
                        </button>

                        <button
                          className="reject-btn"
                          disabled={actionLoading === item._id}
                          onClick={() =>
                            updateRequest(item._id, "reject")
                          }
                        >
                          Reject
                        </button>
                      </>
                    )}

                    {item.status === "Approved" && (
                      <button
                        className="approve-btn"
                        disabled={actionLoading === item._id}
                        onClick={() =>
                          updateRequest(item._id, "collected")
                        }
                      >
                        {actionLoading === item._id
                          ? "Please wait..."
                          : "Mark as Collected"}
                      </button>
                    )}

                    {item.status === "Collected" && (
                      <span className="completed-label">
                        ✓ Collection Completed
                      </span>
                    )}

                    {item.status === "Cancelled" && (
                      <span className="cancelled-label">
                        Request Cancelled
                      </span>
                    )}

                  </div>

                </article>

              ))}

            </div>
          )}

        </section>

      </main>
    </div>
  );
}

export default ProviderDashboard;