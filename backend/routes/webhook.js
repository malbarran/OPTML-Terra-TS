const express = require('express');
const { addReading } = require('../dataStore');

const router = express.Router();

function handleWebhook(req, res) {
  const payload = req.body;

  // Try to grab a stable user id from Terra payload
  const userId =
    payload.user?.reference_id ||
    payload.user?.user_id ||
    payload.reference_id ||
    'unknown';

  console.log('--- Terra webhook received ---');
  console.log('User ID:', userId);
  console.log('Keys on payload:', Object.keys(payload));

  const reading = {
    timestamp: new Date().toISOString(),
    source: payload.provider || payload.source || 'terra',
    raw: payload, // keep *everything* for now
    metrics: {
      // We’ll refine these once we see more real payloads.
      steps:
        payload.data?.steps ??
        payload.summary?.steps ??
        null,
      calories:
        payload.data?.calories ??
        payload.summary?.calories ??
        null,
      distance:
        payload.data?.distance ??
        payload.summary?.distance ??
        null,
      heart_rate:
        payload.data?.hr ??
        payload.data?.heart_rate ??
        null
    }
  };

  addReading(userId, reading);

  console.log(`Saved reading for user ${userId}`);

  return res.json({ ok: true });
}

// Support BOTH /api/terra and /api/terra/webhook
router.post('/', handleWebhook);
router.post('/webhook', handleWebhook);

module.exports = router;
