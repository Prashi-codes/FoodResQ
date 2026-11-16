import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API_BASE_URL from "../services/api";
import "./Dashboard.css";
import "./CreateSurplus.css";

// GET CURRENT LOCAL DATE AND TIME
function getLocalDateTimeMin() {
  const now = new Date();

  const localTime = new Date(
    now.getTime() - now.getTimezoneOffset() * 60000
  );

  return localTime.toISOString().slice(0, 16);
}

function CreateSurplus() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    foodName: "",
    category: "Meals",
    quantityAvailable: "",
    unit: "plates",
    price: "0",
    pickupAddress: "",
    preparedAt: "",
    availableUntil: "",
    description: "",
  });

  const [loading, setLoading] = useState(false);
  const [profileLoading, setProfileLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // FETCH PROVIDER PROFILE AND PREFILL PICKUP ADDRESS
  useEffect(() => {
    async function loadProviderAddress() {
      const token = localStorage.getItem("foodresq_token");

      if (!token) {
        navigate("/login");
        return;
      }

      try {
        const response = await fetch(`${API_BASE_URL}/auth/me`, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (response.status === 401) {
          localStorage.removeItem("foodresq_token");
          navigate("/login");
          return;
        }

        if (!response.ok) {
          throw new Error("Unable to fetch provider profile.");
        }

        const data = await response.json();

        const businessAddress = data.user?.businessAddress || "";

        if (businessAddress.trim()) {
          setFormData((previous) => ({
            ...previous,
            pickupAddress: previous.pickupAddress.trim()
              ? previous.pickupAddress
              : businessAddress,
          }));
        }
      } catch (err) {
        console.error("Provider profile error:", err);
      } finally {
        setProfileLoading(false);
      }
    }

    loadProviderAddress();
  }, [navigate]);

  // HANDLE FORM INPUTS
  function handleChange(e) {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  // SUBMIT SURPLUS FOOD
  async function handleSubmit(e) {
    e.preventDefault();

    setError("");
    setSuccess("");

    const token = localStorage.getItem("foodresq_token");

    if (!token) {
      navigate("/login");
      return;
    }

    const currentTime = new Date();
    const deadline = new Date(formData.availableUntil);

    if (!formData.availableUntil || deadline <= currentTime) {
      setError("Please select an availability deadline in the future.");
      return;
    }

    if (
      formData.preparedAt &&
      new Date(formData.preparedAt) > currentTime
    ) {
      setError("Prepared At cannot be a future date or time.");
      return;
    }

    if (
      !formData.quantityAvailable ||
      Number(formData.quantityAvailable) <= 0
    ) {
      setError("Please enter a quantity greater than zero.");
      return;
    }

    if (Number(formData.price) < 0) {
      setError("Price cannot be negative.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${API_BASE_URL}/surplus`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...formData,
          quantityAvailable: Number(formData.quantityAvailable),
          price: Number(formData.price),
          preparedAt: formData.preparedAt
            ? new Date(formData.preparedAt).toISOString()
            : new Date().toISOString(),
          availableUntil: new Date(
            formData.availableUntil
          ).toISOString(),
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
          data.message || "Unable to publish food listing."
        );
      }

      setSuccess(
        "Your surplus food listing has been published successfully!"
      );

      setTimeout(() => {
        navigate("/provider-dashboard");
      }, 1500);
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  // LOGOUT
  function handleLogout() {
    localStorage.removeItem("foodresq_token");
    navigate("/login");
  }

  return (
    <div className="dashboard-page">
      <header className="dashboard-navbar">
        <Link to="/" className="brand">
          <span className="brand-icon">F</span>
          FOOD<span>RESQ</span>
        </Link>

        <div className="dashboard-nav-right">
          <Link
            to="/provider-dashboard"
            className="surplus-back-link"
          >
            Provider Dashboard
          </Link>

          <Link
            to="/provider-profile"
            className="surplus-back-link"
          >
            My Profile
          </Link>

          <button onClick={handleLogout} className="logout-btn">
            Logout
          </button>
        </div>
      </header>

      <main className="create-surplus-main">
        <div className="create-surplus-heading">
          <span className="dashboard-eyebrow">FOOD PROVIDER</span>

          <h1>Publish Surplus Food</h1>

          <p>
            Share your available surplus food and help prevent food waste.
          </p>
        </div>

        <form className="surplus-form" onSubmit={handleSubmit}>
          {/* FOOD INFORMATION */}
          <div className="surplus-form-section">
            <h2>Food Information</h2>

            <label htmlFor="foodName">Food Name *</label>

            <input
              id="foodName"
              name="foodName"
              type="text"
              placeholder="e.g. Vegetable Meals"
              value={formData.foodName}
              onChange={handleChange}
              required
            />

            <div className="surplus-form-grid">
              <div>
                <label htmlFor="category">Food Category *</label>

                <select
                  id="category"
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  required
                >
                  <option value="Meals">Meals</option>
                  <option value="Fruits">Fruits</option>
                  <option value="Vegetables">Vegetables</option>
                  <option value="Bakery">Bakery</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div>
                <label htmlFor="unit">Quantity Unit *</label>

                <select
                  id="unit"
                  name="unit"
                  value={formData.unit}
                  onChange={handleChange}
                  required
                >
                  <option value="plates">Plates</option>
                  <option value="kg">Kilograms (kg)</option>
                  <option value="items">Items</option>
                </select>
              </div>
            </div>

            <div className="surplus-form-grid">
              <div>
                <label htmlFor="quantityAvailable">
                  Available Quantity *
                </label>

                <input
                  id="quantityAvailable"
                  name="quantityAvailable"
                  type="number"
                  min="0.01"
                  step="any"
                  placeholder="e.g. 30"
                  value={formData.quantityAvailable}
                  onChange={handleChange}
                  required
                />
              </div>

              <div>
                <label htmlFor="price">Price (₹)</label>

                <input
                  id="price"
                  name="price"
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="0 for free"
                  value={formData.price}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>
          </div>

          {/* PICKUP DETAILS */}
          <div className="surplus-form-section">
            <h2>Pickup Details</h2>

            <label htmlFor="pickupAddress">Pickup Address *</label>

            <textarea
              id="pickupAddress"
              name="pickupAddress"
              rows="3"
              placeholder={
                profileLoading
                  ? "Loading registered business address..."
                  : "Enter the complete food pickup address"
              }
              value={formData.pickupAddress}
              onChange={handleChange}
              required
            />

            <small className="pickup-address-hint">
              {profileLoading
                ? "Fetching your registered business address..."
                : "Your registered business address is pre-filled. You can edit it if the pickup location is different."}
            </small>

            <div className="surplus-form-grid">
              <div>
                <label htmlFor="preparedAt">Prepared At</label>

                <input
                  id="preparedAt"
                  name="preparedAt"
                  type="datetime-local"
                  max={getLocalDateTimeMin()}
                  value={formData.preparedAt}
                  onChange={handleChange}
                />
              </div>

              <div>
                <label htmlFor="availableUntil">
                  Available Until *
                </label>

                <input
                  id="availableUntil"
                  name="availableUntil"
                  type="datetime-local"
                  min={getLocalDateTimeMin()}
                  value={formData.availableUntil}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>
          </div>

          {/* ADDITIONAL INFORMATION */}
          <div className="surplus-form-section">
            <h2>Additional Information</h2>

            <label htmlFor="description">Description</label>

            <textarea
              id="description"
              name="description"
              rows="3"
              placeholder="Add details about freshness, packaging or food condition..."
              value={formData.description}
              onChange={handleChange}
            />
          </div>

          {error && (
            <div className="surplus-form-error">
              {error}
            </div>
          )}

          {success && (
            <div className="surplus-form-success">
              {success}
            </div>
          )}

          <button
            type="submit"
            className="surplus-submit-btn"
            disabled={loading || profileLoading}
          >
            {loading ? "Publishing..." : "Publish Surplus Food"}
          </button>
        </form>
      </main>
    </div>
  );
}

export default CreateSurplus;