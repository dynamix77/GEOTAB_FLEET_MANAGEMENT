/**
 * Analytics Service
 * Week 10 Implementation
 *
 * Comprehensive analytics with:
 * - Fleet health trends
 * - Maintenance cost analysis
 * - Vehicle health distribution
 * - Repair frequency metrics
 * - Downtime statistics
 */

const { sequelize } = require('../models');
const { QueryTypes } = require('sequelize');
const logger = require('../utils/logger');

class AnalyticsService {
  /**
   * Fleet health trend over time (last 90 days)
   */
  async getFleetHealthTrend() {
    const startTime = Date.now();
    try {
      const trend = await sequelize.query(`
        SELECT
          DATE(updated_at) as date,
          ROUND(AVG(health_score)::numeric, 1) as avg_health,
          COUNT(*) as vehicle_count,
          MIN(health_score) as min_health,
          MAX(health_score) as max_health
        FROM vehicles
        WHERE active_status IN ('in_service', 'backup')
          AND updated_at >= NOW() - INTERVAL '90 days'
        GROUP BY DATE(updated_at)
        ORDER BY date ASC
      `, { type: QueryTypes.SELECT });

      logger.info(`Fleet health trend query completed in ${Date.now() - startTime}ms`);
      return trend;
    } catch (error) {
      logger.error(`Error getting fleet health trend: ${error.message}`);
      return [];
    }
  }

  /**
   * Maintenance costs over time (last 12 months)
   */
  async getMaintenanceCostTrend() {
    const startTime = Date.now();
    try {
      const trend = await sequelize.query(`
        SELECT
          DATE_TRUNC('month', completed_date) as month,
          COALESCE(SUM(cost), 0) as total_cost,
          COUNT(*) as repair_count,
          ROUND(COALESCE(AVG(cost), 0)::numeric, 2) as avg_cost
        FROM repairs
        WHERE completed_date >= NOW() - INTERVAL '12 months'
          AND completed_date IS NOT NULL
          AND status = 'completed'
        GROUP BY DATE_TRUNC('month', completed_date)
        ORDER BY month ASC
      `, { type: QueryTypes.SELECT });

      logger.info(`Maintenance cost trend query completed in ${Date.now() - startTime}ms`);
      return trend;
    } catch (error) {
      logger.error(`Error getting maintenance cost trend: ${error.message}`);
      return [];
    }
  }

  /**
   * Vehicle health distribution (pie chart data)
   */
  async getVehicleHealthDistribution() {
    const startTime = Date.now();
    try {
      const distribution = await sequelize.query(`
        SELECT
          CASE
            WHEN health_score >= 80 THEN 'Excellent'
            WHEN health_score >= 60 THEN 'Good'
            WHEN health_score >= 40 THEN 'Fair'
            ELSE 'Poor'
          END as category,
          COUNT(*)::integer as count,
          ROUND(AVG(health_score)::numeric, 1) as avg_score
        FROM vehicles
        GROUP BY 1
        ORDER BY avg_score DESC
      `, { type: QueryTypes.SELECT });

      logger.info(`Health distribution query completed in ${Date.now() - startTime}ms`);
      return distribution;
    } catch (error) {
      logger.error(`Error getting health distribution: ${error.message}`);
      return [];
    }
  }

  /**
   * Repair frequency by vehicle type
   */
  async getRepairFrequencyByType() {
    const startTime = Date.now();
    try {
      const frequency = await sequelize.query(`
        SELECT
          v.type,
          COUNT(r.id) as repair_count,
          ROUND(COALESCE(AVG(r.cost), 0)::numeric, 2) as avg_repair_cost,
          COALESCE(SUM(r.cost), 0) as total_cost
        FROM vehicles v
        LEFT JOIN repairs r ON v.id = r.vehicle_id
          AND r.completed_date >= NOW() - INTERVAL '12 months'
          AND r.status = 'completed'
        WHERE v.active_status IN ('in_service', 'backup')
        GROUP BY v.type
        ORDER BY repair_count DESC
      `, { type: QueryTypes.SELECT });

      logger.info(`Repair frequency query completed in ${Date.now() - startTime}ms`);
      return frequency;
    } catch (error) {
      logger.error(`Error getting repair frequency: ${error.message}`);
      return [];
    }
  }

  /**
   * Top 5 vehicles by repair costs
   */
  async getTopVehiclesByRepairCost(limit = 5) {
    const startTime = Date.now();
    try {
      const vehicles = await sequelize.query(`
        SELECT
          v.id,
          v.number,
          v.type,
          v.year,
          v.make,
          v.model,
          v.health_score,
          COUNT(r.id) as repair_count,
          COALESCE(SUM(r.cost), 0) as total_cost,
          ROUND(COALESCE(AVG(r.cost), 0)::numeric, 2) as avg_cost
        FROM vehicles v
        LEFT JOIN repairs r ON v.id = r.vehicle_id
          AND r.completed_date >= NOW() - INTERVAL '12 months'
          AND r.status = 'completed'
        WHERE v.active_status IN ('in_service', 'backup')
        GROUP BY v.id, v.number, v.type, v.year, v.make, v.model, v.health_score
        HAVING COUNT(r.id) > 0
        ORDER BY total_cost DESC
        LIMIT :limit
      `, {
        replacements: { limit },
        type: QueryTypes.SELECT
      });

      logger.info(`Top vehicles query completed in ${Date.now() - startTime}ms`);
      return vehicles;
    } catch (error) {
      logger.error(`Error getting top vehicles: ${error.message}`);
      return [];
    }
  }

