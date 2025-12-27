/**
 * Winston Logger
 * Week 8 Implementation
 *
 * Structured logging with:
 * - Console output for development
 * - File-based logging for production
 * - JSON format for log aggregation
 * - Security event logging
 * - Request/response timing
 */

const winston = require('winston');
const path = require('path');
const fs = require('fs');

// Ensure logs directory exists
const logDir = path.join(__dirname, '..', 'logs');
if (!fs.existsSync(logDir)) {
  fs.mkdirSync(logDir, { recursive: true });
}

// Custom format for console output
const consoleFormat = winston.format.combine(
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  winston.format.colorize(),
  winston.format.printf(({ level, message, timestamp, ...meta }) => {
    let metaStr = '';
    if (Object.keys(meta).length > 0) {
      metaStr = ` ${JSON.stringify(meta)}`;
    }
    return `[${timestamp}] ${level}: ${message}${metaStr}`;
  })
);

// JSON format for file logging
const fileFormat = winston.format.combine(
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  winston.format.errors({ stack: true }),
  winston.format.json()
);

// Create Winston logger
const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  defaultMeta: {
    service: 'fox-fuel-api',
    version: '8.0.0'
  },
  transports: [
    // Error log - only errors
    new winston.transports.File({
      filename: path.join(logDir, 'error.log'),
      level: 'error',
      format: fileFormat,
      maxsize: 5242880, // 5MB
      maxFiles: 5
    }),

    // Combined log - all levels
    new winston.transports.File({
      filename: path.join(logDir, 'combined.log'),
      format: fileFormat,
      maxsize: 5242880, // 5MB
      maxFiles: 10
    }),

    // Security log - auth and security events
    new winston.transports.File({
      filename: path.join(logDir, 'security.log'),
      format: fileFormat,
      maxsize: 5242880, // 5MB
      maxFiles: 10
    }),

    // Console output
    new winston.transports.Console({
      format: consoleFormat
    })
  ]
});

// Add security-specific logging methods
logger.security = (message, meta = {}) => {
  logger.info(message, { ...meta, type: 'security' });
};

logger.authSuccess = (email, ip) => {
  logger.info('Authentication successful', {
    type: 'security',
    event: 'auth_success',
    email,
    ip
  });
};

logger.authFailure = (email, ip, reason) => {
  logger.warn('Authentication failed', {
    type: 'security',
    event: 'auth_failure',
    email,
    ip,
    reason
  });
};

logger.accessDenied = (userId, resource, ip) => {
  logger.warn('Access denied', {
    type: 'security',
    event: 'access_denied',
    userId,
    resource,
    ip
  });
};

logger.rateLimitExceeded = (ip, endpoint) => {
  logger.warn('Rate limit exceeded', {
    type: 'security',
    event: 'rate_limit',
    ip,
    endpoint
  });
};

logger.suspiciousActivity = (message, meta = {}) => {
  logger.warn(`Suspicious activity: ${message}`, {
    type: 'security',
    event: 'suspicious',
    ...meta
  });
};

// Request logging helper
logger.request = (req, res, duration) => {
  const logData = {
    method: req.method,
    path: req.path,
    statusCode: res.statusCode,
    duration: `${duration}ms`,
    ip: req.headers['x-forwarded-for']?.split(',')[0] || req.ip,
    userAgent: req.headers['user-agent'],
    userId: req.userId || 'anonymous'
  };

  if (res.statusCode >= 500) {
    logger.error('Request error', logData);
  } else if (res.statusCode >= 400) {
    logger.warn('Request warning', logData);
  } else {
    logger.info('Request completed', logData);
  }
};

module.exports = logger;
