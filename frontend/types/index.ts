export interface UnifiedMetrics {
  activity?: {
    steps?: number;
    distance?: number;
    calories?: number;
    active_minutes?: number;
    heart_rate_zones?: HeartRateZone[];
    mets?: number;
  };
  sleep?: {
    total_sleep?: number;
    deep_sleep?: number;
    rem_sleep?: number;
    light_sleep?: number;
    efficiency?: number;
    start_time?: string;
    end_time?: string;
  };
  heart?: {
    hrv_rmssd?: number;
    hrv_sdnn?: number;
    resting_hr?: number;
    avg_hr?: number;
    max_hr?: number;
    heart_rate_zones?: HeartRateZone[];
  };
  readiness?: {
    readiness_score?: number;
    recovery_score?: number;
    strain_score?: number;
    activity_score?: number;
  };
  body?: {
    weight?: number;
    temperature_deviation?: number;
    stress_level?: number;
    body_fat?: number;
    bmr?: number;
  };
}

export interface HeartRateZone {
  zone: number;
  minutes: number;
  min_hr: number;
  max_hr: number;
}

export interface Reading {
  timestamp: string;
  date?: string;
  source: string;
  raw: any;
  metrics: UnifiedMetrics;
  user_id?: string;
  terra_user_id?: string;
}

export interface DayRow {
  date: Date;
  source: string;
  steps: number | null;
  calories: number | null;
  distance: number | null;
  bmrCalories: number | null;
  restingHr: number | null;
  hrv: number | null;
  sleepHours: number | null;
  readinessScore: number | null;
}

export interface ConnectResponse {
  userId: string;
  connectUrl: string;
}

export interface ReadingsResponse {
  userId: string;
  readings: Reading[];
}

export interface APIError {
  error: string;
}