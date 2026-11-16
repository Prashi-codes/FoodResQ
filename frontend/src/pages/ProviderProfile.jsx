
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API_BASE_URL from "../services/api";
import "./ProviderProfile.css";

function ProviderProfile() {
  const navigate = useNavigate();

  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadProfile() {
      const token = localStorage.getItem("foodresq_token");

      if (!token) {
        navigate("/login");
        return;
      }

      try {
        const response = await fetch(`${API_BASE_URL}/auth/me`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await response.json();

        if (response.status === 401) {
          localStorage.removeItem("foodresq_token");
          navigate("/login");
          return;
        }

        if (!response.ok) {
          throw new Error(
            data.message || "Unable to load your profile."
          );
        }

        if (data.user?.role !== "provider") {
          navigate("/dashboard");
          return;
        }

        setProfile(data.user);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadProfile();
  }, [navigate]);

  function handleLogout() {
    localStorage.removeItem("foodresq_token");
    navigate("/login");
  }

  if (loading) {
    return (
      <div className="profile-loading">
        <h2>Loading Your Profile...</h2>
      </div>
    );
  }

  return (
    <div className="provider-profile-page">
      {/* NAVBAR */}
      <header className="profile-navbar">
        <Link to="/" className="brand">
          <span className="brand-icon">F</span>
          FOOD<span>RESQ</span>
        </Link>

        <div className="profile-nav-actions">
          <Link to="/provider-dashboard" className="profile-nav-link">
            Dashboard
          </Link>

          <button onClick={handleLogout} className="logout-btn">
            Logout
          </button>
        </div>
      </header>

      <main className="profile-main">
        {/* PAGE HEADING */}
        <section className="profile-heading">
          <div>
            <span className="profile-eyebrow">
              PROVIDER ACCOUNT
            </span>

            <h1>My Profile</h1>

            <p>
              View your registered business and contact information.
            </p>
          </div>

          <div className="profile-avatar">
            <span>🏪</span>
          </div>
        </section>

        {error && (
          <div className="profile-error">
            {error}
          </div>
        )}

        {profile && (
          <>
            {/* BUSINESS INFORMATION */}
            <section className="profile-card">
              <div className="profile-card-heading">
                <div className="profile-card-icon">🏢</div>

                <div>
                  <h2>Business Information</h2>
                  <p>Your registered hotel or business details.</p>
                </div>
              </div>

              <div className="profile-details-grid">
                <div className="profile-detail">
                  <span>Business Name</span>
                  <strong>
                    {profile.businessName || "Not available"}
                  </strong>
                </div>

                <div className="profile-detail">
                  <span>Business Type</span>
                  <strong>
                    {profile.businessType || "Not available"}
                  </strong>
                </div>

                <div className="profile-detail full-width">
                  <span>Business Address</span>
                  <strong>
                    {profile.businessAddress || "Not available"}
                  </strong>
                </div>

                <div className="profile-detail">
                  <span>Business Phone</span>
                  <strong>
                    {profile.businessPhone || "Not available"}
                  </strong>
                </div>
              </div>
            </section>

            {/* PERSONAL INFORMATION */}
            <section className="profile-card">
              <div className="profile-card-heading">
                <div className="profile-card-icon">👤</div>

                <div>
                  <h2>Personal Information</h2>
                  <p>Your account and contact details.</p>
                </div>
              </div>

              <div className="profile-details-grid">
                <div className="profile-detail">
                  <span>Contact Person</span>
                  <strong>
                    {profile.name || "Not available"}
                  </strong>
                </div>

                <div className="profile-detail">
                  <span>Email Address</span>
                  <strong>
                    {profile.email || "Not available"}
                  </strong>
                </div>

                <div className="profile-detail">
                  <span>Personal Phone</span>
                  <strong>
                    {profile.phone || "Not available"}
                  </strong>
                </div>

                <div className="profile-detail">
                  <span>Account Role</span>
                  <strong className="profile-role">
                    Food Provider
                  </strong>
                </div>

                <div className="profile-detail full-width">
                  <span>Personal Address</span>
                  <strong>
                    {profile.address || "Not available"}
                  </strong>
                </div>
              </div>
            </section>

            {/* ACCOUNT INFORMATION */}
            <div className="profile-footer-note">
              <span>✓</span>
              Your profile information is retrieved from your
              registered FOODRESQ account.
            </div>
          </>
        )}

        <Link
          to="/provider-dashboard"
          className="profile-back-link"
        >
          ← Back to Provider Dashboard
        </Link>
      </main>
    </div>
  );
}

export default ProviderProfile;
