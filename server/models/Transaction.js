const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema(
  {
    transactionNumber: { type: String, unique: true },
    membershipNumber: { type: String, required: true },
    memberName: { type: String, required: true },
    type: { type: String, enum: ['new', 'extension', 'cancellation'], required: true },
    amount: { type: Number, required: true, default: 0 },
    notes: { type: String, trim: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

// Auto-generate transaction number
transactionSchema.pre('save', async function (next) {
  if (!this.transactionNumber) {
    const count = await mongoose.model('Transaction').countDocuments();
    this.transactionNumber = `TXN-${String(count + 1).padStart(6, '0')}`;
  }
  next();
});

module.exports = mongoose.model('Transaction', transactionSchema);
