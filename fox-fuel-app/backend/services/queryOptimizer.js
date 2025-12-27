/**
 * Query Optimizer Service
 * Week 9 Implementation
 *
 * Optimized database queries with:
 * - Minimal attribute selection
 * - Raw query mode for speed
 * - Aggregated queries for dashboards
 * - Proper indexing utilization
 */

const { sequelize, Vehicle, Scan, Repair, Notification, Diagnostic } = require('../models');
const { QueryTypes } = require('sequelize');
const logger = require('../utils/logger');

class QueryOptimizer {
  /**
   * Get vehicles with minimal query overhead
   * Uses index: idx_vehicles_active_health
   */
  async getVehiclesOptimized(filters = {}) {
    const startTime = Date.now();

    try {
      const whereConditions = ['1=1'];
      const replacements = {};

      if (filters.type) {
        whereConditions.push('type = :type');
        replacements.type = filters.type;
      }

      if (filters.isActive !== undefined) {
        whereConditions.push("active_status IN ('in_service', 'backup')");
      }

      if (filters.minHealth !== undefined) {
        whereConditions.push('health_score >= :minHealth');
        replacements.minHealth = filters.minHealth;
      }

      if (filters.maxHealth !== undefined) {
        whereConditions.push('health_score <= :maxHealth');
        replacements.maxHealth = filters.maxHealth;
      }

      const vehicles = await sequelize.query(`
        SELECT
          id, number, type, year, make, model,
          health_score AS "healthScore",
          mileage, active_status AS "activeStatus",
          fuel_efficiency AS "fuelEfficiency",
          capacity, gvwr
        FROM vehicles
        WHERE ${whereConditions.join(' AND ')}
        ORDER BY health_score ASC
        LIMIT :limit
      `, {
        replacements: { ...replacements, limit: filters.limit || 100 },
        type: QueryTypes.SELECT
      });

      const duration = Date.now() - startTime;
      if (duration > 50) {
        logger.warn(`Slow query: getVehiclesOptimized took ${duration}ms`);
      }

      return vehicles;
    } catch (error) {
      logger.error(`Query error in getVehiclesOptimized: ${error.message}`);
      throw error;
    }
  }

  /**
   * Get vehicle with details - optimized single query
   * Uses indexes: vehicles PK, idx_scans_vehicle_date, idx_repairs_vehicle_status
   */
  async getVehicleWithDetails(vehicleId) {
    const startTime = Date.now();

    try {
      // Main vehicle data
      const vehicle = await sequelize.query(`
        SELECT
          v.id, v.number, v.type, v.year, v.make, v.model, v.vin,
          v.health_score AS "healthScore",
          v.mileage, v.active_status AS "activeStatus",
          v.fuel_efficiency AS "fuelEfficiency",
          v.capacity, v.gvwr,
          v.created_at AS "createdAt",
          v.updated_at AS "updatedAt"
        FROM vehicles v
        WHERE v.id = :vehicleId
      `, {
        replacements: { vehicleId },
        type: QueryTypes.SELECT
      });

      if (!vehicle.length) {
        return null;
      }

      // Get recent scans (parallel query)
      const scansPromise = sequelize.query(`
        SELECT id, scan_date AS "scanDate", fault_code_count AS "faultCodeCount"
        FROM scans
        WHERE vehicle_id = :vehicleId
        ORDER BY scan_date DESC
        LIMIT 5
      `, {
        replacements: { vehicleId },
        type: QueryTypes.SELECT
      });

      // Get recent repairs (parallel query)
      const repairsPromise = sequelize.query(`
        SELECT id, repair_type AS "repairType", status, cost,
               completed_date AS "completedDate"
        FROM repairs
        WHERE vehicle_id = :vehicleId
        ORDER BY created_at DESC
        LIMIT 5
      `, {
        replacements: { vehicleId },
        type: QueryTypes.SELECT
      });

      const [scans, repairs] = await Promise.all([scansPromise, repairsPromise]);

      const result = {
        ...vehicle[0],
        recentScans: scans,
        recentRepairs: repairs
      };

      const duration = Date.now() - startTime;
      if (duration > 100) {
        logger.warn(`Slow query: getVehicleWithDetails took ${duration}ms`);
      }

      return result;
    } catch (error) {
      logger.error(`Query error in getVehicleWithDetails: ${error.message}`);
      throw error;
    }
  }

  /**
   * Get fleet health summary - single aggregated query
   * Uses index: idx_vehicles_active_health
   */
  async getFleetHealthOptimized() {
    const startTime = Date.now();

    try {
      const result = await sequelize.query(`
        SELECT
          COUNT(*) AS "totalVehicles",
          ROUND(AVG(health_score)::numeric, 1) AS "avgHealthScore",
          SUM(CASE WHEN health_score < 40 THEN 1 ELSE 0 END) AS "criticalCount",
          SUM(CASE WHEN health_score >= 40 AND health_score < 70 THEN 1 ELSE 0 END) AS "warningCount",
          SUM(CASE WHEN health_score >= 70 THEN 1 ELSE 0 END) AS "healthyCount",
          SUM(CASE WHEN type = 'tractor' THEN 1 ELSE 0 END) AS "tractorCount",
          SUM(CASE WHEN type = 'trailer' THEN 1 ELSE 0 END) AS "trailerCount"
        FROM vehicles
        WHERE active_status IN ('in_service', 'backup')
      `, { type: QueryTypes.SELECT });

      const duration = Date.now() - startTime;
      logger.info(`Fleet health query completed in ${duration}ms`);

      return result[0];
    } catch (error) {
      logger.error(`Query error in getFleetHealthOptimized: ${error.message}`);
      throw error;
    }
  }

