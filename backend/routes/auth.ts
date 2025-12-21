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
    const frontendBaseUrl = process.env.FRONTEND_BASE_URL || 'https://optml-mvp.onrender.com';
    const successRedirectUrl =
      process.env.TERRA_SUCCESS_URL || `${frontendBaseUrl}/success`;
    const failureRedirectUrl =
      process.env.TERRA_FAILURE_URL || `${frontendBaseUrl}/error`;
    const response = await terraClient.authentication.generatewidgetsession({
      reference_id: userId,
      language: 'en',
      auth_success_redirect_url: successRedirectUrl,
      auth_failure_redirect_url: failureRedirectUrl,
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

/**
 * GET /api/auth/integrations
 * Get available Terra integrations
 */
router.get('/integrations', async (req: Request, res: Response) => {
  try {
    const response = await terraClient.integrations.fetch();
    
    return res.json({
      success: true,
      integrations: response.providers || response
    });
  } catch (err: any) {
    console.error(
      'Error fetching Terra integrations:',
      err.response?.data || err.message || err
    );
    return res.status(500).json({ error: 'Failed to fetch integrations' });
  }
});

/**
 * GET /api/auth/users
 * Get all connected Terra users
 */
router.get('/users', async (req: Request, res: Response) => {
  try {
    const response = await terraClient.user.getalluserids({
      page: 1,
      per_page: 100
    });
    
    return res.json({
      success: true,
      users: (response as any).data?.results || (response as any).users || []
    });
  } catch (err: any) {
    console.error(
      'Error fetching Terra users:',
      err.response?.data || err.message || err
    );
    return res.status(500).json({ error: 'Failed to fetch users' });
  }
});

/**
 * GET /api/auth/user-info/:terraUserId
 * Get specific user information
 */
router.get('/user-info/:terraUserId', async (req: Request, res: Response) => {
  const { terraUserId } = req.params;

  try {
    const response = await terraClient.user.getinfoforuserid({
      user_id: terraUserId
    });
    
    return res.json({
      success: true,
      user: Array.isArray(response) ? response[0] : response
    });
  } catch (err: any) {
    console.error(
      'Error fetching Terra user info:',
      err.response?.data || err.message || err
    );
    return res.status(500).json({ error: 'Failed to fetch user info' });
  }
});

export default router;


