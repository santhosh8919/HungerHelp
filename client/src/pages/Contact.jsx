import { useState } from "react";
import { apiRequest } from "../api";

export const Contact = () => {
  const [form, setForm] = useState({ username: "", email: "", message: "" });
  const [notice, setNotice] = useState({ type: "", message: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setNotice({ type: "", message: "" });
    setIsSubmitting(true);
    try {
      const data = await apiRequest("/form/contact", {
        method: "POST",
        body: JSON.stringify(form),
      });
      setNotice({ type: "success", message: data.message || "Thanks for reaching out. We’ll be in touch." });
      setForm({ username: "", email: "", message: "" });
    } catch (error) {
      setNotice({ type: "error", message: error.message });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="section-pad">
      <div className="container contact-layout">
        <div>
          <span className="eyebrow">We’re listening</span>
          <h1 className="section-title">Let’s make something good happen.</h1>
          <p className="section-copy">
            Have a question, a partnership idea or a note for our team? We’d love to hear from you.
          </p>
          <div className="contact-art" style={{ marginTop: 32 }}>
            <img src="/images/services.png" alt="Fresh food ready to be shared with the community" />
          </div>
        </div>
        <div className="card form-card">
          <span className="eyebrow">Get in touch</span>
          <h2>Send us a note</h2>
          <p className="form-intro">We’ll get back to you as soon as we can.</p>
          {notice.message && (
            <div className={`notice notice-${notice.type}`} role={notice.type === "error" ? "alert" : "status"}>
              {notice.message}
            </div>
          )}
          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <div className="field field-wide">
                <label htmlFor="username">Your name</label>
                <input id="username" name="username" value={form.username} onChange={handleChange} autoComplete="name" required />
              </div>
              <div className="field field-wide">
                <label htmlFor="email">Email address</label>
                <input id="email" name="email" type="email" value={form.email} onChange={handleChange} autoComplete="email" required />
              </div>
              <div className="field field-wide">
                <label htmlFor="message">How can we help?</label>
                <textarea id="message" name="message" value={form.message} onChange={handleChange} minLength="5" required />
              </div>
            </div>
            <button className="button button-primary form-submit" type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Sending…" : "Send message"}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
};
