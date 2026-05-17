const { createClient } = require('redis');

const redisClient = createClient({
  url: process.env.REDIS_URL || 'redis://localhost:6379',
});

redisClient.on('connect', () => {
  console.log('[OK] Redis connected');
});

redisClient.on('error', (err) => {
  console.error('[ERROR] Redis error:', err.message);
});

// Connect immediately on import
(async () => {
  try {
    await redisClient.connect();
  } catch (err) {
    console.error('[ERROR] Redis initial connection failed:', err.message);
  }
})();

module.exports = redisClient;
