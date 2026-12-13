
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { loginUser } from "../services/authService";
import "./Auth.css";

function AuthBrandPanel() {
  return (
    <aside className="auth-visual">
      <Link to="/" className="auth-logo">
        <span className="auth-logo-mark">F</span>
        <span>FoodResq</span>
      </Link>

      <div className="auth-visual-content">
        <span className="auth-eyebrow">RESCUE FOOD. REDUCE WASTE.</span>
        <div className="auth-clock">♧</div>
        <h2>Good food deserves a second chance.</h2>
        <p>
          Every meal rescued is a step towards a world with less food
          waste and more people cared for.
        </p>
      </div>

      <div className="auth-visual-footer">
        <span>FoodResq</span>
        <span>Making every meal matter.</span>
      </div>
    </aside>
  );
}

function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const data = await loginUser({
        email: email.trim(),
        password,
      });

      const token = data.token || data.data?.token;
      const user = data.user || data.data?.user;

      if (!token) {
        throw new Error("Login response did not contain a token.");
      }

      if (!user?.role) {
        throw new Error("Unable to identify your account role.");
      }

      localStorage.setItem("foodresq_token", token);

      if (user.role === "provider") {
        navigate("/provider-dashboard");
      } else {
        navigate("/dashboard");
      }
    } catch (err) {
      setError(err.message || "Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-layout">
      <AuthBrandPanel />

      <main className="auth-main">
        <div className="auth-top-link">
          <span>New to FoodResq?</span>
          <Link to="/register">Create account</Link>
        </div>

        <section className="auth-form-wrapper">
          <div className="auth-tabs">
            <Link to="/login" className="auth-tab active">
              Sign in
            </Link>
            <Link to="/register" className="auth-tab">
              Create account
            </Link>
          </div>

          <div className="auth-heading">
            <span className="auth-section-label">WELCOME BACK</span>
            <h1>Good to have you back.</h1>
            <p>Sign in to continue your FoodResq journey.</p>
          </div>

          {error && (
            <div className="auth-error" role="alert">
              {error}
            </div>
          )}

          <form className="auth-form" onSubmit={handleSubmit}>
            <div className="auth-field">
              <label htmlFor="login-email">Email address</label>
              <input
                id="login-email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                required
              />
            </div>

            <div className="auth-field">
              <div className="auth-label-row">
                <label htmlFor="login-password">Password</label>
              </div>

              <input
                id="login-password"
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
              />
            </div>

            <button
              type="submit"
              className="auth-submit"
              disabled={loading}
            >
              {loading ? "Signing in..." : "Sign in to FoodResq"}
              {!loading && <span>→</span>}
            </button>
          </form>

          <div className="auth-bottom-note">
            By continuing, you agree to use FoodResq responsibly
            and help keep rescued food safe.
          </div>

          <p className="auth-mobile-switch">
            Don't have an account? <Link to="/register">Sign up</Link>
          </p>
        </section>
      </main>
    </div>
  );
}

export default Login;
