import Redis from 'ioredis';
import { env } from './env';
import logger from '../utils/logger';

let redisClient: Redis | null = null;

export const getRedisClient = (): Redis | null => {
  if (redisClient) {
    return redisClient;
  }

  try {
    redisClient = new Redis({
      host: env.redis.host,
      port: env.redis.port,
      password: env.redis.password,
      retryStrategy: (times) => {
        const delay = Math.min(times * 50, 2000);
        return delay;
      },
    });

    redisClient.on('connect', () => {
      logger.info('Redis connected');
    });

    redisClient.on('error', (error) => {
      logger.error(`Redis error: ${error}`);
    });

    return redisClient;
  } catch (error) {
    logger.error(`Failed to connect to Redis: ${error}`);
    return null;
  }
};

export const cacheService = {
  async get(key: string): Promise<string | null> {
    const client = getRedisClient();
    if (!client) return null;

    try {
      return await client.get(key);
    } catch (error) {
      logger.error(`Redis get error: ${error}`);
      return null;
    }
  },

  async set(key: string, value: string, expirySeconds?: number): Promise<void> {
    const client = getRedisClient();
    if (!client) return;

    try {
      if (expirySeconds) {
        await client.setex(key, expirySeconds, value);
      } else {
        await client.set(key, value);
      }
    } catch (error) {
      logger.error(`Redis set error: ${error}`);
    }
  },

  async delete(key: string): Promise<void> {
    const client = getRedisClient();
    if (!client) return;

    try {
      await client.del(key);
    } catch (error) {
      logger.error(`Redis delete error: ${error}`);
    }
  },
};

