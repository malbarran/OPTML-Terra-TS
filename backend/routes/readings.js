const express = require('express');
const { getLatestReadings } = require('../dataStore');

const router = express.Router();

/**
 * GET /api/readings/:userId?limit=20
 */
router.get('/:userId', (req, res) => {
  const { userId } = req.params;
  const limit = parseInt(req.query.limit, 10) || 20;

  const readings = getLatestReadings(userId, limit);
  res.json({ userId, readings });
});

module.exports = router;
