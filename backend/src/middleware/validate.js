const mongoose = require("mongoose");
const { USERNAME_REGEX, EMAIL_REGEX } = require("../models/User");

const validateObjectId = (paramName = "id") => (req, res, next) => {
  const value = req.params[paramName];
  if (!mongoose.isValidObjectId(value)) {
    return res.status(400).json({ message: `Invalid ${paramName} parameter` });
  }
  return next();
};

const validateSignup = (req, res, next) => {
  const { username, email, password } = req.body || {};
  const errors = [];

  if (typeof username !== "string" || !username.trim()) {
    errors.push({ field: "username", message: "Username is required" });
  } else {
    const trimmed = username.trim();
    if (trimmed.length < 3 || trimmed.length > 30) {
      errors.push({
        field: "username",
        message: "Username must be between 3 and 30 characters",
      });
    } else if (!USERNAME_REGEX.test(trimmed)) {
      errors.push({
        field: "username",
        message: "Username may only contain letters, numbers, underscores, and dots",
      });
    }
  }

  if (typeof email !== "string" || !email.trim()) {
    errors.push({ field: "email", message: "Email is required" });
  } else if (!EMAIL_REGEX.test(email.trim().toLowerCase())) {
    errors.push({ field: "email", message: "Please provide a valid email address" });
  }

  if (typeof password !== "string" || !password) {
    errors.push({ field: "password", message: "Password is required" });
  } else if (password.length < 6) {
    errors.push({
      field: "password",
      message: "Password must be at least 6 characters",
    });
  }

  if (errors.length > 0) {
    return res.status(400).json({ message: "Validation failed", errors });
  }

  return next();
};

const validateLogin = (req, res, next) => {
  const { email, password } = req.body || {};
  const errors = [];

  if (typeof email !== "string" || !email.trim()) {
    errors.push({ field: "email", message: "Email is required" });
  }

  if (typeof password !== "string" || !password) {
    errors.push({ field: "password", message: "Password is required" });
  }

  if (errors.length > 0) {
    return res.status(400).json({ message: "Validation failed", errors });
  }

  return next();
};

const validateComment = (req, res, next) => {
  const { text } = req.body || {};

  if (typeof text !== "string") {
    return res.status(400).json({
      message: "Validation failed",
      errors: [{ field: "text", message: "Comment text is required" }],
    });
  }

  const trimmed = text.trim();
  if (trimmed.length < 1 || trimmed.length > 500) {
    return res.status(400).json({
      message: "Validation failed",
      errors: [
        {
          field: "text",
          message: "Comment text must be between 1 and 500 characters",
        },
      ],
    });
  }

  return next();
};

module.exports = {
  validateObjectId,
  validateSignup,
  validateLogin,
  validateComment,
};
