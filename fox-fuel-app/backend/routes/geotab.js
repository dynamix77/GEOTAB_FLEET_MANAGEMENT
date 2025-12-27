/**
 * Geotab Routes - Week 4 Update
 *
 * Real-time Geotab integration endpoints
 *
 * GET  /api/geotab/dashboard           - Dashboard summary
 * GET  /api/geotab/vehicles            - All vehicles with status
 * GET  /api/geotab/vehicle/:id/status  - Single vehicle detail
 * GET  /api/geotab/vehicle/:id/location-history - GPS history
 * GET  /api/geotab/sync-status         - Sync job status
 * POST /api/geotab/sync-now            - Trigger manual sync
 * GET  /api/geotab/syncs               - All sync records
 * GET  /api/geotab/latest              - Latest sync per vehicle
 */

const express = require('express');
const { Vehicle, GeotabSync } = require('../models');
const { Op } = require('sequelize');
const geotabService = require('../services/geotabService');
const geotabSyncJob = require('../jobs/geotabSyncJob');

const router = express.Router();

// GET /api/geotab/dashboard - Dashboard summary
router.get('/dashboard', async (req, res, next) => {
  try {
    const vehicles = await Vehicle.findAll({
      where: {
        active_status: {
          [Op.in]: ['in_service', 'backup']
        }
      },
      include: [
        {
          model: GeotabSync,
          as: 'geotabSyncs',
          limit: 1,
          order: [['syncDate', 'DESC']]
        }
      ]
    });

    const totalVehicles = vehicles.length;
    let onlineCount = 0;
    let criticalFaultCount = 0;
    let totalFaults = 0;
    let totalIdleHours = 0;

    const vehicleList = vehicles.map(v => {
      const latestSync = v.geotabSyncs?.[0];
      const isOnline = latestSync?.rawData?.status?.isConnected || false;
      const faultCount = latestSync?.faultCount || 0;
      const idleHours = parseFloat(latestSync?.idleHours || 0);

      if (isOnline) onlineCount++;
      if (faultCount > 5) criticalFaultCount++;
      totalFaults += faultCount;
      totalIdleHours += idleHours;

      return {
        id: v.id,
        number: v.number,
        type: v.type,
        year: v.year,
        make: v.make,
        faultCount,
        idleHours,
        isOnline,
        lastSync: latestSync?.syncDate,
        healthScore: parseFloat(v.healthScore || 100)
      };
    });

    const syncStatus = geotabSyncJob.getStatus();

    res.json({
      summary: {
        totalVehicles,
        onlineVehicles: onlineCount,
        offlineVehicles: totalVehicles - onlineCount,
        criticalFaults: criticalFaultCount,
        totalFaults,
        totalIdleHours: totalIdleHours.toFixed(1),
        averageFaultsPerVehicle: totalVehicles > 0 ? (totalFaults / totalVehicles).toFixed(1) : '0'
      },
      syncStatus: {
        lastRun: syncStatus.lastRun,
        nextRun: syncStatus.nextRun,
        isRunning: syncStatus.isRunning,
        geotabConnected: syncStatus.geotabConnection?.isAuthenticated || false
      },
      vehicles: vehicleList
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/geotab/vehicles - All vehicles with latest Geotab data
router.get('/vehicles', async (req, res, next) => {
  try {
    const vehicles = await Vehicle.findAll({
      include: [
        {
          model: GeotabSync,
          as: 'geotabSyncs',
          limit: 1,
          order: [['syncDate', 'DESC']]
        }
      ]
    });

    const withStatus = vehicles.map(v => {
      const latestSync = v.geotabSyncs?.[0];
      let location = null;

      if (latestSync?.gpsLocation) {
        try {
          location = JSON.parse(latestSync.gpsLocation);
        } catch (e) {}
      }

      return {
        id: v.id,
        number: v.number,
        type: v.type,
        year: v.year,
        make: v.make,
        model: v.model,
        healthScore: parseFloat(v.healthScore || 100),
        activeStatus: v.active_status,
        lastSync: latestSync?.syncDate,
        faultCount: latestSync?.faultCount || 0,
        idleHours: parseFloat(latestSync?.idleHours || 0),
        mpg: latestSync?.mpg ? parseFloat(latestSync.mpg) : null,
        isOnline: latestSync?.rawData?.status?.isConnected || false,
        location
      };
    });

    res.json(withStatus);
  } catch (error) {
    next(error);
  }
});

// GET /api/geotab/vehicle/:id/status - Detailed status for one vehicle
router.get('/vehicle/:id/status', async (req, res, next) => {
  try {
    // Try to find by UUID or by vehicle number
    let vehicle = await Vehicle.findByPk(req.params.id, {
      include: [
        {
          model: GeotabSync,
          as: 'geotabSyncs',
          limit: 10,
          order: [['syncDate', 'DESC']]
        }
      ]
    });

    // If not found by ID, try by vehicle number
    if (!vehicle) {
      vehicle = await Vehicle.findOne({
        where: { number: req.params.id },
        include: [
          {
            model: GeotabSync,
            as: 'geotabSyncs',
            limit: 10,
            order: [['syncDate', 'DESC']]
          }
        ]
      });
    }

    if (!vehicle) {
      return res.status(404).json({ error: 'Vehicle not found' });
    }

    const latestSync = vehicle.geotabSyncs?.[0];
    let location = null;
    let recentFaults = [];

    if (latestSync?.gpsLocation) {
      try {
        location = JSON.parse(latestSync.gpsLocation);
      } catch (e) {}
    }

    if (latestSync?.rawData?.faults) {
      recentFaults = latestSync.rawData.faults.map(f => ({
        code: f.code,
        description: f.description,
        severity: f.severity,
        dateTime: f.dateTime
      }));
    }

    res.json({
      vehicle: {
        id: vehicle.id,
        number: vehicle.number,
        type: vehicle.type,
        year: vehicle.year,
        make: vehicle.make,
        model: vehicle.model,
        vin: vehicle.vin,
        capacity: vehicle.capacity,
        healthScore: parseFloat(vehicle.healthScore || 100),
        activeStatus: vehicle.active_status
      },
      status: {
        lastSync: latestSync?.syncDate,
        faultCount: latestSync?.faultCount || 0,
        idleHours: parseFloat(latestSync?.idleHours || 0),
        mpg: latestSync?.mpg ? parseFloat(latestSync.mpg) : null,
        isOnline: latestSync?.rawData?.status?.isConnected || false
      },
      location,
      recentFaults,
      syncHistory: vehicle.geotabSyncs.map(s => ({
        date: s.syncDate,
        faultCount: s.faultCount,
        idleHours: parseFloat(s.idleHours || 0),
        isOnline: s.rawData?.status?.isConnected || false
      }))
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/geotab/vehicle/:id/location-history - GPS history
router.get('/vehicle/:id/location-history', async (req, res, next) => {
  try {
    const days = parseInt(req.query.days) || 7;
    const fromDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

    // Find vehicle by ID or number
    let vehicle = await Vehicle.findByPk(req.params.id);
    if (!vehicle) {
      vehicle = await Vehicle.findOne({ where: { number: req.params.id } });
    }

    if (!vehicle) {
      return res.status(404).json({ error: 'Vehicle not found' });
    }

    const syncs = await GeotabSync.findAll({
      where: {
        vehicleId: vehicle.id,
        syncDate: { [Op.gte]: fromDate }
      },
      order: [['syncDate', 'DESC']]
    });

    const locations = syncs
      .filter(s => s.gpsLocation)
      .map(s => {
        try {
          const gps = JSON.parse(s.gpsLocation);
          return {
            timestamp: s.syncDate,
            latitude: gps.latitude,
            longitude: gps.longitude,
            speed: gps.speed
          };
        } catch (e) {
          return null;
        }
      })
      .filter(l => l !== null);

    res.json({
      vehicleId: vehicle.id,
      vehicleNumber: vehicle.number,
      days,
      count: locations.length,
      locations
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/geotab/sync-status - Get sync job status
router.get('/sync-status', (req, res) => {
  const status = geotabSyncJob.getStatus();
  res.json(status);
});

// POST /api/geotab/sync-now - Trigger manual sync
router.post('/sync-now', async (req, res, next) => {
  try {
    console.log('[Geotab] Manual sync triggered');
    const result = await geotabSyncJob.run();
    res.json({
      message: 'Sync completed',
      result
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/geotab/syncs - Get all sync records (existing endpoint)
router.get('/syncs', async (req, res, next) => {
  try {
    const { limit = 50, offset = 0 } = req.query;

    const syncs = await GeotabSync.findAndCountAll({
      include: [
        { model: Vehicle, as: 'vehicle', attributes: ['id', 'number', 'type'] }
      ],
      order: [['syncDate', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    res.json({
      count: syncs.count,
      syncs: syncs.rows
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/geotab/latest - Latest sync per vehicle (existing endpoint)
router.get('/latest', async (req, res, next) => {
  try {
    const vehicles = await Vehicle.findAll({
      include: [
        {
          model: GeotabSync,
          as: 'geotabSyncs',
          limit: 1,
          order: [['syncDate', 'DESC']]
        }
      ]
    });

    const latestSyncs = vehicles.map(v => ({
      vehicleId: v.id,
      vehicleNumber: v.number,
      vehicleType: v.type,
      healthScore: parseFloat(v.healthScore || 100),
      latestSync: v.geotabSyncs[0] || null
    }));

    res.json({
      count: vehicles.length,
      vehicles: latestSyncs
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/geotab/connection - Check Geotab API connection
router.get('/connection', async (req, res) => {
  const status = geotabService.getConnectionStatus();
  res.json(status);
});

module.exports = router;
