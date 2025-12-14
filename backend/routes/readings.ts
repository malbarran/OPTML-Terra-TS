import express, { Request, Response } from 'express';
import { TerraClient } from 'terra-api';
import { getLatestReadings, getReadingsInRange, getUserMapping, addReading } from '../dataStore';
import { normalizeWebhookData } from '../utils/terraDataNormalizer';
import { HistoricalDataRequest } from '../types';

const router = express.Router();

const terraClient = new TerraClient({
  apiKey: process.env.TERRA_API_KEY!,
  devId: process.env.TERRA_DEV_ID!,
});

/**
 * GET /api/readings/:userId?limit=20
 * Returns latest readings for a user from local storage
 */
router.get('/:userId', (req: Request, res: Response) => {
  const { userId } = req.params;
  const limit = parseInt(req.query.limit as string, 10) || 20;

  const readings = getLatestReadings(userId, limit);
  res.json({ userId, readings });
});

/**
 * GET /api/readings/:userId/history?start=YYYY-MM-DD&end=YYYY-MM-DD&types=daily,activity,sleep
 * Fetches historical data from Terra API for the specified date range
 */
router.get('/:userId/history', async (req: Request, res: Response) => {
  const { userId } = req.params;
  const { start, end, types } = req.query;

  if (!start || !end) {
    return res.status(400).json({ 
      error: 'Missing required parameters: start and end dates (YYYY-MM-DD format)' 
    });
  }

  if (typeof start !== 'string' || typeof end !== 'string') {
    return res.status(400).json({ 
      error: 'Start and end dates must be strings in YYYY-MM-DD format' 
    });
  }

  try {
    // Get user mapping to find Terra user ID
    const userMapping = getUserMapping(userId);
    if (!userMapping) {
      return res.status(404).json({ 
        error: 'User not found. Make sure the user is connected to Terra first.' 
      });
    }

    // Parse data types to fetch
    const dataTypes = types ? (types as string).split(',') : ['daily'];
    const startTimestamp = Math.floor(new Date(start).getTime() / 1000);
    const endTimestamp = Math.floor(new Date(end).getTime() / 1000);

    const historicalData: any[] = [];

    // Fetch each requested data type
    for (const dataType of dataTypes) {
      try {
        let apiResponse;
        
        switch (dataType.trim().toLowerCase()) {
          case 'daily':
            apiResponse = await terraClient.daily.fetch({
              user_id: userMapping.terra_user_id,
              start_date: startTimestamp,
              end_date: endTimestamp,
              to_webhook: false,
            });
            break;
          
          case 'activity':
            apiResponse = await terraClient.activity.fetch({
              user_id: userMapping.terra_user_id,
              start_date: startTimestamp,
              end_date: endTimestamp,
              to_webhook: false,
            });
            break;
          
          case 'sleep':
            apiResponse = await terraClient.sleep.fetch({
              user_id: userMapping.terra_user_id,
              start_date: startTimestamp,
              end_date: endTimestamp,
              to_webhook: false,
            });
            break;
          
          case 'body':
            apiResponse = await terraClient.body.fetch({
              user_id: userMapping.terra_user_id,
              start_date: startTimestamp,
              end_date: endTimestamp,
              to_webhook: false,
            });
            break;

          case 'nutrition':
            apiResponse = await terraClient.nutrition.fetch({
              user_id: userMapping.terra_user_id,
              start_date: startTimestamp,
              end_date: endTimestamp,
              to_webhook: false,
            });
            break;

          case 'athlete':
            apiResponse = await terraClient.athlete.fetch({
              user_id: userMapping.terra_user_id,
              to_webhook: false,
            });
            break;

          case 'menstruation':
            apiResponse = await terraClient.menstruation.fetch({
              user_id: userMapping.terra_user_id,
              start_date: startTimestamp,
              end_date: endTimestamp,
              to_webhook: false,
            });
            break;

          default:
            console.warn(`Unsupported data type: ${dataType}`);
            continue;
        }

        if (apiResponse && 'data' in apiResponse && apiResponse.data && Array.isArray(apiResponse.data)) {
          // Create a mock webhook payload for normalization
          const mockPayload = {
            type: dataType,
            user: {
              user_id: userMapping.terra_user_id,
              provider: userMapping.provider || 'unknown',
              reference_id: userId,
            },
            data: apiResponse.data,
          };

          const normalizedReadings = normalizeWebhookData(mockPayload);
          historicalData.push(...normalizedReadings);
        }
      } catch (error: any) {
        console.error(`Error fetching ${dataType} data:`, error.message);
        // Continue with other data types even if one fails
      }
    }

    // Sort by date/timestamp, newest first
    historicalData.sort((a, b) => {
      const dateA = new Date(a.date || a.timestamp);
      const dateB = new Date(b.date || b.timestamp);
      return dateB.getTime() - dateA.getTime();
    });

    res.json({
      userId,
      dateRange: { start, end },
      dataTypes,
      readings: historicalData,
      count: historicalData.length,
    });

  } catch (error: any) {
    console.error('Error fetching historical data:', error);
    res.status(500).json({ 
      error: 'Failed to fetch historical data',
      details: error.message 
    });
  }
});

/**
 * GET /api/readings/:userId/local-history?start=YYYY-MM-DD&end=YYYY-MM-DD
 * Returns readings from local storage within the specified date range
 */
router.get('/:userId/local-history', (req: Request, res: Response) => {
  const { userId } = req.params;
  const { start, end } = req.query;

  if (!start || !end) {
    return res.status(400).json({ 
      error: 'Missing required parameters: start and end dates (YYYY-MM-DD format)' 
    });
  }

  try {
    const readings = getReadingsInRange(userId, start as string, end as string);
    
    res.json({
      userId,
      dateRange: { start, end },
      readings,
      count: readings.length,
    });
  } catch (error: any) {
    console.error('Error fetching local historical data:', error);
    res.status(500).json({ 
      error: 'Failed to fetch local historical data',
      details: error.message 
    });
  }
});

/**
 * GET /api/readings/:userId/add-fake
 * Adds a fake reading for quick testing.
 */
router.get('/:userId/add-fake', (req: Request, res: Response) => {
  const { userId } = req.params;

  const fakeReading = {
    timestamp: new Date().toISOString(),
    date: new Date().toISOString().split('T')[0],
    source: 'fake-terra',
    raw: { note: 'fake test reading' },
    metrics: {
      activity: {
        steps: 8432,
        calories: 2150,
        distance: 6500,
      },
      heart: {
        resting_hr: 52,
        hrv_rmssd: 95,
      },
      sleep: {
        total_sleep: 7.5,
        efficiency: 87,
      },
      readiness: {
        readiness_score: 85,
      }
    }
  };

  addReading(userId, fakeReading);

  return res.json({
    userId,
    added: true,
    reading: fakeReading
  });
});

export default router;
