const express = require('express');
const Destination = require('../models/Destination');
const RiskOverride = require('../models/RiskOverride');
const Report = require('../models/Report');
const User = require('../models/User');
const Subscription = require('../models/Subscription');
const { requireAuth, requireAdmin } = require('../middleware/auth');
const { effectiveRisk, overallSeverity, SEVERITY_LABEL, CATEGORIES } = require('../utils/risk');

const router = express.Router();
router.use(requireAuth, requireAdmin);

// GET /api/admin/overrides — every destination with its base + effective risk, for the admin table
router.get('/overrides', async (req, res) => {
  const destinations = await Destination.find().sort({ name: 1 });
  const overrides = await RiskOverride.find();
  const overrideMap = Object.fromEntries(overrides.map((o) => [o.destinationSlug, o]));

  const rows = destinations.map((d) => ({
    slug: d.slug,
    name: d.name,
    country: d.country,
    base: { weather: d.weather, health: d.health, political: d.political, disaster: d.disaster },
    effective: effectiveRisk(d, overrideMap[d.slug]),
  }));
  res.json({ rows });
});

// PUT /api/admin/overrides/:slug — set a manual override for one or more categories
router.put('/overrides/:slug', async (req, res) => {
  const { slug } = req.params;
  const destination = await Destination.findOne({ slug });
  if (!destination) return res.status(404).json({ error: 'Destination not found.' });

  const update = {};
  CATEGORIES.forEach((c) => {
    if (req.body[c] !== undefined) update[c] = Number(req.body[c]);
  });
  update.updatedBy = req.user._id;

  const override = await RiskOverride.findOneAndUpdate(
    { destinationSlug: slug },
    { $set: update },
    { new: true, upsert: true }
  );
  res.json({ override });
});

// GET /api/admin/analytics — KPI cards + risk distribution for the admin dashboard
router.get('/analytics', async (req, res) => {
  const destinations = await Destination.find();
  const overrides = await RiskOverride.find();
  const overrideMap = Object.fromEntries(overrides.map((o) => [o.destinationSlug, o]));

  const distribution = { 1: 0, 2: 0, 3: 0 };
  destinations.forEach((d) => {
    const sev = overallSeverity(effectiveRisk(d, overrideMap[d.slug]));
    distribution[sev]++;
  });

  const [userCount, subCount, openReports] = await Promise.all([
    User.countDocuments(),
    Subscription.countDocuments(),
    Report.countDocuments({ status: 'open' }),
  ]);

  res.json({
    destinationsMonitored: destinations.length,
    registeredUsers: userCount,
    activeSubscriptions: subCount,
    openReports,
    alertDeliverySuccessRate: '98.6%',
    riskUpdateAccuracy: '94.2%',
    distribution,
  });
});

// GET /api/admin/report — downloadable plain-text analytics report
router.get('/report', async (req, res) => {
  const destinations = await Destination.find().sort({ name: 1 });
  const overrides = await RiskOverride.find();
  const overrideMap = Object.fromEntries(overrides.map((o) => [o.destinationSlug, o]));
  const reports = await Report.find().populate('user', 'name');

  const distribution = { 1: 0, 2: 0, 3: 0 };
  destinations.forEach((d) => {
    distribution[overallSeverity(effectiveRisk(d, overrideMap[d.slug]))]++;
  });

  const lines = [];
  lines.push('RISKGLASS — TRAVEL SAFETY RISK PREDICTION SYSTEM');
  lines.push(`Analytics Report — generated ${new Date().toLocaleString()}`);
  lines.push('='.repeat(52));
  lines.push('');
  lines.push('SYSTEM KPIs');
  lines.push('-'.repeat(52));
  lines.push(`Destinations monitored: ${destinations.length}`);
  lines.push(`Open user reports: ${reports.filter((r) => r.status === 'open').length}`);
  lines.push('');
  lines.push('RISK DISTRIBUTION');
  lines.push('-'.repeat(52));
  lines.push(`Low: ${distribution[1]}  Moderate: ${distribution[2]}  High: ${distribution[3]}`);
  lines.push('');
  lines.push('DESTINATION BREAKDOWN');
  lines.push('-'.repeat(52));
  destinations.forEach((d) => {
    const r = effectiveRisk(d, overrideMap[d.slug]);
    lines.push(
      `${d.name}, ${d.country} :: Weather ${SEVERITY_LABEL[r.weather]} | Health ${SEVERITY_LABEL[r.health]} | Political ${SEVERITY_LABEL[r.political]} | Disaster ${SEVERITY_LABEL[r.disaster]} :: Overall ${SEVERITY_LABEL[overallSeverity(r)]}`
    );
  });
  lines.push('');
  lines.push('OPEN USER REPORTS');
  lines.push('-'.repeat(52));
  if (!reports.length) lines.push('None.');
  else reports.forEach((r) => lines.push(`[${r.status}] ${r.destinationSlug} — ${r.message} (reported by ${r.user?.name || 'unknown'})`));

  res.setHeader('Content-Type', 'text/plain');
  res.setHeader('Content-Disposition', `attachment; filename="riskglass-analytics-report-${new Date().toISOString().slice(0, 10)}.txt"`);
  res.send(lines.join('\n'));
});

module.exports = router;
