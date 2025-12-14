import { UnifiedMetrics, Reading, TerraWebhookPayload } from '../types';

/**
 * Normalize Terra webhook data to unified metrics format
 */
export function normalizeWebhookData(payload: TerraWebhookPayload): Reading[] {
  const readings: Reading[] = [];
  const baseTimestamp = new Date().toISOString();

  if (!payload.data || !Array.isArray(payload.data)) {
    return readings;
  }

  for (const dataItem of payload.data) {
    const reading: Reading = {
      timestamp: baseTimestamp,
      date: dataItem.metadata?.start_time || dataItem.metadata?.date || baseTimestamp,
      source: payload.user?.provider || 'terra',
      raw: dataItem,
      metrics: {},
      user_id: payload.user?.reference_id,
      terra_user_id: payload.user?.user_id,
    };

    // Normalize different data types
    switch (payload.type) {
      case 'daily':
        reading.metrics = normalizeDailyData(dataItem);
        break;
      case 'activity':
        reading.metrics = normalizeActivityData(dataItem);
        break;
      case 'sleep':
        reading.metrics = normalizeSleepData(dataItem);
        break;
      case 'body':
        reading.metrics = normalizeBodyData(dataItem);
        break;
      case 'athlete':
        reading.metrics = normalizeAthleteData(dataItem);
        break;
      default:
        reading.metrics = normalizeGenericData(dataItem);
    }

    readings.push(reading);
  }

  return readings;
}

function normalizeDailyData(data: any): UnifiedMetrics {
  const distance = data.distance_data || {};
  const calories = data.calories_data || {};
  const heartRate = data.heart_rate_data || {};
  const stress = data.stress_data || {};

  return {
    activity: {
      steps: distance.steps,
      distance: distance.distance_metres,
      calories: calories.total_burned_calories,
      active_minutes: data.active_durations_data?.activity_seconds ? 
        Math.round(data.active_durations_data.activity_seconds / 60) : undefined,
    },
    heart: {
      resting_hr: heartRate.resting_hr,
      avg_hr: heartRate.avg_hr,
      max_hr: heartRate.max_hr,
    },
    body: {
      stress_level: stress.stress_level,
      bmr: calories.BMR_calories,
    }
  };
}

function normalizeActivityData(data: any): UnifiedMetrics {
  const distance = data.distance_data || {};
  const calories = data.calories_data || {};
  const heartRate = data.heart_rate_data || {};

  return {
    activity: {
      steps: distance.steps,
      distance: distance.distance_metres,
      calories: calories.total_burned_calories,
      active_minutes: data.metadata?.duration_seconds ? 
        Math.round(data.metadata.duration_seconds / 60) : undefined,
      mets: data.MET_data?.avg_level,
    },
    heart: {
      avg_hr: heartRate.avg_hr,
      max_hr: heartRate.max_hr,
      heart_rate_zones: heartRate.hr_zones?.map((zone: any, index: number) => ({
        zone: index + 1,
        minutes: Math.round(zone.duration_seconds / 60),
        min_hr: zone.min_hr,
        max_hr: zone.max_hr,
      })),
    },
  };
}

function normalizeSleepData(data: any): UnifiedMetrics {
  const sleep = data.sleep_durations_data || {};
  const heartRate = data.heart_rate_data || {};

  return {
    sleep: {
      total_sleep: sleep.total_sleep_duration_seconds ? 
        Math.round(sleep.total_sleep_duration_seconds / 3600) : undefined,
      deep_sleep: sleep.deep_sleep_duration_seconds ? 
        Math.round(sleep.deep_sleep_duration_seconds / 3600) : undefined,
      rem_sleep: sleep.REM_sleep_duration_seconds ? 
        Math.round(sleep.REM_sleep_duration_seconds / 3600) : undefined,
      light_sleep: sleep.light_sleep_duration_seconds ? 
        Math.round(sleep.light_sleep_duration_seconds / 3600) : undefined,
      efficiency: data.sleep_efficiency,
      start_time: data.metadata?.start_time,
      end_time: data.metadata?.end_time,
    },
    heart: {
      resting_hr: heartRate.resting_hr,
      avg_hr: heartRate.avg_hr,
      hrv_rmssd: heartRate.hrv_rmssd_avg,
      hrv_sdnn: heartRate.hrv_sdnn_avg,
    },
  };
}

function normalizeBodyData(data: any): UnifiedMetrics {
  const measurements = data.measurements_data || {};
  
  return {
    body: {
      weight: measurements.weight_kg,
      body_fat: measurements.body_fat_percentage,
      temperature_deviation: data.temperature_data?.body_temperature_celsius,
    },
  };
}

function normalizeAthleteData(data: any): UnifiedMetrics {
  return {
    // Athlete data typically contains profile information, not metrics
    // Include any health-related metrics if available
  };
}

function normalizeGenericData(data: any): UnifiedMetrics {
  // Fallback for unknown data types
  const metrics: UnifiedMetrics = {};

  // Try to extract common fields
  if (data.distance_data) {
    metrics.activity = {
      steps: data.distance_data.steps,
      distance: data.distance_data.distance_metres,
    };
  }

  if (data.calories_data) {
    if (!metrics.activity) metrics.activity = {};
    metrics.activity.calories = data.calories_data.total_burned_calories;
  }

  if (data.heart_rate_data) {
    metrics.heart = {
      avg_hr: data.heart_rate_data.avg_hr,
      max_hr: data.heart_rate_data.max_hr,
      resting_hr: data.heart_rate_data.resting_hr,
    };
  }

  return metrics;
}

/**
 * Get readiness/recovery score from various providers
 */
export function getReadinessScore(data: any, provider: string): number | undefined {
  switch (provider?.toLowerCase()) {
    case 'oura':
      return data.readiness_data?.readiness_score;
    case 'whoop':
      return data.recovery_data?.recovery_score;
    case 'garmin':
      return data.stress_data?.body_battery;
    case 'fitbit':
      return data.readiness_data?.readiness_score;
    default:
      return data.readiness_data?.readiness_score || 
             data.recovery_data?.recovery_score ||
             data.strain_data?.strain_level;
  }
}