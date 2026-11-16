
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API_BASE_URL from "../services/api";
import "./Dashboard.css";

function CustomerDashboard() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [foods, setFoods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedFood, setSelectedFood] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [notes, setNotes] = useState("");
  const [requestLoading, setRequestLoading] = useState(false);
  const [requestMessage, setRequestMessage] = useState("");
  const [requestError, setRequestError] = useState("");

  useEffect(() => {
    async function loadDashboard() {
      const token = localStorage.getItem("foodresq_token");

      if (!token) {
        navigate("/login");
        return;
      }

      try {
        const headers = {
          Authorization: `Bearer ${token}`,
        };

        const [userResponse, foodResponse] = await Promise.all([
          fetch(`${API_BASE_URL}/auth/me`, { headers }),
          fetch(`${API_BASE_URL}/surplus`, { headers }),
        ]);

        const userData = await userResponse.json();
        const foodData = await foodResponse.json();

        if (
          userResponse.status === 401 ||
          foodResponse.status === 401
        ) {
          localStorage.removeItem("foodresq_token");
          navigate("/login");
          return;
        }

        if (!userResponse.ok) {
          throw new Error(userData.message || "Unable to load profile.");
        }

        if (!foodResponse.ok) {
          throw new Error(
            foodData.message || "Unable to load food listings."
          );
        }

        setUser(
          userData.user ||
          userData.data?.user ||
          userData.data ||
          userData
        );

        setFoods(
          foodData.listings ||
          foodData.data?.listings ||
          []
        );
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadDashboard();
  }, [navigate]);

  function handleLogout() {
    localStorage.removeItem("foodresq_token");
    navigate("/login");
  }

  function openRequestForm(food) {
    setSelectedFood(food);
    setQuantity(1);
    setNotes("");
    setRequestMessage("");
    setRequestError("");
  }

  function closeRequestForm() {
    if (requestLoading) return;

    setSelectedFood(null);
    setRequestMessage("");
    setRequestError("");
  }

  async function handleRequestSubmit(e) {
    e.preventDefault();

    const token = localStorage.getItem("foodresq_token");

    if (!token) {
      navigate("/login");
      return;
    }

    if (
      !selectedFood ||
      Number(quantity) < 1 ||
      Number(quantity) > selectedFood.quantityAvailable
    ) {
      setRequestError("Please enter a valid quantity.");
      return;
    }

    setRequestLoading(true);
    setRequestError("");
    setRequestMessage("");

    try {
      const response = await fetch(`${API_BASE_URL}/collections`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          surplusListingId: selectedFood._id,
          quantityCollected: Number(quantity),
          notes,
        }),
      });

      const data = await response.json();

      if (response.status === 401) {
        localStorage.removeItem("foodresq_token");
        navigate("/login");
        return;
      }

      if (!response.ok) {
        throw new Error(data.message || "Collection request failed.");
      }

      setRequestMessage(
        "Your collection request was submitted successfully!"
      );
    } catch (err) {
      setRequestError(err.message);
    } finally {
      setRequestLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="dashboard-loading">
        <h2>Loading FOODRESQ...</h2>
        <p>Preparing your dashboard.</p>
      </div>
    );
  }

  return (
    <div className="dashboard-page">
      <header className="dashboard-navbar">
        <Link to="/" className="brand">
          <span className="brand-icon">F</span>
          FOOD<span>RESQ</span>
        </Link>

        <div className="dashboard-nav-right">
          <span>Customer Dashboard</span>

          <Link to="/my-collections" className="collection-nav-link">
            My Collections
          </Link>

          <button onClick={handleLogout} className="logout-btn">
            Logout
          </button>
        </div>
      </header>

      <main className="dashboard-main">
        <section className="dashboard-welcome">
          <div>
            <span className="dashboard-eyebrow">
              CUSTOMER DASHBOARD
            </span>

            <h1>
              Welcome, {user?.name || "Food Rescuer"}!
            </h1>

            <p>
              Discover surplus food and give good meals a second chance.
            </p>
          </div>

          <div className="welcome-icon">🌱</div>
        </section>

        <section className="dashboard-section">
          <div className="dashboard-section-heading">
            <div>
              <span>AVAILABLE NEAR YOU</span>
              <h2>Discover Surplus Food</h2>
              <p>Explore food shared by local providers.</p>
            </div>

            <div className="food-count">
              {foods.length} Listings
            </div>
          </div>

          {error && (
            <div className="dashboard-error">
              {error}
            </div>
          )}

          {!error && foods.length === 0 && (
            <div className="empty-food">
              <div>🥗</div>
              <h3>No food listings available</h3>
              <p>
                There are no available surplus food listings right now.
                Please check again later.
              </p>
            </div>
          )}

          {foods.length > 0 && (
            <div className="food-grid">
              {foods.map((food) => {
                const provider = food.provider || {};

                return (
                  <article className="food-card" key={food._id}>
                    <div className="food-card-top">
                      <span className="food-category">
                        {food.category}
                      </span>

                      <span className="food-status">
                        {food.status}
                      </span>
                    </div>

                    <h3>{food.foodName}</h3>

                    <p className="food-description">
                      {food.description ||
                        "Surplus food available for collection."}
                    </p>

                    <div className="food-details">
                      <div>
                        <span>Available quantity</span>
                        <strong>
                          {food.quantityAvailable} {food.unit}
                        </strong>
                      </div>

                      <div>
                        <span>Price</span>
                        <strong>
                          {Number(food.price) === 0
                            ? "Free"
                            : `₹${food.price}`}
                        </strong>
                      </div>
                    </div>

                    <div className="food-address">
                      📍 {food.pickupAddress}
                    </div>

                    {/* PROVIDER INFORMATION */}
                    <div className="food-provider-info">
                      <div className="food-provider-heading">
                        <span>🏪</span>
                        <h4>Provider Information</h4>
                      </div>

                      <div className="food-provider-details">
                        <div>
                          <span>Business Name</span>
                          <strong>
                            {provider.businessName ||
                              provider.name ||
                              "Not provided"}
                          </strong>
                        </div>

                        <div>
                          <span>Business Type</span>
                          <strong>
                            {provider.businessType || "Not provided"}
                          </strong>
                        </div>

                        <div>
                          <span>Business Address</span>
                          <strong>
                            {provider.businessAddress ||
                              food.pickupAddress ||
                              "Not provided"}
                          </strong>
                        </div>

                        {provider.businessPhone && (
                          <div>
                            <span>Contact Number</span>
                            <strong>
                              {provider.businessPhone}
                            </strong>
                          </div>
                        )}
                      </div>
                    </div>

                    <button
                      className="food-request-btn"
                      onClick={() => openRequestForm(food)}
                    >
                      View & Request Food →
                    </button>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </main>

      {selectedFood && (
        <div className="request-modal-overlay">
          <div className="request-modal">
            <button
              type="button"
              className="request-close"
              onClick={closeRequestForm}
              disabled={requestLoading}
            >
              ×
            </button>

            <span className="dashboard-eyebrow">
              FOOD COLLECTION
            </span>

            <h2>{selectedFood.foodName}</h2>

            <p className="request-food-info">
              Available: {selectedFood.quantityAvailable}{" "}
              {selectedFood.unit}
            </p>

            <p className="request-food-info">
              Price:{" "}
              {Number(selectedFood.price) === 0
                ? "Free"
                : `₹${selectedFood.price} per ${selectedFood.unit}`}
            </p>

            {requestMessage ? (
              <div className="request-success">
                <h3>Request Submitted!</h3>
                <p>{requestMessage}</p>

                <button
                  type="button"
                  className="food-request-btn"
                  onClick={closeRequestForm}
                >
                  Done
                </button>
              </div>
            ) : (
              <form onSubmit={handleRequestSubmit}>
                {requestError && (
                  <div className="dashboard-error">
                    {requestError}
                  </div>
                )}

                <label htmlFor="requestQuantity">
                  Quantity Required
                </label>

                <input
                  id="requestQuantity"
                  type="number"
                  min="1"
                  max={selectedFood.quantityAvailable}
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  required
                />

                <label htmlFor="requestNotes">
                  Additional Notes (Optional)
                </label>

                <textarea
                  id="requestNotes"
                  rows="3"
                  placeholder="Enter any collection details..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />

                <button
                  type="submit"
                  className="food-request-btn"
                  disabled={requestLoading}
                >
                  {requestLoading
                    ? "Submitting Request..."
                    : "Submit Collection Request"}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default CustomerDashboard;