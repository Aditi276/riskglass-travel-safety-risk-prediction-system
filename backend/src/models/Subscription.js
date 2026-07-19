const mongoose = require('mongoose');

const SubscriptionSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    destinationSlug: { type: String, required: true },
    email: { type: Boolean, default: true },
    inapp: { type: Boolean, default: true },
    reminderDays: { type: Number, default: 3 },
  },
  { timestamps: true }
);

SubscriptionSchema.index({ user: 1, destinationSlug: 1 }, { unique: true });

module.exports = mongoose.model('Subscription', SubscriptionSchema);
