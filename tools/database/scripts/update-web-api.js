const fs = require('fs');

const content = `/**
 * API Service
 * Week 8 Implementation
 *
 * Axios instance with:
 * - Auto token attachment
 * - Token refresh on 401
 * - Error handling
 */

import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true, // Send cookies with requests
});

// Request interceptor - attach token
api.interceptors.request.use(
  config => {
    const token = localStorage.getItem('accessToken');
    if (token) {
      config.headers.Authorization = \`Bearer \${token}\`;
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

// Response interceptor - handle token refresh
api.interceptors.response.use(
  response => response,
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
              originalRequest.headers.Authorization = \`Bearer \${token}\`;
              resolve(api(originalRequest));
            });
          });
        }

        originalRequest._retry = true;
        isRefreshing = true;

        try {
          const refreshToken = localStorage.getItem('refreshToken');
          const response = await axios.post(\`\${API_BASE_URL}/auth/refresh\`, {
            refreshToken
          });

          const { accessToken } = response.data;
          localStorage.setItem('accessToken', accessToken);

          // Update auth header
          api.defaults.headers.common['Authorization'] = \`Bearer \${accessToken}\`;
          originalRequest.headers.Authorization = \`Bearer \${accessToken}\`;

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

export default api;
`;

fs.writeFileSync('C:/FoxFuel/fox-fuel-app/web/src/services/api.js', content);
console.log('Web API service updated successfully');
