const adminEmails = () => new Set(
  (process.env.ADMIN_EMAILS || "")
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean)
);

module.exports = (email) => adminEmails().has(String(email || "").trim().toLowerCase());
