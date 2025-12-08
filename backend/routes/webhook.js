const express = require('express');
const { addReading } = require('../dataStore');

const router = express.Router();

function handleWebhook(req, res) {
  const payload = req.body || {};
  const terraSig = req.header('terra-signature');

  console.log('--- Terra webhook received ---');
  console.log('terra-signature:', terraSig);
  console.log('payload keys:', Object.keys(payload));

  const userId =
    payload.user?.reference_id ||
    payload.user?.user_id ||
    payload.reference_id ||
    'unknown';

  console.log('User ID resolved as:', userId);

  const reading = {
    timestamp: new Date().toISOString(),
    source: payload.user?.provider || payload.provider || 'terra',
    raw: payload,
    metrics: {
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
        null,
    },
  };

  addReading(userId, reading);

  console.log(`Saved reading for user ${userId}`);

  return res.status(200).json({ ok: true });
}

// Support both /api/terra and /api/terra/webhook
router.post('/', handleWebhook);
router.post('/webhook', handleWebhook);

module.exports = router;
