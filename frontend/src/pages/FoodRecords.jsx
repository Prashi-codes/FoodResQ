
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API_BASE_URL from "../services/api";
import "./FoodRecords.css";

// GET CURRENT LOCAL DATE AND TIME
function getLocalDateTimeMin() {
  const now = new Date();
  const localTime = new Date(
    now.getTime() - now.getTimezoneOffset() * 60000
  );

  return localTime.toISOString().slice(0, 16);
}

const initialForm = {
  foodName: "",
  category: "Meals",
  preparedQuantity: "",
  consumedQuantity: "0",
  expectedConsumption: "",
  unit: "plates",
  mealPeriod: "Lunch",
  recordDate: getLocalDateTimeMin(),
  location: ""
};

function FoodRecords() {
  const navigate = useNavigate();

  const [form, setForm] = useState(initialForm);
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const token = localStorage.getItem("foodresq_token");

  // LOAD FOOD RECORDS
  useEffect(() => {
    let isMounted = true;

    async function fetchRecords() {
      if (!token) {
        navigate("/login");
        return;
      }

      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          `${API_BASE_URL}/food-records`,
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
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
            data.message || "Unable to load food records."
          );
        }

        if (isMounted) {
          setRecords(data.foodRecords || []);
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message || "Something went wrong.");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    fetchRecords();

    return () => {
      isMounted = false;
    };
  }, [token, navigate]);

  // LOAD PROVIDER BUSINESS ADDRESS
  useEffect(() => {
    let isMounted = true;

    async function loadProviderAddress() {
      if (!token) return;

      try {
        const response = await fetch(`${API_BASE_URL}/auth/me`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });

        if (!response.ok) return;

        const data = await response.json();

        if (isMounted && data.user?.businessAddress) {
          setForm((previous) => ({
            ...previous,
            location:
              previous.location || data.user.businessAddress
          }));
        }
      } catch (err) {
        console.error("Unable to load provider profile:", err);
      }
    }

    loadProviderAddress();

    return () => {
      isMounted = false;
    };
  }, [token]);

  // HANDLE INPUT CHANGES
  function handleChange(event) {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value
    }));

    setError("");
    setSuccess("");
  }

  const prepared = Number(form.preparedQuantity);
  const consumed = Number(form.consumedQuantity);
  const surplus = prepared - consumed;

  // SAVE FOOD RECORD
  async function handleSubmit(event) {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!token) {
      navigate("/login");
      return;
    }

    if (!form.foodName.trim() || !form.location.trim()) {
      setError("Please enter food name and location.");
      return;
    }

    if (
      form.preparedQuantity === "" ||
      form.expectedConsumption === "" ||
      !Number.isFinite(prepared) ||
      !Number.isFinite(consumed) ||
      !Number.isFinite(Number(form.expectedConsumption)) ||
      prepared <= 0 ||
      consumed < 0 ||
      consumed > prepared ||
      Number(form.expectedConsumption) < 0
    ) {
      setError("Please enter valid food quantities.");
      return;
    }

    const recordDate = new Date(form.recordDate);

    if (!form.recordDate || !Number.isFinite(recordDate.getTime())) {
      setError("Please select a valid record date.");
      return;
    }

    try {
      setSaving(true);

      const response = await fetch(
        `${API_BASE_URL}/food-records`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            ...form,
            foodName: form.foodName.trim(),
            preparedQuantity: prepared,
            consumedQuantity: consumed,
            expectedConsumption: Number(form.expectedConsumption),
            recordDate: recordDate.toISOString(),
            location: form.location.trim()
          })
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
          data.message || "Unable to save food record."
        );
      }

      setSuccess("Food consumption record saved successfully!");

      // RESET FORM
      setForm((previous) => ({
        ...initialForm,
        recordDate: getLocalDateTimeMin(),
        location: previous.location
      }));

      // REFRESH RECORD HISTORY
      const refreshResponse = await fetch(
        `${API_BASE_URL}/food-records`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const refreshData = await refreshResponse.json();

      if (refreshResponse.status === 401) {
        localStorage.removeItem("foodresq_token");
        navigate("/login");
        return;
      }

      if (refreshResponse.ok) {
        setRecords(refreshData.foodRecords || []);
      }
    } catch (err) {
      setError(err.message || "Unable to save food record.");
    } finally {
      setSaving(false);
    }
  }

  // FORMAT DATE
  function formatDate(date) {
    if (!date) return "—";

    return new Date(date).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short"
    });
  }

  // REFRESH RECORD HISTORY
  async function handleRefresh() {
    if (!token) {
      navigate("/login");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `${API_BASE_URL}/food-records`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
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
          data.message || "Unable to refresh food records."
        );
      }

      setRecords(data.foodRecords || []);
    } catch (err) {
      setError(err.message || "Unable to refresh records.");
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
    <div className="food-records-page">
      <nav className="records-navbar">
        <Link to="/provider-dashboard" className="records-brand">
          <span>F</span> FOODRESQ
        </Link>

        <div className="records-nav-links">
          <Link to="/provider-dashboard">Dashboard</Link>
          <Link to="/provider-profile">My Profile</Link>
          <Link to="/create-surplus">Publish Surplus</Link>

          <button onClick={handleLogout}>Logout</button>
        </div>
      </nav>

      <main className="records-container">
        <div className="records-heading">
          <div>
            <span className="records-eyebrow">
              FOOD MANAGEMENT
            </span>

            <h1>Food Consumption Records</h1>

            <p>
              Track prepared food, actual consumption and estimated
              surplus to support better food planning.
            </p>
          </div>

          <Link
            to="/provider-dashboard"
            className="records-back-btn"
          >
            ← Dashboard
          </Link>
        </div>

        {/* STATISTICS */}
        <section className="records-stats">
          <article className="records-stat-card">
            <span>Total Records</span>
            <h2>{records.length}</h2>
            <p>Saved food records</p>
          </article>

          <article className="records-stat-card">
            <span>Total Prepared</span>

            <h2>
              {records.reduce(
                (total, record) =>
                  total +
                  Number(record.preparedQuantity || 0),
                0
              ).toFixed(1)}
            </h2>

            <p>Mixed units — see individual records</p>
          </article>

          <article className="records-stat-card">
            <span>Estimated Surplus</span>

            <h2>
              {records.reduce(
                (total, record) =>
                  total +
                  Math.max(
                    0,
                    Number(record.preparedQuantity || 0) -
                    Number(record.consumedQuantity || 0)
                  ),
                0
              ).toFixed(1)}
            </h2>

            <p>Mixed units — see individual records</p>
          </article>
        </section>

        {/* NEW FOOD RECORD FORM */}
        <section className="record-form-section">
          <div className="records-section-title">
            <div>
              <span>NEW ENTRY</span>
              <h2>Record Food Consumption</h2>
            </div>
          </div>

          {error && (
            <div className="records-alert error">
              {error}
            </div>
          )}

          {success && (
            <div className="records-alert success">
              {success}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="records-form-grid">
              <div className="records-field">
                <label>Food Name *</label>

                <input
                  name="foodName"
                  value={form.foodName}
                  onChange={handleChange}
                  placeholder="Example: Veg Meals"
                  required
                />
              </div>

              <div className="records-field">
                <label>Food Category *</label>

                <select
                  name="category"
                  value={form.category}
                  onChange={handleChange}
                >
                  <option>Meals</option>
                  <option>Fruits</option>
                  <option>Vegetables</option>
                  <option>Bakery</option>
                  <option>Other</option>
                </select>
              </div>

              <div className="records-field">
                <label>Meal Period *</label>

                <select
                  name="mealPeriod"
                  value={form.mealPeriod}
                  onChange={handleChange}
                >
                  <option>Breakfast</option>
                  <option>Lunch</option>
                  <option>Snacks</option>
                  <option>Dinner</option>
                </select>
              </div>

              <div className="records-field">
                <label>Measurement Unit *</label>

                <select
                  name="unit"
                  value={form.unit}
                  onChange={handleChange}
                >
                  <option value="plates">Plates</option>
                  <option value="kg">Kilograms (kg)</option>
                  <option value="items">Items</option>
                </select>
              </div>

              <div className="records-field">
                <label>Prepared Quantity *</label>

                <input
                  type="number"
                  name="preparedQuantity"
                  min="0.01"
                  step="any"
                  value={form.preparedQuantity}
                  onChange={handleChange}
                  placeholder="Enter prepared quantity"
                  required
                />
              </div>

              <div className="records-field">
                <label>Consumed Quantity *</label>

                <input
                  type="number"
                  name="consumedQuantity"
                  min="0"
                  step="any"
                  value={form.consumedQuantity}
                  onChange={handleChange}
                  placeholder="Enter consumed quantity"
                  required
                />
              </div>

              <div className="records-field">
                <label>Expected Consumption *</label>

                <input
                  type="number"
                  name="expectedConsumption"
                  min="0"
                  step="any"
                  value={form.expectedConsumption}
                  onChange={handleChange}
                  placeholder="Expected quantity"
                  required
                />
              </div>

              <div className="records-field">
                <label>Record Date & Time *</label>

                <input
                  type="datetime-local"
                  name="recordDate"
                  value={form.recordDate}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="records-field records-location-field">
                <label>Business / Food Location *</label>

                <input
                  name="location"
                  value={form.location}
                  onChange={handleChange}
                  placeholder="Enter food preparation location"
                  required
                />
              </div>
            </div>

            {/* LIVE SURPLUS CALCULATION */}
            <div className="records-live-surplus">
              <div>
                <span>Estimated Remaining Food</span>

                <strong>
                  {form.preparedQuantity !== "" &&
                  form.consumedQuantity !== "" &&
                  Number.isFinite(surplus) &&
                  surplus >= 0
                    ? `${surplus.toFixed(2)} ${form.unit}`
                    : "Enter valid quantities"}
                </strong>
              </div>

              <p>
                Calculated as prepared quantity minus consumed quantity.
              </p>
            </div>

            <button
              type="submit"
              className="records-submit-btn"
              disabled={saving}
            >
              {saving ? "Saving Record..." : "Save Food Record"}
            </button>
          </form>
        </section>

        {/* RECORD HISTORY */}
        <section className="records-history-section">
          <div className="records-section-title">
            <div>
              <span>RECORD HISTORY</span>
              <h2>Your Food Records</h2>
            </div>

            <button
              type="button"
              className="records-refresh-btn"
              onClick={handleRefresh}
              disabled={loading}
            >
              ↻ Refresh
            </button>
          </div>

          {loading ? (
            <div className="records-empty">
              Loading food records...
            </div>
          ) : records.length === 0 ? (
            <div className="records-empty">
              <span>📋</span>
              <h3>No food records yet</h3>
              <p>
                Add your first food consumption record above.
              </p>
            </div>
          ) : (
            <div className="records-table-wrapper">
              <table className="records-table">
                <thead>
                  <tr>
                    <th>Food</th>
                    <th>Category</th>
                    <th>Meal</th>
                    <th>Prepared</th>
                    <th>Consumed</th>
                    <th>Surplus</th>
                    <th>Date</th>
                  </tr>
                </thead>

                <tbody>
                  {records.map((record) => {
                    const remaining =
                      Number(record.preparedQuantity || 0) -
                      Number(record.consumedQuantity || 0);

                    return (
                      <tr key={record._id}>
                        <td>
                          <strong>{record.foodName}</strong>
                          <small>{record.location}</small>
                        </td>

                        <td>{record.category}</td>
                        <td>{record.mealPeriod}</td>

                        <td>
                          {record.preparedQuantity} {record.unit}
                        </td>

                        <td>
                          {record.consumedQuantity} {record.unit}
                        </td>

                        <td>
                          <span className="records-surplus-value">
                            {remaining.toFixed(2)} {record.unit}
                          </span>
                        </td>

                        <td>{formatDate(record.recordDate)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default FoodRecords;
