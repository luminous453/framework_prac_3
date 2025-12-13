const rateLimit = require('express-rate-limit');
const RedisStore = require('rate-limit-redis').default;
const Redis = require('ioredis');

// Redis client
const redisClient = new Redis({
  host: process.env.REDIS_HOST || 'redis',
  port: process.env.REDIS_PORT || 6379,
  password: process.env.REDIS_PASSWORD || undefined,
  retryStrategy: (times) => {
    if (times > 3) {
      console.error('[Redis] Max retry attempts reached for rate limiter');
      return null; // Fallback to memory store
    }
    return Math.min(times * 100, 2000);
  },
  reconnectOnError: () => true,
});

redisClient.on('error', (err) => {
  console.error('[Redis] Rate limiter error:', err.message);
});

redisClient.on('connect', () => {
  console.log('[Redis] Rate limiter connected');
});

// Rate limiter configuration
const limiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 100, // Limit each IP to 100 requests per windowMs
  standardHeaders: true,
  legacyHeaders: false,
  store: new RedisStore({
    sendCommand: (...args) => redisClient.call(...args),
  }),
  handler: (req, res) => {
    res.status(429).json({
      error: 'Too many requests, please try again later.',
      retryAfter: req.rateLimit.resetTime
    });
  },
  skip: (req) => {
    // Skip rate limiting for internal requests from nginx
    const forwardedFor = req.headers['x-forwarded-for'];
    return !forwardedFor && req.ip === '127.0.0.1';
  }
});

module.exports = limiter;
