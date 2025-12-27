/**
 * Geotab Sync Job
 *
 * Scheduled job that syncs vehicle data from Geotab API
 * Runs every hour (configurable)
 */

const { Vehicle, GeotabSync } = require('../models');
const geotabService = require('../services/geotabService');
const { Op } = require('sequelize');

class GeotabSyncJob {
  constructor() {
    this.isRunning = false;
    this.lastRun = null;
    this.lastResult = null;
    this.intervalId = null;
    this.syncIntervalMs = 60 * 60 * 1000; // 1 hour default
  }

  // Main sync function
  async run() {
    if (this.isRunning) {
      console.log('⏳ Geotab sync already running, skipping...');
      return { status: 'skipped', reason: 'already_running' };
    }

    this.isRunning = true;
    const startTime = Date.now();
    console.log('\n🔄 Starting Geotab sync job...');

    const results = {
      status: 'success',
      startTime: new Date().toISOString(),
      vehiclesSynced: 0,
      vehiclesFailed: 0,
      totalFaults: 0,
      errors: []
    };

    try {
      // Get all vehicles from database
      const vehicles = await Vehicle.findAll({
        where: {
          active_status: {
            [Op.in]: ['in_service', 'backup']
          }
        }
      });

      console.log(`📍 Syncing ${vehicles.length} vehicles from Geotab...`);

      // Sync each vehicle
      for (const vehicle of vehicles) {
        try {
          const syncResult = await this.syncVehicle(vehicle);
          results.vehiclesSynced++;
          results.totalFaults += syncResult.faultCount || 0;
        } catch (error) {
          results.vehiclesFailed++;
          results.errors.push({
            vehicle: vehicle.number,
            error: error.message
          });
        }
      }

      this.lastRun = new Date();
      this.lastResult = results;

      const duration = ((Date.now() - startTime) / 1000).toFixed(1);
      console.log(`✅ Geotab sync completed in ${duration}s`);
      console.log(`   Synced: ${results.vehiclesSynced}, Failed: ${results.vehiclesFailed}, Faults: ${results.totalFaults}`);

    } catch (error) {
      results.status = 'error';
      results.errors.push({ error: error.message });
      console.error('❌ Geotab sync failed:', error.message);
    } finally {
      this.isRunning = false;
      results.endTime = new Date().toISOString();
      results.durationMs = Date.now() - startTime;
    }

    return results;
  }

  // Sync data for a single vehicle
  async syncVehicle(vehicle) {
    const geotabDeviceId = vehicle.number;

    // 1. Get device status (online/offline, idle time)
    const statusData = await geotabService.getDeviceStatus(geotabDeviceId);

    // 2. Get recent fault codes
    const faultData = await geotabService.getFaultData(geotabDeviceId);

    // 3. Get GPS location
    const gpsData = await geotabService.getGPSData(geotabDeviceId, 1);

    // 4. Prepare sync record
    const gpsLocation = gpsData.length > 0 ? JSON.stringify({
      latitude: gpsData[0].latitude,
      longitude: gpsData[0].longitude,
      speed: gpsData[0].speed,
      timestamp: gpsData[0].dateTime
    }) : null;

    const syncRecord = {
      vehicleId: vehicle.id,
      syncDate: new Date(),
      faultCount: faultData.length,
      idleHours: statusData?.idleHours || 0,
      mpg: statusData?.fuelEfficiency || null,
      gpsLocation,
      rawData: {
        status: statusData,
        faults: faultData,
        gps: gpsData
      }
    };

    // 5. Create sync record in database
    await GeotabSync.create(syncRecord);

    // 6. Update vehicle health score based on faults
    if (faultData.length > 0) {
      const criticalFaults = faultData.filter(f => f.severity >= 3).length;
      const healthPenalty = (criticalFaults * 10) + (faultData.length * 2);
      const newHealth = Math.max(10, 100 - healthPenalty);

      await vehicle.update({ healthScore: newHealth });
    }

    const onlineStatus = statusData?.isConnected ? 'online' : 'offline';
    console.log(`  ✅ ${vehicle.number}: ${faultData.length} faults, ${onlineStatus}`);

    return {
      vehicleNumber: vehicle.number,
      faultCount: faultData.length,
      isOnline: statusData?.isConnected,
      gpsLocation
    };
  }

  // Start the scheduled sync
  startSchedule(intervalMinutes = 60) {
    this.syncIntervalMs = intervalMinutes * 60 * 1000;
    console.log(`📅 Scheduling Geotab sync every ${intervalMinutes} minutes...`);

    // Run immediately on startup
    this.run().catch(err => console.error('Initial sync failed:', err.message));

    // Schedule recurring syncs
    this.intervalId = setInterval(() => {
      this.run().catch(err => console.error('Scheduled sync failed:', err.message));
    }, this.syncIntervalMs);

    return true;
  }

  // Stop the scheduled sync
  stopSchedule() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
      console.log('⏹️ Geotab sync schedule stopped');
    }
  }

  // Get job status
  getStatus() {
    return {
      isRunning: this.isRunning,
      isScheduled: !!this.intervalId,
      lastRun: this.lastRun,
      lastResult: this.lastResult,
      nextRun: this.intervalId ? new Date(Date.now() + this.syncIntervalMs) : null,
      syncIntervalMinutes: this.syncIntervalMs / 60000,
      geotabConnection: geotabService.getConnectionStatus()
    };
  }
}

module.exports = new GeotabSyncJob();
