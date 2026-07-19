const express = require('express');
const Destination = require('../models/Destination');
const RiskOverride = require('../models/RiskOverride');
const { effectiveRisk, overallSeverity, trend } = require('../utils/risk');

const router = express.Router();

async function withRisk(destination) {
  const override = await RiskOverride.findOne({ destinationSlug: destination.slug });
  const risk = effectiveRisk(destination, override);
  return {
    slug: destination.slug,
    name: destination.name,
    country: destination.country,
    risk,
    overall: overallSeverity(risk),
    descriptions: {
      weather: destination.wDesc,
      health: destination.hDesc,
      political: destination.pDesc,
      disaster: destination.dDesc,
    },
    trend: trend(destination.slug, overallSeverity(risk)),
  };
}

// GET /api/destinations?q=search
router.get('/', async (req, res) => {
  const q = (req.query.q || '').toLowerCase().trim();
  const destinations = await Destination.find().sort({ name: 1 });
  const filtered = q
    ? destinations.filter((d) => `${d.name} ${d.country}`.toLowerCase().includes(q))
    : destinations;
  const withRiskList = await Promise.all(filtered.map(withRisk));
  res.json({ destinations: withRiskList });
});

// GET /api/destinations/warnings/live — destinations currently at moderate/high in any category
router.get('/warnings/live', async (req, res) => {
  const destinations = await Destination.find();
  const withRiskList = await Promise.all(destinations.map(withRisk));
  const warnings = [];
  withRiskList.forEach((d) => {
    Object.entries(d.risk).forEach(([cat, sev]) => {
      if (sev >= 2) warnings.push({ destination: d.name, category: cat, severity: sev });
    });
  });
  warnings.sort((a, b) => b.severity - a.severity);
  res.json({ warnings });
});

// GET /api/destinations/:slug
router.get('/:slug', async (req, res) => {
  const destination = await Destination.findOne({ slug: req.params.slug });
  if (!destination) return res.status(404).json({ error: 'Destination not found.' });
  res.json({ destination: await withRisk(destination) });
});

module.exports = router;
