/**
 * Fox Fuel Fleet Management System - Backend Server
 *
 * Main entry point for the Express API server
 * Version: 4.0.0 - Week 4 Real-Time Geotab Sync
 */

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { sequelize } = require('./models');
const errorHandler = require('./middleware/errorHandler');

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

// Import Geotab sync job
const geotabSyncJob = require('./jobs/geotabSyncJob');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging middleware
app.use((req, res, next) => {
  const timestamp = new Date().toISOString();
  console.log(`[${timestamp}] ${req.method} ${req.path}`);

  // Log response when finished
  const originalSend = res.send;
  res.send = function(body) {
    const responseTimestamp = new Date().toISOString();
    console.log(`[${responseTimestamp}] ${req.method} ${req.path} → ${res.statusCode}`);
    return originalSend.call(this, body);
  };

  next();
});

// Health check endpoint
app.get('/health', (req, res) => {
  const geotabStatus = geotabSyncJob.getStatus();
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    version: '4.0.0',
    features: [
      'fleet-management',
      'claude-ai-diagnosis',
      'tractor-trailer-pairings',
      'capital-projects',
      'real-time-geotab-sync'
    ],
    geotabSync: {
      isRunning: geotabStatus.isRunning,
      lastRun: geotabStatus.lastRun,
      isScheduled: geotabStatus.isScheduled
    }
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/vehicles', vehicleRoutes);
app.use('/api/scans', scanRoutes);
app.use('/api/diagnostics', diagnosticRoutes);
app.use('/api/repairs', repairRoutes);
app.use('/api/geotab', geotabRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/claude', claudeRoutes);
app.use('/api/pairings', pairingsRoutes);
app.use('/api/projects', projectsRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    error: 'Not Found',
    message: `Route ${req.method} ${req.path} not found`
  });
});

// Error handling middleware
app.use(errorHandler);

// Database connection and server startup
async function startServer() {
  try {
    // Test database connection
    await sequelize.authenticate();
    console.log(`[${new Date().toISOString()}] Database connection established`);

    // Sync database (creates tables if they don't exist)
    await sequelize.sync({ alter: false });
    console.log(`[${new Date().toISOString()}] Database synchronized`);

    // Start server
    app.listen(PORT, () => {
      console.log(`[${new Date().toISOString()}] Fox Fuel API Server v4.0.0 running on port ${PORT}`);
      console.log(`[${new Date().toISOString()}] Health check: http://localhost:${PORT}/health`);
      console.log(`[${new Date().toISOString()}] API Base URL: http://localhost:${PORT}/api`);
      console.log(`[${new Date().toISOString()}] Features: Fleet Management, Claude AI, Pairings, Projects, Geotab Sync`);

      // Start Geotab sync job
      if (process.env.ENABLE_GEOTAB_SYNC !== 'false') {
        const syncInterval = parseInt(process.env.GEOTAB_SYNC_INTERVAL) || 60; // minutes
        console.log(`[${new Date().toISOString()}] 🔄 Initializing Geotab sync job (every ${syncInterval} min)...`);
        geotabSyncJob.startSchedule(syncInterval);
      } else {
        console.log(`[${new Date().toISOString()}] ⏸️ Geotab sync disabled (set ENABLE_GEOTAB_SYNC=true to enable)`);
      }
    });
  } catch (error) {
    console.error(`[${new Date().toISOString()}] Failed to start server:`, error.message);
    process.exit(1);
  }
}

startServer();

module.exports = app;
