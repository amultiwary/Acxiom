const mongoose = require('mongoose');

const membershipSchema = new mongoose.Schema(
  {
    membershipNumber: { type: String, unique: true },
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    address: { type: String, required: true, trim: true },
    duration: {
      type: String,
      enum: ['6months', '1year', '2years'],
      default: '6months',
      required: true,
    },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    status: { type: String, enum: ['active', 'cancelled'], default: 'active' },
  },
  { timestamps: true }
);

// Auto-generate membership number before saving
membershipSchema.pre('save', async function (next) {
  if (!this.membershipNumber) {
    const count = await mongoose.model('Membership').countDocuments();
    this.membershipNumber = `MEM-${String(count + 1).padStart(5, '0')}`;
  }
  next();
});

module.exports = mongoose.model('Membership', membershipSchema);
