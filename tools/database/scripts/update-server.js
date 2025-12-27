const fs = require('fs');

const content = `/**
 * Fox Fuel Fleet Management System - Backend Server
 *
 * Main entry point for the Express API server
 * Version: 8.0.0 - Week 8 Security Hardening
 */

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const { sequelize } = require('./models');
const errorHandler = require('./middleware/errorHandler');
const logger = require('./utils/logger');

// Security middleware
const {
  corsOptions,
  helmetConfig,
  limiter,
  sanitizeInput,
  parameterPollution,
  securityLogger
} = require('./middleware/security');

// Import routes
const authRoutes = require('./routes/auth');
const vehicleRoutes = require('./routes/vehicles');
const scanRoutes = require('./routes/scans');
const diagnosticRoutes = require('./routes/diagnostics');
const repairRoutes = require('./routes/repairs');
const geotabRoutes = require('./routes/geotab');
const analyticsRoutes = require('./routes/analytics');
const claudeRoutes = require('./routes/claude');
const pairingsRoutes = require('./routes/pairings');
const projectsRoutes = require('./routes/projects');
const notificationRoutes = require('./routes/notifications');
const predictionRoutes = require('./routes/predictions');

// Import jobs
const geotabSyncJob = require('./jobs/geotabSyncJob');
const alertDetectionJob = require('./jobs/alertDetectionJob');

const app = express();
const PORT = process.env.PORT || 3000;

// ===========================================
// SECURITY MIDDLEWARE STACK
// ===========================================

// 1. Security headers (Helmet)
app.use(helmetConfig);

// 2. CORS protection
app.use(cors(corsOptions));

// 3. Cookie parser (for JWT cookies)
app.use(cookieParser());

// 4. Body parsers with size limits
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// 5. Input sanitization
app.use(sanitizeInput);

// 6. Parameter pollution prevention
app.use(parameterPollution);

// 7. Rate limiting (global)
app.use(limiter);

// 8. Security logging
app.use(securityLogger);

// 9. Request timing middleware
app.use((req, res, next) => {
  req.startTime = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - req.startTime;
    logger.request(req, res, duration);
  });
  next();
});

// ===========================================
// PUBLIC ROUTES (No Auth Required)
// ===========================================

// Health check endpoint
app.get('/health', (req, res) => {
  const geotabStatus = geotabSyncJob.getStatus();
  const alertStatus = alertDetectionJob.getStatus();
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    version: '8.0.0',
    features: [
      'fleet-management',
      'claude-ai-diagnosis',
      'tractor-trailer-pairings',
      'capital-projects',
      'real-time-geotab-sync',
      'push-notifications',
      'alert-system',
      'ml-predictive-maintenance',
      'security-hardening'
    ],
    security: {
      helmet: true,
      rateLimiting: true,
      cors: true,
      authentication: true,
      encryption: true
    },
    geotabSync: {
      isRunning: geotabStatus.isRunning,
      lastRun: geotabStatus.lastRun,
      isScheduled: geotabStatus.isScheduled
    },
    alertDetection: {
      isRunning: alertStatus.isRunning,
      lastRun: alertStatus.lastRun,
      intervalMinutes: alertStatus.intervalMinutes
    }
  });
});

// Authentication routes (no auth required)
app.use('/api/auth', authRoutes);

// ===========================================
// API ROUTES
// Note: Individual routes handle their own auth
// ===========================================

app.use('/api/vehicles', vehicleRoutes);
app.use('/api/scans', scanRoutes);
app.use('/api/diagnostics', diagnosticRoutes);
app.use('/api/repairs', repairRoutes);
app.use('/api/geotab', geotabRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/claude', claudeRoutes);
app.use('/api/pairings', pairingsRoutes);
app.use('/api/projects', projectsRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/predictions', predictionRoutes);

// ===========================================
// ERROR HANDLING
// ===========================================

// 404 handler
app.use((req, res) => {
  logger.warn('Route not found', { method: req.method, path: req.path, ip: req.ip });
  res.status(404).json({
    error: 'Not Found',
    message: \`Route \${req.method} \${req.path} not found\`
  });
});

// Error handling middleware
app.use(errorHandler);

// ===========================================
// SERVER STARTUP
// ===========================================

async function startServer() {
  try {
    // Test database connection
    await sequelize.authenticate();
    logger.info('Database connection established');

    // Sync database (creates tables if they don't exist)
    await sequelize.sync({ alter: true }); // Use alter:true to add new User table columns
    logger.info('Database synchronized');

    // Start server
    app.listen(PORT, () => {
      logger.info(\`Fox Fuel API Server v8.0.0 running on port \${PORT}\`);
      logger.info(\`Health check: http://localhost:\${PORT}/health\`);
      logger.info(\`API Base URL: http://localhost:\${PORT}/api\`);

      // Log security features
      logger.info('Security features enabled:');
      logger.info('  ✓ Helmet (security headers)');
      logger.info('  ✓ CORS protection');
      logger.info('  ✓ Rate limiting');
      logger.info('  ✓ Input sanitization');
      logger.info('  ✓ Parameter pollution prevention');
      logger.info('  ✓ JWT authentication');
      logger.info('  ✓ Bcrypt password hashing');
      logger.info('  ✓ Audit logging');

      // Start Geotab sync job
      if (process.env.ENABLE_GEOTAB_SYNC !== 'false') {
        const syncInterval = parseInt(process.env.GEOTAB_SYNC_INTERVAL) || 60;
        logger.info(\`Initializing Geotab sync job (every \${syncInterval} min)...\`);
        geotabSyncJob.startSchedule(syncInterval);
      } else {
        logger.info('Geotab sync disabled (set ENABLE_GEOTAB_SYNC=true to enable)');
      }

      // Start Alert detection job
      if (process.env.ENABLE_ALERTS !== 'false') {
        logger.info('Initializing Alert detection job...');
        alertDetectionJob.start();
      } else {
        logger.info('Alert detection disabled (set ENABLE_ALERTS=true to enable)');
      }
    });
  } catch (error) {
    logger.error('Failed to start server:', { error: error.message, stack: error.stack });
    process.exit(1);
  }
}

startServer();

module.exports = app;
`;

fs.writeFileSync('C:/FoxFuel/fox-fuel-app/backend/server.js', content);
console.log('Server.js updated successfully');
