import express, { Request, Response } from 'express';
import crypto from 'crypto';
import { addReading, saveUserMapping, getUserMapping } from '../dataStore';
import { normalizeWebhookData, getReadinessScore } from '../utils/terraDataNormalizer';
import { TerraWebhookPayload, UserMapping } from '../types';

const router = express.Router();

/**
 * Verify Terra webhook signature
 */
function verifyTerraSignature(payload: string, signature: string, secret: string): boolean {
  if (!signature || !secret) {
    return false;
  }

  try {
    const expectedSignature = crypto
      .createHmac('sha256', secret)
      .update(payload, 'utf8')
      .digest('hex');
    
    // Terra sends signature as "sha256=<hash>"
    const providedSignature = signature.replace('sha256=', '');
    
    return crypto.timingSafeEqual(
      Buffer.from(expectedSignature, 'hex'),
      Buffer.from(providedSignature, 'hex')
    );
  } catch (error) {
    console.error('Error verifying signature:', error);
    return false;
  }
}

function handleWebhook(req: Request, res: Response) {
  const payload: TerraWebhookPayload = req.body || {};
  const terraSig = req.header('terra-signature');
  const rawBody = JSON.stringify(req.body);

  console.log('--- Terra webhook received ---');
  console.log('Type:', payload.type);
  console.log('terra-signature:', terraSig);
  console.log('payload keys:', Object.keys(payload));

  // Verify webhook signature if secret is provided
  const webhookSecret = process.env.TERRA_WEBHOOK_SECRET;
  if (webhookSecret && terraSig) {
    if (!verifyTerraSignature(rawBody, terraSig, webhookSecret)) {
      console.error('Invalid webhook signature');
      return res.status(401).json({ error: 'Invalid signature' });
    }
  } else if (webhookSecret) {
    console.warn('Webhook secret configured but no signature provided');
  }

  if (!payload.user) {
    console.error('No user data in webhook payload');
    return res.status(400).json({ error: 'No user data provided' });
  }

  const userId = payload.user.reference_id;
  const terraUserId = payload.user.user_id;
  const provider = payload.user.provider;

  if (!userId) {
    console.error('No reference_id (user ID) in webhook payload');
    return res.status(400).json({ error: 'No reference_id provided' });
  }

  console.log(`Processing ${payload.type} data for user ${userId} from ${provider}`);

  // Save or update user mapping
  const existingMapping = getUserMapping(userId);
  if (!existingMapping) {
    const newMapping: UserMapping = {
      user_id: userId,
      terra_user_id: terraUserId,
      reference_id: userId,
      provider: provider,
      connected_at: new Date().toISOString(),
    };
    saveUserMapping(newMapping);
    console.log(`Saved new user mapping for ${userId}`);
  }

  // Normalize the webhook data
  const readings = normalizeWebhookData(payload);

  // Save each reading
  for (const reading of readings) {
    // Add readiness score if available
    const readinessScore = getReadinessScore(reading.raw, provider);
    if (readinessScore !== undefined) {
      if (!reading.metrics.readiness) {
        reading.metrics.readiness = {};
      }
      reading.metrics.readiness.readiness_score = readinessScore;
    }

    addReading(userId, reading);
    console.log(`Saved ${payload.type} reading for user ${userId}:`, {
      timestamp: reading.timestamp,
      date: reading.date,
      source: reading.source,
      metricsKeys: Object.keys(reading.metrics),
    });
  }

  return res.status(200).json({ 
    ok: true, 
    processed: readings.length,
    type: payload.type,
    userId: userId 
  });
}

/**
 * GET /api/terra/status
 * Simple status check for Terra integration
 */
router.get('/status', (req: Request, res: Response) => {
  return res.json({
    status: 'ok',
    message: 'Terra webhook endpoint ready',
    timestamp: new Date().toISOString(),
    webhook_secret_configured: !!process.env.TERRA_WEBHOOK_SECRET,
    terra_api_configured: !!(process.env.TERRA_API_KEY && process.env.TERRA_DEV_ID)
  });
});

// Support both /api/terra and /api/terra/webhook
router.post('/', handleWebhook);
router.post('/webhook', handleWebhook);

export default router;
