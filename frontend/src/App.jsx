
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Register from "./pages/Register";
import Login from "./pages/Login";
import CustomerDashboard from "./pages/CustomerDashboard";
import MyCollections from "./pages/MyCollections";
import ProviderDashboard from "./pages/ProviderDashboard";
import ProviderProfile from "./pages/ProviderProfile";
import CreateSurplus from "./pages/CreateSurplus";
import ImpactDashboard from "./pages/ImpactDashboard";
import FoodRecords from "./pages/FoodRecords";

import "./App.css";

function Navbar() {
  return (
    <nav className="navbar">
      <a href="/" className="brand">
        <span className="brand-icon">F</span>
        FOOD<span>RESQ</span>
      </a>

      <div className="nav-links">
        <a href="/">Home</a>
        <a href="/#how-it-works">How It Works</a>
        <a href="/#about">About</a>
        <a href="/impact">Our Impact</a>
      </div>

      <div className="nav-actions">
        <a href="/login" className="login-btn">Login</a>
        <a href="/register" className="register-btn">Get Started</a>
      </div>
    </nav>
  );
}

function Home() {
  return (
    <>
      <Navbar />

      <main>
        <section className="hero">
          <div className="hero-content">
            <span className="eyebrow">
              ♻ REDUCING FOOD WASTE, ONE MEAL AT A TIME
            </span>

            <h1>
              Good Food.
              <br />
              <span>Second Chances.</span>
            </h1>

            <p>
              Discover surplus food near you, save money and help
              make a difference. Every rescued meal counts.
            </p>

            <div className="hero-actions">
              <a href="/register" className="primary-btn">
                Explore Food <span>→</span>
              </a>

              <a href="#how-it-works" className="secondary-btn">
                How It Works
              </a>
            </div>

            <div className="hero-stats">
              <div>
                <h3>Food</h3>
                <p>Worth rescuing</p>
              </div>
              <div>
                <h3>People</h3>
                <p>Making a difference</p>
              </div>
              <div>
                <h3>Planet</h3>
                <p>Better together</p>
              </div>
            </div>
          </div>

          <div className="hero-visual">
            <div className="food-image">
              <div className="image-overlay">
                <span>FRESH FOOD. LESS WASTE.</span>
                <h2>
                  Rescue food.
                  <br />
                  Create impact.
                </h2>
              </div>
            </div>

            <div className="floating-card">
              <span className="floating-icon">♻</span>
              <div>
                <strong>Save food today</strong>
                <p>Make every meal matter.</p>
              </div>
            </div>
          </div>
        </section>

        <section className="how-section" id="how-it-works">
          <div className="section-heading">
            <span>HOW FOODRESQ WORKS</span>
            <h2>Rescuing food is simple.</h2>
            <p>Three simple steps to make a meaningful difference.</p>
          </div>

          <div className="steps">
            <article className="step-card">
              <div className="step-number">01</div>
              <div className="step-icon">🔎</div>
              <h3>Discover Food</h3>
              <p>Browse available surplus food from nearby providers.</p>
            </article>

            <article className="step-card">
              <div className="step-number">02</div>
              <div className="step-icon">📦</div>
              <h3>Request Collection</h3>
              <p>Choose the quantity you need and request a collection.</p>
            </article>

            <article className="step-card">
              <div className="step-number">03</div>
              <div className="step-icon">🌱</div>
              <h3>Rescue & Enjoy</h3>
              <p>Collect your food and help reduce unnecessary waste.</p>
            </article>
          </div>
        </section>

        <section className="about-section" id="about">
          <div>
            <span>OUR MISSION</span>
            <h2>
              Less waste.
              <br />
              More possibilities.
            </h2>
          </div>

          <p>
            FOODRESQ connects surplus food providers with people
            who can use that food, creating a smarter and more
            sustainable food community.
          </p>
        </section>
      </main>

      <footer className="footer">
        <a href="/" className="brand">
          <span className="brand-icon">F</span>
          FOOD<span>RESQ</span>
        </a>

        <p>Rescue food. Reduce waste. Make an impact.</p>
        <span>© 2026 FOODRESQ. All rights reserved.</span>
      </footer>
    </>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />

        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />

        <Route path="/dashboard" element={<CustomerDashboard />} />
        <Route path="/my-collections" element={<MyCollections />} />

        <Route path="/impact" element={<ImpactDashboard />} />

        <Route
          path="/provider-dashboard"
          element={<ProviderDashboard />}
        />

        <Route
          path="/provider-profile"
          element={<ProviderProfile />}
        />

        <Route
          path="/create-surplus"
          element={<CreateSurplus />}
        />

        {/* FOOD CONSUMPTION RECORDS */}
        <Route
          path="/food-records"
          element={<FoodRecords />}
        />

        <Route
          path="*"
          element={
            <div className="placeholder">
              <h1>404 - Page Not Found</h1>
              <p>The page you are looking for does not exist.</p>
              <a href="/" className="primary-btn">
                Back to Home
              </a>
            </div>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
