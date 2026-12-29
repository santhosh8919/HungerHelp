import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { saveSession } from "../auth";
import { apiRequest } from "../api";

const initialForm = {
  username: "",
  email: "",
  phone: "",
  password: "",
  address: "",
  role: "donor",
};

export const Register = () => {
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();

  const handleChange = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);
    try {
      const data = await apiRequest("/auth/register", {
        method: "POST",
        body: JSON.stringify(form),
      });
      saveSession({ userId: data.userId, username: data.username, role: data.role }, data.token);
      const dashboard = data.role === "admin" ? "/admin" : data.role === "donor" ? "/doner" : "/receiver";
      navigate(dashboard, { replace: true });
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
            <span className="eyebrow">Be part of the good</span>
            <h1>There’s always room for one more.</h1>
          </div>
          <p>Whether you have food to share or people to feed, your next connection starts here.</p>
        </aside>
        <div className="card form-card">
          <span className="eyebrow">Create your account</span>
          <h1>Join HungerHelp</h1>
          <p className="form-intro">A few details, then you’re ready to make a difference.</p>
          {error && <div className="notice notice-error" role="alert">{error}</div>}
          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <div className="field">
                <label htmlFor="username">Your name</label>
                <input
                  autoComplete="name"
                  id="username"
                  name="username"
                  value={form.username}
                  onChange={handleChange}
                  placeholder="Full name"
                  minLength="3"
                  required
                />
              </div>
              <div className="field">
                <label htmlFor="role">I’m here as a</label>
                <select id="role" name="role" value={form.role} onChange={handleChange}>
                  <option value="donor">Food donor</option>
                  <option value="receiver">Community organization</option>
                </select>
              </div>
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
              <div className="field">
                <label htmlFor="phone">Phone number</label>
                <input
                  autoComplete="tel"
                  id="phone"
                  name="phone"
                  type="tel"
                  value={form.phone}
                  onChange={handleChange}
                  placeholder="+91 00000 00000"
                  minLength="10"
                  required
                />
              </div>
              <div className="field">
                <label htmlFor="password">Password</label>
                <input
                  autoComplete="new-password"
                  id="password"
                  name="password"
                  type="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="At least 8 characters"
                  minLength="8"
                  required
                />
              </div>
              <div className="field field-wide">
                <label htmlFor="address">City or pickup area</label>
                <input
                  autoComplete="street-address"
                  id="address"
                  name="address"
                  value={form.address}
                  onChange={handleChange}
                  placeholder="City, neighborhood or organization address"
                  minLength="3"
                  required
                />
              </div>
            </div>
            <button className="button button-primary form-submit" type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Creating your account…" : "Create account"}
            </button>
          </form>
          <p className="form-footnote">Already part of the community? <Link to="/login">Sign in</Link></p>
        </div>
      </div>
    </section>
  );
};
