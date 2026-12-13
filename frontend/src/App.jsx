
import { BrowserRouter, Routes, Route, Link } from "react-router-dom";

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

function Logo() {
  return (
    <Link to="/" className="foodresq-logo">
      <span className="logo-mark">F</span>
      FoodResq
    </Link>
  );
}

function Navbar() {
  return (
    <header className="site-header">
      <nav className="site-nav">
        <Logo />

        <div className="site-nav-links">
          <a href="#find-food">Find food</a>
          <a href="#how-it-works">How it works</a>
          <a href="#donors">For donors</a>
          <a href="#ngos">For NGOs</a>
          <a href="#food-safety">Food safety</a>
          <a href="#faq">FAQ</a>
        </div>

        <div className="site-nav-actions">
          <Link to="/login" className="nav-signin">Sign in</Link>
          <Link to="/create-surplus" className="nav-post-button">
            Post surplus food
          </Link>
        </div>
      </nav>
    </header>
  );
}

function LiveFoodPreview() {
  return (
    <div className="live-card" id="find-food">
      <div className="live-card-heading">
        <div>
          <span className="mini-label">LIVE NEAR YOU</span>
          <h3>Indiranagar, Bengaluru</h3>
        </div>
        <span className="open-indicator">● 5 open now</span>
      </div>

      <div className="food-filters">
        <span className="filter-active">All</span>
        <span>Cooked meals</span>
        <span>Bakery</span>
        <span>Produce</span>
        <span>Packaged</span>
      </div>

      <div className="live-food-list">
        <article className="live-food-item">
          <div className="food-type-icon cooked">♨</div>
          <div className="live-food-info">
            <strong>Veg biryani &amp; raita</strong>
            <span>Spice Route Kitchen · 1.2 km</span>
            <small className="closing-soon">Pickup closes in 38 min</small>
          </div>
          <strong className="food-quantity">24 portions</strong>
        </article>

        <article className="live-food-item">
          <div className="food-type-icon bakery">♜</div>
          <div className="live-food-info">
            <strong>Assorted breads &amp; buns</strong>
            <span>Daily Crumb Bakery · 0.8 km</span>
            <small>Safe until 10:00 AM tomorrow</small>
          </div>
          <strong className="food-quantity">18 packs</strong>
        </article>

        <article className="live-food-item">
          <div className="food-type-icon produce">♧</div>
          <div className="live-food-info">
            <strong>Seasonal vegetables</strong>
            <span>Green Basket Store · 3.1 km</span>
            <small>Safe for 2 days</small>
          </div>
          <strong className="food-quantity">12 kg</strong>
        </article>
      </div>

      <div className="pickup-confirmation">
        <span>Pickup confirmed with a one-time code</span>
        <strong>4 8 2 7</strong>
      </div>
    </div>
  );
}

