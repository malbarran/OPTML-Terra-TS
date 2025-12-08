const express = require('express');
const axios = require('axios');

const router = express.Router();

/**
 * GET /api/auth/connect-link?userId=some-id
 * Creates a Terra widget session and returns the connect URL.
 */
router.get('/connect-link', async (req, res) => {
  const { userId } = req.query;

  if (!userId) {
    return res.status(400).json({ error: 'Missing userId' });
  }

  try {
    const response = await axios.post(
      'https://api.tryterra.co/v2/auth/generateWidgetSession',
      {
        reference_id: userId,
        // you can filter providers later if you want
        language: 'en',
        auth_success_redirect_url: process.env.TERRA_SUCCESS_URL,
        auth_failure_redirect_url: process.env.TERRA_FAILURE_URL
      },
      {
        headers: {
          'x-api-key': process.env.TERRA_API_KEY,
          'dev-id': process.env.TERRA_DEV_ID,
          'Content-Type': 'application/json'
        }
      }
    );

    const connectUrl = response.data?.url;

    if (!connectUrl) {
      console.error('No widget URL in Terra response:', response.data);
      return res
        .status(500)
        .json({ error: 'No widget URL returned from Terra' });
    }

    return res.json({ userId, connectUrl });
  } catch (err) {
    console.error(
      'Error getting Terra connect link:',
      err.response?.data || err.message
    );
    return res.status(500).json({ error: 'Failed to create connect link' });
  }
});

module.exports = router;
