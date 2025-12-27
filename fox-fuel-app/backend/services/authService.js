/**
 * Authentication Service
 * Week 8 Implementation
 *
 * Handles user authentication with:
 * - Bcrypt password hashing
 * - JWT token generation/verification
 * - Refresh token management
 * - User registration/login
 */

const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { User } = require('../models');
const logger = require('../utils/logger');

class AuthService {
  constructor() {
    this.jwtSecret = process.env.JWT_SECRET || 'fox-fuel-jwt-secret-change-in-production';
    this.jwtRefreshSecret = process.env.JWT_REFRESH_SECRET || 'fox-fuel-refresh-secret-change-in-production';
    this.jwtExpire = process.env.JWT_EXPIRE || '15m';
    this.jwtRefreshExpire = process.env.JWT_REFRESH_EXPIRE || '7d';
    this.bcryptRounds = parseInt(process.env.BCRYPT_ROUNDS || 12);
  }

  /**
   * Hash password with bcrypt
   * @param {string} password - Plain text password
   * @returns {Promise<string>} Hashed password
   */
  async hashPassword(password) {
    const salt = await bcrypt.genSalt(this.bcryptRounds);
    return bcrypt.hash(password, salt);
  }

  /**
   * Compare password with hash
   * @param {string} password - Plain text password
   * @param {string} hashedPassword - Bcrypt hash
   * @returns {Promise<boolean>} Match result
   */
  async comparePassword(password, hashedPassword) {
    return bcrypt.compare(password, hashedPassword);
  }

  /**
   * Generate JWT access token
   * @param {object} payload - Token payload (user data)
   * @param {string} expiresIn - Token expiration
   * @returns {string} JWT token
   */
  generateToken(payload, expiresIn = this.jwtExpire) {
    return jwt.sign(payload, this.jwtSecret, { expiresIn });
  }

  /**
   * Generate JWT refresh token
   * @param {object} payload - Token payload
   * @returns {string} Refresh token
   */
  generateRefreshToken(payload) {
    return jwt.sign(payload, this.jwtRefreshSecret, { expiresIn: this.jwtRefreshExpire });
  }

  /**
   * Verify JWT access token
   * @param {string} token - JWT token
   * @returns {object|null} Decoded payload or null
   */
  verifyToken(token) {
    try {
      return jwt.verify(token, this.jwtSecret);
    } catch (error) {
      logger.warn(`Token verification failed: ${error.message}`);
      return null;
    }
  }

  /**
   * Verify JWT refresh token
   * @param {string} token - Refresh token
   * @returns {object|null} Decoded payload or null
   */
  verifyRefreshToken(token) {
    try {
      return jwt.verify(token, this.jwtRefreshSecret);
    } catch (error) {
      logger.warn(`Refresh token verification failed: ${error.message}`);
      return null;
    }
  }

  /**
   * Register new user
   * @param {object} userData - User registration data
   * @returns {Promise<object>} Created user (without password)
   */
  async registerUser(userData) {
    const { email, password, name, role = 'user' } = userData;

    // Check if user exists
    const existingUser = await User.findOne({ where: { email: email.toLowerCase() } });
    if (existingUser) {
      logger.warn(`Registration attempt with existing email: ${email}`);
      throw new Error('User with this email already exists');
    }

    // Validate password strength
    this.validatePasswordStrength(password);

    // Hash password
    const hashedPassword = await this.hashPassword(password);

    // Create user
    const user = await User.create({
      email: email.toLowerCase(),
      password: hashedPassword,
      name,
      role,
      isActive: true,
      isEmailVerified: false
    });

    logger.info(`New user registered: ${email}`);

    return {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      createdAt: user.createdAt
    };
  }

