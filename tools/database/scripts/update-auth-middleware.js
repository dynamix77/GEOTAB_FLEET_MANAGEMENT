const fs = require('fs');

const content = `/**
 * Authentication Middleware
 * Week 8 Implementation
 *
 * Enhanced JWT authentication with:
 * - Cookie and header token support
 * - Role-based access control
 * - Token refresh handling
 * - Security logging
 */

const jwt = require('jsonwebtoken');
const logger = require('../utils/logger');

const JWT_SECRET = process.env.JWT_SECRET || 'fox-fuel-secret-key-change-in-production';
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'fox-fuel-refresh-secret-change-in-production';

/**
 * Extract token from request
 * Supports both Authorization header and cookies
 */
const extractToken = (req) => {
  // Check Authorization header first
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.split(' ')[1];
  }

  // Check cookies
  if (req.cookies && req.cookies.accessToken) {
    return req.cookies.accessToken;
  }

  return null;
};

/**
 * Verify JWT token - required for protected routes
 */
const verifyToken = (req, res, next) => {
  const token = extractToken(req);

  if (!token) {
    logger.accessDenied('anonymous', req.path, req.ip);
    return res.status(401).json({
      error: 'Unauthorized',
      message: 'Access token required'
    });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    req.userId = decoded.id;
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      logger.warn('Token expired', { path: req.path, ip: req.ip });
      return res.status(401).json({
        error: 'TokenExpired',
        message: 'Access token has expired. Please refresh your token.'
      });
    }

    if (error.name === 'JsonWebTokenError') {
      logger.authFailure('unknown', req.ip, 'Invalid token');
      return res.status(401).json({
        error: 'InvalidToken',
        message: 'Invalid access token'
      });
    }

    logger.error('Token verification error', { error: error.message });
    return res.status(401).json({
      error: 'Unauthorized',
      message: 'Token verification failed'
    });
  }
};

/**
 * Authenticate token - alias for verifyToken
 */
const authenticateToken = verifyToken;

/**
 * Optional auth - doesn't fail if no token, but attaches user if valid
 */
const optionalAuth = (req, res, next) => {
  const token = extractToken(req);

  if (!token) {
    return next();
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    req.userId = decoded.id;
  } catch (error) {
    // Token invalid but we continue anyway
  }

  next();
};

/**
 * Role-based access control
 * @param {...string} allowedRoles - Roles that can access the route
 */
const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      logger.accessDenied('anonymous', req.path, req.ip);
      return res.status(401).json({
        error: 'Unauthorized',
        message: 'Authentication required'
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      logger.accessDenied(req.user.id, req.path, req.ip);
      return res.status(403).json({
        error: 'Forbidden',
        message: 'Insufficient permissions for this action'
      });
    }

    next();
  };
};

/**
 * Check if user is admin
 */
const isAdmin = (req, res, next) => {
  return authorize('admin')(req, res, next);
};

/**
 * Check if user is admin or manager
 */
const isManager = (req, res, next) => {
  return authorize('admin', 'manager')(req, res, next);
};

/**
 * Check if user is mechanic or higher
 */
const isMechanic = (req, res, next) => {
  return authorize('admin', 'manager', 'mechanic')(req, res, next);
};

/**
 * Generate JWT access token
 */
const generateToken = (payload, expiresIn = process.env.JWT_EXPIRE || '15m') => {
  return jwt.sign(payload, JWT_SECRET, { expiresIn });
};

/**
 * Generate JWT refresh token
 */
const generateRefreshToken = (payload) => {
  const expiresIn = process.env.JWT_REFRESH_EXPIRE || '7d';
  return jwt.sign(payload, JWT_REFRESH_SECRET, { expiresIn });
};

/**
 * Verify refresh token
 */
const verifyRefreshToken = (token) => {
  try {
    return jwt.verify(token, JWT_REFRESH_SECRET);
  } catch (error) {
    return null;
  }
};

/**
 * Check resource ownership or admin access
 */
const ownerOrAdmin = (resourceUserIdField = 'userId') => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        error: 'Unauthorized',
        message: 'Authentication required'
      });
    }

    const resourceOwnerId = req.params[resourceUserIdField] || req.body[resourceUserIdField];

    // Admin can access anything
    if (req.user.role === 'admin') {
      return next();
    }

    // Check if user owns the resource
    if (req.user.id === resourceOwnerId) {
      return next();
    }

    logger.accessDenied(req.user.id, req.path, req.ip);
    return res.status(403).json({
      error: 'Forbidden',
      message: 'You can only access your own resources'
    });
  };
};

module.exports = {
  verifyToken,
  authenticateToken,
  optionalAuth,
  authorize,
  isAdmin,
  isManager,
  isMechanic,
  generateToken,
  generateRefreshToken,
  verifyRefreshToken,
  ownerOrAdmin,
  JWT_SECRET,
  JWT_REFRESH_SECRET
};
`;

fs.writeFileSync('C:/FoxFuel/fox-fuel-app/backend/middleware/auth.js', content);
console.log('Auth middleware updated successfully');
