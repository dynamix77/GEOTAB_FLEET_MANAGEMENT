const fs = require('fs');

const content = `/**
 * Authentication Routes
 * Week 8 Implementation
 *
 * Secure authentication endpoints:
 * - POST /api/auth/register - User registration
 * - POST /api/auth/login - User login
 * - POST /api/auth/refresh - Refresh access token
 * - POST /api/auth/logout - User logout
 * - GET /api/auth/me - Get current user
 * - POST /api/auth/change-password - Change password
 */

const express = require('express');
const Joi = require('joi');
const authService = require('../services/authService');
const { verifyToken, generateToken, generateRefreshToken, verifyRefreshToken } = require('../middleware/auth');
const { authLimiter, registerLimiter } = require('../middleware/security');
const logger = require('../utils/logger');
const { User } = require('../models');

const router = express.Router();

// Validation schemas
const registerSchema = Joi.object({
  email: Joi.string().email().required().messages({
    'string.email': 'Please provide a valid email address',
    'any.required': 'Email is required'
  }),
  password: Joi.string().min(12).required().messages({
    'string.min': 'Password must be at least 12 characters',
    'any.required': 'Password is required'
  }),
  name: Joi.string().min(2).max(100).required().messages({
    'string.min': 'Name must be at least 2 characters',
    'string.max': 'Name cannot exceed 100 characters',
    'any.required': 'Name is required'
  }),
  role: Joi.string().valid('user', 'mechanic', 'driver').optional()
});

const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required()
});

const changePasswordSchema = Joi.object({
  currentPassword: Joi.string().required(),
  newPassword: Joi.string().min(12).required()
});

/**
 * POST /api/auth/register
 * Register a new user
 */
router.post('/register', registerLimiter, async (req, res) => {
  try {
    // Validate input
    const { error, value } = registerSchema.validate(req.body, { abortEarly: false });
    if (error) {
      const messages = error.details.map(d => d.message);
      return res.status(400).json({
        error: 'Validation Error',
        messages
      });
    }

    // Register user
    const user = await authService.registerUser(value);

    // Generate tokens
    const tokenPayload = { id: user.id, email: user.email, role: user.role };
    const accessToken = generateToken(tokenPayload);
    const refreshToken = generateRefreshToken({ id: user.id });

    // Set secure cookies
    res.cookie('accessToken', accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 15 * 60 * 1000 // 15 minutes
    });

    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
    });

    logger.authSuccess(user.email, req.ip);

    res.status(201).json({
      user,
      accessToken,
      refreshToken
    });
  } catch (error) {
    logger.error('Registration error:', { error: error.message, email: req.body.email });

    if (error.message.includes('already exists')) {
      return res.status(409).json({
        error: 'Conflict',
        message: error.message
      });
    }

    res.status(400).json({
      error: 'Registration Failed',
      message: error.message
    });
  }
});

/**
 * POST /api/auth/login
 * Authenticate user and return tokens
 */
router.post('/login', authLimiter, async (req, res) => {
  try {
    // Validate input
    const { error, value } = loginSchema.validate(req.body);
    if (error) {
      return res.status(400).json({
        error: 'Validation Error',
        message: 'Email and password are required'
      });
    }

    const { email, password } = value;

    // Attempt login
    const result = await authService.loginUser(email, password);

    // Set secure cookies
    res.cookie('accessToken', result.accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 15 * 60 * 1000 // 15 minutes
    });

    res.cookie('refreshToken', result.refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
    });

    logger.authSuccess(email, req.ip);

    res.json(result);
  } catch (error) {
    logger.authFailure(req.body.email, req.ip, error.message);

    res.status(401).json({
      error: 'Authentication Failed',
      message: 'Invalid email or password'
    });
  }
});

/**
 * POST /api/auth/refresh
 * Refresh access token using refresh token
 */
router.post('/refresh', async (req, res) => {
  try {
    const refreshToken = req.cookies.refreshToken || req.body.refreshToken;

    if (!refreshToken) {
      return res.status(401).json({
        error: 'Unauthorized',
        message: 'Refresh token required'
      });
    }

    const result = await authService.refreshAccessToken(refreshToken);

    // Set new access token cookie
    res.cookie('accessToken', result.accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 15 * 60 * 1000
    });

    res.json(result);
  } catch (error) {
    logger.warn('Token refresh failed', { error: error.message, ip: req.ip });

    res.status(401).json({
      error: 'Token Refresh Failed',
      message: error.message
    });
  }
});

/**
 * POST /api/auth/logout
 * Logout user and clear tokens
 */
router.post('/logout', (req, res) => {
  // Clear cookies
  res.clearCookie('accessToken');
  res.clearCookie('refreshToken');

  logger.info('User logged out', { ip: req.ip });

  res.json({
    success: true,
    message: 'Logged out successfully'
  });
});

/**
 * GET /api/auth/me
 * Get current authenticated user
 */
router.get('/me', verifyToken, async (req, res) => {
  try {
    const user = await authService.getUserById(req.userId);

    res.json({
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      isEmailVerified: user.isEmailVerified,
      lastLogin: user.lastLogin,
      createdAt: user.createdAt
    });
  } catch (error) {
    res.status(404).json({
      error: 'Not Found',
      message: 'User not found'
    });
  }
});

/**
 * POST /api/auth/change-password
 * Change user password
 */
router.post('/change-password', verifyToken, async (req, res) => {
  try {
    const { error, value } = changePasswordSchema.validate(req.body);
    if (error) {
      return res.status(400).json({
        error: 'Validation Error',
        message: error.details[0].message
      });
    }

    await authService.changePassword(
      req.userId,
      value.currentPassword,
      value.newPassword
    );

    logger.info('Password changed', { userId: req.userId });

    res.json({
      success: true,
      message: 'Password changed successfully'
    });
  } catch (error) {
    logger.warn('Password change failed', { userId: req.userId, error: error.message });

    res.status(400).json({
      error: 'Password Change Failed',
      message: error.message
    });
  }
});

/**
 * POST /api/auth/seed
 * Seed default admin user (development only)
 */
router.post('/seed', async (req, res) => {
  if (process.env.NODE_ENV === 'production') {
    return res.status(403).json({
      error: 'Forbidden',
      message: 'Seeding is disabled in production'
    });
  }

  try {
    // Check if admin already exists
    const existingAdmin = await User.findOne({ where: { email: 'admin@foxfuel.com' } });

    if (existingAdmin) {
      return res.json({
        message: 'Admin user already exists',
        email: 'admin@foxfuel.com'
      });
    }

    // Create admin user
    const admin = await authService.registerUser({
      email: 'admin@foxfuel.com',
      password: 'Admin123!@#$',
      name: 'Fox Fuel Admin',
      role: 'admin'
    });

    res.json({
      message: 'Admin user created',
      user: admin
    });
  } catch (error) {
    res.status(500).json({
      error: 'Seed Failed',
      message: error.message
    });
  }
});

module.exports = router;
`;

fs.writeFileSync('C:/FoxFuel/fox-fuel-app/backend/routes/auth.js', content);
console.log('Auth routes updated successfully');
