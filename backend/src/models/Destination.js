const mongoose = require('mongoose');

const DestinationSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true },
    country: { type: String, required: true },
    weather: { type: Number, min: 1, max: 3, required: true },
    health: { type: Number, min: 1, max: 3, required: true },
    political: { type: Number, min: 1, max: 3, required: true },
    disaster: { type: Number, min: 1, max: 3, required: true },
    wDesc: String,
    hDesc: String,
    pDesc: String,
    dDesc: String,
  },
  { timestamps: true }
);

module.exports = mongoose.model('Destination', DestinationSchema);
