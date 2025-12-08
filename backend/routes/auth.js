const express = require('express');

const router = express.Router();

/**
 * GET /api/auth/connect-link?userId=abc123
 * For now this just returns a fake URL so frontend can work.
 */
router.get('/connect-link', (req, res) => {
  const { userId } = req.query;

  if (!userId) {
    return res.status(400).json({ error: 'Missing userId' });
  }

  const connectUrl = `https://app.tryterra.co/connect?demo_user=${encodeURIComponent(
    userId
  )}`;

  return res.json({
    userId,
    connectUrl,
    note: 'Replace demo URL with real Terra widget link later.'
  });
});

module.exports = router;
