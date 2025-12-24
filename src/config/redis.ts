import Redis, { RedisOptions } from 'ioredis';

/**
 * Redis Configuration
 * 
 * This file provides Redis client configuration and utilities.
 * Redis is commonly used for caching, session storage, and pub/sub messaging.
 * 
 * TODO: Configure Redis connection based on your needs:
 * - Update REDIS_URL in your .env file
 * - Adjust connection options if needed
 * - Add custom Redis operations as needed
 */

const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379';

const redisOptions: RedisOptions = {
    connectTimeout: 20000,
    showFriendlyErrorStack: true,
    maxRetriesPerRequest: null,
    enableReadyCheck: false,
    retryStrategy: (times: number) => Math.min(times * 50, 20000),
};

/**
 * Create a new Redis client instance
 * Use this function if you need multiple Redis connections
 */
const createRedisClient = (): Redis => {
    return new Redis(redisUrl, redisOptions);
};

// Default Redis client instance
const redisClient = createRedisClient();

redisClient.on('connect', () => {
    const port = redisUrl.split(':').pop()?.split('/')[0] || '6379';
    console.info(`🔗 Redis connected successfully | Port: ${port}`);
}).on('error', error => {
    console.error('Redis error: ', error?.message);
    console.warn('[Redis] Check if Redis is running or update your REDIS_URL env var.');
});

/**
 * Redis Cluster Wrapper
 * 
 * Provides convenient methods for common Redis operations.
 * Extend this class to add custom operations for your application.
 */
class RedisCluster {
    private redis: Redis;

    constructor(redisClient: Redis) {
        this.redis = redisClient;
    }

    /**
     * Get data from Redis by key
     */
    getRedisData = async (id: string): Promise<string | false> => {
        const data = await this.redis.get(id);
        if (data) return data;
        return false;
    }

    /**
     * Set data in Redis with optional expiration
     * @param id - Redis key
     * @param data - Data to store (will be stringified if object)
     * @param ex - Expiration time in seconds (default: 24 hours)
     */
    setRedisData = async (id: string, data: any, ex?: number): Promise<any> => {
        const exp = ex || 60 * 60 * 24; // Default: 24 hours
        const value = typeof data === 'string' ? data : JSON.stringify(data);
        return await this.redis.set(id, value, 'EX', exp);
    }

    /**
     * Set hash field in Redis
     */
    setRedisHash = (hash: string, id: string, data: any): Promise<number> => {
        return this.redis.hset(hash, id, JSON.stringify(data));
    }

    /**
     * Get hash field from Redis
     */
    getRedisHash = (hash: string, id: string): Promise<string | null> => {
        return this.redis.hget(hash, id);
    }

    /**
     * Delete hash field from Redis
     */
    deleteRedisHash = (hash: string, id: string): Promise<number> => {
        return this.redis.hdel(hash, id);
    }

    /**
     * Delete key from Redis
     */
    deleteKeyData = async (key: string): Promise<number> => {
        return await this.redis.del(key);
    }

    /**
     * Clear all data from Redis (use with caution!)
     */
    clearRedisCluster = async (): Promise<'OK'> => {
        return await this.redis.flushall();
    }
}

export const redisCluster = new RedisCluster(redisClient);
export { createRedisClient };
export default redisClient;
export {
    redisUrl as REDIS_URL,
    redisOptions as REDIS_OPTIONS,
    redisClient as REDIS_CLIENT,
    redisCluster as REDIS_CLUSTER,
};

