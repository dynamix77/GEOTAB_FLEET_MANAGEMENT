/**
 * Analytics Routes
 * Week 10 - Advanced Analytics
 *
 * GET /api/analytics/fleet-health       - Get overall fleet health score
 * GET /api/analytics/maintenance-trends - Get maintenance trends data
 * GET /api/analytics/fault-summary      - Get fault code summary
 * GET /api/analytics/cost-summary       - Get repair cost summary
 * GET /api/analytics/replacement-timeline - Get scheduled replacements (Week 3)
 * GET /api/analytics/capital-budget     - Get capital budget summary (Week 3)
 * GET /api/analytics/fleet-summary      - Get fleet summary by category (Week 3)
 *
 * Week 10 Additions:
 * GET /api/analytics/fleet-health-trend    - Fleet health over 90 days
 * GET /api/analytics/maintenance-cost-trend - Maintenance costs over 12 months
 * GET /api/analytics/health-distribution    - Vehicle health distribution
 * GET /api/analytics/repair-frequency       - Repair frequency by type
 * GET /api/analytics/top-vehicles           - Top 5 vehicles by repair cost
 * GET /api/analytics/downtime-stats         - Downtime statistics
 * GET /api/analytics/monthly-summary        - Monthly repair summary
 * GET /api/analytics/comprehensive          - Full analytics report
 */

const express = require('express');
const { Vehicle, Repair, GeotabSync, Diagnostic, Scan, CapitalProject } = require('../models');
const { Op, fn, col } = require('sequelize');
const analyticsService = require('../services/analyticsService');
const { cacheService } = require('../services/cacheService');
const logger = require('../utils/logger');

const router = express.Router();

