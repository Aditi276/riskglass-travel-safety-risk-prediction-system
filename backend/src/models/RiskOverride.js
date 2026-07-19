const mongoose = require('mongoose');

const RiskOverrideSchema = new mongoose.Schema(
  {
    destinationSlug: { type: String, required: true, unique: true, index: true },
    weather: { type: Number, min: 1, max: 3 },
    health: { type: Number, min: 1, max: 3 },
    political: { type: Number, min: 1, max: 3 },
    disaster: { type: Number, min: 1, max: 3 },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('RiskOverride', RiskOverrideSchema);
