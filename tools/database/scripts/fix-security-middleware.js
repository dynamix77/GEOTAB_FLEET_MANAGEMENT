const fs = require('fs');

const content = `/**
 * Security Middleware
 * Week 8 Implementation
 *
 * Comprehensive security middleware stack including:
 * - Helmet (security headers)
 * - Rate limiting
 * - CORS protection
 * - Input sanitization
 * - Parameter pollution prevention
 */

const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const hpp = require('hpp');

// CORS configuration
const corsOptions = {
  origin: function(origin, callback) {
    const allowedOrigins = (process.env.CORS_ORIGIN || 'http://localhost:5173,http://localhost:3000,http://localhost:8081').split(',');

    // Allow requests with no origin (mobile apps, curl, etc.)
    if (!origin) return callback(null, true);

    if (allowedOrigins.indexOf(origin) !== -1) {
      callback(null, true);
    } else {
      console.warn(\`CORS blocked origin: \${origin}\`);
      callback(null, false);
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  exposedHeaders: ['X-RateLimit-Limit', 'X-RateLimit-Remaining', 'X-RateLimit-Reset'],
  maxAge: 3600
};

// Helmet: comprehensive security headers
const helmetConfig = helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "'unsafe-inline'", "'unsafe-eval'"],
      styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
      imgSrc: ["'self'", 'data:', 'https:', 'blob:'],
      fontSrc: ["'self'", 'data:', 'https://fonts.gstatic.com'],
      connectSrc: ["'self'", 'http://localhost:5000', 'http://localhost:3000', 'https://api.geotab.com', 'https://api.anthropic.com'],
      frameSrc: ["'none'"],
      objectSrc: ["'none'"],
      baseUri: ["'self'"]
    }
  },
  crossOriginEmbedderPolicy: false,
  hsts: {
    maxAge: 31536000,
    includeSubDomains: true,
    preload: true
  },
  frameguard: {
    action: 'deny'
  },
  noSniff: true,
  xssFilter: true,
  referrerPolicy: {
    policy: 'strict-origin-when-cross-origin'
  },
  hidePoweredBy: true
});

// General API rate limiting
const limiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW || 15) * 60 * 1000,
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || 100),
  message: {
    error: 'Too many requests',
    message: 'You have exceeded the rate limit. Please try again later.',
    retryAfter: 'Check X-RateLimit-Reset header'
  },
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => {
    return req.path === '/health';
  },
  validate: { xForwardedForHeader: false }
});

// Stricter rate limit for authentication endpoints
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: {
    error: 'Too many login attempts',
    message: 'Your account has been temporarily locked due to too many failed login attempts. Please try again in 15 minutes.',
    retryAfter: '15 minutes'
  },
  skipSuccessfulRequests: true,
  standardHeaders: true,
  legacyHeaders: false,
  validate: { xForwardedForHeader: false }
});

// Rate limit for registration
const registerLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 3,
  message: {
    error: 'Too many registration attempts',
    message: 'Too many accounts created from this IP. Please try again later.'
  },
  standardHeaders: true,
  legacyHeaders: false,
  validate: { xForwardedForHeader: false }
});

// Rate limit for password reset
const passwordResetLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 3,
  message: {
    error: 'Too many password reset attempts',
    message: 'Please wait before requesting another password reset.'
  },
  standardHeaders: true,
  legacyHeaders: false,
  validate: { xForwardedForHeader: false }
});

// Input sanitization middleware
const sanitizeInput = (req, res, next) => {
  const sanitize = (obj) => {
    if (obj === null || obj === undefined) return obj;

    if (typeof obj === 'string') {
      return obj.replace(/[${}]/g, '');
    }

    if (Array.isArray(obj)) {
      return obj.map(sanitize);
    }

    if (typeof obj === 'object') {
      const sanitized = {};
      for (const key of Object.keys(obj)) {
        if (!key.startsWith('$')) {
          sanitized[key] = sanitize(obj[key]);
        }
      }
      return sanitized;
    }

    return obj;
  };

  if (req.body) {
    req.body = sanitize(req.body);
  }
  if (req.query) {
    req.query = sanitize(req.query);
  }
  if (req.params) {
    req.params = sanitize(req.params);
  }

  next();
};

// Parameter pollution prevention
const parameterPollution = hpp({
  whitelist: [
    'sort',
    'fields',
    'page',
    'limit',
    'filter',
    'status',
    'type'
  ]
});

// Security logging middleware
const securityLogger = (req, res, next) => {
  const startTime = Date.now();

  const logData = {
    timestamp: new Date().toISOString(),
    method: req.method,
    path: req.path,
    ip: req.ip,
    userAgent: req.headers['user-agent'],
    userId: req.userId || 'anonymous'
  };

  res.on('finish', () => {
    logData.statusCode = res.statusCode;
    logData.responseTime = Date.now() - startTime;

    if (res.statusCode === 401 || res.statusCode === 403) {
      console.warn('[SECURITY] Unauthorized access attempt:', JSON.stringify(logData));
    } else if (res.statusCode >= 500) {
      console.error('[ERROR] Server error:', JSON.stringify(logData));
    }
  });

  next();
};

module.exports = {
  corsOptions,
  helmetConfig,
  limiter,
  authLimiter,
  registerLimiter,
  passwordResetLimiter,
  sanitizeInput,
  parameterPollution,
  securityLogger
};
`;

fs.writeFileSync('C:/FoxFuel/fox-fuel-app/backend/middleware/security.js', content);
console.log('Security middleware fixed successfully');
