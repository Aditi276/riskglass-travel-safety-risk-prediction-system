const express = require('express');
const TravelPlan = require('../models/TravelPlan');
const Destination = require('../models/Destination');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();
router.use(requireAuth);

router.get('/', async (req, res) => {
  const plans = await TravelPlan.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.json({ plans });
});

router.post('/', async (req, res) => {
  const { destinationSlug, startDate, endDate } = req.body;
  const destination = await Destination.findOne({ slug: destinationSlug });
  if (!destination) return res.status(400).json({ error: 'Unknown destination.' });

  const plan = await TravelPlan.create({
    user: req.user._id,
    destinationSlug,
    startDate: startDate || '',
    endDate: endDate || '',
  });
  res.status(201).json({ plan });
});

router.delete('/:id', async (req, res) => {
  const plan = await TravelPlan.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!plan) return res.status(404).json({ error: 'Plan not found.' });
  res.json({ deleted: true });
});

module.exports = router;
