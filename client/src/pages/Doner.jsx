import { useCallback, useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { apiRequest } from "../api";
import { clearSession, getStoredUser } from "../auth";
import { NotificationCenter } from "../components/NotificationCenter";

const formatDate = (date) => new Date(`${String(date).slice(0, 10)}T12:00:00`).toLocaleDateString(undefined, {
  day: "numeric",
  month: "short",
  year: "numeric",
});

const pickupWindowLabel = {
  morning: "Morning (8am–12pm)",
  afternoon: "Afternoon (12pm–4pm)",
  evening: "Evening (4pm–8pm)",
  flexible: "Flexible",
};

export const Doner = () => {
  const [donations, setDonations] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [removingId, setRemovingId] = useState("");
  const navigate = useNavigate();
  const location = useLocation();
  const user = getStoredUser();
  const activeDonations = donations.filter((donation) => donation.status !== "removed");
  const totalQuantity = activeDonations.reduce((total, donation) => total + donation.foodQuantity, 0);
  const collectedCount = donations.filter((donation) => donation.status === "collected").length;

  const loadDonations = useCallback(async () => {
    setError("");
    try {
      setDonations(await apiRequest("/donations/mine"));
    } catch (requestError) {
      if (requestError.status === 401) {
        clearSession();
        navigate("/login", { replace: true });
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

  const removeDonation = async (id) => {
    setError("");
    setRemovingId(id);
    try {
      await apiRequest(`/donations/${id}`, { method: "DELETE" });
      setDonations((current) => current.filter((donation) => donation._id !== id));
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setRemovingId("");
    }
  };

  return (
    <section className="dashboard container">
      <div className="dashboard-top">
        <div>
          <span className="eyebrow">Your community impact</span>
          <h1>Good to see you, {user?.username || "food donor"}.</h1>
          <p>Keep track of the food you’ve shared and what’s ready for pickup.</p>
        </div>
        <div className="dashboard-actions">
          <button className="button button-primary" type="button" onClick={() => navigate("/donation")}>
            <span aria-hidden="true">＋</span> Share food
          </button>
        </div>
      </div>
      {location.state?.notice && <div className="notice notice-success" role="status">{location.state.notice}</div>}
      {error && <div className="notice notice-error" role="alert">{error}</div>}
      {!loading && donations.length > 0 && (
        <div className="impact-grid" aria-label="Your food-sharing impact">
          <article className="impact-card"><strong>{activeDonations.length}</strong><span>food listings shared</span></article>
          <article className="impact-card"><strong>{totalQuantity.toLocaleString(undefined, { maximumFractionDigits: 1 })} kg</strong><span>food made available</span></article>
          <article className="impact-card"><strong>{collectedCount}</strong><span>pickups completed</span></article>
        </div>
      )}
      <NotificationCenter />
      {loading ? (
        <p className="loading-state">Loading your food listings…</p>
      ) : donations.length === 0 ? (
        <div className="empty-state">
          <span className="food-mark" aria-hidden="true">🥕</span>
          <h3>Your first good thing starts here.</h3>
          <p>Share surplus food and let a local organization put it to good use.</p>
          <button className="button button-primary" type="button" onClick={() => navigate("/donation")}>Create a food listing</button>
        </div>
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
                <div><dt>Pickup date</dt><dd>{formatDate(donation.pickupDate || donation.availableUntil)}</dd></div>
                <div><dt>Pickup time</dt><dd>{pickupWindowLabel[donation.pickupWindow] || "Flexible"}</dd></div>
                <div><dt>Location</dt><dd>{donation.address}</dd></div>
                {donation.claimedBy && <div><dt>Status</dt><dd>Claimed by a community group</dd></div>}
              </dl>
              <a className="text-link donation-map-link" href={`https://www.openstreetmap.org/search?query=${encodeURIComponent(donation.address)}`} target="_blank" rel="noopener noreferrer">
                View pickup location ↗
              </a>
              {donation.status === "available" && (
                <button
                  className="button button-danger"
                  type="button"
                  disabled={removingId === donation._id}
                  onClick={() => removeDonation(donation._id)}
                >
                  {removingId === donation._id ? "Removing…" : "Remove listing"}
                </button>
              )}
            </article>
          ))}
        </div>
      )}
    </section>
  );
};
