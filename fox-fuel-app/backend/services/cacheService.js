/**
 * Cache Service
 * Week 9 Implementation
 *
 * Provides caching layer with:
 * - Redis as primary cache (when available)
 * - In-memory fallback for development
 * - Automatic TTL management
 * - Cache invalidation patterns
 */

const Redis = require('ioredis');
const logger = require('../utils/logger');

class CacheService {
  constructor() {
    this.redis = null;
    this.memoryCache = new Map();
    this.memoryTTL = new Map();
    this.isRedisConnected = false;
    this.defaultTTL = 300; // 5 minutes
  }

  /**
   * Connect to Redis with fallback to memory cache
   */
  async connect() {
    // Skip Redis in development if not configured
    if (!process.env.REDIS_URL && process.env.NODE_ENV === 'development') {
      logger.info('Redis not configured, using in-memory cache');
      this.startMemoryCleanup();
      return;
    }

    try {
      this.redis = new Redis(process.env.REDIS_URL || 'redis://localhost:6379', {
        maxRetriesPerRequest: 3,
        retryDelayOnFailover: 100,
        enableReadyCheck: true,
        connectTimeout: 5000,
        lazyConnect: true
      });

      this.redis.on('connect', () => {
        this.isRedisConnected = true;
        logger.info('Redis cache connected');
      });

      this.redis.on('error', (err) => {
        logger.warn(`Redis error: ${err.message}, falling back to memory cache`);
        this.isRedisConnected = false;
      });

      this.redis.on('close', () => {
        this.isRedisConnected = false;
        logger.warn('Redis connection closed');
      });

      await this.redis.connect();
    } catch (error) {
      logger.warn(`Redis connection failed: ${error.message}, using in-memory cache`);
      this.isRedisConnected = false;
      this.startMemoryCleanup();
    }
  }

  /**
   * Start memory cache cleanup interval
   */
  startMemoryCleanup() {
    // Clean expired entries every minute
    setInterval(() => {
      const now = Date.now();
      for (const [key, expiry] of this.memoryTTL.entries()) {
        if (now > expiry) {
          this.memoryCache.delete(key);
          this.memoryTTL.delete(key);
        }
      }
    }, 60000);
  }

  /**
   * Set cache value with TTL
   * @param {string} key - Cache key
   * @param {any} value - Value to cache
   * @param {number} ttl - Time to live in seconds
   */
  async set(key, value, ttl = this.defaultTTL) {
    const serialized = JSON.stringify(value);

    if (this.isRedisConnected && this.redis) {
      try {
        await this.redis.setex(key, ttl, serialized);
        return true;
      } catch (error) {
        logger.warn(`Redis set error: ${error.message}`);
      }
    }

    // Fallback to memory cache
    this.memoryCache.set(key, serialized);
    this.memoryTTL.set(key, Date.now() + (ttl * 1000));
    return true;
  }

  /**
   * Get cached value
   * @param {string} key - Cache key
   * @returns {any} Cached value or null
   */
  async get(key) {
    let data = null;

    if (this.isRedisConnected && this.redis) {
      try {
        data = await this.redis.get(key);
      } catch (error) {
        logger.warn(`Redis get error: ${error.message}`);
      }
    }

    // Fallback to memory cache
    if (!data) {
      const ttl = this.memoryTTL.get(key);
      if (ttl && Date.now() < ttl) {
        data = this.memoryCache.get(key);
      } else {
        // Expired
        this.memoryCache.delete(key);
        this.memoryTTL.delete(key);
      }
    }

    return data ? JSON.parse(data) : null;
  }

  /**
   * Delete cache entry
   * @param {string} key - Cache key
   */
  async delete(key) {
    if (this.isRedisConnected && this.redis) {
      try {
        await this.redis.del(key);
      } catch (error) {
        logger.warn(`Redis delete error: ${error.message}`);
      }
    }

    this.memoryCache.delete(key);
    this.memoryTTL.delete(key);
    return true;
  }

  /**
   * Delete cache entries by pattern
   * @param {string} pattern - Key pattern (e.g., "vehicles:*")
   */
  async deletePattern(pattern) {
    if (this.isRedisConnected && this.redis) {
      try {
        const keys = await this.redis.keys(pattern);
        if (keys.length > 0) {
          await this.redis.del(...keys);
        }
      } catch (error) {
        logger.warn(`Redis delete pattern error: ${error.message}`);
      }
    }

    // Memory cache pattern delete
    const regex = new RegExp('^' + pattern.replace('*', '.*'));
    for (const key of this.memoryCache.keys()) {
      if (regex.test(key)) {
        this.memoryCache.delete(key);
        this.memoryTTL.delete(key);
      }
    }
    return true;
  }

  /**
   * Cache-aside pattern helper
   * @param {string} key - Cache key
   * @param {Function} fetchFn - Function to fetch data if not cached
   * @param {number} ttl - Time to live in seconds
   */
  async getOrSet(key, fetchFn, ttl = this.defaultTTL) {
    const cached = await this.get(key);
    if (cached !== null) {
      return { data: cached, fromCache: true };
    }

    const data = await fetchFn();
    await this.set(key, data, ttl);
    return { data, fromCache: false };
  }

  /**
   * Get cache statistics
   */
  async getStats() {
    const stats = {
      type: this.isRedisConnected ? 'redis' : 'memory',
      memoryEntries: this.memoryCache.size
    };

    if (this.isRedisConnected && this.redis) {
      try {
        const info = await this.redis.info('memory');
        const usedMemory = info.match(/used_memory:(\d+)/);
        stats.redisMemory = usedMemory ? parseInt(usedMemory[1]) : 0;

        const dbSize = await this.redis.dbsize();
        stats.redisKeys = dbSize;
      } catch (error) {
        logger.warn(`Redis stats error: ${error.message}`);
      }
    }

    return stats;
  }

  /**
   * Flush all cache
   */
  async flush() {
    if (this.isRedisConnected && this.redis) {
      try {
        await this.redis.flushdb();
      } catch (error) {
        logger.warn(`Redis flush error: ${error.message}`);
      }
    }

    this.memoryCache.clear();
    this.memoryTTL.clear();
    logger.info('Cache flushed');
    return true;
  }

  /**
   * Close connections
   */
  async close() {
    if (this.redis) {
      await this.redis.quit();
    }
  }
}

// Cache key generators
const CacheKeys = {
  vehicles: () => 'vehicles:list',
  vehicle: (id) => `vehicle:${id}`,
  vehicleDetails: (id) => `vehicle:${id}:details`,
  fleetHealth: () => 'fleet:health',
  dashboardSummary: () => 'dashboard:summary',
  repairs: (status) => `repairs:${status || 'all'}`,
  alerts: (limit) => `alerts:recent:${limit}`,
  notifications: (userId) => `notifications:${userId}`,
  userUnread: (userId) => `notifications:${userId}:unread`,
  predictions: (vehicleId) => `predictions:${vehicleId}`
};

// Export singleton instance
const cacheService = new CacheService();

module.exports = {
  cacheService,
  CacheKeys
};
