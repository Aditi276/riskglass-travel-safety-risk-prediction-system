const mongoose = require('mongoose');

const TravelPlanSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    destinationSlug: { type: String, required: true },
    startDate: { type: String, default: '' },
    endDate: { type: String, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('TravelPlan', TravelPlanSchema);