// GET /api/analytics/fleet-health - Get overall fleet health score
router.get('/fleet-health', async (req, res, next) => {
  try {
    const vehicles = await Vehicle.findAll({
      attributes: ['id', 'number', 'type', 'healthScore']
    });

    if (vehicles.length === 0) {
      return res.json({
        overallHealth: 0,
        vehicleCount: 0,
        healthyCount: 0,
        warningCount: 0,
        criticalCount: 0
      });
    }

    // Calculate overall health
    const totalHealth = vehicles.reduce((sum, v) => sum + parseFloat(v.healthScore || 100), 0);
    const overallHealth = Math.round(totalHealth / vehicles.length);

    // Categorize vehicles
    const healthyCount = vehicles.filter(v => parseFloat(v.healthScore) >= 70).length;
    const warningCount = vehicles.filter(v => parseFloat(v.healthScore) >= 40 && parseFloat(v.healthScore) < 70).length;
    const criticalCount = vehicles.filter(v => parseFloat(v.healthScore) < 40).length;

    // Get vehicles with lowest health
    const criticalVehicles = vehicles
      .filter(v => parseFloat(v.healthScore) < 50)
      .sort((a, b) => parseFloat(a.healthScore) - parseFloat(b.healthScore))
      .slice(0, 5)
      .map(v => ({
        number: v.number,
        type: v.type,
        healthScore: parseFloat(v.healthScore)
      }));

    console.log(`[${new Date().toISOString()}] Fleet health: ${overallHealth}/100`);

    res.json({
      overallHealth,
      vehicleCount: vehicles.length,
      healthyCount,
      warningCount,
      criticalCount,
      criticalVehicles
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/analytics/maintenance-trends - Get maintenance trends data
router.get('/maintenance-trends', async (req, res, next) => {
  try {
    const { days = 30 } = req.query;

    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - parseInt(days));

    // Get repairs in period
    const repairs = await Repair.findAll({
      where: {
        created_at: { [Op.gte]: cutoffDate }
      },
      include: [
        { model: Vehicle, as: 'vehicle', attributes: ['number', 'type'] }
      ]
    });

    // Get scans in period
    const scans = await Scan.findAll({
      where: {
        scanDate: { [Op.gte]: cutoffDate }
      }
    });

    // Calculate metrics
    const totalRepairs = repairs.length;
    const completedRepairs = repairs.filter(r => r.status === 'completed').length;
    const pendingRepairs = repairs.filter(r => r.status === 'pending').length;
    const totalCost = repairs.reduce((sum, r) => sum + parseFloat(r.cost || 0), 0);
    const totalDowntime = repairs.reduce((sum, r) => sum + parseFloat(r.downtimeHours || 0), 0);

    // Repairs by type
    const repairsByType = {};
    repairs.forEach(r => {
      const type = r.repairType || 'unknown';
      repairsByType[type] = (repairsByType[type] || 0) + 1;
    });

    // Repairs by vehicle type
    const repairsByVehicleType = {};
    repairs.forEach(r => {
      if (r.vehicle) {
        const vType = r.vehicle.type;
        repairsByVehicleType[vType] = (repairsByVehicleType[vType] || 0) + 1;
      }
    });

    console.log(`[${new Date().toISOString()}] Maintenance trends: ${totalRepairs} repairs in ${days} days`);

    res.json({
      period: `${days} days`,
      totalRepairs,
      completedRepairs,
      pendingRepairs,
      totalCost: Math.round(totalCost * 100) / 100,
      totalDowntimeHours: Math.round(totalDowntime * 100) / 100,
      totalScans: scans.length,
      repairsByType,
      repairsByVehicleType
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/analytics/fault-summary - Get fault code summary
router.get('/fault-summary', async (req, res, next) => {
  try {
    const diagnostics = await Diagnostic.findAll({
      include: [
        {
          model: Scan,
          as: 'scan',
          include: [
            { model: Vehicle, as: 'vehicle', attributes: ['number', 'type'] }
          ]
        }
      ]
    });

    // Count fault codes
    const faultCodeCounts = {};
    const severityCounts = { critical: 0, high: 0, medium: 0, low: 0, info: 0 };

    diagnostics.forEach(d => {
      const code = d.faultCode;
      faultCodeCounts[code] = (faultCodeCounts[code] || 0) + 1;

      const severity = d.severity || 'medium';
      severityCounts[severity] = (severityCounts[severity] || 0) + 1;
    });

    // Top fault codes
    const topFaultCodes = Object.entries(faultCodeCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([code, count]) => ({ code, count }));

    console.log(`[${new Date().toISOString()}] Fault summary: ${diagnostics.length} total faults`);

    res.json({
      totalFaults: diagnostics.length,
      severityCounts,
      topFaultCodes,
      uniqueFaultCodes: Object.keys(faultCodeCounts).length
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/analytics/cost-summary - Get repair cost summary
router.get('/cost-summary', async (req, res, next) => {
  try {
    const repairs = await Repair.findAll({
      where: {
        cost: { [Op.gt]: 0 }
      },
      include: [
        { model: Vehicle, as: 'vehicle', attributes: ['id', 'number', 'type'] }
      ]
    });

    // Total costs
    const totalCost = repairs.reduce((sum, r) => sum + parseFloat(r.cost), 0);

    // Costs by vehicle
    const costByVehicle = {};
    repairs.forEach(r => {
      if (r.vehicle) {
        const num = r.vehicle.number;
        costByVehicle[num] = (costByVehicle[num] || 0) + parseFloat(r.cost);
      }
    });

    // Costs by repair type
    const costByType = {};
    repairs.forEach(r => {
      const type = r.repairType || 'unknown';
      costByType[type] = (costByType[type] || 0) + parseFloat(r.cost);
    });

    // Top spending vehicles
    const topSpending = Object.entries(costByVehicle)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([vehicle, cost]) => ({ vehicle, cost: Math.round(cost * 100) / 100 }));

    console.log(`[${new Date().toISOString()}] Cost summary: $${totalCost.toFixed(2)} total`);

    res.json({
      totalCost: Math.round(totalCost * 100) / 100,
      repairCount: repairs.length,
      averageCost: repairs.length > 0 ? Math.round((totalCost / repairs.length) * 100) / 100 : 0,
      costByType,
      topSpendingVehicles: topSpending
    });
  } catch (error) {
    next(error);
  }
});

// ============================================
// WEEK 3 ADDITIONS
// ============================================

// GET /api/analytics/replacement-timeline - Get scheduled vehicle replacements
router.get('/replacement-timeline', async (req, res, next) => {
  try {
    const replacements = await Vehicle.findAll({
      where: {
        scheduled_replacement_date: {
          [Op.ne]: null
        }
      },
      attributes: [
        'id',
        'number',
        'year',
        'make',
        'model',
        'type',
        'vehicle_category',
        'scheduled_replacement_date',
        'replacement_reason'
      ],
      order: [['scheduled_replacement_date', 'ASC']]
    });

    console.log(`[${new Date().toISOString()}] Replacement timeline: ${replacements.length} scheduled`);

    res.json(replacements);
  } catch (error) {
    next(error);
  }
});

// GET /api/analytics/capital-budget - Get capital budget summary
router.get('/capital-budget', async (req, res, next) => {
  try {
    const projects = await CapitalProject.findAll();

    // Group by status
    const byStatus = {};
    projects.forEach(p => {
      const status = p.status || 'unknown';
      if (!byStatus[status]) {
        byStatus[status] = {
          count: 0,
          totalEstimated: 0,
          totalActual: 0
        };
      }
      byStatus[status].count++;
      byStatus[status].totalEstimated += parseFloat(p.estimated_cost || 0);
      byStatus[status].totalActual += parseFloat(p.actual_cost || 0);
    });

    const totalEstimated = projects.reduce((sum, p) => sum + parseFloat(p.estimated_cost || 0), 0);
    const totalActual = projects.reduce((sum, p) => sum + parseFloat(p.actual_cost || 0), 0);

    console.log(`[${new Date().toISOString()}] Capital budget: $${totalEstimated.toFixed(2)} estimated`);

    res.json({
      totalProjects: projects.length,
      totalEstimated: Math.round(totalEstimated * 100) / 100,
      totalActual: Math.round(totalActual * 100) / 100,
      byStatus
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/analytics/fleet-summary - Get fleet summary with categories
router.get('/fleet-summary', async (req, res, next) => {
  try {
    const vehicles = await Vehicle.findAll({
      where: {
        active_status: {
          [Op.ne]: 'out_of_service'
        }
      },
      attributes: ['id', 'number', 'type', 'vehicle_category', 'active_status', 'year', 'healthScore']
    });

    // Group by category
    const byCategory = {};
    vehicles.forEach(v => {
      const cat = v.vehicle_category || v.type || 'unknown';
      if (!byCategory[cat]) {
        byCategory[cat] = {
          count: 0,
          vehicles: [],
          avgAge: 0,
          avgHealth: 0
        };
      }
      byCategory[cat].count++;
      byCategory[cat].vehicles.push({
        number: v.number,
        year: v.year,
        status: v.active_status,
        healthScore: parseFloat(v.healthScore || 100)
      });
    });

    // Calculate averages
    Object.keys(byCategory).forEach(cat => {
      const catVehicles = byCategory[cat].vehicles;
      byCategory[cat].avgAge = Math.round(
        catVehicles.reduce((sum, v) => sum + (2025 - v.year), 0) / catVehicles.length
      );
      byCategory[cat].avgHealth = Math.round(
        catVehicles.reduce((sum, v) => sum + v.healthScore, 0) / catVehicles.length
      );
    });

    // Group by status
    const byStatus = {};
    vehicles.forEach(v => {
      const status = v.active_status || 'unknown';
      byStatus[status] = (byStatus[status] || 0) + 1;
    });

    console.log(`[${new Date().toISOString()}] Fleet summary: ${vehicles.length} active vehicles`);

    res.json({
      totalActive: vehicles.length,
      byCategory,
      byStatus,
      averageFleetAge: Math.round(
        vehicles.reduce((sum, v) => sum + (2025 - v.year), 0) / vehicles.length
      ),
      averageFleetHealth: Math.round(
        vehicles.reduce((sum, v) => sum + parseFloat(v.healthScore || 100), 0) / vehicles.length
      )
    });
  } catch (error) {
    next(error);
  }
});

// ============================================
// WEEK 10 ADDITIONS - Advanced Analytics
// ============================================

/**
 * GET /api/analytics/fleet-health-trend - Fleet health over 90 days
 */
router.get('/fleet-health-trend', async (req, res, next) => {
  try {
    const cacheKey = 'analytics:health-trend';
    let data = await cacheService.get(cacheKey);

    if (!data) {
      data = await analyticsService.getFleetHealthTrend();
      await cacheService.set(cacheKey, data, 3600); // 1 hour cache
    }

    res.json({ data, cached: !!data });
  } catch (error) {
    logger.error(`Error fetching health trend: ${error.message}`);
    next(error);
  }
});

/**
 * GET /api/analytics/maintenance-cost-trend - Repair costs over 12 months
 */
router.get('/maintenance-cost-trend', async (req, res, next) => {
  try {
    const cacheKey = 'analytics:cost-trend';
    let data = await cacheService.get(cacheKey);

    if (!data) {
      data = await analyticsService.getMaintenanceCostTrend();
      await cacheService.set(cacheKey, data, 3600);
    }

    res.json({ data, cached: !!data });
  } catch (error) {
    logger.error(`Error fetching cost trend: ${error.message}`);
    next(error);
  }
});

/**
 * GET /api/analytics/health-distribution - Vehicle health distribution
 */
router.get('/health-distribution', async (req, res, next) => {
  try {
    const cacheKey = 'analytics:health-dist';
    let data = await cacheService.get(cacheKey);

    if (!data) {
      data = await analyticsService.getVehicleHealthDistribution();
      await cacheService.set(cacheKey, data, 3600);
    }

    res.json({ data, cached: !!data });
  } catch (error) {
    logger.error(`Error fetching health distribution: ${error.message}`);
    next(error);
  }
});

/**
 * GET /api/analytics/repair-frequency - Repair frequency by type
 */
router.get('/repair-frequency', async (req, res, next) => {
  try {
    const cacheKey = 'analytics:repair-freq';
    let data = await cacheService.get(cacheKey);

    if (!data) {
      data = await analyticsService.getRepairFrequencyByType();
      await cacheService.set(cacheKey, data, 3600);
    }

    res.json({ data, cached: !!data });
  } catch (error) {
    logger.error(`Error fetching repair frequency: ${error.message}`);
    next(error);
  }
});

/**
 * GET /api/analytics/top-vehicles - Top 5 vehicles by repair cost
 */
router.get('/top-vehicles', async (req, res, next) => {
  try {
    const cacheKey = 'analytics:top-vehicles';
    let data = await cacheService.get(cacheKey);

    if (!data) {
      const limit = parseInt(req.query.limit) || 5;
      data = await analyticsService.getTopVehiclesByRepairCost(limit);
      await cacheService.set(cacheKey, data, 3600);
    }

    res.json({ data, cached: !!data });
  } catch (error) {
    logger.error(`Error fetching top vehicles: ${error.message}`);
    next(error);
  }
});

/**
 * GET /api/analytics/downtime-stats - Downtime statistics
 */
router.get('/downtime-stats', async (req, res, next) => {
  try {
    const cacheKey = 'analytics:downtime';
    let data = await cacheService.get(cacheKey);

    if (!data) {
      data = await analyticsService.getDowntimeStats();
      await cacheService.set(cacheKey, data, 3600);
    }

    res.json({ data, cached: !!data });
  } catch (error) {
    logger.error(`Error fetching downtime stats: ${error.message}`);
    next(error);
  }
});

/**
 * GET /api/analytics/monthly-summary - Monthly repair summary
 */
router.get('/monthly-summary', async (req, res, next) => {
  try {
    const cacheKey = 'analytics:monthly';
    let data = await cacheService.get(cacheKey);

    if (!data) {
      data = await analyticsService.getMonthlySummary();
      await cacheService.set(cacheKey, data, 3600);
    }

    res.json({ data, cached: !!data });
  } catch (error) {
    logger.error(`Error fetching monthly summary: ${error.message}`);
    next(error);
  }
});

/**
 * GET /api/analytics/repair-status - Repair status breakdown
 */
router.get('/repair-status', async (req, res, next) => {
  try {
    const cacheKey = 'analytics:repair-status';
    let data = await cacheService.get(cacheKey);

    if (!data) {
      data = await analyticsService.getRepairStatusBreakdown();
      await cacheService.set(cacheKey, data, 3600);
    }

    res.json({ data, cached: !!data });
  } catch (error) {
    logger.error(`Error fetching repair status: ${error.message}`);
    next(error);
  }
});

/**
 * GET /api/analytics/comprehensive - Comprehensive analytics report
 */
router.get('/comprehensive', async (req, res, next) => {
  try {
    const cacheKey = 'analytics:comprehensive';
    let data = await cacheService.get(cacheKey);

    if (!data) {
      data = await analyticsService.getComprehensiveReport();
      await cacheService.set(cacheKey, data, 1800); // 30 min cache for heavy query
    }

    res.json(data);
  } catch (error) {
    logger.error(`Error generating comprehensive report: ${error.message}`);
    next(error);
  }
});

module.exports = router;
