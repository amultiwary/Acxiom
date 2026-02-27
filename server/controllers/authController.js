const asyncHandler = require('express-async-handler');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '1d',
  });
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    res.status(400);
    throw new Error('Please provide email and password');
  }

  const user = await User.findOne({ email });

  if (user && (await user.matchPassword(password))) {
    res.json({
      success: true,
      data: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        token: generateToken(user._id),
      },
    });
  } else {
    res.status(401);
    throw new Error('Invalid email or password');
  }
});

// @desc    Get current logged in user
// @route   GET /api/auth/me
// @access  Protected
const getMe = asyncHandler(async (req, res) => {
  res.json({
    success: true,
    data: {
      _id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      role: req.user.role,
    },
  });
});

// @desc    Seed admin user (run once)
// @route   POST /api/auth/seed
// @access  Public (remove in production)
const seedAdmin = asyncHandler(async (req, res) => {
  const exists = await User.findOne({ email: 'admin@events.com' });
  if (exists) {
    res.json({ success: true, message: 'Admin already exists' });
    return;
  }

  await User.create({ name: 'Admin', email: 'admin@events.com', password: 'admin123', role: 'admin' });
  await User.create({ name: 'John User', email: 'user@events.com', password: 'user123', role: 'user' });

  res.json({ success: true, message: 'Admin and User seeded successfully' });
});

module.exports = { login, getMe, seedAdmin };