  /**
   * Downtime statistics by vehicle
   */
  async getDowntimeStats() {
    const startTime = Date.now();
    try {
      // Since we may not have downtime_hours column, calculate based on repair duration
      const stats = await sequelize.query(`
        SELECT
          v.number,
          v.type,
          COUNT(r.id) as repairs,
          COUNT(CASE WHEN r.status = 'in_progress' THEN 1 END) as active_repairs,
          COALESCE(SUM(r.cost), 0) as total_repair_cost,
          ROUND(COALESCE(AVG(
            EXTRACT(EPOCH FROM (r.completed_date - r.created_at)) / 3600
          ), 0)::numeric, 1) as avg_repair_hours
        FROM vehicles v
        LEFT JOIN repairs r ON v.id = r.vehicle_id
          AND r.completed_date >= NOW() - INTERVAL '12 months'
        WHERE v.active_status IN ('in_service', 'backup')
        GROUP BY v.id, v.number, v.type
        HAVING COUNT(r.id) > 0
        ORDER BY repairs DESC
      `, { type: QueryTypes.SELECT });

      logger.info(`Downtime stats query completed in ${Date.now() - startTime}ms`);
      return stats;
    } catch (error) {
      logger.error(`Error getting downtime stats: ${error.message}`);
      return [];
    }
  }

  /**
   * Monthly repair summary
   */
  async getMonthlySummary() {
    const startTime = Date.now();
    try {
      const summary = await sequelize.query(`
        SELECT
          TO_CHAR(DATE_TRUNC('month', completed_date), 'YYYY-MM') as month,
          TO_CHAR(DATE_TRUNC('month', completed_date), 'Mon YYYY') as month_label,
          COUNT(*) as repair_count,
          COALESCE(SUM(cost), 0) as total_cost,
          ROUND(COALESCE(AVG(cost), 0)::numeric, 2) as avg_cost,
          COUNT(DISTINCT vehicle_id) as vehicles_repaired
        FROM repairs
        WHERE completed_date >= NOW() - INTERVAL '12 months'
          AND completed_date IS NOT NULL
          AND status = 'completed'
        GROUP BY DATE_TRUNC('month', completed_date)
        ORDER BY month DESC
      `, { type: QueryTypes.SELECT });

      logger.info(`Monthly summary query completed in ${Date.now() - startTime}ms`);
      return summary;
    } catch (error) {
      logger.error(`Error getting monthly summary: ${error.message}`);
      return [];
    }
  }

  /**
   * Fleet summary statistics
   */
  async getFleetSummary() {
    const startTime = Date.now();
    try {
      const summary = await sequelize.query(`
        SELECT
          COUNT(*) as total_vehicles,
          COUNT(CASE WHEN active_status IN ('in_service', 'backup') THEN 1 END) as active_vehicles,
          ROUND(AVG(CASE WHEN active_status IN ('in_service', 'backup') THEN health_score END)::numeric, 1) as avg_health_score,
          COUNT(CASE WHEN health_score < 40 THEN 1 END) as critical_vehicles,
          COUNT(CASE WHEN health_score >= 40 AND health_score < 70 THEN 1 END) as warning_vehicles,
          COUNT(CASE WHEN health_score >= 70 THEN 1 END) as healthy_vehicles,
          COUNT(CASE WHEN type = 'tractor' THEN 1 END) as tractor_count,
          COUNT(CASE WHEN type = 'trailer' THEN 1 END) as trailer_count,
          COUNT(CASE WHEN type = 'straight_truck' THEN 1 END) as straight_truck_count
        FROM vehicles
      `, { type: QueryTypes.SELECT });

      logger.info(`Fleet summary query completed in ${Date.now() - startTime}ms`);
      return summary[0];
    } catch (error) {
      logger.error(`Error getting fleet summary: ${error.message}`);
      return null;
    }
  }

  /**
   * Repair status breakdown
   */
  async getRepairStatusBreakdown() {
    const startTime = Date.now();
    try {
      const breakdown = await sequelize.query(`
        SELECT
          status,
          COUNT(*) as count,
          COALESCE(SUM(cost), 0) as total_cost
        FROM repairs
        WHERE created_at >= NOW() - INTERVAL '12 months'
        GROUP BY status
        ORDER BY count DESC
      `, { type: QueryTypes.SELECT });

      logger.info(`Repair status breakdown query completed in ${Date.now() - startTime}ms`);
      return breakdown;
    } catch (error) {
      logger.error(`Error getting repair status breakdown: ${error.message}`);
      return [];
    }
  }

  /**
   * Generate comprehensive analytics report
   */
  async getComprehensiveReport() {
    const startTime = Date.now();
    try {
      const [
        healthTrend,
        costTrend,
        healthDistribution,
        repairFrequency,
        topVehicles,
        downtimeStats,
        monthlySummary,
        fleetSummary,
        repairStatus
      ] = await Promise.all([
        this.getFleetHealthTrend(),
        this.getMaintenanceCostTrend(),
        this.getVehicleHealthDistribution(),
        this.getRepairFrequencyByType(),
        this.getTopVehiclesByRepairCost(),
        this.getDowntimeStats(),
        this.getMonthlySummary(),
        this.getFleetSummary(),
        this.getRepairStatusBreakdown()
      ]);

      const duration = Date.now() - startTime;
      logger.info(`Comprehensive report generated in ${duration}ms`);

      return {
        healthTrend,
        costTrend,
        healthDistribution,
        repairFrequency,
        topVehicles,
        downtimeStats,
        monthlySummary,
        fleetSummary,
        repairStatus,
        generatedAt: new Date().toISOString(),
        generationTime: duration
      };
    } catch (error) {
      logger.error(`Error generating comprehensive report: ${error.message}`);
      return null;
    }
  }
}

module.exports = new AnalyticsService();
