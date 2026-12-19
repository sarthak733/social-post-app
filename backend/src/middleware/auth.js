const jwt = require("jsonwebtoken");
const User = require("../models/User");

const extractBearerToken = (authHeader) => {
  if (!authHeader || typeof authHeader !== "string") {
    return null;
  }
  const parts = authHeader.trim().split(" ");
  if (parts.length !== 2 || parts[0] !== "Bearer" || !parts[1]) {
    return null;
  }
  return parts[1];
};

/**
 * Requires a valid Bearer JWT and attaches the corresponding user document
 * (without password) to req.user. Rejects with 401 otherwise.
 */
const protect = async (req, res, next) => {
  try {
    const token = extractBearerToken(req.headers.authorization);
    if (!token) {
      return res.status(401).json({ message: "Authentication required. Missing Bearer token." });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (!decoded || !decoded.id) {
      return res.status(401).json({ message: "Invalid authentication token." });
    }

    const user = await User.findById(decoded.id).select("_id username email");
    if (!user) {
      return res.status(401).json({ message: "User associated with this token no longer exists." });
    }

    req.user = user;
    return next();
  } catch (err) {
    return next(err);
  }
};

/**
 * Attaches req.user when a valid Bearer token is present, but never rejects
 * unauthenticated or stale-token requests. Used for the public feed.
 */
const optionalAuth = async (req, _res, next) => {
  req.user = null;

  const token = extractBearerToken(req.headers.authorization);
  if (!token) {
    return next();
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (decoded && decoded.id) {
      const user = await User.findById(decoded.id).select("_id username email");
      if (user) {
        req.user = user;
      }
    }
  } catch (_err) {
    // Intentionally ignore invalid/expired tokens for optional auth routes.
    req.user = null;
  }

  return next();
};

module.exports = {
  protect,
  optionalAuth,
};
