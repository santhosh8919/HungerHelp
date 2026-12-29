import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { saveSession } from "../auth";
import { apiRequest } from "../api";

export const Login = () => {
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const adminOnly = location.pathname === "/login/admin";

  const handleChange = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);
    try {
      const data = await apiRequest("/auth/login", {
        method: "POST",
        body: JSON.stringify(form),
      });
      if (adminOnly && data.role !== "admin") {
        setError("This account does not have administrator access.");
        return;
      }
      saveSession({ userId: data.userId, username: data.username, role: data.role }, data.token);
      const dashboard = data.role === "admin" ? "/admin" : data.role === "donor" ? "/doner" : "/receiver";
      navigate(adminOnly ? "/admin" : location.state?.from || dashboard, { replace: true });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="section-pad">
      <div className="container form-layout">
        <aside className="form-aside">
          <div>
            <span className="eyebrow">{adminOnly ? "Administrator access" : "Good to have you back"}</span>
            <h1>{adminOnly ? "Manage the HungerHelp community." : "Small actions make a generous community."}</h1>
          </div>
          <p>{adminOnly ? "Sign in with your authorized administrator account to manage food listings." : "Sign in to share food, find local donations and keep your community connected."}</p>
        </aside>
        <div className="card form-card">
          <span className="eyebrow">{adminOnly ? "Admin sign-in" : "Welcome back"}</span>
          <h1>{adminOnly ? "Administrator login" : "Log in to HungerHelp"}</h1>
          <p className="form-intro">{adminOnly ? "Use the account assigned administrator access." : "Pick up where your good work left off."}</p>
          {error && <div className="notice notice-error" role="alert">{error}</div>}
          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <div className="field field-wide">
                <label htmlFor="email">Email address</label>
                <input
                  autoComplete="email"
                  id="email"
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                  required
                />
              </div>
              <div className="field field-wide">
                <label htmlFor="password">Password</label>
                <input
                  autoComplete="current-password"
                  id="password"
                  name="password"
                  type="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="Enter your password"
                  required
                />
              </div>
            </div>
            <button className="button button-primary form-submit" type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Signing you in…" : adminOnly ? "Sign in as admin" : "Sign in"}
            </button>
          </form>
          <p className="form-footnote">
            {adminOnly ? (
              <Link to="/login">Sign in as a donor or community organization</Link>
            ) : (
              <>New to HungerHelp? <Link to="/register">Create an account</Link> · <Link to="/login/admin">Admin sign-in</Link></>
            )}
          </p>
        </div>
      </div>
    </section>
  );
};