function Home() {
  return (
    <>
      <Navbar />

      <main>
        <section className="hero-section">
          <div className="hero-inner">
            <div className="hero-copy">
              <span className="hero-eyebrow">
                <span>◷</span> Every listing carries a safe-until timer
              </span>

              <h1>
                Good food has a clock.{" "}
                <span>Rescue it in time.</span>
              </h1>

              <p className="hero-description">
                FoodResq connects restaurants, caterers, stores and homes
                that have surplus food with nearby NGOs and volunteers —
                so it reaches people while it's still safe to eat.
              </p>

              <div className="hero-buttons">
                <Link to="/register" className="button-primary">
                  I have surplus food <span>→</span>
                </Link>
                <Link to="/login" className="button-secondary">
                  I'm collecting food
                </Link>
              </div>

              <div className="hero-trust">
                <span>✓ Free for donors and NGOs</span>
                <span>✓ Verified partners only</span>
                <span>✓ Code-confirmed pickups</span>
              </div>
            </div>

            <div className="hero-preview">
              <LiveFoodPreview />
            </div>
          </div>
        </section>

        <section className="steps-section" id="how-it-works">
          <div className="steps-heading">
            <h2>
              From leftover to delivered,
              <br /> in three steps.
            </h2>
            <p>
              No calls, no spreadsheets. Each listing knows how long
              it's safe, and who's close enough to get there.
            </p>
          </div>

          <div className="steps-grid">
            <article className="process-card">
              <span className="process-number">01</span>
              <h3>Post what's left</h3>
              <p>
                Add the dish, quantity, when it was prepared and a
                pickup window. FoodResq sets a safe-until time for it.
              </p>
            </article>

            <article className="process-card">
              <span className="process-number">02</span>
              <h3>Matched nearby</h3>
              <p>
                Verified NGOs and volunteers within reach are alerted
                first. One taps reserve, and the listing is theirs.
              </p>
            </article>

            <article className="process-card">
              <span className="process-number">03</span>
              <h3>Picked up, confirmed</h3>
              <p>
                The collector shows a one-time code at the door.
                Both sides see it close, and the meal is logged.
              </p>
            </article>
          </div>
        </section>

        <section className="partners-section" id="donors">
          <article className="partner-card donor-card">
            <span className="partner-eyebrow">FOR DONORS</span>
            <h2>Close the kitchen without binning the extra.</h2>
            <ul>
              <li>Post a listing in under a minute, from any phone</li>
              <li>Only verified organisations can reserve your food</li>
              <li>Monthly report of meals and kilograms donated</li>
            </ul>
            <Link to="/register" className="partner-button orange-button">
              Register as a donor
            </Link>
          </article>

          <article className="partner-card ngo-card" id="ngos">
            <span className="partner-eyebrow">FOR NGOS &amp; VOLUNTEERS</span>
            <h2>See every meal near you, before it's too late.</h2>
            <ul>
              <li>A live feed sorted by distance and time left</li>
              <li>Reserve all of it or just the portions you can carry</li>
              <li>Assign pickups to your volunteers and track them</li>
            </ul>
            <Link to="/register" className="partner-button green-button">
              Apply as a partner
            </Link>
          </article>
        </section>

        <section className="safety-section" id="food-safety">
          <div className="safety-heading">
            <h2>
              Built around food safety, not
              <br /> just speed.
            </h2>
            <p>
              Rescued food only helps if it's safe. These checks run on
              every listing.
            </p>
          </div>

          <div className="safety-grid">
            <article className="safety-item">
              <span className="safety-icon">◷</span>
              <h3>Safe-until timer</h3>
              <p>Listings expire on their own when the food is no longer safe to serve.</p>
            </article>

            <article className="safety-item">
              <span className="safety-icon">♢</span>
              <h3>Verified partners</h3>
              <p>Donors and collectors are checked before they can post or reserve.</p>
            </article>

            <article className="safety-item">
              <span className="safety-icon">♡</span>
              <h3>Allergen &amp; diet tags</h3>
              <p>Veg, non-veg, dairy, nuts and gluten are marked on every item.</p>
            </article>

            <article className="safety-item">
              <span className="safety-icon">▣</span>
              <h3>Code-confirmed handover</h3>
              <p>A one-time code proves the right person collected the right food.</p>
            </article>
          </div>
        </section>

        <section className="faq-section" id="faq">
          <div className="faq-intro">
            <h2>Questions,<br /> answered.</h2>
            <p>
              Something else? <a href="mailto:foodresq@example.com">Write to the team.</a>
            </p>
          </div>

          <div className="faq-list">
            <details className="faq-item">
              <summary>Does it cost anything? <span>+</span></summary>
              <p>
                No. Posting and collecting food on FoodResq is free for
                donors, NGOs and volunteers.
              </p>
            </details>

            <details className="faq-item">
              <summary>What kind of food can I post? <span>+</span></summary>
              <p>
                Untouched cooked meals, bakery items, fresh produce and
                sealed packaged food that is within its date.
              </p>
            </details>

            <details className="faq-item">
              <summary>Who can collect the food? <span>+</span></summary>
              <p>
                Registered NGOs, shelters and community kitchens, plus
                volunteers who collect on their behalf.
              </p>
            </details>

            <details className="faq-item">
              <summary>What if nobody picks it up? <span>+</span></summary>
              <p>
                The alert widens to more partners as time runs down.
                If the safe-until time passes, the listing closes on its own.
              </p>
            </details>
          </div>
        </section>

        <section className="final-cta">
          <div>
            <h2>Food left over tonight?</h2>
            <p>Post it now. Someone nearby can be on the way within minutes.</p>
          </div>

          <div className="final-cta-actions">
            <Link to="/create-surplus" className="cta-light-button">
              Post surplus food
            </Link>
            <Link to="/register" className="cta-outline-button">
              Join as an NGO
            </Link>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="footer-brand">
          <Logo />
          <span>Rescue food. Feed people.</span>
        </div>

        <div className="footer-links">
          <a href="#donors">About</a>
          <a href="#food-safety">Food safety</a>
          <a href="#faq">Privacy</a>
          <a href="mailto:foodresq@example.com">Contact</a>
        </div>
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
        <Route path="/provider-dashboard" element={<ProviderDashboard />} />
        <Route path="/provider-profile" element={<ProviderProfile />} />
        <Route path="/create-surplus" element={<CreateSurplus />} />
        <Route path="/food-records" element={<FoodRecords />} />

        <Route
          path="*"
          element={
            <div className="not-found">
              <h1>404 - Page Not Found</h1>
              <p>The page you are looking for does not exist.</p>
              <Link to="/" className="button-primary">Back to Home</Link>
            </div>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
