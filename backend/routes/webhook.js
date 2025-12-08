const express = require('express');
const { addReading } = require('../dataStore');

const router = express.Router();

/**
 * POST /api/terra/webhook
 * Terra will call this later. For now we can test it manually.
 */
router.post('/webhook', (req, res) => {
  const payload = req.body;

  console.log('Received webhook payload:', JSON.stringify(payload, null, 2));

  const userId =
    payload.user?.user_id ||
    payload.user_id ||
    payload.reference_id ||
    'unknown';

  const source = payload.user?.provider || payload.provider || 'unknown';

  const reading = {
    timestamp: new Date().toISOString(),
    source,
    raw: payload,
    metrics: {
      hrv: payload.data?.hrv || payload.hrv || null,
      resting_hr: payload.data?.resting_hr || payload.resting_hr || null,
      steps: payload.data?.steps || payload.steps || null,
      calories: payload.data?.calories || payload.calories || null,
      sleep_score: payload.data?.sleep_score || payload.sleep_score || null
    }
  };

  addReading(userId, reading);

  return res.json({ status: 'ok' });
});

module.exports = router;
