
import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API_BASE_URL from "../services/api";
import "./FoodRecords.css";

// ==========================================
// DATE HELPERS
// ==========================================

const getLocalDateTimeMin = () => {
  const now = new Date();
  const offset = now.getTimezoneOffset();

  return new Date(now.getTime() - offset * 60000)
    .toISOString()
    .slice(0, 16);
};

// ==========================================
// INITIAL FORM
// ==========================================

const createInitialForm = (location = "") => ({
  foodName: "",
  category: "Meals",
  preparedQuantity: "",
  consumedQuantity: "0",
  expectedConsumption: "",
  unit: "plates",
  mealPeriod: "Lunch",
  recordDate: getLocalDateTimeMin(),
  location,
});

// ==========================================
// UTILITY FUNCTIONS
// ==========================================

const getQuantity = (value) => {
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
};

const formatQuantity = (value) => {
  return Number(value.toFixed(2)).toString();
};

const formatDate = (date) => {
  if (!date) return "—";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "—";
  }

  return parsedDate.toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
};

const summarizeByUnit = (records, field) => {
  const totals = {};

  records.forEach((record) => {
    const unit = record.unit || "units";

    totals[unit] =
      (totals[unit] || 0) +
      getQuantity(record[field]);
  });

  return (
    Object.entries(totals)
      .map(
        ([unit, quantity]) =>
          `${formatQuantity(quantity)} ${unit}`
      )
      .join(" · ") || "0"
  );
};

const readResponse = async (response) => {
  return response.json().catch(() => ({}));
};

// ==========================================
// FOOD RECORDS COMPONENT
// ==========================================

