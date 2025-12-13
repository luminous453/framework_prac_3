const Redis = require('ioredis');

const redis = new Redis({
  host: process.env.REDIS_HOST || 'redis',
  port: process.env.REDIS_PORT || 6379,
  password: process.env.REDIS_PASSWORD || undefined,
  retryStrategy: (times) => {
    if (times > 3) {
      console.error('[Redis] Max retry attempts reached');
      return null;
    }
    return Math.min(times * 100, 2000);
  },
  reconnectOnError: () => true,
  lazyConnect: false,
});

redis.on('error', (err) => {
  console.error('[Redis] Cache error:', err.message);
});

redis.on('connect', () => {
  console.log('[Redis] Cache connected');
});

/**
 * Get value from cache
 * @param {string} key - Cache key
 * @returns {Promise<any>} - Cached value or null
 */
async function get(key) {
  try {
    const value = await redis.get(key);
    return value ? JSON.parse(value) : null;
  } catch (error) {
    console.error('[Redis] Get error:', error.message);
    return null;
  }
}

/**
 * Set value in cache
 * @param {string} key - Cache key
 * @param {any} value - Value to cache
 * @param {number} ttl - Time to live in seconds (default: 300)
 * @returns {Promise<boolean>} - Success status
 */
async function set(key, value, ttl = 300) {
  try {
    const serialized = JSON.stringify(value);
    await redis.setex(key, ttl, serialized);
    return true;
  } catch (error) {
    console.error('[Redis] Set error:', error.message);
    return false;
  }
}

/**
 * Delete key from cache
 * @param {string} key - Cache key
 * @returns {Promise<boolean>} - Success status
 */
async function del(key) {
  try {
    await redis.del(key);
    return true;
  } catch (error) {
    console.error('[Redis] Delete error:', error.message);
    return false;
  }
}

/**
 * Cache wrapper for async functions
 * @param {string} key - Cache key
 * @param {Function} fn - Async function to execute if cache miss
 * @param {number} ttl - Time to live in seconds
 * @returns {Promise<any>} - Cached or fresh value
 */
async function remember(key, fn, ttl = 300) {
  const cached = await get(key);
  if (cached !== null) {
    return cached;
  }
  
  const fresh = await fn();
  await set(key, fresh, ttl);
  return fresh;
}

module.exports = {
  redis,
  get,
  set,
  del,
  remember
};
