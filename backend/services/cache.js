const redisClient = require('../config/redis');

const CACHE_TTL = 3600; // 1 hour in seconds

/**
 * Get cached tasks for a user.
 * @param {string} userId
 * @returns {Array|null} Parsed tasks array or null on cache miss
 */
const getCache = async (userId) => {
  try {
    if (!redisClient.isOpen) return null;

    const data = await redisClient.get(`tasks:${userId}`);
    return data ? JSON.parse(data) : null;
  } catch (err) {
    console.error('Redis GET error:', err.message);
    return null;
  }
};

/**
 * Set cached tasks for a user with TTL.
 * @param {string} userId
 * @param {Array} tasks
 */
const setCache = async (userId, tasks) => {
  try {
    if (!redisClient.isOpen) return;

    await redisClient.setEx(
      `tasks:${userId}`,
      CACHE_TTL,
      JSON.stringify(tasks)
    );
  } catch (err) {
    console.error('Redis SET error:', err.message);
  }
};

/**
 * Invalidate cached tasks after a write operation.
 * @param {string} userId
 */
const invalidateCache = async (userId) => {
  try {
    if (!redisClient.isOpen) return;

    await redisClient.del(`tasks:${userId}`);
  } catch (err) {
    console.error('Redis DEL error:', err.message);
  }
};

module.exports = { getCache, setCache, invalidateCache };
