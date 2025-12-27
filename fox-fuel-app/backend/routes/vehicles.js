/**
 * Vehicle Routes
 * Week 9: Performance Optimization
 *
 * GET    /api/vehicles              - Get all vehicles (cached)
 * GET    /api/vehicles/:id          - Get vehicle by ID (cached)
 * POST   /api/vehicles              - Create new vehicle
 * PUT    /api/vehicles/:id          - Update vehicle
 * DELETE /api/vehicles/:id          - Delete vehicle
 * GET    /api/vehicles/:id/health-score - Get vehicle health score
 */

const express = require('express');
const { Vehicle, Scan, Repair, GeotabSync } = require('../models');
const { verifyToken } = require('../middleware/auth');
const { cacheService, CacheKeys } = require('../services/cacheService');
const queryOptimizer = require('../services/queryOptimizer');
const logger = require('../utils/logger');

const router = express.Router();

// Cache TTL values (in seconds)
const CACHE_TTL = {
  vehicleList: 60,      // 1 minute for list
  vehicleDetail: 120,   // 2 minutes for details
  healthScore: 30       // 30 seconds for health scores
};

// GET /api/vehicles - Get all vehicles (optimized with caching)
router.get('/', async (req, res, next) => {
  const startTime = Date.now();
  try {
    const { type, minHealth, maxHealth, limit } = req.query;
    const cacheKey = `vehicles:list:${type || 'all'}:${minHealth || 0}:${maxHealth || 100}:${limit || 100}`;

    // Try cache first
    const { data, fromCache } = await cacheService.getOrSet(
      cacheKey,
      async () => {
        // Use optimized query
        const vehicles = await queryOptimizer.getVehiclesOptimized({
          type,
          isActive: true,
          minHealth: minHealth ? parseInt(minHealth) : undefined,
          maxHealth: maxHealth ? parseInt(maxHealth) : undefined,
          limit: limit ? parseInt(limit) : 100
        });
        return vehicles;
      },
      CACHE_TTL.vehicleList
    );

    const duration = Date.now() - startTime;
    logger.info(`GET /vehicles completed in ${duration}ms (cache: ${fromCache})`);

    res.set('X-Response-Time', `${duration}ms`);
    res.set('X-Cache', fromCache ? 'HIT' : 'MISS');

    res.json({
      count: data.length,
      vehicles: data,
      meta: {
        responseTime: duration,
        cached: fromCache
      }
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/vehicles/:id - Get vehicle by ID (optimized with caching)
router.get('/:id', async (req, res, next) => {
  const startTime = Date.now();
  try {
    const { id } = req.params;
    const cacheKey = CacheKeys.vehicleDetails(id);

    // Try cache first
    const { data, fromCache } = await cacheService.getOrSet(
      cacheKey,
      async () => {
        // Use optimized query with parallel fetches
        const vehicle = await queryOptimizer.getVehicleWithDetails(id);
        return vehicle;
      },
      CACHE_TTL.vehicleDetail
    );

    if (!data) {
      return res.status(404).json({
        error: 'Not Found',
        message: `Vehicle with ID ${id} not found`
      });
    }

    const duration = Date.now() - startTime;
    logger.info(`GET /vehicles/${id} completed in ${duration}ms (cache: ${fromCache})`);

    res.set('X-Response-Time', `${duration}ms`);
    res.set('X-Cache', fromCache ? 'HIT' : 'MISS');

    res.json({
      ...data,
      meta: {
        responseTime: duration,
        cached: fromCache
      }
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/vehicles - Create new vehicle
router.post('/', verifyToken, async (req, res, next) => {
  try {
    const { number, type, year, make, model, vin, mileage, fuelEfficiency, healthScore } = req.body;

    if (!number || !type) {
      return res.status(400).json({
        error: 'Bad Request',
        message: 'Vehicle number and type are required'
      });
    }

    const vehicle = await Vehicle.create({
      number,
      type,
      year,
      make,
      model,
      vin,
      mileage,
      fuelEfficiency,
      healthScore
    });

    // Invalidate vehicle list cache
    await cacheService.deletePattern('vehicles:list:*');
    logger.info(`Created vehicle: ${vehicle.number}, cache invalidated`);

    res.status(201).json(vehicle);
  } catch (error) {
    next(error);
  }
});

// PUT /api/vehicles/:id - Update vehicle
router.put('/:id', verifyToken, async (req, res, next) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    const vehicle = await Vehicle.findByPk(id);

    if (!vehicle) {
      return res.status(404).json({
        error: 'Not Found',
        message: `Vehicle with ID ${id} not found`
      });
    }

    // Only update allowed fields
    const allowedFields = ['number', 'type', 'year', 'make', 'model', 'vin', 'mileage', 'fuelEfficiency', 'healthScore'];
    const filteredUpdates = {};

    for (const field of allowedFields) {
      if (updates[field] !== undefined) {
        filteredUpdates[field] = updates[field];
      }
    }

    await vehicle.update(filteredUpdates);

    // Invalidate caches for this vehicle and vehicle list
    await Promise.all([
      cacheService.delete(CacheKeys.vehicleDetails(id)),
      cacheService.delete(CacheKeys.vehicle(id)),
      cacheService.deletePattern('vehicles:list:*')
    ]);
    logger.info(`Updated vehicle: ${vehicle.number}, cache invalidated`);

    res.json(vehicle);
  } catch (error) {
    next(error);
  }
});

// DELETE /api/vehicles/:id - Delete vehicle
router.delete('/:id', verifyToken, async (req, res, next) => {
  try {
    const { id } = req.params;

    const vehicle = await Vehicle.findByPk(id);

    if (!vehicle) {
      return res.status(404).json({
        error: 'Not Found',
        message: `Vehicle with ID ${id} not found`
      });
    }

    const vehicleNumber = vehicle.number;
    await vehicle.destroy();

    // Invalidate all vehicle caches
    await Promise.all([
      cacheService.delete(CacheKeys.vehicleDetails(id)),
      cacheService.delete(CacheKeys.vehicle(id)),
      cacheService.deletePattern('vehicles:list:*'),
      cacheService.delete(CacheKeys.fleetHealth())
    ]);
    logger.info(`Deleted vehicle: ${vehicleNumber}, cache invalidated`);

    res.json({
      success: true,
      message: `Vehicle ${vehicleNumber} deleted`
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/vehicles/:id/health-score - Get vehicle health score
router.get('/:id/health-score', async (req, res, next) => {
  try {
    const { id } = req.params;

    const vehicle = await Vehicle.findByPk(id, {
      attributes: ['id', 'number', 'healthScore']
    });

    if (!vehicle) {
      return res.status(404).json({
        error: 'Not Found',
        message: `Vehicle with ID ${id} not found`
      });
    }

    // Get recent fault data to provide context
    const recentSync = await GeotabSync.findOne({
      where: { vehicleId: id },
      order: [['syncDate', 'DESC']]
    });

    const recentRepairs = await Repair.count({
      where: {
        vehicleId: id,
        status: 'completed'
      }
    });

    console.log(`[${new Date().toISOString()}] Health score for ${vehicle.number}: ${vehicle.healthScore}`);

    res.json({
      vehicleId: vehicle.id,
      vehicleNumber: vehicle.number,
      healthScore: parseFloat(vehicle.healthScore) || 100,
      lastSync: recentSync ? recentSync.syncDate : null,
      recentFaultCount: recentSync ? recentSync.faultCount : 0,
      completedRepairs: recentRepairs
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
