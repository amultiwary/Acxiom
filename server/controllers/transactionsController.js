const asyncHandler = require('express-async-handler');
const Transaction = require('../models/Transaction');

// @desc    Get all transactions
// @route   GET /api/transactions
// @access  Admin + User
const getTransactions = asyncHandler(async (req, res) => {
  const transactions = await Transaction.find()
    .populate('createdBy', 'name email')
    .sort({ createdAt: -1 });

  res.json({ success: true, count: transactions.length, data: transactions });
});

// @desc    Get single transaction
// @route   GET /api/transactions/:id
// @access  Admin + User
const getTransaction = asyncHandler(async (req, res) => {
  const transaction = await Transaction.findById(req.params.id).populate('createdBy', 'name email');

  if (!transaction) {
    res.status(404);
    throw new Error('Transaction not found');
  }

  res.json({ success: true, data: transaction });
});

module.exports = { getTransactions, getTransaction };
