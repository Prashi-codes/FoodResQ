import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API_BASE_URL from "../services/api";
import PickupLocationMap from "../components/PickupLocationMap";
import "./Dashboard.css";
import "./CreateSurplus.css";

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

  const [pickupLocation, setPickupLocation] = useState(null);

  // Optional food image selected by the provider.
  const [foodImage, setFoodImage] = useState(null);
  const [foodImagePreview, setFoodImagePreview] = useState("");

  const [loading, setLoading] = useState(false);
  const [profileLoading, setProfileLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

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

  function handleChange(e) {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  function handleFoodImageChange(e) {
    const file = e.target.files?.[0];

    setError("");
    setFoodImage(null);
    setFoodImagePreview("");

    if (!file) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
      setError("Please choose a JPG, PNG or WEBP image.");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Food image must be 5 MB or smaller.");
      e.target.value = "";
      return;
    }

    setFoodImage(file);
    setFoodImagePreview(URL.createObjectURL(file));
  }

  useEffect(() => {
    return () => {
      if (foodImagePreview) {
        URL.revokeObjectURL(foodImagePreview);
      }
    };
  }, [foodImagePreview]);

  async function handleSubmit(e) {
    e.preventDefault();

    setError("");
    setSuccess("");

    const token = localStorage.getItem("foodresq_token");

    if (!token) {
      navigate("/login");
      return;
    }

    if (!pickupLocation) {
      setError("Please select your pickup location on the map.");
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
      // Send multipart/form-data so the backend can receive the image.
      // Do not set Content-Type manually; the browser adds the boundary.
      const listingData = new FormData();

      listingData.append("foodName", formData.foodName.trim());
      listingData.append("category", formData.category);
      listingData.append(
        "quantityAvailable",
        String(Number(formData.quantityAvailable))
      );
      listingData.append("unit", formData.unit);
      listingData.append("price", String(Number(formData.price)));
      listingData.append("pickupAddress", formData.pickupAddress.trim());
      listingData.append(
        "location",
        JSON.stringify({
          latitude: pickupLocation.latitude,
          longitude: pickupLocation.longitude,
        })
      );
      listingData.append(
        "preparedAt",
        formData.preparedAt
          ? new Date(formData.preparedAt).toISOString()
          : new Date().toISOString()
      );
      listingData.append(
        "availableUntil",
        new Date(formData.availableUntil).toISOString()
      );
      listingData.append("description", formData.description);

      if (foodImage) {
        listingData.append("foodImage", foodImage);
      }

      const response = await fetch(`${API_BASE_URL}/surplus`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: listingData,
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

  function handleLogout() {
    localStorage.removeItem("foodresq_token");
    navigate("/login");
  }

  return (
    <div className="dashboard-page create-surplus-page">
      <header className="dashboard-navbar">
        <Link to="/" className="brand">
          <span className="brand-icon">F</span>
          FOOD<span>RESQ</span>
        </Link>

        <div className="dashboard-nav-right">
          <Link to="/provider-dashboard" className="surplus-back-link">
            Dashboard
          </Link>

          <Link to="/provider-profile" className="surplus-back-link">
            My Profile
          </Link>

          <button onClick={handleLogout} className="logout-btn">
            Logout
          </button>
        </div>
      </header>

      <main className="create-surplus-main">
        {/* PAGE INTRODUCTION */}
        <section className="create-surplus-hero">
          <div className="create-surplus-hero-content">
            <span className="create-surplus-eyebrow">
              PROVIDER PORTAL / FOOD LISTING
            </span>

            <h1>
              Share food. <span>Reduce waste.</span>
            </h1>

            <p>
              Make your surplus food available to people who need it.
              Every listing is an opportunity to make a difference.
            </p>

            <div className="create-surplus-hero-tags">
              <span>♻ Reduce food waste</span>
              <span>♥ Support communities</span>
            </div>
          </div>

          <div className="create-surplus-hero-icon">
            <span>🥗</span>
            <small>Give food a second chance</small>
          </div>
        </section>

        {/* FORM INTRO */}
        <div className="surplus-page-heading">
          <div>
            <span className="surplus-step-label">NEW LISTING</span>
            <h2>Publish Surplus Food</h2>
            <p>Fill in the details below to create your food listing.</p>
          </div>

          <span className="surplus-required-note">* Required fields</span>
        </div>

        <form className="surplus-form" onSubmit={handleSubmit}>
          {/* FOOD INFORMATION */}
          <section className="surplus-form-section">
            <div className="surplus-section-heading">
              <div className="surplus-section-icon">🍱</div>
              <div>
                <h2>Food Information</h2>
                <p>Tell us about the food you want to share.</p>
              </div>
            </div>

            <div className="surplus-field">
              <label htmlFor="foodName">Food Name *</label>
              <input
                id="foodName"
                name="foodName"
                type="text"
                placeholder="e.g. Fresh Vegetable Meals"
                value={formData.foodName}
                onChange={handleChange}
                required
              />
            </div>

            <div className="surplus-form-grid">
              <div className="surplus-field">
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

              <div className="surplus-field">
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
              <div className="surplus-field">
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

              <div className="surplus-field">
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
                <small>Enter 0 if you are offering the food for free.</small>
              </div>
            </div>
          </section>

          {/* FOOD IMAGE */}
          <section className="surplus-form-section">
            <div className="surplus-section-heading">
              <div className="surplus-section-icon">📷</div>
              <div>
                <h2>Food Image</h2>
                <p>Add a clear photo so customers can see what you are offering.</p>
              </div>
            </div>

            <div className="surplus-image-upload">
              <label htmlFor="foodImage" className="surplus-image-upload-label">
                <span className="surplus-image-upload-icon">＋</span>
                <strong>{foodImage ? "Change food image" : "Choose food image"}</strong>
                <small>JPG, PNG or WEBP · Maximum 5 MB · Optional</small>
              </label>

              <input
                id="foodImage"
                name="foodImage"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleFoodImageChange}
                className="surplus-image-file-input"
              />

              {foodImagePreview && (
                <div className="surplus-image-preview">
                  <img src={foodImagePreview} alt="Selected food preview" />
                  <div className="surplus-image-preview-details">
                    <strong>{foodImage.name}</strong>
                    <span>{(foodImage.size / (1024 * 1024)).toFixed(2)} MB</span>
                    <button
                      type="button"
                      onClick={() => {
                        setFoodImage(null);
                        setFoodImagePreview("");
                        const input = document.getElementById("foodImage");
                        if (input) input.value = "";
                      }}
                    >
                      Remove image
                    </button>
                  </div>
                </div>
              )}
            </div>
          </section>

          {/* PICKUP DETAILS */}
          <section className="surplus-form-section">
            <div className="surplus-section-heading">
              <div className="surplus-section-icon">📍</div>
              <div>
                <h2>Pickup Details</h2>
                <p>Help customers and organizations locate the food.</p>
              </div>
            </div>

            <div className="surplus-field">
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
            </div>

            {/* PICKUP MAP */}
            <div className="surplus-field">
              <label>Choose Pickup Location on Map *</label>

              <PickupLocationMap
                value={pickupLocation}
                onChange={setPickupLocation}
              />

              <small>
                Select the actual pickup point. The coordinates will be
                saved with this food listing.
              </small>
            </div>

            <div className="surplus-form-grid">
              <div className="surplus-field">
                <label htmlFor="preparedAt">Prepared At</label>
                <input
                  id="preparedAt"
                  name="preparedAt"
                  type="datetime-local"
                  max={getLocalDateTimeMin()}
                  value={formData.preparedAt}
                  onChange={handleChange}
                />
                <small>When was this food prepared?</small>
              </div>

              <div className="surplus-field">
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
                <small>Set the last time for food availability.</small>
              </div>
            </div>
          </section>

          {/* ADDITIONAL INFORMATION */}
          <section className="surplus-form-section surplus-last-section">
            <div className="surplus-section-heading">
              <div className="surplus-section-icon">📝</div>
              <div>
                <h2>Additional Information</h2>
                <p>Share anything else people should know.</p>
              </div>
            </div>

            <div className="surplus-field">
              <label htmlFor="description">Food Description</label>
              <textarea
                id="description"
                name="description"
                rows="4"
                placeholder="Mention freshness, packaging, food condition or any special instructions..."
                value={formData.description}
                onChange={handleChange}
              />
            </div>
          </section>

          {/* ALERTS */}
          {error && (
            <div className="surplus-form-error" role="alert">
              <strong>Unable to publish listing</strong>
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="surplus-form-success" role="status">
              <strong>Listing published successfully!</strong>
              <span>{success}</span>
            </div>
          )}

          {/* SUBMIT */}
          <div className="surplus-form-footer">
            <p>
              By publishing, you confirm that the information provided
              about the food is accurate.
            </p>

            <button
              type="submit"
              className="surplus-submit-btn"
              disabled={loading || profileLoading}
            >
              {loading ? "Publishing Listing..." : "Publish Surplus Food"}
              {!loading && <span> →</span>}
            </button>
          </div>
        </form>

        <div className="surplus-bottom-note">
          <span>♻</span>
          <p>
            Together, we can turn surplus food into meaningful impact.
          </p>
        </div>
      </main>
    </div>
  );
}

export default CreateSurplus;