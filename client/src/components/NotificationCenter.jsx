import { useCallback, useEffect, useState } from "react";
import { apiRequest } from "../api";

export const NotificationCenter = () => {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [error, setError] = useState("");

  const loadNotifications = useCallback(async () => {
    try {
      const data = await apiRequest("/notifications");
      setNotifications(data.notifications);
      setUnreadCount(data.unreadCount);
      setError("");
    } catch (requestError) {
      setError(requestError.message);
    }
  }, []);

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  const markRead = async (id) => {
    try {
      const updated = await apiRequest(`/notifications/${id}/read`, { method: "PATCH" });
      setNotifications((current) => current.map((notification) => notification._id === id ? updated : notification));
      setUnreadCount((count) => Math.max(0, count - 1));
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  return (
    <section className="notification-panel card" aria-labelledby="notification-heading">
      <div className="notification-heading">
        <div>
          <h2 id="notification-heading">Notifications</h2>
          <p>Updates about your food listings and pickups.</p>
        </div>
        {unreadCount > 0 && <span className="notification-count">{unreadCount} new</span>}
      </div>
      {error && <div className="notice notice-error" role="alert">{error}</div>}
      {notifications.length === 0 ? (
        <p className="notification-empty">You’re all caught up. New updates will appear here.</p>
      ) : (
        <ul className="notification-list">
          {notifications.map((notification) => (
            <li className={notification.readAt ? "notification-item" : "notification-item is-unread"} key={notification._id}>
              <p>{notification.message}</p>
              <div>
                <time dateTime={notification.createdAt}>{new Date(notification.createdAt).toLocaleString()}</time>
                {!notification.readAt && (
                  <button type="button" className="text-link" onClick={() => markRead(notification._id)}>Mark as read</button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};
