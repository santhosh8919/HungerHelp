const jwt = require("jsonwebtoken");
const isAdminEmail = require("../utils/is-admin-email");

const authenticate = (req, res, next) => {
  const [scheme, token] = (req.headers.authorization || "").split(" ");
  if (scheme !== "Bearer" || !token) {
    return res.status(401).json({ message: "Please sign in to continue." });
  }

  try {
    if (!process.env.JWT_SECRET_KEY) {
      throw new Error("JWT_SECRET_KEY must be configured");
    }
    req.user = jwt.verify(token, process.env.JWT_SECRET_KEY);
    return next();
  } catch (error) {
    if (error.name === "TokenExpiredError" || error.name === "JsonWebTokenError") {
      return res.status(401).json({ message: "Your session has expired. Please sign in again." });
    }
    return next(error);
  }
};

const requireRole = (...roles) => (req, res, next) => {
  const isAllowedAdmin = req.user?.role !== "admin" || isAdminEmail(req.user.email);
  if (!req.user || !roles.includes(req.user.role) || !isAllowedAdmin) {
    return res.status(403).json({ message: "You don't have permission to do that." });
  }
  return next();
};

module.exports = { authenticate, requireRole };
