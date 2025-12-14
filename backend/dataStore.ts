import { Reading, UserMapping } from './types';

interface DataStore {
  [userId: string]: Reading[];
}

interface UserMappingStore {
  [userId: string]: UserMapping;
}

const store: DataStore = {};
const userMappings: UserMappingStore = {};

/**
 * Save one reading for a user
 */
export function addReading(userId: string, reading: Reading): void {
  if (!store[userId]) {
    store[userId] = [];
  }

  // newest first
  store[userId].unshift(reading);

  // cap history per user
  if (store[userId].length > 200) {
    store[userId].length = 200;
  }
}

/**
 * Get latest readings for a user
 */
export function getLatestReadings(userId: string, limit: number = 20): Reading[] {
  if (!store[userId]) return [];
  return store[userId].slice(0, limit);
}

/**
 * Save user mapping between our user ID and Terra user ID
 */
export function saveUserMapping(mapping: UserMapping): void {
  userMappings[mapping.user_id] = mapping;
  // Also create reverse mapping for webhook lookups
  userMappings[mapping.terra_user_id] = mapping;
}

/**
 * Get user mapping by user ID or Terra user ID
 */
export function getUserMapping(userId: string): UserMapping | undefined {
  return userMappings[userId];
}

/**
 * Get all user mappings
 */
export function getAllUserMappings(): UserMapping[] {
  return Object.values(userMappings).filter((mapping, index, array) => 
    array.findIndex(m => m.user_id === mapping.user_id) === index
  );
}

/**
 * Get readings within a date range for a user
 */
export function getReadingsInRange(userId: string, startDate: string, endDate: string): Reading[] {
  const readings = store[userId] || [];
  const start = new Date(startDate);
  const end = new Date(endDate);
  
  return readings.filter(reading => {
    const readingDate = new Date(reading.date || reading.timestamp);
    return readingDate >= start && readingDate <= end;
  });
}
