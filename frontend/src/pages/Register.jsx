
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { registerUser } from "../services/authService";
import "./Auth.css";

function AuthBrandPanel() {
  return (
    <aside className="auth-visual">
      <Link to="/" className="auth-logo">
        <span className="auth-logo-mark">F</span>
        <span>FoodResq</span>
      </Link>

      <div className="auth-visual-content">
        <span className="auth-eyebrow">BE PART OF THE CHANGE</span>
        <div className="auth-clock">♡</div>
        <h2>Small actions. Bigger impact.</h2>
        <p>
          Join donors, NGOs and volunteers working together to
          rescue surplus food and make it count.
        </p>
      </div>

      <div className="auth-visual-footer">
        <span>FoodResq</span>
        <span>Making every meal matter.</span>
      </div>
    </aside>
  );
}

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
      setError(err.message || "Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-layout">
      <AuthBrandPanel />

      <main className="auth-main register-main">
        <div className="auth-top-link">
          <span>Already a member?</span>
          <Link to="/login">Sign in</Link>
        </div>

        <section className="auth-form-wrapper register-wrapper">
          <div className="auth-tabs">
            <Link to="/login" className="auth-tab">
              Sign in
            </Link>
            <Link to="/register" className="auth-tab active">
              Create account
            </Link>
          </div>

          <div className="auth-heading">
            <span className="auth-section-label">JOIN FOODRESQ</span>
            <h1>Create your account.</h1>
            <p>Choose your role and become part of the movement.</p>
          </div>

          {error && (
            <div className="auth-error" role="alert">
              {error}
            </div>
          )}

          <form className="auth-form" onSubmit={handleSubmit}>
            <div className="auth-field">
              <label htmlFor="register-name">Full name *</label>
              <input
                id="register-name"
                type="text"
                name="name"
                placeholder="Enter your full name"
                value={formData.name}
                onChange={handleChange}
                autoComplete="name"
                required
              />
            </div>

            <div className="auth-field">
              <label htmlFor="register-email">Email address *</label>
              <input
                id="register-email"
                type="email"
                name="email"
                placeholder="you@example.com"
                value={formData.email}
                onChange={handleChange}
                autoComplete="email"
                required
              />
            </div>

            <div className="auth-field">
              <label htmlFor="register-phone">Phone number</label>
              <input
                id="register-phone"
                type="tel"
                name="phone"
                placeholder="Enter your phone number"
                value={formData.phone}
                onChange={handleChange}
                autoComplete="tel"
              />
            </div>

            <div className="auth-field">
              <label htmlFor="register-password">Create password *</label>
              <input
                id="register-password"
                type="password"
                name="password"
                placeholder="Minimum 8 characters"
                value={formData.password}
                onChange={handleChange}
                autoComplete="new-password"
                minLength={8}
                required
              />
              <small className="auth-hint">
                Use at least 8 characters.
              </small>
            </div>

            <div className="auth-field">
              <label htmlFor="register-role">I want to join as *</label>
              <select
                id="register-role"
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
            </div>

            {formData.role === "provider" && (
              <div className="provider-registration-details">
                <div className="provider-section-heading">
                  <span className="auth-section-label">
                    BUSINESS INFORMATION
                  </span>
                  <h2>Tell us about your business.</h2>
                  <p>
                    These details help collectors identify your
                    food business and pickup location.
                  </p>
                </div>

                <div className="auth-field">
                  <label htmlFor="business-name">
                    Hotel / Restaurant name *
                  </label>
                  <input
                    id="business-name"
                    type="text"
                    name="businessName"
                    placeholder="Your business name"
                    value={formData.businessName}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="auth-field">
                  <label htmlFor="business-type">Business type *</label>
                  <select
                    id="business-type"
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
                </div>

                <div className="auth-field">
                  <label htmlFor="business-address">
                    Business address *
                  </label>
                  <textarea
                    id="business-address"
                    name="businessAddress"
                    placeholder="Enter complete business address"
                    rows={3}
                    value={formData.businessAddress}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="auth-field">
                  <label htmlFor="business-phone">
                    Business contact number *
                  </label>
                  <input
                    id="business-phone"
                    type="tel"
                    name="businessPhone"
                    placeholder="Enter business contact number"
                    value={formData.businessPhone}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>
            )}

            {formData.role !== "provider" && (
              <div className="auth-field">
                <label htmlFor="register-address">Address</label>
                <textarea
                  id="register-address"
                  name="address"
                  placeholder="Enter your address"
                  rows={3}
                  value={formData.address}
                  onChange={handleChange}
                />
              </div>
            )}

            <button
              type="submit"
              className="auth-submit"
              disabled={loading}
            >
              {loading ? "Creating account..." : "Create my account"}
              {!loading && <span>→</span>}
            </button>
          </form>

          <div className="auth-bottom-note">
            By creating an account, you agree to provide accurate
            information and follow FoodResq food-safety guidelines.
          </div>

          <p className="auth-mobile-switch">
            Already have an account? <Link to="/login">Sign in</Link>
          </p>
        </section>
      </main>
    </div>
  );
}

export default Register;
