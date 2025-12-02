import { createClient } from 'redis';
import { logger } from '../utils/logger.js';

let redisClient = null;

export const connectRedis = async () => {
  try {
    const host = process.env.REDIS_HOST || 'localhost';
    const port = process.env.REDIS_PORT || 6379;

    redisClient = createClient({
      socket: {
        host,
        port: parseInt(port),
        reconnectStrategy: (retries) => {
          if (retries > 3) {
            logger.warn('Redis connection failed after multiple attempts. Continuing without Redis...');
            return false; // Stop reconnecting
          }
          return Math.min(retries * 100, 3000);
        },
      },
    });

    redisClient.on('error', (err) => {
      logger.warn('Redis Client Error:', err.message);
      // Don't throw - allow server to continue without Redis
    });

    redisClient.on('connect', () => {
      logger.info('Redis connecting...');
    });

    redisClient.on('ready', () => {
      logger.info('Redis connected and ready');
    });

    await redisClient.connect().catch((err) => {
      logger.warn(`Redis connection failed: ${err.message}. Server will continue without Redis.`);
      logger.warn('Note: Some features (caching, job queue, sessions) will not work without Redis.');
      redisClient = null;
    });
    
    return redisClient;
  } catch (error) {
    logger.warn('Redis connection failed:', error.message);
    logger.warn('Server will continue without Redis. Some features may be limited.');
    redisClient = null;
    return null;
  }
};

export const getRedisClient = () => {
  if (!redisClient) {
    logger.warn('Redis client not available. Returning null.');
    return null;
  }
  return redisClient;
};

export const disconnectRedis = async () => {
  if (redisClient) {
    await redisClient.quit();
    redisClient = null;
    logger.info('Redis disconnected');
  }
};

// Export redisClient for BullMQ
export { redisClient };

