// Stores request data per user in memory
const store = {};

const WINDOW_MS = 60 * 1000; // 1 minute
const MAX_REQUESTS = 5;

function getUserData(userId) {
  const now = Date.now();

  if (!store[userId]) {
    store[userId] = {
      accepted: 0,
      rejected: 0,
      windowStart: now,
    };
  }

  // Reset window if 1 minute has passed
  if (now - store[userId].windowStart >= WINDOW_MS) {
    store[userId].accepted = 0;
    store[userId].windowStart = now;
  }

  return store[userId];
}

function tryRequest(userId) {
  const user = getUserData(userId);

  if (user.accepted < MAX_REQUESTS) {
    user.accepted++;
    return true; // allowed
  } else {
    user.rejected++;
    return false; // rejected
  }
}

function getStats() {
  return store;
}

module.exports = { tryRequest, getStats };