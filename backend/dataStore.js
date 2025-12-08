const store = {};

/**
 * Save one reading for a user
 */
function addReading(userId, reading) {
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
function getLatestReadings(userId, limit = 20) {
  if (!store[userId]) return [];
  return store[userId].slice(0, limit);
}

module.exports = {
  addReading,
  getLatestReadings,
};
