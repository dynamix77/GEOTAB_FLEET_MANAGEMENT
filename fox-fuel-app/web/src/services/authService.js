/**
 * Authentication Service
 * Week 8 Implementation
 *
 * Handles user authentication for web dashboard:
 * - Login/logout
 * - Token management
 * - Token refresh
 * - Protected route checks
 */

import api from './api';

class AuthService {
  constructor() {
    this.tokenKey = 'accessToken';
    this.refreshTokenKey = 'refreshToken';
    this.userKey = 'user';
  }

  /**
   * Login user
   * @param {string} email - User email
   * @param {string} password - User password
   * @returns {Promise<object>} User data and tokens
   */
  async login(email, password) {
    try {
      const response = await api.post('/auth/login', { email, password });
      const { user, accessToken, refreshToken } = response.data;

      // Store tokens and user data
      this.setTokens(accessToken, refreshToken);
      this.setUser(user);

      return { user, accessToken };
    } catch (error) {
      throw error.response?.data?.message || 'Login failed';
    }
  }

  /**
   * Register new user
   * @param {object} userData - Registration data
   * @returns {Promise<object>} Created user data
   */
  async register(email, password, name) {
    try {
      const response = await api.post('/auth/register', { email, password, name });
      const { user, accessToken, refreshToken } = response.data;

      // Store tokens and user data
      this.setTokens(accessToken, refreshToken);
      this.setUser(user);

      return { user, accessToken };
    } catch (error) {
      throw error.response?.data?.message || error.response?.data?.messages?.join('. ') || 'Registration failed';
    }
  }

  /**
   * Logout user
   */
  async logout() {
    try {
      await api.post('/auth/logout');
    } catch (error) {
      // Continue even if server logout fails
      console.error('Logout error:', error);
    } finally {
      this.clearAuth();
    }
  }

  /**
   * Refresh access token
   * @returns {Promise<string>} New access token
   */
  async refreshToken() {
    try {
      const refreshToken = this.getRefreshToken();
      if (!refreshToken) {
        throw new Error('No refresh token available');
      }

      const response = await api.post('/auth/refresh', { refreshToken });
      const { accessToken } = response.data;

      localStorage.setItem(this.tokenKey, accessToken);
      return accessToken;
    } catch (error) {
      // Refresh failed, clear auth
      this.clearAuth();
      throw error;
    }
  }

  /**
   * Get current user from server
   * @returns {Promise<object>} User data
   */
  async getCurrentUser() {
    try {
      const response = await api.get('/auth/me');
      const user = response.data;
      this.setUser(user);
      return user;
    } catch (error) {
      throw error.response?.data?.message || 'Failed to get user';
    }
  }

  /**
   * Change password
   * @param {string} currentPassword - Current password
   * @param {string} newPassword - New password
   * @returns {Promise<boolean>} Success status
   */
  async changePassword(currentPassword, newPassword) {
    try {
      await api.post('/auth/change-password', { currentPassword, newPassword });
      return true;
    } catch (error) {
      throw error.response?.data?.message || 'Password change failed';
    }
  }

  /**
   * Store tokens
   */
  setTokens(accessToken, refreshToken) {
    localStorage.setItem(this.tokenKey, accessToken);
    if (refreshToken) {
      localStorage.setItem(this.refreshTokenKey, refreshToken);
    }
  }

  /**
   * Store user data
   */
  setUser(user) {
    localStorage.setItem(this.userKey, JSON.stringify(user));
  }

  /**
   * Get access token
   */
  getAccessToken() {
    return localStorage.getItem(this.tokenKey);
  }

  /**
   * Get refresh token
   */
  getRefreshToken() {
    return localStorage.getItem(this.refreshTokenKey);
  }

  /**
   * Get stored user data
   */
  getUser() {
    const user = localStorage.getItem(this.userKey);
    return user ? JSON.parse(user) : null;
  }

  /**
   * Check if user is authenticated
   */
  isAuthenticated() {
    return !!this.getAccessToken();
  }

  /**
   * Check if user has specific role
   */
  hasRole(role) {
    const user = this.getUser();
    return user?.role === role;
  }

  /**
   * Check if user has any of the specified roles
   */
  hasAnyRole(roles) {
    const user = this.getUser();
    return user && roles.includes(user.role);
  }

  /**
   * Clear all auth data
   */
  clearAuth() {
    localStorage.removeItem(this.tokenKey);
    localStorage.removeItem(this.refreshTokenKey);
    localStorage.removeItem(this.userKey);
  }
}

export default new AuthService();
