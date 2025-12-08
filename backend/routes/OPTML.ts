const express = require('express');
const { getLatestReadings, addReading } = require('../dataStore');

const router = express.Router();

/**
 * GET /api/readings/:userId/add-fake
 * Adds a fake reading for quick testing.
 */
router.get('/:userId/add-fake', (req, res) => {
  const { userId } = req.params;

  const fakeReading = {
    timestamp: new Date().toISOString(),
    source: 'fake-terra',
    raw: { note: 'fake test reading' },
    metrics: {
      hrv: 95,
      resting_hr: 52,
      steps: 8432,
      calories: 2150,
      sleep_score: 87
    }
  };

  addReading(userId, fakeReading);

  return res.json({
    userId,
    added: true,
    reading: fakeReading
  });
});

/**
 * GET /api/readings/:userId?limit=20
 * Returns latest readings for a user.
 */
router.get('/:userId', (req, res) => {
  const { userId } = req.params;
  const limit = parseInt(req.query.limit, 10) || 20;

  const readings = getLatestReadings(userId, limit);
  return res.json({ userId, readings });
});

module.exports = router;