function FoodRecords() {
  const navigate = useNavigate();

  const [records, setRecords] = useState([]);
  const [form, setForm] = useState(() => createInitialForm());

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const token = localStorage.getItem("foodresq_token");

  // ==========================================
  // LOAD FOOD RECORDS
  // Used for refresh and after saving
  // ==========================================

  const loadRecords = useCallback(async () => {
    try {
      const response = await fetch(
        `${API_BASE_URL}/food-records`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.status === 401) {
        localStorage.removeItem("foodresq_token");
        navigate("/login");
        return;
      }

      const data = await readResponse(response);

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to load food records."
        );
      }

      setRecords(
        Array.isArray(data.foodRecords)
          ? data.foodRecords
          : []
      );

      setError("");
    } catch (err) {
      setError(
        err.message || "Unable to load food records."
      );
    } finally {
      setLoading(false);
    }
  }, [token, navigate]);

  // ==========================================
  // INITIAL PAGE LOAD
  // ==========================================

  useEffect(() => {
    if (!token) {
      navigate("/login");
      return;
    }

    let cancelled = false;

    const initializePage = async () => {
      try {
        const [recordsResult, profileResult] =
          await Promise.allSettled([
            fetch(`${API_BASE_URL}/food-records`, {
              headers: {
                Authorization: `Bearer ${token}`,
              },
            }),

            fetch(`${API_BASE_URL}/auth/me`, {
              headers: {
                Authorization: `Bearer ${token}`,
              },
            }),
          ]);

        if (cancelled) return;

        if (recordsResult.status === "rejected") {
          throw new Error(
            "Unable to connect to the FoodResQ server."
          );
        }

        const recordsResponse = recordsResult.value;

        if (recordsResponse.status === 401) {
          localStorage.removeItem("foodresq_token");
          navigate("/login");
          return;
        }

        const recordsData = await readResponse(
          recordsResponse
        );

        if (cancelled) return;

        if (!recordsResponse.ok) {
          throw new Error(
            recordsData.message ||
              "Unable to load food records."
          );
        }

        // Provider profile
        if (profileResult.status === "fulfilled") {
          const profileResponse = profileResult.value;

          if (profileResponse.status === 401) {
            localStorage.removeItem("foodresq_token");
            navigate("/login");
            return;
          }

          if (profileResponse.ok) {
            const profileData = await readResponse(
              profileResponse
            );

            if (cancelled) return;

            const provider =
              profileData.user ||
              profileData.provider ||
              profileData;

            const businessAddress =
              provider.businessAddress ||
              provider.address ||
              "";

            if (businessAddress) {
              setForm((previous) => ({
                ...previous,
                location:
                  previous.location || businessAddress,
              }));
            }
          }
        }

        if (cancelled) return;

        setRecords(
          Array.isArray(recordsData.foodRecords)
            ? recordsData.foodRecords
            : []
        );

        setError("");
      } catch (err) {
        if (!cancelled) {
          setError(
            err.message || "Unable to load food records."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    initializePage();

    return () => {
      cancelled = true;
    };
  }, [token, navigate]);

  // ==========================================
  // HANDLE FORM CHANGES
  // ==========================================

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
    setSuccess("");
  };

  // ==========================================
  // LIVE SURPLUS CALCULATION
  // ==========================================

  const prepared = getQuantity(form.preparedQuantity);
  const consumed = getQuantity(form.consumedQuantity);
  const surplus = prepared - consumed;

  // ==========================================
  // SAVE FOOD RECORD
  // ==========================================

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!form.foodName.trim()) {
      setError("Please enter the food name.");
      return;
    }

    if (!form.location.trim()) {
      setError("Please enter the preparation location.");
      return;
    }

    if (
      form.preparedQuantity === "" ||
      form.consumedQuantity === ""
    ) {
      setError(
        "Please enter prepared and consumed quantities."
      );
      return;
    }

    if (prepared <= 0) {
      setError(
        "Prepared quantity must be greater than zero."
      );
      return;
    }

    if (consumed < 0 || consumed > prepared) {
      setError(
        "Consumed quantity must be between zero and prepared quantity."
      );
      return;
    }

    if (
      form.expectedConsumption !== "" &&
      getQuantity(form.expectedConsumption) < 0
    ) {
      setError(
        "Expected consumption cannot be negative."
      );
      return;
    }

    if (!form.recordDate) {
      setError("Please select the record date.");
      return;
    }

    setSubmitting(true);

    try {
      const response = await fetch(
        `${API_BASE_URL}/food-records`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            foodName: form.foodName.trim(),
            category: form.category,
            preparedQuantity: prepared,
            consumedQuantity: consumed,

            expectedConsumption:
              form.expectedConsumption === ""
                ? undefined
                : getQuantity(form.expectedConsumption),

            unit: form.unit,
            mealPeriod: form.mealPeriod,
            recordDate: form.recordDate,
            location: form.location.trim(),
          }),
        }
      );

      if (response.status === 401) {
        localStorage.removeItem("foodresq_token");
        navigate("/login");
        return;
      }

      const data = await readResponse(response);

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to save food record."
        );
      }

      const savedLocation = form.location;

      setSuccess(
        "Food consumption record saved successfully."
      );

      setForm(createInitialForm(savedLocation));

      await loadRecords();
    } catch (err) {
      setError(
        err.message || "Unable to save the food record."
      );
    } finally {
      setSubmitting(false);
    }
  };

  // ==========================================
  // REFRESH RECORDS
  // ==========================================

  const handleRefresh = () => {
    setLoading(true);
    setError("");
    setSuccess("");

    loadRecords();
  };

  // ==========================================
  // LOGOUT
  // ==========================================

  const handleLogout = () => {
    localStorage.removeItem("foodresq_token");
    navigate("/login");
  };

  // ==========================================
  // STATISTICS
  // ==========================================

  const totalRecords = records.length;

  const totalPrepared = summarizeByUnit(
    records,
    "preparedQuantity"
  );

  const totalConsumed = summarizeByUnit(
    records,
    "consumedQuantity"
  );

  const surplusTotals = {};

  records.forEach((record) => {
    const unit = record.unit || "units";

    const quantity =
      getQuantity(record.preparedQuantity) -
      getQuantity(record.consumedQuantity);

    surplusTotals[unit] =
      (surplusTotals[unit] || 0) + quantity;
  });

  const totalSurplus =
    Object.entries(surplusTotals)
      .map(
        ([unit, quantity]) =>
          `${formatQuantity(quantity)} ${unit}`
      )
      .join(" · ") || "0";

  // ==========================================
  // PAGE UI
  // ==========================================

  return (
    <div className="records-page">

      {/* NAVIGATION */}
      <nav className="records-navbar" aria-label="Provider navigation">

        <Link
          to="/provider-dashboard"
          className="records-brand"
        >
          <span className="records-brand-icon">F</span>

          <span>
            FOOD<span>RESQ</span>
          </span>
        </Link>

        <div className="records-nav-links">

          <Link to="/provider-dashboard">
            Dashboard
          </Link>

          <Link to="/provider-profile">
            My Profile
          </Link>

          <Link to="/create-surplus">
            Publish Surplus
          </Link>

          <button
            onClick={handleLogout}
            className="records-logout"
            type="button"
          >
            Logout
          </button>

        </div>
      </nav>

      <main className="records-container">

        {/* PAGE HEADING */}
        <section className="records-heading">

          <div>
            <p className="records-eyebrow">
              PROVIDER MANAGEMENT
            </p>

            <h1>Food Consumption Records</h1>

            <p className="records-subtitle">
              Track prepared food, consumption and surplus
              to support smarter food waste predictions.
            </p>
          </div>

          <button
            type="button"
            className="records-refresh"
            onClick={handleRefresh}
            aria-label="Refresh food records"
            disabled={loading}
          >
            <span
              className={
                loading
                  ? "records-refresh-icon spinning"
                  : "records-refresh-icon"
              }
            >
              ↻
            </span>

            Refresh Records
          </button>

        </section>

        {/* STATISTICS */}
        <section className="records-stats">

          <div className="records-stat-card">
            <div className="records-stat-top">
              <span className="records-stat-icon purple">#</span>
              <span className="records-stat-label">
                TOTAL RECORDS
              </span>
            </div>

            <h2>{totalRecords}</h2>
            <p>Food entries recorded</p>
          </div>

          <div className="records-stat-card">
            <div className="records-stat-top">
              <span className="records-stat-icon blue">P</span>
              <span className="records-stat-label">
                TOTAL PREPARED
              </span>
            </div>

            <h2 className="records-stat-quantity">
              {totalPrepared}
            </h2>

            <p>Grouped by measurement unit</p>
          </div>

          <div className="records-stat-card">
            <div className="records-stat-top">
              <span className="records-stat-icon orange">C</span>
              <span className="records-stat-label">
                TOTAL CONSUMED
              </span>
            </div>

            <h2 className="records-stat-quantity">
              {totalConsumed}
            </h2>

            <p>Recorded consumption</p>
          </div>

          <div className="records-stat-card">
            <div className="records-stat-top">
              <span className="records-stat-icon green">S</span>
              <span className="records-stat-label">
                ESTIMATED SURPLUS
              </span>
            </div>

            <h2 className="records-stat-quantity">
              {totalSurplus}
            </h2>

            <p>Prepared minus consumed</p>
          </div>

        </section>

        {/* FORM AND INFORMATION */}
        <section className="records-content-grid">

          {/* FOOD RECORD FORM */}
          <section className="records-form-card">

            <div className="records-section-heading">
              <div>
                <span className="records-section-tag">
                  NEW ENTRY
                </span>

                <h2>Add Food Record</h2>

                <p>
                  Enter the food preparation and consumption details.
                </p>
              </div>

              <span className="records-heading-symbol">+</span>
            </div>

            {error && (
              <div
                className="records-alert records-alert-error"
                role="alert"
              >
                <span>!</span>
                {error}
              </div>
            )}

            {success && (
              <div
                className="records-alert records-alert-success"
                role="status"
              >
                <span>✓</span>
                {success}
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate>

              <div className="records-form-grid">

                <div className="records-field records-field-full">
                  <label htmlFor="foodName">
                    Food Name *
                  </label>

                  <input
                    id="foodName"
                    name="foodName"
                    type="text"
                    placeholder="e.g. Vegetable Rice"
                    value={form.foodName}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="records-field">
                  <label htmlFor="category">
                    Food Category *
                  </label>

                  <select
                    id="category"
                    name="category"
                    value={form.category}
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

                <div className="records-field">
                  <label htmlFor="mealPeriod">
                    Meal Period *
                  </label>

                  <select
                    id="mealPeriod"
                    name="mealPeriod"
                    value={form.mealPeriod}
                    onChange={handleChange}
                    required
                  >
                    <option value="Breakfast">Breakfast</option>
                    <option value="Lunch">Lunch</option>
                    <option value="Snacks">Snacks</option>
                    <option value="Dinner">Dinner</option>
                  </select>
                </div>

                <div className="records-field">
                  <label htmlFor="unit">
                    Measurement Unit *
                  </label>

                  <select
                    id="unit"
                    name="unit"
                    value={form.unit}
                    onChange={handleChange}
                    required
                  >
                    <option value="plates">Plates</option>
                    <option value="kg">Kilograms (kg)</option>
                    <option value="items">Items</option>
                  </select>
                </div>

                <div className="records-field">
                  <label htmlFor="preparedQuantity">
                    Prepared Quantity *
                  </label>

                  <input
                    id="preparedQuantity"
                    name="preparedQuantity"
                    type="number"
                    min="0.01"
                    step="any"
                    inputMode="decimal"
                    placeholder="e.g. 50"
                    value={form.preparedQuantity}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="records-field">
                  <label htmlFor="consumedQuantity">
                    Consumed Quantity *
                  </label>

                  <input
                    id="consumedQuantity"
                    name="consumedQuantity"
                    type="number"
                    min="0"
                    step="any"
                    inputMode="decimal"
                    placeholder="e.g. 40"
                    value={form.consumedQuantity}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="records-field">
                  <label htmlFor="expectedConsumption">
                    Expected Consumption
                  </label>

                  <input
                    id="expectedConsumption"
                    name="expectedConsumption"
                    type="number"
                    min="0"
                    step="any"
                    placeholder="Optional"
                    inputMode="decimal"
                    value={form.expectedConsumption}
                    onChange={handleChange}
                  />
                </div>

                <div className="records-field">
                  <label htmlFor="recordDate">
                    Record Date *
                  </label>

                  <input
                    id="recordDate"
                    name="recordDate"
                    type="datetime-local"
                    value={form.recordDate}
                    onChange={handleChange}
                    max={getLocalDateTimeMin()}
                    required
                  />
                </div>

                <div className="records-field records-field-full">
                  <label htmlFor="location">
                    Preparation Location *
                  </label>

                  <input
                    id="location"
                    name="location"
                    type="text"
                    placeholder="Enter your business address"
                    value={form.location}
                    onChange={handleChange}
                    required
                  />
                </div>

              </div>

              {/* LIVE SURPLUS */}
              <div className="records-live-surplus">
                <div>
                  <span className="records-live-label">
                    LIVE SURPLUS ESTIMATE
                  </span>

                  <p>
                    {formatQuantity(surplus)} {form.unit}
                  </p>
                </div>

                <span className="records-live-note">
                  Prepared − Consumed
                </span>
              </div>

              <button
                type="submit"
                className="records-submit"
                disabled={submitting}
              >
                {submitting
                  ? "Saving Record..."
                  : "Save Food Record"}

                {!submitting && <span>→</span>}
              </button>

            </form>
          </section>

          {/* INFORMATION PANEL */}
          <aside className="records-info-card">

            <div className="records-info-icon">i</div>

            <h3>Why track food consumption?</h3>

            <p>
              Accurate food records help FoodResQ understand
              your preparation patterns and estimate surplus
              more effectively.
            </p>

            <div className="records-info-divider" />

            <div className="records-info-point">
              <span className="records-info-check">✓</span>

              <div>
                <strong>Track daily usage</strong>
                <p>
                  Keep a history of food prepared and consumed.
                </p>
              </div>
            </div>

            <div className="records-info-point">
              <span className="records-info-check">✓</span>

              <div>
                <strong>Understand surplus</strong>
                <p>
                  Identify how much food remains after consumption.
                </p>
              </div>
            </div>

            <div className="records-info-point">
              <span className="records-info-check">✓</span>

              <div>
                <strong>Support AI predictions</strong>
                <p>
                  Historical records can help improve future estimates.
                </p>
              </div>
            </div>

            <div className="records-info-footer">
              <span>FOODRESQ AI</span>
              <p>
                Better data. Smarter decisions. Less food waste.
              </p>
            </div>

          </aside>

        </section>

        {/* FOOD RECORD HISTORY */}
        <section className="records-history-card">

          <div className="records-history-heading">
            <div>
              <span className="records-section-tag">
                YOUR ACTIVITY
              </span>

              <h2>Food Records History</h2>

              <p>
                Review your previously saved food consumption entries.
              </p>
            </div>

            <span className="records-history-count">
              {totalRecords}{" "}
              {totalRecords === 1 ? "Record" : "Records"}
            </span>
          </div>

          {loading ? (
            <div className="records-empty">
              <div className="records-loading-spinner" />
              <p>Loading food records...</p>
            </div>
          ) : records.length === 0 ? (
            <div className="records-empty">
              <div className="records-empty-icon">+</div>

              <h3>No food records yet</h3>

              <p>
                Your saved food preparation and consumption
                records will appear here.
              </p>
            </div>
          ) : (
            <div className="records-table-wrapper">
              <table className="records-table">
                <caption className="records-sr-only">Previously saved food preparation and consumption records</caption>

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
                  {records.map((record, index) => {
                    const recordPrepared = getQuantity(
                      record.preparedQuantity
                    );

                    const recordConsumed = getQuantity(
                      record.consumedQuantity
                    );

                    const recordSurplus =
                      recordPrepared - recordConsumed;

                    return (
                      <tr
                        key={
                          record._id ||
                          record.id ||
                          index
                        }
                      >
                        <td>
                          <div className="records-food-cell">
                            <span className="records-food-dot" />

                            <strong>
                              {record.foodName || "Unnamed Food"}
                            </strong>
                          </div>
                        </td>

                        <td>
                          <span className="records-category">
                            {record.category || "Other"}
                          </span>
                        </td>

                        <td>
                          {record.mealPeriod || "—"}
                        </td>

                        <td>
                          {formatQuantity(recordPrepared)}{" "}
                          {record.unit || ""}
                        </td>

                        <td>
                          {formatQuantity(recordConsumed)}{" "}
                          {record.unit || ""}
                        </td>

                        <td>
                          <span
                            className={
                              recordSurplus > 0
                                ? "records-surplus-positive"
                                : "records-surplus-zero"
                            }
                          >
                            {formatQuantity(recordSurplus)}{" "}
                            {record.unit || ""}
                          </span>
                        </td>

                        <td className="records-date-cell">
                          {formatDate(record.recordDate)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>

              </table>
            </div>
          )}

        </section>

        {/* FOOTER */}
        <footer className="records-footer">
          <p>
            FOODRESQ — Making every meal count.
          </p>
        </footer>

      </main>
    </div>
  );
}
export default FoodRecords;