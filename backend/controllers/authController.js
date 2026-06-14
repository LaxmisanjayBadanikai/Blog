const jwt = require("jsonwebtoken");
const User = require("../models/User");
const Blog = require("../models/Blog");
const Comment = require("../models/Comment");

// Helper: sign a JWT for a user id.
const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || "7d" });

// POST /api/auth/register
const register = async (req, res) => {
  const { username, email, password } = req.body;
  if (!username || !email || !password) {
    return res.status(400).json({ message: "All fields are required" });
  }

  // Ensure the email/username is unique.
  if (await User.findOne({ $or: [{ email }, { username }] })) {
    return res.status(400).json({ message: "Email or username already taken" });
  }

  const user = await User.create({ username, email, password });
  res.status(201).json({
    _id: user._id,
    username: user.username,
    email: user.email,
    token: generateToken(user._id),
  });
};

// POST /api/auth/login
const login = async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });
  if (user && (await user.matchPassword(password))) {
    return res.json({
      _id: user._id,
      username: user.username,
      email: user.email,
      token: generateToken(user._id),
    });
  }
  res.status(401).json({ message: "Invalid email or password" });
};

// GET /api/auth/profile — profile + post/comment counts (protected).
const getProfile = async (req, res) => {
  const postCount = await Blog.countDocuments({ author: req.user._id });
  const commentCount = await Comment.countDocuments({ author: req.user._id });
  res.json({
    _id: req.user._id,
    username: req.user.username,
    email: req.user.email,
    createdAt: req.user.createdAt,
    postCount,
    commentCount,
  });
};

module.exports = { register, login, getProfile };