  /**
   * Get repairs by status with aggregations
   * Uses index: idx_repairs_status
   */
  async getRepairsByStatus(months = 12) {
    const startTime = Date.now();

    try {
      const result = await sequelize.query(`
        SELECT
          status,
          COUNT(*) AS "count",
          COALESCE(SUM(cost), 0) AS "totalCost",
          ROUND(AVG(cost)::numeric, 2) AS "avgCost"
        FROM repairs
        WHERE created_at >= NOW() - INTERVAL '${months} months'
        GROUP BY status
        ORDER BY count DESC
      `, { type: QueryTypes.SELECT });

      const duration = Date.now() - startTime;
      logger.info(`Repairs by status query completed in ${duration}ms`);

      return result;
    } catch (error) {
      logger.error(`Query error in getRepairsByStatus: ${error.message}`);
      throw error;
    }
  }

  /**
   * Get recent alerts/diagnostics - optimized
   * Uses index: idx_diagnostics_severity_date
   */
  async getRecentAlerts(limit = 20) {
    const startTime = Date.now();

    try {
      const alerts = await sequelize.query(`
        SELECT
          d.id,
          d.code,
          d.description,
          d.severity,
          d.created_at AS "createdAt",
          v.id AS "vehicleId",
          v.number AS "vehicleNumber"
        FROM diagnostics d
        JOIN scans s ON d.scan_id = s.id
        JOIN vehicles v ON s.vehicle_id = v.id
        WHERE d.severity IN ('critical', 'high')
        ORDER BY d.created_at DESC
        LIMIT :limit
      `, {
        replacements: { limit },
        type: QueryTypes.SELECT
      });

      const duration = Date.now() - startTime;
      logger.info(`Recent alerts query completed in ${duration}ms`);

      return alerts;
    } catch (error) {
      logger.error(`Query error in getRecentAlerts: ${error.message}`);
      throw error;
    }
  }

  /**
   * Get notification count by user - optimized
   * Uses index: idx_notifications_user_read
   */
  async getUnreadNotificationCount(userId) {
    const startTime = Date.now();

    try {
      const result = await sequelize.query(`
        SELECT COUNT(*) AS "count"
        FROM notifications
        WHERE user_id = :userId AND is_read = false
      `, {
        replacements: { userId },
        type: QueryTypes.SELECT
      });

      const duration = Date.now() - startTime;
      if (duration > 20) {
        logger.warn(`Slow query: getUnreadNotificationCount took ${duration}ms`);
      }

      return parseInt(result[0].count, 10);
    } catch (error) {
      logger.error(`Query error in getUnreadNotificationCount: ${error.message}`);
      throw error;
    }
  }

  /**
   * Get dashboard summary - all in one optimized query
   */
  async getDashboardSummary() {
    const startTime = Date.now();

    try {
      // Execute all queries in parallel
      const [
        fleetHealth,
        repairStats,
        recentAlerts,
        vehiclesByType
      ] = await Promise.all([
        this.getFleetHealthOptimized(),
        this.getRepairsByStatus(1), // Last month
        this.getRecentAlerts(5),
        sequelize.query(`
          SELECT type, COUNT(*) AS "count"
          FROM vehicles
          WHERE active_status IN ('in_service', 'backup')
          GROUP BY type
        `, { type: QueryTypes.SELECT })
      ]);

      const duration = Date.now() - startTime;
      logger.info(`Dashboard summary completed in ${duration}ms`);

      return {
        fleetHealth,
        repairStats,
        recentAlerts,
        vehiclesByType,
        generatedAt: new Date().toISOString()
      };
    } catch (error) {
      logger.error(`Query error in getDashboardSummary: ${error.message}`);
      throw error;
    }
  }

  /**
   * Search vehicles by number - optimized for autocomplete
   * Uses index: idx_vehicles_number
   */
  async searchVehicles(query, limit = 10) {
    const startTime = Date.now();

    try {
      const vehicles = await sequelize.query(`
        SELECT id, number, type, health_score AS "healthScore"
        FROM vehicles
        WHERE number ILIKE :query
        ORDER BY number
        LIMIT :limit
      `, {
        replacements: { query: `%${query}%`, limit },
        type: QueryTypes.SELECT
      });

      const duration = Date.now() - startTime;
      if (duration > 30) {
        logger.warn(`Slow search query took ${duration}ms`);
      }

      return vehicles;
    } catch (error) {
      logger.error(`Query error in searchVehicles: ${error.message}`);
      throw error;
    }
  }
}

module.exports = new QueryOptimizer();
