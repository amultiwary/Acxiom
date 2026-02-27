const asyncHandler = require('express-async-handler');
const Membership = require('../models/Membership');
const Transaction = require('../models/Transaction');

// @desc    Get membership report
// @route   GET /api/reports/memberships
// @access  Admin + User
const getMembershipReport = asyncHandler(async (req, res) => {
  const total = await Membership.countDocuments();
  const active = await Membership.countDocuments({ status: 'active' });
  const cancelled = await Membership.countDocuments({ status: 'cancelled' });

  const byDuration = await Membership.aggregate([
    { $group: { _id: '$duration', count: { $sum: 1 } } },
  ]);

  const memberships = await Membership.find().sort({ createdAt: -1 });

  res.json({
    success: true,
    data: {
      summary: { total, active, cancelled },
      byDuration,
      memberships,
    },
  });
});

// @desc    Get transaction report
// @route   GET /api/reports/transactions
// @access  Admin + User
const getTransactionReport = asyncHandler(async (req, res) => {
  const total = await Transaction.countDocuments();
  const totalRevenue = await Transaction.aggregate([
    { $group: { _id: null, total: { $sum: '$amount' } } },
  ]);

  const byType = await Transaction.aggregate([
    { $group: { _id: '$type', count: { $sum: 1 }, revenue: { $sum: '$amount' } } },
  ]);

  const transactions = await Transaction.find().sort({ createdAt: -1 });

  res.json({
    success: true,
    data: {
      summary: {
        total,
        totalRevenue: totalRevenue[0]?.total || 0,
      },
      byType,
      transactions,
    },
  });
});

module.exports = { getMembershipReport, getTransactionReport };
