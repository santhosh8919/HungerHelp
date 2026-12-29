import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiRequest } from "../api";

const today = new Date();
today.setMinutes(today.getMinutes() - today.getTimezoneOffset());
const todayValue = today.toISOString().slice(0, 10);

export const Donation = () => {
  const [form, setForm] = useState({
    organization: "",
    foodType: "",
    foodQuantity: "",
    address: "",
    contactNumber: "",
    pickupDate: todayValue,
    pickupWindow: "flexible",
  });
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
      await apiRequest("/donations", {
        method: "POST",
        body: JSON.stringify({ ...form, foodQuantity: Number(form.foodQuantity) }),
      });
      navigate("/doner", { replace: true, state: { notice: "Your food listing is now live." } });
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
            <span className="eyebrow">Share a little good</span>
            <h1>Your extra can become someone’s next meal.</h1>
          </div>
          <p>Tell local community organizations what you have and when it can be picked up.</p>
        </aside>
        <div className="card form-card">
          <span className="eyebrow">New food listing</span>
          <h1>Share a donation</h1>
          <p className="form-intro">Clear details help the right people find your food.</p>
          {error && <div className="notice notice-error" role="alert">{error}</div>}
          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <div className="field field-wide">
                <label htmlFor="organization">Organization or donor name</label>
                <input id="organization" name="organization" value={form.organization} onChange={handleChange} required minLength="2" maxLength="120" />
              </div>
              <div className="field">
                <label htmlFor="foodType">What food is available?</label>
                <input id="foodType" name="foodType" value={form.foodType} onChange={handleChange} placeholder="Fresh vegetables, rice…" required minLength="2" maxLength="80" />
              </div>
              <div className="field">
                <label htmlFor="foodQuantity">Quantity (kg)</label>
                <input id="foodQuantity" name="foodQuantity" type="number" value={form.foodQuantity} onChange={handleChange} min="0.1" max="100000" step="0.1" required />
              </div>
              <div className="field field-wide">
                <label htmlFor="address">Pickup location</label>
                <input id="address" name="address" value={form.address} onChange={handleChange} placeholder="Address or neighborhood" required minLength="5" maxLength="300" />
              </div>
              <div className="field">
                <label htmlFor="contactNumber">Pickup contact</label>
                <input id="contactNumber" name="contactNumber" type="tel" value={form.contactNumber} onChange={handleChange} required minLength="7" maxLength="24" />
              </div>
              <div className="field">
                <label htmlFor="pickupDate">Pickup date</label>
                <input id="pickupDate" name="pickupDate" type="date" value={form.pickupDate} onChange={handleChange} min={todayValue} required />
              </div>
              <div className="field">
                <label htmlFor="pickupWindow">Pickup time</label>
                <select id="pickupWindow" name="pickupWindow" value={form.pickupWindow} onChange={handleChange} required>
                  <option value="flexible">Flexible</option>
                  <option value="morning">Morning (8am–12pm)</option>
                  <option value="afternoon">Afternoon (12pm–4pm)</option>
                  <option value="evening">Evening (4pm–8pm)</option>
                </select>
              </div>
            </div>
            <button className="button button-primary form-submit" type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Publishing…" : "Publish food listing"}
            </button>
          </form>
          <p className="form-footnote"><Link to="/doner">Back to your dashboard</Link></p>
        </div>
      </div>
    </section>
  );
};
