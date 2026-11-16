
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { registerUser } from "../services/authService";
import "./Auth.css";

function Register() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    role: "customer",
    address: "",
    businessName: "",
    businessType: "Restaurant",
    businessAddress: "",
    businessPhone: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function handleChange(e) {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (formData.password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (
      formData.role === "provider" &&
      (
        !formData.businessName.trim() ||
        !formData.businessAddress.trim() ||
        !formData.businessPhone.trim()
      )
    ) {
      setError("Please complete all business details.");
      return;
    }

    setLoading(true);

    try {
      await registerUser(formData);

      alert("Registration successful! Please log in.");
      navigate("/login");

    } catch (err) {
      setError(err.message);

    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-brand">
        <Link to="/" className="brand">
          <span className="brand-icon">F</span>
          FOOD<span>RESQ</span>
        </Link>

        <p>Rescue food. Reduce waste.</p>
      </div>

      <div className="auth-container">
        <div className="auth-card">

          <div className="auth-heading">
            <span>JOIN OUR COMMUNITY</span>
            <h1>Create your account</h1>
            <p>Start making a difference with FOODRESQ.</p>
          </div>

          {error && (
            <div className="auth-error">{error}</div>
          )}

          <form onSubmit={handleSubmit}>

            <label>Full Name *</label>
            <input
              type="text"
              name="name"
              placeholder="Enter your full name"
              value={formData.name}
              onChange={handleChange}
              required
            />

            <label>Email Address *</label>
            <input
              type="email"
              name="email"
              placeholder="Enter your email"
              value={formData.email}
              onChange={handleChange}
              required
            />

            <label>Password *</label>
            <input
              type="password"
              name="password"
              placeholder="Create a password (minimum 8 characters)"
              value={formData.password}
              onChange={handleChange}
              minLength="8"
              required
            />

            <label>Phone Number</label>
            <input
              type="tel"
              name="phone"
              placeholder="Enter your phone number"
              value={formData.phone}
              onChange={handleChange}
            />

            <label>Account Type *</label>
            <select
              name="role"
              value={formData.role}
              onChange={handleChange}
              required
            >
              <option value="customer">Customer</option>
              <option value="ngo">NGO</option>
              <option value="volunteer">Volunteer</option>
              <option value="provider">Food Provider</option>
            </select>

            {formData.role === "provider" && (
              <div className="provider-registration-details">

                <div className="auth-heading">
                  <span>BUSINESS INFORMATION</span>
                  <h2>Provider Details</h2>
                  <p>Enter your actual hotel or business information.</p>
                </div>

                <label>Hotel / Restaurant Name *</label>
                <input
                  type="text"
                  name="businessName"
                  placeholder="e.g. Green Leaf Restaurant"
                  value={formData.businessName}
                  onChange={handleChange}
                  required
                />

                <label>Business Type *</label>
                <select
                  name="businessType"
                  value={formData.businessType}
                  onChange={handleChange}
                  required
                >
                  <option value="Hotel">Hotel</option>
                  <option value="Restaurant">Restaurant</option>
                  <option value="Bakery">Bakery</option>
                  <option value="Canteen">Canteen</option>
                  <option value="Catering Service">Catering Service</option>
                  <option value="Other">Other</option>
                </select>

                <label>Business Address *</label>
                <textarea
                  name="businessAddress"
                  placeholder="Enter complete business address"
                  rows="3"
                  value={formData.businessAddress}
                  onChange={handleChange}
                  required
                />

                <label>Business Contact Number *</label>
                <input
                  type="tel"
                  name="businessPhone"
                  placeholder="Enter business contact number"
                  value={formData.businessPhone}
                  onChange={handleChange}
                  required
                />

              </div>
            )}

            {formData.role !== "provider" && (
              <>
                <label>Address</label>
                <textarea
                  name="address"
                  placeholder="Enter your address"
                  value={formData.address}
                  onChange={handleChange}
                  rows="3"
                />
              </>
            )}

            <button type="submit" disabled={loading}>
              {loading ? "Creating Account..." : "Create Account"}
            </button>

          </form>

          <div className="auth-switch">
            Already have an account? <Link to="/login">Login</Link>
          </div>

        </div>
      </div>
    </div>
  );
}

export default Register;
