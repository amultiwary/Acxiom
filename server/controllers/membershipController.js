const asyncHandler = require('express-async-handler');
const Membership = require('../models/Membership');
const Transaction = require('../models/Transaction');

const getEndDate = (startDate, duration) => {
  const date = new Date(startDate);
  if (duration === '6months') date.setMonth(date.getMonth() + 6);
  else if (duration === '1year') date.setFullYear(date.getFullYear() + 1);
  else if (duration === '2years') date.setFullYear(date.getFullYear() + 2);
  return date;
};

const amountMap = { '6months': 500, '1year': 900, '2years': 1600 };

// @desc    Add new membership
// @route   POST /api/membership/add
// @access  Admin
const addMembership = asyncHandler(async (req, res) => {
  const { name, email, phone, address, duration } = req.body;

  if (!name || !email || !phone || !address || !duration) {
    res.status(400);
    throw new Error('All fields are mandatory');
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    res.status(400);
    throw new Error('Invalid email format');
  }

  const phoneRegex = /^[0-9]{10}$/;
  if (!phoneRegex.test(phone)) {
    res.status(400);
    throw new Error('Phone must be 10 digits');
  }

  const startDate = new Date();
  const endDate = getEndDate(startDate, duration);

  const membership = await Membership.create({ name, email, phone, address, duration, startDate, endDate });

  // Log transaction
  await Transaction.create({
    membershipNumber: membership.membershipNumber,
    memberName: membership.name,
    type: 'new',
    amount: amountMap[duration] || 0,
    notes: `New membership created - ${duration}`,
    createdBy: req.user._id,
  });

  res.status(201).json({ success: true, data: membership });
});

// @desc    Get membership by number
// @route   GET /api/membership/:membershipNumber
// @access  Admin
const getMembership = asyncHandler(async (req, res) => {
  const membership = await Membership.findOne({ membershipNumber: req.params.membershipNumber });

  if (!membership) {
    res.status(404);
    throw new Error('Membership not found');
  }

  res.json({ success: true, data: membership });
});

// @desc    Get all memberships
// @route   GET /api/membership
// @access  Admin
const getAllMemberships = asyncHandler(async (req, res) => {
  const memberships = await Membership.find().sort({ createdAt: -1 });
  res.json({ success: true, count: memberships.length, data: memberships });
});

// @desc    Update membership (extend or cancel)
// @route   PUT /api/membership/:membershipNumber
// @access  Admin
const updateMembership = asyncHandler(async (req, res) => {
  const { action, duration } = req.body;

  if (!action || !['extend', 'cancel'].includes(action)) {
    res.status(400);
    throw new Error('Action must be "extend" or "cancel"');
  }

  const membership = await Membership.findOne({ membershipNumber: req.params.membershipNumber });

  if (!membership) {
    res.status(404);
    throw new Error('Membership not found');
  }

  if (membership.status === 'cancelled') {
    res.status(400);
    throw new Error('Cannot update a cancelled membership');
  }

  if (action === 'cancel') {
    membership.status = 'cancelled';
    await membership.save();

    await Transaction.create({
      membershipNumber: membership.membershipNumber,
      memberName: membership.name,
      type: 'cancellation',
      amount: 0,
      notes: 'Membership cancelled',
      createdBy: req.user._id,
    });

    return res.json({ success: true, message: 'Membership cancelled', data: membership });
  }

  // Extend
  if (!duration) {
    res.status(400);
    throw new Error('Duration is required for extension');
  }

  const baseDate = membership.endDate > new Date() ? membership.endDate : new Date();
  membership.endDate = getEndDate(baseDate, duration);
  membership.duration = duration;
  await membership.save();

  await Transaction.create({
    membershipNumber: membership.membershipNumber,
    memberName: membership.name,
    type: 'extension',
    amount: amountMap[duration] || 0,
    notes: `Membership extended by ${duration}`,
    createdBy: req.user._id,
  });

  res.json({ success: true, message: 'Membership extended', data: membership });
});

module.exports = { addMembership, getMembership, getAllMemberships, updateMembership };
