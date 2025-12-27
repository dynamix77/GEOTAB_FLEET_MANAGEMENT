/**
 * Alert Detection Job
 *
 * Runs periodically to detect and create notifications for:
 * - Critical faults (RED severity)
 * - Offline vehicles
 * - Maintenance due
 * - Health score drops
 *
 * Week 6 Implementation
 */

const db = require('../models');
const notificationService = require('../services/notificationService');

class AlertDetectionJob {
  constructor() {
    this.isRunning = false;
    this.lastRun = null;
    this.lastResult = null;
    this.intervalId = null;
    this.intervalMinutes = parseInt(process.env.ALERT_CHECK_INTERVAL) || 10;
  }

  /**
   * Start the alert detection job
   */
  start() {
    if (this.intervalId) {
      console.log('[AlertJob] Already running');
      return;
    }

    // Run immediately on start
    this.run();

    // Then run every N minutes
    this.intervalId = setInterval(() => {
      this.run();
    }, this.intervalMinutes * 60 * 1000);

    console.log(`[AlertJob] Started - checking every ${this.intervalMinutes} minutes`);
  }

  /**
   * Stop the alert detection job
   */
  stop() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
      console.log('[AlertJob] Stopped');
    }
  }

  /**
   * Get job status
   */
  getStatus() {
    return {
      isRunning: this.isRunning,
      lastRun: this.lastRun,
      lastResult: this.lastResult,
      intervalMinutes: this.intervalMinutes,
      nextRun: this.lastRun
        ? new Date(this.lastRun.getTime() + this.intervalMinutes * 60 * 1000)
        : null,
    };
  }

  /**
   * Run all alert checks
   */
  async run() {
    if (this.isRunning) {
      console.log('[AlertJob] Already running, skipping...');
      return;
    }

    this.isRunning = true;
    const startTime = Date.now();
    const results = {
      criticalFaults: 0,
      offlineVehicles: 0,
      healthWarnings: 0,
      errors: [],
    };

    try {
      console.log('[AlertJob] Starting alert detection...');

      // Run all checks in parallel
      const [faultsResult, offlineResult, healthResult] = await Promise.allSettled([
        this.checkCriticalFaults(),
        this.checkOfflineVehicles(),
        this.checkHealthScoreDrops(),
      ]);

      if (faultsResult.status === 'fulfilled') {
        results.criticalFaults = faultsResult.value;
      } else {
        results.errors.push(`Critical faults check failed: ${faultsResult.reason}`);
      }

      if (offlineResult.status === 'fulfilled') {
        results.offlineVehicles = offlineResult.value;
      } else {
        results.errors.push(`Offline check failed: ${offlineResult.reason}`);
      }

      if (healthResult.status === 'fulfilled') {
        results.healthWarnings = healthResult.value;
      } else {
        results.errors.push(`Health check failed: ${healthResult.reason}`);
      }

      const duration = Date.now() - startTime;
      console.log(`[AlertJob] Completed in ${duration}ms:`, results);

      this.lastResult = {
        ...results,
        duration,
        success: results.errors.length === 0,
      };
    } catch (error) {
      console.error('[AlertJob] Fatal error:', error);
      this.lastResult = {
        ...results,
        error: error.message,
        success: false,
      };
    } finally {
      this.isRunning = false;
      this.lastRun = new Date();
    }
  }

  /**
   * Check for critical faults (RED severity) that haven't been notified recently
   */
  async checkCriticalFaults() {
    try {
      // Find vehicles with critical diagnostics that haven't had a notification in the last hour
      const criticalVehicles = await db.sequelize.query(`
        SELECT DISTINCT
          v.id,
          v.number,
          v.year,
          v.make,
          v.model,
          d.fault_code,
          d.description,
          cd.diagnosis as claude_diagnosis,
          cd.estimated_cost
        FROM vehicles v
        JOIN scans s ON v.id = s."vehicleId"
        JOIN diagnostics d ON s.id = d."scanId"
        LEFT JOIN claude_diagnoses cd ON v.id = cd."vehicleId"
        WHERE d.severity = 'RED'
          AND d.status != 'resolved'
          AND NOT EXISTS (
            SELECT 1 FROM notifications n
            WHERE n.vehicle_id = v.id
              AND n.type = 'critical_fault'
              AND n.created_at > NOW() - INTERVAL '1 hour'
          )
        ORDER BY v.number
        LIMIT 20
      `, { type: db.Sequelize.QueryTypes.SELECT });

      let notificationCount = 0;

      for (const vehicle of criticalVehicles) {
        try {
          await notificationService.createNotification({
            vehicle_id: vehicle.id,
            type: 'critical_fault',
            severity: 'RED',
            title: `CRITICAL: Vehicle ${vehicle.number} - ${vehicle.fault_code}`,
            message: vehicle.claude_diagnosis
              || vehicle.description
              || `Critical fault code ${vehicle.fault_code} detected. Immediate attention required.`,
            metadata: {
              fault_code: vehicle.fault_code,
              estimated_cost: vehicle.estimated_cost,
            },
          });
          notificationCount++;
        } catch (err) {
          console.error(`[AlertJob] Failed to create fault notification for ${vehicle.number}:`, err.message);
        }
      }

      if (notificationCount > 0) {
        console.log(`[AlertJob] Created ${notificationCount} critical fault notification(s)`);
      }

      return notificationCount;
    } catch (error) {
      console.error('[AlertJob] Critical faults check error:', error);
      throw error;
    }
  }

  /**
   * Check for vehicles that haven't synced with Geotab recently
   */
  async checkOfflineVehicles() {
    try {
      // Find vehicles that haven't synced in the last 2 hours
      const offlineVehicles = await db.sequelize.query(`
        SELECT
          v.id,
          v.number,
          v.year,
          v.make,
          v.model,
          MAX(gs.sync_date) as last_sync
        FROM vehicles v
        LEFT JOIN geotab_syncs gs ON v.id = gs."vehicleId"
        WHERE v.is_active = true
        GROUP BY v.id, v.number, v.year, v.make, v.model
        HAVING MAX(gs.sync_date) < NOW() - INTERVAL '2 hours'
           OR MAX(gs.sync_date) IS NULL
        ORDER BY v.number
      `, { type: db.Sequelize.QueryTypes.SELECT });

      let notificationCount = 0;

      for (const vehicle of offlineVehicles) {
        // Check if we already notified about this vehicle being offline recently
        const existingNotification = await db.Notification.findOne({
          where: {
            vehicle_id: vehicle.id,
            type: 'offline',
            created_at: {
              [db.Sequelize.Op.gte]: new Date(Date.now() - 4 * 60 * 60 * 1000), // 4 hours
            },
          },
        });

        if (!existingNotification) {
          try {
            const lastSync = vehicle.last_sync
              ? new Date(vehicle.last_sync).toLocaleString()
              : 'Never';

            await notificationService.createNotification({
              vehicle_id: vehicle.id,
              type: 'offline',
              severity: 'YELLOW',
              title: `Vehicle ${vehicle.number} Offline`,
              message: `Vehicle ${vehicle.number} (${vehicle.year} ${vehicle.make} ${vehicle.model}) has not synced since ${lastSync}. Check connectivity.`,
              metadata: {
                last_sync: vehicle.last_sync,
              },
            });
            notificationCount++;
          } catch (err) {
            console.error(`[AlertJob] Failed to create offline notification for ${vehicle.number}:`, err.message);
          }
        }
      }

      if (notificationCount > 0) {
        console.log(`[AlertJob] Created ${notificationCount} offline vehicle notification(s)`);
      }

      return notificationCount;
    } catch (error) {
      console.error('[AlertJob] Offline vehicles check error:', error);
      throw error;
    }
  }

  /**
   * Check for significant health score drops
   */
  async checkHealthScoreDrops() {
    try {
      // Find vehicles with significant health score changes
      // This would require tracking historical health scores
      // For now, just check for low health scores

      const lowHealthVehicles = await db.Vehicle.findAll({
        where: {
          is_active: true,
          health_score: {
            [db.Sequelize.Op.lt]: 50,
          },
        },
        order: [['health_score', 'ASC']],
      });

      let notificationCount = 0;

      for (const vehicle of lowHealthVehicles) {
        // Check if we already notified about this vehicle's health recently
        const existingNotification = await db.Notification.findOne({
          where: {
            vehicle_id: vehicle.id,
            type: 'health_warning',
            created_at: {
              [db.Sequelize.Op.gte]: new Date(Date.now() - 24 * 60 * 60 * 1000), // 24 hours
            },
          },
        });

        if (!existingNotification) {
          try {
            const severity = vehicle.health_score < 30 ? 'RED' : 'YELLOW';

            await notificationService.createNotification({
              vehicle_id: vehicle.id,
              type: 'health_warning',
              severity,
              title: `Health Alert: Vehicle ${vehicle.number} at ${vehicle.health_score}%`,
              message: `Vehicle ${vehicle.number} health score is at ${vehicle.health_score}%. Review recent diagnostics and schedule maintenance.`,
              metadata: {
                health_score: vehicle.health_score,
              },
            });
            notificationCount++;
          } catch (err) {
            console.error(`[AlertJob] Failed to create health notification for ${vehicle.number}:`, err.message);
          }
        }
      }

      if (notificationCount > 0) {
        console.log(`[AlertJob] Created ${notificationCount} health warning notification(s)`);
      }

      return notificationCount;
    } catch (error) {
      console.error('[AlertJob] Health score check error:', error);
      throw error;
    }
  }

  /**
   * Manually trigger a check (for API endpoint)
   */
  async triggerCheck() {
    if (this.isRunning) {
      return { success: false, message: 'Check already in progress' };
    }

    await this.run();
    return {
      success: true,
      result: this.lastResult,
    };
  }
}

module.exports = new AlertDetectionJob();
