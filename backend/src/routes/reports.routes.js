const express = require('express');
const Report = require('../models/Report');
const { requireAuth, requireAdmin } = require('../middleware/auth');

const router = express.Router();
router.use(requireAuth);

// Any authenticated traveler can submit a report about a destination's briefing.
router.post('/', async (req, res) => {
  const { destinationSlug, message } = req.body;
  if (!destinationSlug || !message) {
    return res.status(400).json({ error: 'destinationSlug and message are required.' });
  }
  const report = await Report.create({ user: req.user._id, destinationSlug, message });
  res.status(201).json({ report });
});

// Admin-only: view and triage all reports.
router.get('/', requireAdmin, async (req, res) => {
  const reports = await Report.find().populate('user', 'name email').sort({ createdAt: -1 });
  res.json({ reports });
});

router.patch('/:id', requireAdmin, async (req, res) => {
  const { status } = req.body;
  const report = await Report.findByIdAndUpdate(req.params.id, { status }, { new: true });
  if (!report) return res.status(404).json({ error: 'Report not found.' });
  res.json({ report });
});

module.exports = router;
