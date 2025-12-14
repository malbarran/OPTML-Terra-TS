import express, { Request, Response } from 'express';
import { TerraClient } from 'terra-api';
import { saveUserMapping } from '../dataStore';

const router = express.Router();

const terraClient = new TerraClient({
  apiKey: process.env.TERRA_API_KEY!,
  devId: process.env.TERRA_DEV_ID!,
});

/**
 * GET /api/auth/connect-link?userId=some-id
 */
router.get('/connect-link', async (req: Request, res: Response) => {
  const { userId } = req.query;

  if (!userId || typeof userId !== 'string') {
    return res.status(400).json({ error: 'Missing or invalid userId' });
  }

  try {
    const response = await terraClient.authentication.generatewidgetsession({
      reference_id: userId,
      language: 'en',
      auth_success_redirect_url: process.env.TERRA_SUCCESS_URL || 'http://3.9.23.74:3000/success',
      auth_failure_redirect_url: process.env.TERRA_FAILURE_URL || 'http://3.9.23.74:3000/error',
    });

    const connectUrl = response.url;

    if (!connectUrl) {
      console.error('No widget URL in Terra response:', response);
      return res
        .status(500)
        .json({ error: 'No widget URL returned from Terra' });
    }

    return res.json({ userId, connectUrl });
  } catch (err: any) {
    console.error(
      'Error getting Terra connect link:',
      err.response?.data || err.message || err
    );
    return res.status(500).json({ error: 'Failed to create connect link' });
  }
});

/**
 * POST /api/auth/deconnect
 * Deconnect a user from Terra
 */
router.post('/deconnect', async (req: Request, res: Response) => {
  const { userId } = req.body;

  if (!userId || typeof userId !== 'string') {
    return res.status(400).json({ error: 'Missing or invalid userId' });
  }

  try {
    const response = await terraClient.authentication.deauthenticateuser({
      user_id: userId,
    });

    return res.json({ success: true, message: 'User disconnected successfully' });
  } catch (err: any) {
    console.error(
      'Error disconnecting user:',
      err.response?.data || err.message || err
    );
    return res.status(500).json({ error: 'Failed to disconnect user' });
  }
});

export default router;
