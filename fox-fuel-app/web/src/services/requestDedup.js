/**
 * Request Deduplication Service
 * Week 9 Implementation
 *
 * Prevents duplicate API calls by:
 * - Tracking in-flight requests
 * - Sharing response promises
 * - Debouncing rapid requests
 */

class RequestDeduplication {
  constructor() {
    this.pendingRequests = new Map();
    this.cache = new Map();
    this.cacheExpiry = new Map();
  }

  /**
   * Generate a unique key for a request
   */
  generateKey(url, options = {}) {
    const method = options.method || 'GET';
    const body = options.body ? JSON.stringify(options.body) : '';
    return `${method}:${url}:${body}`;
  }

  /**
   * Deduplicated fetch - returns cached/pending promise for identical requests
   */
  async fetch(url, options = {}) {
    const key = this.generateKey(url, options);
    const method = (options.method || 'GET').toUpperCase();

    // Only dedupe GET requests
    if (method !== 'GET') {
      return this.doFetch(url, options);
    }

    // Check in-memory cache first (only for GET)
    const cached = this.getCached(key);
    if (cached !== null) {
      return cached;
    }

    // Check if request is already in-flight
    if (this.pendingRequests.has(key)) {
      return this.pendingRequests.get(key);
    }

    // Make new request and track it
    const promise = this.doFetch(url, options)
      .then(response => {
        // Cache successful GET responses for 30 seconds
        this.setCache(key, response, 30000);
        return response;
      })
      .finally(() => {
        this.pendingRequests.delete(key);
      });

    this.pendingRequests.set(key, promise);
    return promise;
  }

  /**
   * Actual fetch implementation
   */
  async doFetch(url, options) {
    const response = await fetch(url, options);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return response.json();
  }

  /**
   * Get cached response if not expired
   */
  getCached(key) {
    const expiry = this.cacheExpiry.get(key);
    if (expiry && Date.now() < expiry) {
      return this.cache.get(key);
    }
    // Expired - clean up
    this.cache.delete(key);
    this.cacheExpiry.delete(key);
    return null;
  }

  /**
   * Set cache with TTL
   */
  setCache(key, data, ttl) {
    this.cache.set(key, data);
    this.cacheExpiry.set(key, Date.now() + ttl);
  }

  /**
   * Invalidate cache for a URL pattern
   */
  invalidate(urlPattern) {
    const regex = new RegExp(urlPattern);
    for (const key of this.cache.keys()) {
      if (regex.test(key)) {
        this.cache.delete(key);
        this.cacheExpiry.delete(key);
      }
    }
  }

  /**
   * Clear all cache
   */
  clearAll() {
    this.cache.clear();
    this.cacheExpiry.clear();
    this.pendingRequests.clear();
  }
}

// Debounce utility
export function debounce(fn, delay) {
  let timeoutId;
  return function (...args) {
    clearTimeout(timeoutId);
    return new Promise((resolve) => {
      timeoutId = setTimeout(() => {
        resolve(fn.apply(this, args));
      }, delay);
    });
  };
}

// Throttle utility
export function throttle(fn, limit) {
  let inThrottle = false;
  let lastResult;
  return function (...args) {
    if (!inThrottle) {
      lastResult = fn.apply(this, args);
      inThrottle = true;
      setTimeout(() => (inThrottle = false), limit);
    }
    return lastResult;
  };
}

// Export singleton
export const requestDedup = new RequestDeduplication();
export default requestDedup;
