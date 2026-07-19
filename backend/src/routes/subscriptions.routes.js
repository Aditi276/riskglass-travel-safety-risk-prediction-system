const express = require('express');
const Subscription = require('../models/Subscription');
const Destination = require('../models/Destination');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();
router.use(requireAuth);

router.get('/', async (req, res) => {
  const subs = await Subscription.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.json({ subscriptions: subs });
});

// Subscribe (idempotent) — POST /api/subscriptions { destinationSlug }
router.post('/', async (req, res) => {
  const { destinationSlug } = req.body;
  const destination = await Destination.findOne({ slug: destinationSlug });
  if (!destination) return res.status(400).json({ error: 'Unknown destination.' });

  const existing = await Subscription.findOne({ user: req.user._id, destinationSlug });
  if (existing) return res.json({ subscription: existing, created: false });

  const sub = await Subscription.create({ user: req.user._id, destinationSlug });
  res.status(201).json({ subscription: sub, created: true });
});

router.patch('/:id', async (req, res) => {
  const { email, inapp, reminderDays } = req.body;
  const sub = await Subscription.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id },
    { $set: { ...(email !== undefined && { email }), ...(inapp !== undefined && { inapp }), ...(reminderDays !== undefined && { reminderDays }) } },
    { new: true }
  );
  if (!sub) return res.status(404).json({ error: 'Subscription not found.' });
  res.json({ subscription: sub });
});

router.delete('/:id', async (req, res) => {
  const sub = await Subscription.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!sub) return res.status(404).json({ error: 'Subscription not found.' });
  res.json({ deleted: true });
});

module.exports = router;
