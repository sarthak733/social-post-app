const User = require("../models/User");
const { USERNAME_COLLATION } = require("../models/User");
const asyncHandler = require("../utils/asyncHandler");
const generateToken = require("../utils/generateToken");

const INVALID_CREDENTIALS_MESSAGE = "Invalid email or password";

const toAuthUser = (user) => ({
  id: user._id,
  username: user.username,
  email: user.email,
});

// POST /api/auth/signup
const signup = asyncHandler(async (req, res) => {
  const username = req.body.username.trim();
  const email = req.body.email.trim().toLowerCase();
  const { password } = req.body;

  // Check both uniqueness constraints in parallel for clear 409 messages.
  // Unique DB indexes (including case-insensitive collation on username) guard against races.
  const [existingEmail, existingUsername] = await Promise.all([
    User.findOne({ email }).select("_id").lean(),
    User.findOne({ username }).collation(USERNAME_COLLATION).select("_id").lean(),
  ]);

  if (existingEmail) {
    return res.status(409).json({ message: "An account with this email already exists" });
  }
  if (existingUsername) {
    return res.status(409).json({ message: "This username is already taken" });
  }

  const user = await User.create({ username, email, password });
  const token = generateToken(user._id);

  return res.status(201).json({
    token,
    user: toAuthUser(user),
  });
});

// POST /api/auth/login
const login = asyncHandler(async (req, res) => {
  const email = req.body.email.trim().toLowerCase();
  const { password } = req.body;

  const user = await User.findOne({ email }).select("+password");
  if (!user) {
    return res.status(401).json({ message: INVALID_CREDENTIALS_MESSAGE });
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    return res.status(401).json({ message: INVALID_CREDENTIALS_MESSAGE });
  }

  const token = generateToken(user._id);

  return res.status(200).json({
    token,
    user: toAuthUser(user),
  });
});

// GET /api/auth/me
const getMe = asyncHandler(async (req, res) => {
  return res.status(200).json({
    user: toAuthUser(req.user),
  });
});

module.exports = {
  signup,
  login,
  getMe,
};
