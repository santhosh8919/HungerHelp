import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiRequest } from "../api";
import { clearSession } from "../auth";

const createEmptyForm = () => {
  const today = new Date();
  today.setMinutes(today.getMinutes() - today.getTimezoneOffset());
  return {
    donorEmail: "",
    organization: "",
    foodType: "",
    foodQuantity: "",
    address: "",
    contactNumber: "",
    pickupDate: today.toISOString().slice(0, 10),
    pickupWindow: "flexible",
  };
};

const Admin = () => {
  const [donations, setDonations] = useState([]);
  const [form, setForm] = useState(createEmptyForm);
  const [editingId, setEditingId] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [busyId, setBusyId] = useState("");
  const navigate = useNavigate();

  const loadDonations = useCallback(async () => {
    setError("");
    try {
      setDonations(await apiRequest("/admin/donations"));
    } catch (requestError) {
      if (requestError.status === 401) {
        clearSession();
        navigate("/login/admin", { replace: true });
        return;
      }
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    loadDonations();
  }, [loadDonations]);

  const handleChange = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const cancelEdit = () => {
    setEditingId("");
    setForm(createEmptyForm());
    setError("");
  };

  const saveDonation = async (event) => {
    event.preventDefault();
    setError("");
    setIsSaving(true);
    try {
      const payload = { ...form, foodQuantity: Number(form.foodQuantity) };
      if (editingId) {
        delete payload.donorEmail;
      }
      const saved = await apiRequest(
        editingId ? `/admin/donations/${editingId}` : "/admin/donations",
        { method: editingId ? "PUT" : "POST", body: JSON.stringify(payload) }
      );
      setDonations((current) => editingId
        ? current.map((item) => item._id === editingId ? saved : item)
        : [saved, ...current]);
      cancelEdit();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setIsSaving(false);
    }
  };

  const removeDonation = async (donation) => {
    setError("");
    setBusyId(donation._id);
    try {
      await apiRequest(`/admin/donations/${donation._id}`, { method: "DELETE" });
      setDonations((current) => current.map((item) => item._id === donation._id ? { ...item, status: "removed" } : item));
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusyId("");
    }
  };

  const editDonation = (donation) => {
    setEditingId(donation._id);
    setForm({
      donorEmail: donation.donor?.email || "",
      organization: donation.organization,
      foodType: donation.foodType,
      foodQuantity: String(donation.foodQuantity),
      address: donation.address,
      contactNumber: donation.contactNumber,
      pickupDate: String(donation.pickupDate || donation.availableUntil).slice(0, 10),
      pickupWindow: donation.pickupWindow || "flexible",
    });
    setError("");
  };

  return (
    <section className="dashboard container">
      <div className="dashboard-top">
        <div>
          <span className="eyebrow">Community safety</span>
          <h1>Listing moderation</h1>
          <p>Review community food listings and remove ones that need attention.</p>
        </div>
        <button className="button button-outline" type="button" onClick={loadDonations}>Refresh listings</button>
      </div>
      {error && <div className="notice notice-error" role="alert">{error}</div>}
      <form className="card admin-editor" onSubmit={saveDonation}>
        <div className="admin-editor-heading">
          <div>
            <span className="eyebrow">{editingId ? "Update listing" : "Create listing"}</span>
            <h2>{editingId ? "Edit food donation" : "Add a food donation"}</h2>
          </div>
          {editingId && <button className="button button-outline" type="button" onClick={cancelEdit}>Cancel edit</button>}
        </div>
        <div className="form-grid">
          <div className="field field-wide">
            <label htmlFor="admin-donor-email">Donor account email</label>
            <input id="admin-donor-email" name="donorEmail" type="email" value={form.donorEmail} onChange={handleChange} disabled={Boolean(editingId)} required={!editingId} />
            {!editingId && <small>Enter the email of an existing donor account.</small>}
          </div>
          <div className="field">
            <label htmlFor="admin-organization">Organization or donor name</label>
            <input id="admin-organization" name="organization" value={form.organization} onChange={handleChange} minLength="2" maxLength="120" required />
          </div>
          <div className="field">
            <label htmlFor="admin-food-type">Food available</label>
            <input id="admin-food-type" name="foodType" value={form.foodType} onChange={handleChange} minLength="2" maxLength="80" required />
          </div>
          <div className="field">
            <label htmlFor="admin-quantity">Quantity (kg)</label>
            <input id="admin-quantity" name="foodQuantity" type="number" value={form.foodQuantity} onChange={handleChange} min="0.1" max="100000" step="0.1" required />
          </div>
          <div className="field">
            <label htmlFor="admin-contact">Pickup contact</label>
            <input id="admin-contact" name="contactNumber" type="tel" value={form.contactNumber} onChange={handleChange} minLength="7" maxLength="24" required />
          </div>
          <div className="field field-wide">
            <label htmlFor="admin-address">Pickup location</label>
            <input id="admin-address" name="address" value={form.address} onChange={handleChange} minLength="5" maxLength="300" required />
          </div>
          <div className="field">
            <label htmlFor="admin-pickup-date">Pickup date</label>
            <input id="admin-pickup-date" name="pickupDate" type="date" value={form.pickupDate} onChange={handleChange} required />
          </div>
          <div className="field">
            <label htmlFor="admin-pickup-window">Pickup time</label>
            <select id="admin-pickup-window" name="pickupWindow" value={form.pickupWindow} onChange={handleChange} required>
              <option value="flexible">Flexible</option>
              <option value="morning">Morning (8am–12pm)</option>
              <option value="afternoon">Afternoon (12pm–4pm)</option>
              <option value="evening">Evening (4pm–8pm)</option>
            </select>
          </div>
        </div>
        <button className="button button-primary form-submit" type="submit" disabled={isSaving}>
          {isSaving ? "Saving…" : editingId ? "Save changes" : "Create listing"}
        </button>
      </form>
      {loading ? (
        <p className="loading-state">Loading community listings…</p>
      ) : donations.length === 0 ? (
        <div className="empty-state"><h2>No food listings yet.</h2><p>New community listings will appear here.</p></div>
      ) : (
        <div className="donation-grid">
          {donations.map((donation) => (
            <article className="card donation-card" key={donation._id}>
              <div className="donation-card-top">
                <span className="food-mark" aria-hidden="true">🥗</span>
                <span className={`status-pill status-pill-${donation.status}`}>{donation.status}</span>
              </div>
              <h2>{donation.foodType}</h2>
              <p className="donation-organization">{donation.organization}</p>
              <dl className="donation-details">
                <div><dt>Quantity</dt><dd>{donation.foodQuantity} kg</dd></div>
                <div><dt>Donor</dt><dd>{donation.donor?.username || "Unknown"}</dd></div>
                <div><dt>Location</dt><dd>{donation.address}</dd></div>
                {donation.claimedBy && <div><dt>Claimed by</dt><dd>{donation.claimedBy.username}</dd></div>}
              </dl>
              {donation.status !== "removed" && (
                <div className="admin-card-actions">
                  {donation.status === "available" && (
                    <button className="button button-outline" type="button" onClick={() => editDonation(donation)}>Edit listing</button>
                  )}
                  <button className="button button-danger" type="button" disabled={busyId === donation._id} onClick={() => removeDonation(donation)}>
                    {busyId === donation._id ? "Deleting…" : "Delete listing"}
                  </button>
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </section>
  );
};

export default Admin;
