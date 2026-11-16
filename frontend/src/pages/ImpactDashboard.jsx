
import { useEffect, useState, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import API_BASE_URL from "../services/api";
import "./ImpactDashboard.css";

function ImpactDashboard() {
  const navigate = useNavigate();

  const [impact, setImpact] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  // LOAD IMPACT STATISTICS
  const loadImpact = useCallback(async (isRefresh = false) => {
    const token = localStorage.getItem("foodresq_token");

    if (!token) {
      navigate("/login");
      return;
    }

    // Only update refreshing state for manual refresh.
    // Initial loading is already true in useState.
    if (isRefresh) {
      setRefreshing(true);
      setError("");
    }

    try {
      const response = await fetch(
        `${API_BASE_URL}/collections/impact`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json"
          }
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
          data.message || "Unable to load impact statistics."
        );
      }

      setError("");
      setImpact(data.impact);

    } catch (err) {
      console.error("Impact loading error:", err);
      setError(err.message || "Something went wrong.");

    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [navigate]);

// LOAD DATA WHEN PAGE OPENS
useEffect(() => {
  let isMounted = true;

  const fetchImpact = async () => {
    try {
      const token = localStorage.getItem("foodresq_token");

      if (!token) {
        navigate("/login");
        return;
      }

      const response = await fetch(
        `${API_BASE_URL}/collections/impact`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json"
          }
        }
      );

      const data = await response.json();

      if (response.status === 401) {
        localStorage.removeItem("foodresq_token");
        navigate("/login");
        return;
      }

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to load impact statistics");
      }

      if (isMounted) {
        setImpact(data.impact);
        setError("");
      }
    } catch (err) {
      if (isMounted) {
        setError(err.message);
      }
    } finally {
      if (isMounted) {
        setLoading(false);
      }
    }
  };

  fetchImpact();

  return () => {
    isMounted = false;
  };
}, [navigate]);

  // LOGOUT
  function handleLogout() {
    localStorage.removeItem("foodresq_token");
    navigate("/login");
  }

  // LOADING SCREEN
  if (loading) {
    return (
      <div className="impact-loading">
        <div className="impact-loader"></div>
        <h2>Loading FOODRESQ Impact...</h2>
        <p>Gathering our food rescue statistics.</p>
      </div>
    );
  }

  return (
    <div className="impact-page">

      {/* NAVBAR */}
      <header className="impact-navbar">
        <Link to="/" className="brand">
          <span className="brand-icon">F</span>
          FOOD<span>RESQ</span>
        </Link>

        <nav className="impact-nav-links">
          <Link to="/">Home</Link>
          <Link to="/dashboard">Browse Food</Link>
          <Link to="/my-collections">My Collections</Link>
        </nav>

        <div className="impact-nav-actions">
          <button
            onClick={() => loadImpact(true)}
            className="impact-refresh-btn"
            disabled={refreshing}
          >
            {refreshing ? "Refreshing..." : "↻ Refresh"}
          </button>

          <button
            onClick={handleLogout}
            className="logout-btn"
          >
            Logout
          </button>
        </div>
      </header>

      <main className="impact-main">

        {/* HERO SECTION */}
        <section className="impact-hero">
          <div className="impact-hero-content">
            <span className="impact-eyebrow">
              ♻ OUR COMMUNITY IMPACT
            </span>

            <h1>
              Every meal rescued.
              <br />
              <span>Every action matters.</span>
            </h1>

            <p>
              Together, our community is connecting surplus food
              with people who can use it. Here's the impact we're
              making through FOODRESQ.
            </p>

            <div className="impact-live-label">
              <span className="impact-live-dot"></span>
              LIVE DATABASE STATISTICS
            </div>
          </div>

          <div className="impact-hero-visual">
            <div className="impact-circle">
              <span>🌱</span>
              <strong>FOOD</strong>
              <strong>RESCUE</strong>
              <small>MAKE AN IMPACT</small>
            </div>
          </div>
        </section>

        {/* ERROR MESSAGE */}
        {error && (
          <div className="impact-error">
            <div>
              <strong>Unable to load statistics</strong>
              <p>{error}</p>
            </div>

            <button onClick={() => loadImpact(true)}>
              Try Again
            </button>
          </div>
        )}

        {impact && (
          <>

            {/* MAIN STATISTICS */}
            <section className="impact-stats-section">
              <div className="impact-section-heading">
                <div>
                  <span>THE NUMBERS THAT MATTER</span>
                  <h2>Our Rescue Impact</h2>
                  <p>
                    Real statistics calculated from successful
                    food collection records.
                  </p>
                </div>
              </div>

              <div className="impact-stats-grid">

                <article className="impact-stat-card featured">
                  <div className="impact-stat-top">
                    <span className="impact-stat-icon">🍽️</span>
                    <span className="impact-stat-tag">RESCUED</span>
                  </div>

                  <h3>
                    {Number(
                      impact.foodRescued?.plates || 0
                    ).toLocaleString("en-IN")}
                  </h3>

                  <p>Food plates rescued</p>
                  <small>Successfully collected plates</small>
                </article>

                <article className="impact-stat-card">
                  <div className="impact-stat-top">
                    <span className="impact-stat-icon">📦</span>
                  </div>

                  <h3>
                    {Number(
                      impact.successfulCollections || 0
                    ).toLocaleString("en-IN")}
                  </h3>

                  <p>Successful Collections</p>
                  <small>Completed collection requests</small>
                </article>

                <article className="impact-stat-card">
                  <div className="impact-stat-top">
                    <span className="impact-stat-icon">🏪</span>
                  </div>

                  <h3>
                    {Number(
                      impact.activeProviders || 0
                    ).toLocaleString("en-IN")}
                  </h3>

                  <p>Active Providers</p>
                  <small>Providers with available food</small>
                </article>

                <article className="impact-stat-card">
                  <div className="impact-stat-top">
                    <span className="impact-stat-icon">🤝</span>
                  </div>

                  <h3>
                    {Number(
                      impact.participatingCollectors || 0
                    ).toLocaleString("en-IN")}
                  </h3>

                  <p>Participating Collectors</p>
                  <small>Unique successful collectors</small>
                </article>

              </div>
            </section>

            {/* FOOD BREAKDOWN */}
            <section className="impact-breakdown-section">
              <div className="impact-section-heading">
                <div>
                  <span>FOOD RESCUE BREAKDOWN</span>
                  <h2>Every Quantity Counts</h2>
                  <p>
                    Rescued quantities are separated by their
                    original measurement units.
                  </p>
                </div>
              </div>

              <div className="impact-breakdown-grid">

                <article className="impact-breakdown-card">
                  <span>⚖️</span>
                  <div>
                    <small>WEIGHT RESCUED</small>
                    <h3>
                      {Number(
                        impact.foodRescued?.kg || 0
                      ).toLocaleString("en-IN")} kg
                    </h3>
                  </div>
                </article>

                <article className="impact-breakdown-card">
                  <span>🍽️</span>
                  <div>
                    <small>PLATES RESCUED</small>
                    <h3>
                      {Number(
                        impact.foodRescued?.plates || 0
                      ).toLocaleString("en-IN")}
                    </h3>
                  </div>
                </article>

                <article className="impact-breakdown-card">
                  <span>🥫</span>
                  <div>
                    <small>ITEMS RESCUED</small>
                    <h3>
                      {Number(
                        impact.foodRescued?.items || 0
                      ).toLocaleString("en-IN")}
                    </h3>
                  </div>
                </article>

              </div>
            </section>

            {/* COMMUNITY ACTIVITY */}
            <section className="impact-community-section">
              <div className="impact-community-content">
                <span>COMMUNITY ACTIVITY</span>

                <h2>More people. More possibilities.</h2>

                <p>
                  Food providers and collectors work together to
                  make surplus food available to the community.
                </p>

                <div className="impact-community-stats">
                  <div>
                    <strong>
                      {Number(impact.successfulCollections || 0)}
                    </strong>
                    <span>Completed requests</span>
                  </div>

                  <div>
                    <strong>
                      {Number(impact.pendingRequests || 0)}
                    </strong>
                    <span>Pending requests</span>
                  </div>
                </div>
              </div>

              <div className="impact-community-icon">
                🌍
              </div>
            </section>

          </>
        )}

        {/* CALL TO ACTION */}
        <section className="impact-cta">
          <span>BE PART OF THE CHANGE</span>

          <h2>One small action can make a difference.</h2>

          <p>
            Discover surplus food and become part of the
            FOODRESQ community.
          </p>

          <Link to="/dashboard" className="impact-cta-btn">
            Explore Available Food →
          </Link>
        </section>

      </main>

      {/* FOOTER */}
      <footer className="impact-footer">
        <Link to="/" className="brand">
          <span className="brand-icon">F</span>
          FOOD<span>RESQ</span>
        </Link>

        <p>Rescue food. Reduce waste. Make an impact.</p>

        <span>© 2026 FOODRESQ. All rights reserved.</span>
      </footer>

    </div>
  );
}

export default ImpactDashboard;
