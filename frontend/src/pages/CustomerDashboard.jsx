import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API_BASE_URL from "../services/api";
import CustomerFoodMap from "../components/CustomerFoodMap";
import "./CustomerDashboard.css";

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

  const [sidebarOpen, setSidebarOpen] = useState(false);

  // LOAD CUSTOMER DASHBOARD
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
          throw new Error(
            userData.message || "Unable to load profile."
          );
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

  // FILTER LISTINGS WITH VALID MAP COORDINATES
  const mappedFoods = useMemo(() => {
    return foods.filter((food) => {
      const latitude = Number(food.location?.latitude);
      const longitude = Number(food.location?.longitude);

      return (
        food.location?.latitude !== undefined &&
        food.location?.latitude !== null &&
        food.location?.longitude !== undefined &&
        food.location?.longitude !== null &&
        Number.isFinite(latitude) &&
        Number.isFinite(longitude) &&
        latitude >= -90 &&
        latitude <= 90 &&
        longitude >= -180 &&
        longitude <= 180
      );
    });
  }, [foods]);

  // DASHBOARD STATISTICS
  const freeListings = foods.filter(
    (food) => Number(food.price) === 0
  ).length;

  const categories = new Set(
    foods.map((food) => food.category).filter(Boolean)
  ).size;

  // LOGOUT
  function handleLogout() {
    localStorage.removeItem("foodresq_token");
    navigate("/login");
  }

  // OPEN COLLECTION REQUEST
  function openRequestForm(food) {
    setSelectedFood(food);
    setQuantity(1);
    setNotes("");
    setRequestMessage("");
    setRequestError("");
    setSidebarOpen(false);
  }

  // CLOSE COLLECTION REQUEST
  function closeRequestForm() {
    if (requestLoading) return;

    setSelectedFood(null);
    setRequestMessage("");
    setRequestError("");
  }

  // SUBMIT COLLECTION REQUEST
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
        throw new Error(
          data.message || "Collection request failed."
        );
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

  // LOADING SCREEN
  if (loading) {
    return (
      <div className="customer-loading-screen">
        <div className="customer-loading-logo">F</div>
        <h2>FOODRESQ</h2>
        <p>Preparing your dashboard...</p>
      </div>
    );
  }

  return (
    <div className="customer-dashboard">

      {/* MOBILE SIDEBAR OVERLAY */}
      {sidebarOpen && (
        <div
          className="customer-sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* SIDEBAR */}
      <aside
        className={`customer-sidebar ${
          sidebarOpen ? "customer-sidebar-open" : ""
        }`}
      >
        <div className="customer-sidebar-brand">
          <Link to="/" className="customer-brand">
            <span className="customer-brand-icon">F</span>
            <span>
              FOOD<span>RESQ</span>
            </span>
          </Link>

          <button
            className="customer-sidebar-close"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close menu"
          >
            ×
          </button>
        </div>

        <div className="customer-sidebar-profile">
          <div className="customer-avatar">
            {(user?.name || "C").charAt(0).toUpperCase()}
          </div>

          <div>
            <strong>{user?.name || "Food Rescuer"}</strong>
            <span>Customer Account</span>
          </div>
        </div>

        <div className="customer-sidebar-label">
          MENU
        </div>

        <nav className="customer-sidebar-nav">
          <a
            href="#customer-overview"
            className="customer-nav-item customer-nav-active"
            onClick={() => setSidebarOpen(false)}
          >
            <span className="customer-nav-icon">▦</span>
            Dashboard
          </a>

          <a
            href="#customer-map"
            className="customer-nav-item"
            onClick={() => setSidebarOpen(false)}
          >
            <span className="customer-nav-icon">⌖</span>
            Explore Food Map
          </a>

          <a
            href="#available-food"
            className="customer-nav-item"
            onClick={() => setSidebarOpen(false)}
          >
            <span className="customer-nav-icon">♧</span>
            Available Food
          </a>

          <Link
            to="/my-collections"
            className="customer-nav-item"
            onClick={() => setSidebarOpen(false)}
          >
            <span className="customer-nav-icon">▤</span>
            My Collections
          </Link>
        </nav>

        <div className="customer-sidebar-bottom">
          <div className="customer-sidebar-impact">
            <span className="customer-impact-icon">🌱</span>
            <strong>Every meal matters.</strong>
            <p>
              Your food rescue journey helps reduce food waste.
            </p>
          </div>

          <button
            className="customer-logout-button"
            onClick={handleLogout}
          >
            <span>↪</span>
            Logout
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <div className="customer-main-area">

        {/* TOP BAR */}
        <header className="customer-topbar">
          <div className="customer-topbar-left">
            <button
              className="customer-menu-button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation menu"
            >
              ☰
            </button>

            <div>
              <span className="customer-topbar-label">
                CUSTOMER PORTAL
              </span>
              <h2>Dashboard</h2>
            </div>
          </div>

          <div className="customer-topbar-right">
            <div className="customer-topbar-user">
              <div className="customer-topbar-avatar">
                {(user?.name || "C").charAt(0).toUpperCase()}
              </div>

              <div>
                <strong>{user?.name || "Customer"}</strong>
                <span>Customer</span>
              </div>
            </div>
          </div>
        </header>

        <main
          className="customer-content"
          id="customer-overview"
        >

          {/* WELCOME BANNER */}
          <section className="customer-welcome-banner">
            <div className="customer-welcome-content">
              <span className="customer-welcome-eyebrow">
                WELCOME TO FOODRESQ
              </span>

              <h1>
                Hello, {user?.name || "Food Rescuer"}!
              </h1>

              <p>
                Discover fresh surplus food near you.
                Rescue meals, support local providers, and help
                build a world with less food waste.
              </p>

              <a
                href="#available-food"
                className="customer-welcome-button"
              >
                Explore Available Food <span>→</span>
              </a>
            </div>

            <div className="customer-welcome-decoration">
              <div className="customer-welcome-circle">
                <span>🌱</span>
              </div>
            </div>
          </section>

          {/* STATISTICS */}
          <section className="customer-stats-grid">
            <article className="customer-stat-card">
              <div className="customer-stat-icon green">
                ♧
              </div>

              <div>
                <span>Available Listings</span>
                <h3>{foods.length}</h3>
                <p>Food listings to explore</p>
              </div>
            </article>

            <article className="customer-stat-card">
              <div className="customer-stat-icon orange">
                ♡
              </div>

              <div>
                <span>Free Food</span>
                <h3>{freeListings}</h3>
                <p>Free listings available</p>
              </div>
            </article>

            <article className="customer-stat-card">
              <div className="customer-stat-icon blue">
                ⌖
              </div>

              <div>
                <span>Mapped Locations</span>
                <h3>{mappedFoods.length}</h3>
                <p>Pickup points on the map</p>
              </div>
            </article>

            <article className="customer-stat-card">
              <div className="customer-stat-icon purple">
                ▦
              </div>

              <div>
                <span>Food Categories</span>
                <h3>{categories}</h3>
                <p>Different food categories</p>
              </div>
            </article>
          </section>

          {/* FOOD MAP */}
          <section
            id="customer-map"
            className="customer-dashboard-section"
          >
            <div className="customer-section-heading">
              <div>
                <span className="customer-section-eyebrow">
                  DISCOVER NEAR YOU
                </span>

                <h2>Explore Food Locations</h2>

                <p>
                  Find surplus food and view provider pickup locations.
                </p>
              </div>
            </div>

            {!error ? (
              <CustomerFoodMap
                foods={foods}
                onSelectFood={openRequestForm}
              />
            ) : (
              <div className="customer-error-message">
                {error}
              </div>
            )}
          </section>

          {/* AVAILABLE FOOD */}
          <section
            id="available-food"
            className="customer-dashboard-section"
          >
            <div className="customer-section-heading customer-food-heading">
              <div>
                <span className="customer-section-eyebrow">
                  RESCUE YOUR NEXT MEAL
                </span>

                <h2>Available Surplus Food</h2>

                <p>
                  Explore food shared by local hotels, restaurants,
                  and other providers.
                </p>
              </div>

              <div className="customer-listing-count">
                {foods.length} Listings
              </div>
            </div>

            {error && (
              <div className="customer-error-message">
                {error}
              </div>
            )}

            {!error && foods.length === 0 && (
              <div className="customer-empty-state">
                <div>🥗</div>
                <h3>No food listings available</h3>
                <p>
                  There are no available surplus food listings right now.
                  Please check again later.
                </p>
              </div>
            )}

            {!error && foods.length > 0 && (
              <div className="customer-food-grid">
                {foods.map((food) => {
                  const provider = food.provider || {};
                  const foodImageUrl = food.image?.url;

                  return (
                    <article
                      className="customer-food-card"
                      key={food._id}
                    >
                      <div className="customer-food-card-header">
                        <span className="customer-food-category">
                          {food.category}
                        </span>

                        <span className="customer-food-status">
                          {food.status}
                        </span>
                      </div>

                      {/* PROVIDER-UPLOADED FOOD IMAGE */}
                      <div className="customer-food-image-wrapper">
                        {foodImageUrl ? (
                          <img
                            className="customer-food-image"
                            src={foodImageUrl}
                            alt={food.foodName || "Surplus food"}
                            loading="lazy"
                            onError={(e) => {
                              e.currentTarget.style.display = "none";
                            }}
                          />
                        ) : (
                          <div className="customer-food-image-placeholder">
                            <span>🥗</span>
                            <p>Food image not available</p>
                          </div>
                        )}
                      </div>

                      <div className="customer-food-card-title">
                        <h3>{food.foodName}</h3>

                        <p>
                          {food.description ||
                            "Surplus food available for collection."}
                        </p>
                      </div>

                      <div className="customer-food-quantity-row">
                        <div>
                          <span>Available quantity</span>
                          <strong>
                            {food.quantityAvailable} {food.unit}
                          </strong>
                        </div>

                        <div>
                          <span>Price</span>

                          <strong className="customer-food-price">
                            {Number(food.price) === 0
                              ? "Free"
                              : `₹${food.price}`}
                          </strong>
                        </div>
                      </div>

                      <div className="customer-food-address">
                        <span>⌖</span>
                        {food.pickupAddress ||
                          "Pickup address not provided"}
                      </div>

                      {/* PROVIDER INFORMATION */}
                      <div className="customer-provider-box">
                        <div className="customer-provider-heading">
                          <span>🏪</span>
                          <strong>Provider Information</strong>
                        </div>

                        <div className="customer-provider-details">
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
                              <strong>{provider.businessPhone}</strong>
                            </div>
                          )}
                        </div>
                      </div>

                      <button
                        className="customer-request-button"
                        onClick={() => openRequestForm(food)}
                      >
                        View & Request Food
                        <span>→</span>
                      </button>
                    </article>
                  );
                })}
              </div>
            )}
          </section>

          {/* FOOTER */}
          <footer className="customer-dashboard-footer">
            <span>FOODRESQ</span>

            <p>
              Rescue food. Reduce waste. Make an impact.
            </p>
          </footer>

        </main>
      </div>

      {/* COLLECTION REQUEST MODAL */}
      {selectedFood && (
        <div
          className="customer-modal-overlay"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              closeRequestForm();
            }
          }}
        >
          <div className="customer-request-modal">
            <button
              type="button"
              className="customer-modal-close"
              onClick={closeRequestForm}
              disabled={requestLoading}
              aria-label="Close request form"
            >
              ×
            </button>

            <span className="customer-section-eyebrow">
              FOOD COLLECTION
            </span>

            <h2>{selectedFood.foodName}</h2>

            {/* SAME PROVIDER-UPLOADED IMAGE IN REQUEST MODAL */}
            {selectedFood.image?.url ? (
              <img
                className="customer-modal-food-image"
                src={selectedFood.image.url}
                alt={selectedFood.foodName || "Surplus food"}
              />
            ) : (
              <div className="customer-modal-food-image-placeholder">
                <span>🥗</span>
                <p>Food image not available</p>
              </div>
            )}

            <p className="customer-modal-description">
              Submit a collection request for this surplus food listing.
            </p>

            <div className="customer-modal-food-summary">
              <div>
                <span>Available Quantity</span>

                <strong>
                  {selectedFood.quantityAvailable} {selectedFood.unit}
                </strong>
              </div>

              <div>
                <span>Price</span>

                <strong>
                  {Number(selectedFood.price) === 0
                    ? "Free"
                    : `₹${selectedFood.price} per ${selectedFood.unit}`}
                </strong>
              </div>
            </div>

            {requestMessage ? (
              <div className="customer-request-success">
                <div className="customer-success-icon">✓</div>

                <h3>Request Submitted!</h3>

                <p>{requestMessage}</p>

                <button
                  type="button"
                  className="customer-request-button"
                  onClick={closeRequestForm}
                >
                  Done
                </button>
              </div>
            ) : (
              <form
                className="customer-request-form"
                onSubmit={handleRequestSubmit}
              >
                {requestError && (
                  <div className="customer-error-message">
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
                  className="customer-request-button"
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