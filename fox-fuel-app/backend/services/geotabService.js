/**
 * Geotab API Service
 *
 * Handles authentication and data retrieval from Geotab API
 * Fox Fuel account: Fox_fuel database
 */

const https = require('https');

class GeotabService {
  constructor() {
    this.baseUrl = 'my.geotab.com';
    this.apiPath = '/apiv1';
    this.credentials = {
      userName: process.env.GEOTAB_USERNAME || 'jfox@foxfuel.com',
      password: process.env.GEOTAB_PASSWORD,
      database: process.env.GEOTAB_DATABASE || 'Fox_fuel',
      sessionId: null,
      serverUrl: null
    };
    this.isAuthenticated = false;
  }

  // Make HTTPS POST request to Geotab API
  async makeRequest(method, params = {}) {
    return new Promise((resolve, reject) => {
      const data = JSON.stringify({
        method,
        params: {
          ...params,
          credentials: this.credentials.sessionId ? {
            database: this.credentials.database,
            sessionId: this.credentials.sessionId,
            userName: this.credentials.userName
          } : undefined
        }
      });

      const hostname = this.credentials.serverUrl || this.baseUrl;

      const options = {
        hostname,
        port: 443,
        path: this.apiPath,
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Content-Length': Buffer.byteLength(data)
        }
      };

      const req = https.request(options, (res) => {
        let responseData = '';

        res.on('data', (chunk) => {
          responseData += chunk;
        });

        res.on('end', () => {
          try {
            const parsed = JSON.parse(responseData);
            if (parsed.error) {
              reject(new Error(parsed.error.message || 'Geotab API error'));
            } else {
              resolve(parsed.result);
            }
          } catch (e) {
            reject(new Error('Failed to parse Geotab response'));
          }
        });
      });

      req.on('error', (error) => {
        reject(error);
      });

      req.write(data);
      req.end();
    });
  }

  // Authenticate with Geotab API
  async authenticate() {
    if (!this.credentials.password) {
      console.log('⚠️ Geotab password not configured - using mock data mode');
      this.isAuthenticated = false;
      return false;
    }

    try {
      console.log(`[Geotab] Authenticating as ${this.credentials.userName}...`);

      const result = await this.makeRequest('Authenticate', {
        userName: this.credentials.userName,
        password: this.credentials.password,
        database: this.credentials.database
      });

      if (result && result.credentials) {
        this.credentials.sessionId = result.credentials.sessionId;
        this.credentials.serverUrl = result.path;
        this.isAuthenticated = true;
        console.log('✅ Geotab authenticated successfully');
        return true;
      }

      return false;
    } catch (error) {
      console.error('❌ Geotab authentication failed:', error.message);
      this.isAuthenticated = false;
      return false;
    }
  }

  // Ensure we have a valid session
  async ensureAuthenticated() {
    if (!this.isAuthenticated || !this.credentials.sessionId) {
      return await this.authenticate();
    }
    return true;
  }

  // Get all devices (vehicles) from Geotab
  async getDevices() {
    try {
      if (!await this.ensureAuthenticated()) {
        return this.getMockDevices();
      }

      const result = await this.makeRequest('Get', {
        typeName: 'Device'
      });

      return result || [];
    } catch (error) {
      console.error('❌ Failed to get devices:', error.message);
      return this.getMockDevices();
    }
  }

  // Get fault data for a device
  async getFaultData(deviceId, fromDate = null) {
    try {
      if (!await this.ensureAuthenticated()) {
        return this.getMockFaultData(deviceId);
      }

      const from = fromDate || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

      const result = await this.makeRequest('Get', {
        typeName: 'FaultData',
        search: {
          deviceSearch: { id: deviceId },
          fromDate: from.toISOString()
        }
      });

      return result || [];
    } catch (error) {
      console.error(`❌ Failed to get fault data for ${deviceId}:`, error.message);
      return this.getMockFaultData(deviceId);
    }
  }

  // Get GPS/location data for a device
  async getGPSData(deviceId, limit = 1) {
    try {
      if (!await this.ensureAuthenticated()) {
        return this.getMockGPSData(deviceId);
      }

      const result = await this.makeRequest('Get', {
        typeName: 'LogRecord',
        search: {
          deviceSearch: { id: deviceId }
        },
        resultsLimit: limit
      });

      return result || [];
    } catch (error) {
      console.error(`❌ Failed to get GPS data for ${deviceId}:`, error.message);
      return this.getMockGPSData(deviceId);
    }
  }

  // Get device status info
  async getDeviceStatus(deviceId) {
    try {
      if (!await this.ensureAuthenticated()) {
        return this.getMockDeviceStatus(deviceId);
      }

      const result = await this.makeRequest('Get', {
        typeName: 'DeviceStatusInfo',
        search: {
          deviceSearch: { id: deviceId }
        }
      });

      return result?.[0] || null;
    } catch (error) {
      console.error(`❌ Failed to get device status for ${deviceId}:`, error.message);
      return this.getMockDeviceStatus(deviceId);
    }
  }

  // =============================================
  // MOCK DATA METHODS (used when API unavailable)
  // =============================================

  getMockDevices() {
    return [
      { id: '117', name: '117', serialNumber: 'SN117' },
      { id: '118', name: '118', serialNumber: 'SN118' },
      { id: '119', name: '119', serialNumber: 'SN119' },
      { id: '1108', name: '1108', serialNumber: 'SN1108' },
      { id: '1110', name: '1110', serialNumber: 'SN1110' },
      { id: '1112', name: '1112', serialNumber: 'SN1112' },
      { id: 'T102', name: 'T102', serialNumber: 'SNT102' },
      { id: 'T105', name: 'T105', serialNumber: 'SNT105' },
      { id: 'T106', name: 'T106', serialNumber: 'SNT106' }
    ];
  }

  getMockFaultData(deviceId) {
    // Simulate different fault counts for different vehicles
    const faultCounts = {
      '117': 3,
      '1108': 5,
      'T102': 2,
      '118': 0,
      '119': 0,
      '1110': 0,
      '1112': 1,
      'T105': 0,
      'T106': 0
    };

    const count = faultCounts[deviceId] || 0;
    const faults = [];

    if (count > 0) {
      const sampleFaults = [
        { code: 'P0420', description: 'Catalyst System Efficiency Below Threshold', severity: 3 },
        { code: 'P0171', description: 'System Too Lean (Bank 1)', severity: 2 },
        { code: 'P0300', description: 'Random/Multiple Cylinder Misfire', severity: 4 },
        { code: 'P0401', description: 'EGR Flow Insufficient', severity: 2 },
        { code: 'P0455', description: 'EVAP System Leak (Large)', severity: 1 }
      ];

      for (let i = 0; i < count && i < sampleFaults.length; i++) {
        faults.push({
          ...sampleFaults[i],
          dateTime: new Date().toISOString(),
          deviceId
        });
      }
    }

    return faults;
  }

  getMockGPSData(deviceId) {
    // Fox Fuel is in NJ area - simulate locations around there
    const baseLocations = {
      '117': { lat: 40.0583, lng: -74.4057, speed: 45 },
      '118': { lat: 40.0734, lng: -74.3821, speed: 55 },
      '119': { lat: 40.0412, lng: -74.4123, speed: 0 },
      '1108': { lat: 40.0856, lng: -74.3654, speed: 0 },
      '1110': { lat: 40.0623, lng: -74.3987, speed: 62 },
      '1112': { lat: 40.0489, lng: -74.4201, speed: 48 },
      'T102': { lat: 40.0489, lng: -74.4201, speed: 48 }, // Paired with 1112
      'T105': { lat: 40.0623, lng: -74.3987, speed: 62 }, // Paired with 1110
      'T106': { lat: 40.0856, lng: -74.3654, speed: 0 }   // Paired with 1108
    };

    const location = baseLocations[deviceId] || { lat: 40.0583, lng: -74.4057, speed: 0 };

    return [{
      latitude: location.lat + (Math.random() - 0.5) * 0.01,
      longitude: location.lng + (Math.random() - 0.5) * 0.01,
      speed: location.speed,
      dateTime: new Date().toISOString()
    }];
  }

  getMockDeviceStatus(deviceId) {
    // Simulate online/offline status
    const onlineDevices = ['117', '118', '119', '1110', '1112', 'T102', 'T105'];
    const isOnline = onlineDevices.includes(deviceId);

    return {
      deviceId,
      isConnected: isOnline,
      lastCommunicationTime: new Date().toISOString(),
      idleHours: Math.random() * 20,
      fuelEfficiency: 6.5 + Math.random() * 2
    };
  }

  // Get connection status
  getConnectionStatus() {
    return {
      isAuthenticated: this.isAuthenticated,
      database: this.credentials.database,
      userName: this.credentials.userName,
      hasPassword: !!this.credentials.password
    };
  }
}

module.exports = new GeotabService();
