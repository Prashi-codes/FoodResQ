
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API_BASE_URL from "../services/api";
import "./Dashboard.css";

function MyCollections() {
  const navigate = useNavigate();

  const [collections, setCollections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadCollections() {
      const token = localStorage.getItem("foodresq_token");

      if (!token) {
        navigate("/login");
        return;
      }

      try {
        const response = await fetch(
          `${API_BASE_URL}/collections`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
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
            data.message || "Unable to load collections."
          );
        }

        setCollections(
          data.collections ||
          data.data?.collections ||
          []
        );
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadCollections();
  }, [navigate]);

  function handleLogout() {
    localStorage.removeItem("foodresq_token");
    navigate("/login");
  }

  function getStatusClass(status) {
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

  if (loading) {
    return (
      <div className="dashboard-loading">
        <h2>Loading your collections...</h2>
      </div>
    );
  }

  return (
    <div className="dashboard-page">
      <header className="dashboard-navbar">
        <Link to="/dashboard" className="brand">
          <span className="brand-icon">F</span>
          FOOD<span>RESQ</span>
        </Link>

        <div className="dashboard-nav-right">
          <Link to="/dashboard" className="collection-nav-link">
            Browse Food
          </Link>

          <button
            onClick={handleLogout}
            className="logout-btn"
          >
            Logout
          </button>
        </div>
      </header>

      <main className="dashboard-main">
        <section className="dashboard-welcome">
          <div>
            <span className="dashboard-eyebrow">
              YOUR FOOD RESCUE ACTIVITY
            </span>

            <h1>My Collections</h1>

            <p>
              Track your food collection requests and their progress.
            </p>
          </div>

          <div className="welcome-icon">📦</div>
        </section>

        <section className="dashboard-section">
          <div className="dashboard-section-heading">
            <div>
              <span>COLLECTION HISTORY</span>
              <h2>Your Requests</h2>
              <p>
                All your food collection requests in one place.
              </p>
            </div>

            <div className="food-count">
              {collections.length} Requests
            </div>
          </div>

          {error && (
            <div className="dashboard-error">
              {error}
            </div>
          )}

          {!error && collections.length === 0 && (
            <div className="empty-food">
              <div>📦</div>
              <h3>No collection requests yet</h3>
              <p>
                Browse available surplus food and make your first
                collection request.
              </p>

              <Link
                to="/dashboard"
                className="collection-browse-btn"
              >
                Browse Food
              </Link>
            </div>
          )}

          {collections.length > 0 && (
            <div className="collections-list">
              {collections.map((item) => (
                <article
                  className="collection-card"
                  key={item._id}
                >
                  <div className="collection-card-header">
                    <div>
                      <span className="collection-label">
                        COLLECTION REQUEST
                      </span>

                      <h3>
                        {item.surplusListing?.foodName ||
                          "Food Listing"}
                      </h3>
                    </div>

                    <span
                      className={`collection-status ${getStatusClass(
                        item.status
                      )}`}
                    >
                      {item.status}
                    </span>
                  </div>

                  <div className="collection-info-grid">
                    <div>
                      <span>Quantity</span>
                      <strong>
                        {item.quantityCollected}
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
                      Notes: {item.notes}
                    </p>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default MyCollections;
