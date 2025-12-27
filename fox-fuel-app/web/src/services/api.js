/**
 * API Service
 * Week 9 Implementation
 *
 * Axios instance with:
 * - Auto token attachment
 * - Token refresh on 401
 * - Request caching for GET requests
 * - Request deduplication
 * - Error handling
 */

import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

// In-flight request tracking for deduplication
const pendingRequests = new Map();

// Simple client-side cache for GET requests
const responseCache = new Map();
const CACHE_TTL = 30000; // 30 seconds

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true, // Send cookies with requests
});

// Request interceptor - attach token and handle deduplication
api.interceptors.request.use(
  config => {
    const token = localStorage.getItem('accessToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    // For GET requests, check cache and deduplicate
    if (config.method === 'get') {
      const cacheKey = `${config.url}${JSON.stringify(config.params || {})}`;

      // Check cache first
      const cached = responseCache.get(cacheKey);
      if (cached && Date.now() < cached.expiry) {
        // Return cached response via adapter override
        config.adapter = () => {
          return Promise.resolve({
            data: cached.data,
            status: 200,
            statusText: 'OK (cached)',
            headers: { 'x-cache': 'HIT' },
            config
          });
        };
        return config;
      }

      // Check for in-flight request
      if (pendingRequests.has(cacheKey)) {
        // Return the existing promise
        const pendingPromise = pendingRequests.get(cacheKey);
        config.adapter = () => pendingPromise;
        return config;
      }
    }

    return config;
  },
  error => {
    return Promise.reject(error);
  }
);

// Flag to prevent multiple refresh attempts
let isRefreshing = false;
let refreshSubscribers = [];

// Subscribe to token refresh
const subscribeTokenRefresh = (callback) => {
  refreshSubscribers.push(callback);
};

// Notify all subscribers with new token
const onTokenRefreshed = (token) => {
  refreshSubscribers.forEach(callback => callback(token));
  refreshSubscribers = [];
};

// Response interceptor - handle caching and token refresh
api.interceptors.response.use(
  response => {
    // Cache successful GET responses
    if (response.config.method === 'get' && response.status === 200) {
      const cacheKey = `${response.config.url}${JSON.stringify(response.config.params || {})}`;
      responseCache.set(cacheKey, {
        data: response.data,
        expiry: Date.now() + CACHE_TTL
      });
      pendingRequests.delete(cacheKey);
    }
    return response;
  },
  async error => {
    const originalRequest = error.config;

    // If error is 401 and we haven't tried refresh yet
    if (error.response?.status === 401 && !originalRequest._retry) {
      // If token is expired (not invalid)
      if (error.response?.data?.error === 'TokenExpired') {
        if (isRefreshing) {
          // Wait for the refresh to complete
          return new Promise(resolve => {
            subscribeTokenRefresh(token => {
              originalRequest.headers.Authorization = `Bearer ${token}`;
              resolve(api(originalRequest));
            });
          });
        }

        originalRequest._retry = true;
        isRefreshing = true;

        try {
          const refreshToken = localStorage.getItem('refreshToken');
          const response = await axios.post(`${API_BASE_URL}/auth/refresh`, {
            refreshToken
          });

          const { accessToken } = response.data;
          localStorage.setItem('accessToken', accessToken);

          // Update auth header
          api.defaults.headers.common['Authorization'] = `Bearer ${accessToken}`;
          originalRequest.headers.Authorization = `Bearer ${accessToken}`;

          // Notify waiting requests
          onTokenRefreshed(accessToken);
          isRefreshing = false;

          return api(originalRequest);
        } catch (refreshError) {
          isRefreshing = false;

          // Refresh failed, clear auth and redirect to login
          localStorage.removeItem('accessToken');
          localStorage.removeItem('refreshToken');
          localStorage.removeItem('user');

          // Dispatch custom event for app to handle
          window.dispatchEvent(new CustomEvent('auth:logout'));

          return Promise.reject(refreshError);
        }
      }
    }

    // Log other errors
    console.error('API Error:', {
      url: error.config?.url,
      status: error.response?.status,
      message: error.response?.data?.message || error.message
    });

    return Promise.reject(error);
  }
);

// Utility to invalidate cache for specific patterns
export const invalidateCache = (urlPattern) => {
  const regex = new RegExp(urlPattern);
  for (const key of responseCache.keys()) {
    if (regex.test(key)) {
      responseCache.delete(key);
    }
  }
};

// Clear all cache
export const clearCache = () => {
  responseCache.clear();
  pendingRequests.clear();
};

export default api;
