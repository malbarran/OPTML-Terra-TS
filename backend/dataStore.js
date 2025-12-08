// Super simple in-memory data store for MVP
// Later we can swap this to Supabase/Postgres.

const readingsByUser = {}; // { [userId]: [reading, ...] }

function addReading(userId, reading) {
  if (!readingsByUser[userId]) {
    readingsByUser[userId] = [];
  }
  readingsByUser[userId].push(reading);

  // Keep only latest 200 for safety
  if (readingsByUser[userId].length > 200) {
    readingsByUser[userId].shift();
  }
}

function getLatestReadings(userId, limit = 20) {
  const list = readingsByUser[userId] || [];
  return list.slice(-limit).reverse();
}

module.exports = {
  addReading,
  getLatestReadings
};
