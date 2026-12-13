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
    let isMounted = true;

    async function loadProfile() {
      const token = localStorage.getItem("foodresq_token");
      if (!token) {
        navigate("/login");
        return;
      }

      try {
        const response = await fetch(`${API_BASE_URL}/auth/me`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await response.json();

        if (response.status === 401) {
          localStorage.removeItem("foodresq_token");
          navigate("/login");
          return;
        }
        if (!response.ok) {
          throw new Error(data.message || "Unable to load your profile.");
        }
        if (data.user?.role !== "provider") {
          navigate("/dashboard");
          return;
        }
        if (isMounted) setProfile(data.user);
      } catch (err) {
        if (isMounted) setError(err.message || "Something went wrong. Please try again.");
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    loadProfile();
    return () => {
      isMounted = false;
    };
  }, [navigate]);

  function handleLogout() {
    localStorage.removeItem("foodresq_token");
    navigate("/login");
  }

  if (loading) {
    return (
      <div className="provider-profile-loading" role="status" aria-live="polite">
        <div className="profile-loader-mark">F</div>
        <div className="profile-loader-line" />
        <p>Loading your profile</p>
      </div>
    );
  }

  const initials = (profile?.businessName || profile?.name || "P")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

  const businessDetails = [
    { icon: "▦", label: "Business name", value: profile?.businessName },
    { icon: "⌂", label: "Business type", value: profile?.businessType },
    { icon: "⌖", label: "Business address", value: profile?.businessAddress, wide: true },
    { icon: "☎", label: "Business phone", value: profile?.businessPhone },
  ];

  const personalDetails = [
    { icon: "♙", label: "Contact person", value: profile?.name },
    { icon: "✉", label: "Email address", value: profile?.email },
    { icon: "☎", label: "Personal phone", value: profile?.phone },
    { icon: "✓", label: "Account role", value: "Food Provider", accent: true },
    { icon: "⌖", label: "Personal address", value: profile?.address, wide: true },
  ];

  function renderDetails(items) {
    return (
      <div className="profile-info-grid">
        {items.map((item) => (
          <div className={`profile-info-item${item.wide ? " profile-info-wide" : ""}`} key={item.label}>
            <span className="profile-info-icon" aria-hidden="true">{item.icon}</span>
            <div className="profile-info-copy">
              <span className="profile-info-label">{item.label}</span>
              <strong className={item.accent ? "profile-value-accent" : ""}>
                {item.value || "Not provided"}
              </strong>
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="provider-profile-page">
      <header className="profile-navbar">
        <Link to="/" className="profile-brand" aria-label="FOODRESQ home">
          <span className="profile-brand-mark">F</span>
          <span>FOOD<span className="profile-brand-green">RESQ</span></span>
        </Link>

        <nav className="profile-nav-actions" aria-label="Provider navigation">
          <Link to="/provider-dashboard" className="profile-nav-link">
            <span aria-hidden="true">⌂</span> Dashboard
          </Link>
          <button onClick={handleLogout} className="profile-logout-btn" type="button">
            <span aria-hidden="true">↗</span> Logout
          </button>
        </nav>
      </header>

      <main className="profile-main">
        <div className="profile-breadcrumb">
          <Link to="/provider-dashboard">Dashboard</Link>
          <span>/</span>
          <span>My profile</span>
        </div>

        <section className="profile-hero">
          <div className="profile-hero-content">
            <span className="profile-eyebrow">PROVIDER ACCOUNT</span>
            <h1>Your profile</h1>
            <p>Manage your business identity and review the information connected to your FOODRESQ account.</p>
          </div>
          <div className="profile-hero-decoration" aria-hidden="true">
            <span className="profile-hero-orbit profile-orbit-one" />
            <span className="profile-hero-orbit profile-orbit-two" />
            <span className="profile-hero-leaf">✳</span>
          </div>
        </section>

        {error && (
          <div className="profile-error" role="alert">
            <span className="profile-error-icon">!</span>
            <div><strong>We couldn't load your profile</strong><p>{error}</p></div>
          </div>
        )}

        {profile && (
          <>
            <section className="profile-identity-card">
              <div className="profile-identity-avatar">{initials || "P"}</div>
              <div className="profile-identity-copy">
                <span className="profile-identity-label">REGISTERED FOOD PROVIDER</span>
                <h2>{profile.businessName || profile.name || "Your business"}</h2>
                <p>{profile.email || "No email address provided"}</p>
              </div>
              <div className="profile-account-badge"><span /> Provider account</div>
            </section>

            <section className="profile-card">
              <div className="profile-card-heading">
                <div className="profile-section-icon business-icon" aria-hidden="true">▦</div>
                <div>
                  <span className="profile-section-kicker">YOUR ORGANISATION</span>
                  <h2>Business information</h2>
                  <p>Registered details for your hotel, restaurant or business.</p>
                </div>
              </div>
              {renderDetails(businessDetails)}
            </section>

            <section className="profile-card">
              <div className="profile-card-heading">
                <div className="profile-section-icon personal-icon" aria-hidden="true">♙</div>
                <div>
                  <span className="profile-section-kicker">YOUR ACCOUNT</span>
                  <h2>Personal information</h2>
                  <p>Contact details associated with your provider account.</p>
                </div>
              </div>
              {renderDetails(personalDetails)}
            </section>

            <div className="profile-security-note">
              <span className="profile-security-icon" aria-hidden="true">✓</span>
              <div>
                <strong>Your account information</strong>
                <p>This information is securely retrieved from your registered FOODRESQ account.</p>
              </div>
            </div>
          </>
        )}

        <Link to="/provider-dashboard" className="profile-back-link">
          <span aria-hidden="true">←</span> Back to provider dashboard
        </Link>
      </main>
    </div>
  );
}

export default ProviderProfile;