  /**
   * Validate password strength
   * @param {string} password - Password to validate
   * @throws {Error} If password doesn't meet requirements
   */
  validatePasswordStrength(password) {
    const minLength = 12;
    const hasUppercase = /[A-Z]/.test(password);
    const hasLowercase = /[a-z]/.test(password);
    const hasNumber = /[0-9]/.test(password);
    const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(password);

    const errors = [];

    if (password.length < minLength) {
      errors.push(`Password must be at least ${minLength} characters`);
    }
    if (!hasUppercase) {
      errors.push('Password must contain at least one uppercase letter');
    }
    if (!hasLowercase) {
      errors.push('Password must contain at least one lowercase letter');
    }
    if (!hasNumber) {
      errors.push('Password must contain at least one number');
    }
    if (!hasSpecial) {
      errors.push('Password must contain at least one special character');
    }

    if (errors.length > 0) {
      throw new Error(errors.join('. '));
    }
  }

  /**
   * Login user
   * @param {string} email - User email
   * @param {string} password - User password
   * @returns {Promise<object>} User data and tokens
   */
  async loginUser(email, password) {
    // Find user
    const user = await User.findOne({ where: { email: email.toLowerCase() } });
    if (!user) {
      logger.warn(`Login attempt with non-existent email: ${email}`);
      throw new Error('Invalid credentials');
    }

    // Check if user is active
    if (!user.isActive) {
      logger.warn(`Login attempt for deactivated account: ${email}`);
      throw new Error('Account has been deactivated');
    }

    // Check password
    const isPasswordValid = await this.comparePassword(password, user.password);
    if (!isPasswordValid) {
      logger.warn(`Failed login attempt for user: ${email}`);
      throw new Error('Invalid credentials');
    }

    // Update last login
    user.lastLogin = new Date();
    await user.save();

    // Generate tokens
    const tokenPayload = {
      id: user.id,
      email: user.email,
      role: user.role
    };

    const accessToken = this.generateToken(tokenPayload);
    const refreshToken = this.generateRefreshToken({ id: user.id });

    logger.info(`User logged in: ${email}`);

    return {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        lastLogin: user.lastLogin
      },
      accessToken,
      refreshToken
    };
  }

  /**
   * Refresh access token
   * @param {string} refreshToken - Refresh token
   * @returns {Promise<object>} New access token
   */
  async refreshAccessToken(refreshToken) {
    const decoded = this.verifyRefreshToken(refreshToken);
    if (!decoded) {
      throw new Error('Invalid or expired refresh token');
    }

    const user = await User.findByPk(decoded.id);
    if (!user || !user.isActive) {
      throw new Error('User not found or inactive');
    }

    const tokenPayload = {
      id: user.id,
      email: user.email,
      role: user.role
    };

    const accessToken = this.generateToken(tokenPayload);

    logger.info(`Token refreshed for user: ${user.email}`);

    return { accessToken };
  }

  /**
   * Change user password
   * @param {string} userId - User ID
   * @param {string} currentPassword - Current password
   * @param {string} newPassword - New password
   * @returns {Promise<boolean>} Success status
   */
  async changePassword(userId, currentPassword, newPassword) {
    const user = await User.findByPk(userId);
    if (!user) {
      throw new Error('User not found');
    }

    // Verify current password
    const isPasswordValid = await this.comparePassword(currentPassword, user.password);
    if (!isPasswordValid) {
      logger.warn(`Failed password change attempt for user: ${user.email}`);
      throw new Error('Current password is incorrect');
    }

    // Validate new password
    this.validatePasswordStrength(newPassword);

    // Hash and save new password
    user.password = await this.hashPassword(newPassword);
    await user.save();

    logger.info(`Password changed for user: ${user.email}`);

    return true;
  }

  /**
   * Get user by ID
   * @param {string} userId - User ID
   * @returns {Promise<object>} User data (without password)
   */
  async getUserById(userId) {
    const user = await User.findByPk(userId, {
      attributes: { exclude: ['password'] }
    });

    if (!user) {
      throw new Error('User not found');
    }

    return user;
  }

  /**
   * Deactivate user account
   * @param {string} userId - User ID
   * @returns {Promise<boolean>} Success status
   */
  async deactivateUser(userId) {
    const user = await User.findByPk(userId);
    if (!user) {
      throw new Error('User not found');
    }

    user.isActive = false;
    await user.save();

    logger.info(`User deactivated: ${user.email}`);

    return true;
  }
}

module.exports = new AuthService();
