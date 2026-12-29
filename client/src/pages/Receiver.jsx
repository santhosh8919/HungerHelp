import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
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

const renderDonationCard = (donation, actionLabel, onAction, busy) => (
    <article className="card donation-card" key={donation._id}>
      <div className="donation-card-top">
        <span className="food-mark" aria-hidden="true">🍲</span>
        <span className={`status-pill status-pill-${donation.status}`}>{donation.status}</span>
      </div>
      <h2>{donation.foodType}</h2>
      <p className="donation-organization">{donation.organization}</p>
      <dl className="donation-details">
        <div><dt>Quantity</dt><dd>{donation.foodQuantity} kg</dd></div>
        <div><dt>Pickup date</dt><dd>{formatDate(donation.pickupDate || donation.availableUntil)}</dd></div>
        <div><dt>Pickup time</dt><dd>{pickupWindowLabel[donation.pickupWindow] || "Flexible"}</dd></div>
        <div><dt>Location</dt><dd>{donation.address}</dd></div>
        <div><dt>Donor</dt><dd>{donation.donor?.username || "Community donor"}</dd></div>
        <div><dt>Contact</dt><dd>{donation.contactNumber}</dd></div>
      </dl>
      <a className="text-link donation-map-link" href={`https://www.openstreetmap.org/search?query=${encodeURIComponent(donation.address)}`} target="_blank" rel="noopener noreferrer">
        View pickup location ↗
      </a>
      {actionLabel && (
        <button className="button button-primary" type="button" disabled={busy} onClick={onAction}>
          {busy ? "Updating…" : actionLabel}
        </button>
      )}
    </article>
  );

export const Receiver = () => {
  const [available, setAvailable] = useState([]);
  const [claimed, setClaimed] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");
  const [notice, setNotice] = useState("");
  const [search, setSearch] = useState("");
  const [sortOrder, setSortOrder] = useState("newest");
  const navigate = useNavigate();
  const user = getStoredUser();
  const visibleDonations = available
    .filter((donation) => `${donation.foodType} ${donation.organization} ${donation.address}`.toLowerCase().includes(search.trim().toLowerCase()))
    .sort((first, second) => sortOrder === "quantity"
      ? second.foodQuantity - first.foodQuantity
      : new Date(second.createdAt) - new Date(first.createdAt));
  const availableQuantity = available.reduce((total, donation) => total + donation.foodQuantity, 0);
  const claimedQuantity = claimed.reduce((total, donation) => total + donation.foodQuantity, 0);

  const loadDonations = useCallback(async () => {
    setError("");
    try {
      const [availableDonations, claimedDonations] = await Promise.all([
        apiRequest("/donations"),
        apiRequest("/donations/claimed"),
      ]);
      setAvailable(availableDonations);
      setClaimed(claimedDonations);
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

  const claimDonation = async (donation) => {
    setError("");
    setNotice("");
    setBusyId(donation._id);
    try {
      const claimedDonation = await apiRequest(`/donations/${donation._id}/claim`, { method: "PATCH" });
      setAvailable((current) => current.filter((item) => item._id !== donation._id));
      setClaimed((current) => [claimedDonation, ...current]);
      setNotice("It’s yours! Contact the donor to coordinate pickup.");
    } catch (requestError) {
      setError(requestError.message);
      if (requestError.status === 404) {
        loadDonations();
      }
    } finally {
      setBusyId("");
    }
  };

  const markCollected = async (donation) => {
    setError("");
    setBusyId(donation._id);
    try {
      const updatedDonation = await apiRequest(`/donations/${donation._id}/collected`, { method: "PATCH" });
      setClaimed((current) => current.map((item) => item._id === donation._id ? updatedDonation : item));
      setNotice("Pickup marked complete. Thank you for sharing!");
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusyId("");
    }
  };

  return (
    <section className="dashboard container">
      <div className="dashboard-top">
        <div>
          <span className="eyebrow">Good things nearby</span>
          <h1>Welcome, {user?.username || "community partner"}.</h1>
          <p>Find fresh food shared by donors in your community.</p>
        </div>
        <div className="dashboard-actions">
          <button className="button button-outline" type="button" onClick={loadDonations}>Refresh listings</button>
        </div>
      </div>
      {notice && <div className="notice notice-success" role="status">{notice}</div>}
      {error && <div className="notice notice-error" role="alert">{error}</div>}
      {!loading && (
        <div className="impact-grid" aria-label="Community food impact">
          <article className="impact-card"><strong>{available.length}</strong><span>available listings</span></article>
          <article className="impact-card"><strong>{availableQuantity.toLocaleString(undefined, { maximumFractionDigits: 1 })} kg</strong><span>food ready to share</span></article>
          <article className="impact-card"><strong>{claimedQuantity.toLocaleString(undefined, { maximumFractionDigits: 1 })} kg</strong><span>food in your pickups</span></article>
        </div>
      )}
      <NotificationCenter />
      <div className="dashboard-subheading">
        <h2>Ready to be picked up</h2>
        <span>{available.length} {available.length === 1 ? "listing" : "listings"}</span>
      </div>
      {!loading && available.length > 0 && (
        <div className="listing-controls">
          <div className="field">
            <label htmlFor="listing-search">Search food and location</label>
            <input id="listing-search" type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Try vegetables or a neighborhood" />
          </div>
          <div className="field">
            <label htmlFor="listing-sort">Sort listings</label>
            <select id="listing-sort" value={sortOrder} onChange={(event) => setSortOrder(event.target.value)}>
              <option value="newest">Newest first</option>
              <option value="quantity">Largest quantity</option>
            </select>
          </div>
        </div>
      )}
      {loading ? (
        <p className="loading-state">Finding food shared near you…</p>
      ) : visibleDonations.length === 0 ? (
        <div className="empty-state">
          <span className="food-mark" aria-hidden="true">🌾</span>
          <h3>{available.length === 0 ? "No new listings just yet." : "No listings match that search."}</h3>
          <p>{available.length === 0 ? "Check back soon—new food donations will show up here." : "Try another food or neighborhood."}</p>
        </div>
      ) : (
        <div className="donation-grid">
          {visibleDonations.map((donation) => renderDonationCard(
            donation,
            "Claim this food",
            () => claimDonation(donation),
            busyId === donation._id
          ))}
        </div>
      )}
      <div className="dashboard-subheading claimed-heading">
        <h2>Your pickups</h2>
        <span>{claimed.length} {claimed.length === 1 ? "pickup" : "pickups"}</span>
      </div>
      {!loading && claimed.length === 0 ? (
        <div className="empty-state compact-empty">
          <h3>Nothing claimed yet.</h3>
          <p>When you claim a listing, pickup details will stay here.</p>
        </div>
      ) : (
        <div className="donation-grid">
          {claimed.map((donation) => renderDonationCard(
            donation,
            donation.status === "claimed" ? "Mark as collected" : "",
            () => markCollected(donation),
            busyId === donation._id
          ))}
        </div>
      )}
    </section>
  );
};
