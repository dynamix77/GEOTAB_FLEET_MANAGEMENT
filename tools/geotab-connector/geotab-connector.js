/**
 * Geotab Data Connector for Fox Fuel Fleet Management
 *
 * Fetches vehicle, trip, and fault data from Geotab API
 * Outputs standardized CSV files for Excel Power Query import
 *
 * @version 1.0.0
 */

require('dotenv').config();
const https = require('https');
const fs = require('fs');
const path = require('path');

// ============================================================================
// CONFIGURATION
// ============================================================================

const CONFIG = {
  geotab: {
    server: process.env.GEOTAB_SERVER || 'my.geotab.com',
    database: process.env.GEOTAB_DATABASE || '',
    user: process.env.GEOTAB_USER || '',
    password: process.env.GEOTAB_PASSWORD || ''
  },
  output: {
    folder: process.env.OUTPUT_FOLDER || './geotab_exports',
    daysLookback: parseInt(process.env.DAYS_LOOKBACK, 10) || 30
  },
  logging: {
    file: process.env.LOG_FILE || './geotab-connector.log',
    debug: process.env.DEBUG === 'true'
  }
};

// ============================================================================
// LOGGER CLASS
// ============================================================================

class Logger {
  constructor(logFilePath, debugEnabled = false) {
    this.logFilePath = logFilePath;
    this.debugEnabled = debugEnabled;
    this.ensureLogDirectory();
  }

  ensureLogDirectory() {
    const dir = path.dirname(this.logFilePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  }

  formatMessage(level, message, data = null) {
    const timestamp = new Date().toISOString();
    let logEntry = `[${timestamp}] [${level}] ${message}`;
    if (data !== null) {
      logEntry += ` ${JSON.stringify(data)}`;
    }
    return logEntry;
  }

  writeToFile(entry) {
    try {
      fs.appendFileSync(this.logFilePath, entry + '\n', 'utf8');
    } catch (err) {
      console.error(`Failed to write to log file: ${err.message}`);
    }
  }

  log(level, message, data = null) {
    const entry = this.formatMessage(level, message, data);
    console.log(entry);
    this.writeToFile(entry);
  }

  info(message, data = null) {
    this.log('INFO', message, data);
  }

  warn(message, data = null) {
    this.log('WARN', message, data);
  }

  error(message, data = null) {
    this.log('ERROR', message, data);
  }

  debug(message, data = null) {
    if (this.debugEnabled) {
      this.log('DEBUG', message, data);
    }
  }

  fatal(message, data = null) {
    this.log('FATAL', message, data);
  }
}

// ============================================================================
// GEOTAB CLIENT CLASS
// ============================================================================

class GeotabClient {
  constructor(server, database, user, password, logger) {
    this.server = server;
    this.database = database;
    this.user = user;
    this.password = password;
    this.logger = logger;
    this.sessionId = null;
    this.credentials = null;
  }

  async makeRequest(method, params = {}) {
    return new Promise((resolve, reject) => {
      const payload = JSON.stringify({
        method: method,
        params: params
      });

      const options = {
        hostname: this.server,
        port: 443,
        path: '/apiv1',
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Content-Length': Buffer.byteLength(payload)
        }
      };

      this.logger.debug(`API Request: ${method}`, { server: this.server });

      const req = https.request(options, (res) => {
        let data = '';

        res.on('data', (chunk) => {
          data += chunk;
        });

        res.on('end', () => {
          try {
            const response = JSON.parse(data);
            if (response.error) {
              reject(new Error(`Geotab API Error: ${JSON.stringify(response.error)}`));
            } else {
              resolve(response.result);
            }
          } catch (err) {
            reject(new Error(`Failed to parse API response: ${err.message}`));
          }
        });
      });

      req.on('error', (err) => {
        reject(new Error(`API request failed: ${err.message}`));
      });

      req.setTimeout(60000, () => {
        req.destroy();
        reject(new Error('API request timed out'));
      });

      req.write(payload);
      req.end();
    });
  }

  async authenticate() {
    this.logger.info('Authenticating to Geotab API...');

    try {
      const result = await this.makeRequest('Authenticate', {
        database: this.database,
        userName: this.user,
        password: this.password
      });

      this.credentials = result.credentials;
      this.sessionId = result.credentials.sessionId;
      this.logger.info('Authentication successful', { database: this.database, user: this.user });
      return true;
    } catch (err) {
      this.logger.error('Authentication failed', { error: err.message });
      throw err;
    }
  }

  async get(typeName, search = null) {
    if (!this.credentials) {
      throw new Error('Not authenticated. Call authenticate() first.');
    }

    const params = {
      typeName: typeName,
      credentials: this.credentials
    };

    if (search) {
      params.search = search;
    }

    this.logger.debug(`Fetching ${typeName}`, { search: search });

    try {
      const result = await this.makeRequest('Get', params);
      this.logger.info(`Fetched ${typeName}`, { count: result ? result.length : 0 });
      return result || [];
    } catch (err) {
      this.logger.warn(`Failed to fetch ${typeName}`, { error: err.message });
      throw err;
    }
  }

  async getVehicles() {
    return await this.get('Device');
  }

  async getTrips(fromDate) {
    return await this.get('Trip', {
      fromDate: fromDate.toISOString()
    });
  }

  async getFaultData(fromDate) {
    return await this.get('FaultData', {
      fromDate: fromDate.toISOString()
    });
  }

  async getStatusData(deviceId, diagnosticId, fromDate) {
    return await this.get('StatusData', {
      deviceSearch: { id: deviceId },
      diagnosticSearch: { id: diagnosticId },
      fromDate: fromDate.toISOString()
    });
  }
}

// ============================================================================
// DATA TRANSFORMER CLASS
// ============================================================================

class DataTransformer {
  constructor(logger, daysLookback) {
    this.logger = logger;
    this.daysLookback = daysLookback;
    this.cutoffDate = new Date();
    this.cutoffDate.setDate(this.cutoffDate.getDate() - daysLookback);
  }

  transformBaselineData(devices) {
    this.logger.info('Transforming baseline data...');

    return devices.map(device => {
      const lastComm = device.lastCommunication || null;
      const isOffline = lastComm ? this.isDeviceOffline(lastComm) : true;

      return {
        vehicleId: device.id || '',
        vehicleName: device.name || '',
        odometerMiles: device.odometer ? this.kmToMiles(device.odometer) : '',
        lastCommunication: lastComm ? new Date(lastComm).toISOString() : '',
        status: isOffline ? 'Offline' : 'Online'
      };
    });
  }

  transformOpsData(devices, trips) {
    this.logger.info('Transforming operational data...');

    const tripsByDevice = this.groupByDeviceId(trips);
    const daysInPeriod = this.daysLookback;

    return devices.map(device => {
      const deviceTrips = tripsByDevice[device.id] || [];

      let totalMiles = 0;
      let totalIdleSeconds = 0;
      let tripCount = deviceTrips.length;

      deviceTrips.forEach(trip => {
        if (trip.distance) {
          totalMiles += this.kmToMiles(trip.distance);
        }
        if (trip.idlingDuration) {
          totalIdleSeconds += this.parseDuration(trip.idlingDuration);
        }
      });

      const totalIdleHours = totalIdleSeconds / 3600;
      const milesPerWeek = (totalMiles / daysInPeriod) * 7;
      const idleHoursPerDay = totalIdleHours / daysInPeriod;

      return {
        vehicleId: device.id || '',
        miles30d: this.round(totalMiles, 1),
        idleHours30d: this.round(totalIdleHours, 2),
        trips30d: tripCount,
        milesPerWeek: this.round(milesPerWeek, 1),
        idleHoursPerDay: this.round(idleHoursPerDay, 2)
      };
    });
  }

  transformFaultData(devices, faults) {
    this.logger.info('Transforming fault data...');

    const faultsByDevice = this.groupByDeviceId(faults, 'device');
    const now = new Date();

    return devices.map(device => {
      const deviceFaults = faultsByDevice[device.id] || [];
      const faultCount = deviceFaults.length;

      const faultCodeCounts = {};
      let hasActiveFault = false;

      deviceFaults.forEach(fault => {
        const code = fault.code || fault.diagnostic?.code || 'Unknown';
        faultCodeCounts[code] = (faultCodeCounts[code] || 0) + 1;

        if (fault.state === 'Active' || !fault.dismissedDateTime) {
          hasActiveFault = true;
        }
      });

      const topCodes = Object.entries(faultCodeCounts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3)
        .map(entry => entry[0])
        .join('; ');

      return {
        deviceId: device.id || '',
        faultCount30d: faultCount,
        topFaultCodes: topCodes,
        hasActiveFault: hasActiveFault ? 'Yes' : 'No'
      };
    });
  }

  transformActiveFaults(faults) {
    this.logger.info('Transforming active faults...');

    const activeFaults = faults.filter(fault => {
      return fault.state === 'Active' || !fault.dismissedDateTime;
    });

    return activeFaults.map(fault => {
      return {
        deviceId: fault.device?.id || '',
        faultCode: fault.code || fault.diagnostic?.code || '',
        severity: fault.severity || fault.diagnostic?.severity || '',
        dateTime: fault.dateTime ? new Date(fault.dateTime).toISOString() : '',
        source: fault.source || fault.controller?.name || ''
      };
    });
  }

  transformDataQuality(devices, trips, faults) {
    this.logger.info('Transforming data quality metrics...');

    const tripsByDevice = this.groupByDeviceId(trips);
    const faultsByDevice = this.groupByDeviceId(faults, 'device');

    return devices.map(device => {
      const lastComm = device.lastCommunication || null;
      const isOffline = lastComm ? this.isDeviceOffline(lastComm) : true;
      const hasOdometer = device.odometer !== null && device.odometer !== undefined;
      const deviceTrips = tripsByDevice[device.id] || [];
      const has30dActivity = deviceTrips.length > 0;

      const qualityFlags = [];
      if (isOffline) qualityFlags.push('OFFLINE');
      if (!hasOdometer) qualityFlags.push('NO_ODOMETER');
      if (!has30dActivity) qualityFlags.push('NO_ACTIVITY');

      return {
        vehicleId: device.id || '',
        vehicleName: device.name || '',
        lastCommunication: lastComm ? new Date(lastComm).toISOString() : '',
        offlineOver24h: isOffline ? 'Yes' : 'No',
        has30dActivity: has30dActivity ? 'Yes' : 'No',
        hasOdometerData: hasOdometer ? 'Yes' : 'No',
        qualityFlags: qualityFlags.join('; ')
      };
    });
  }

  groupByDeviceId(items, deviceKey = 'device') {
    const grouped = {};
    items.forEach(item => {
      let deviceId;
      if (deviceKey === 'device' && item.device) {
        deviceId = item.device.id;
      } else if (item.device) {
        deviceId = item.device.id;
      } else if (item.deviceId) {
        deviceId = item.deviceId;
      }

      if (deviceId) {
        if (!grouped[deviceId]) {
          grouped[deviceId] = [];
        }
        grouped[deviceId].push(item);
      }
    });
    return grouped;
  }

  isDeviceOffline(lastCommunication) {
    const lastCommDate = new Date(lastCommunication);
    const now = new Date();
    const hoursDiff = (now - lastCommDate) / (1000 * 60 * 60);
    return hoursDiff > 24;
  }

  kmToMiles(km) {
    return km * 0.621371;
  }

  parseDuration(durationStr) {
    if (typeof durationStr === 'number') {
      return durationStr;
    }
    if (!durationStr || typeof durationStr !== 'string') {
      return 0;
    }

    const match = durationStr.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+(?:\.\d+)?)S)?/);
    if (!match) {
      return 0;
    }

    const hours = parseInt(match[1] || '0', 10);
    const minutes = parseInt(match[2] || '0', 10);
    const seconds = parseFloat(match[3] || '0');

    return hours * 3600 + minutes * 60 + seconds;
  }

  round(value, decimals) {
    if (value === null || value === undefined || isNaN(value)) {
      return '';
    }
    return Number(Math.round(value + 'e' + decimals) + 'e-' + decimals);
  }
}

// ============================================================================
// CSV WRITER
// ============================================================================

class CsvWriter {
  constructor(logger) {
    this.logger = logger;
  }

  escapeValue(value) {
    if (value === null || value === undefined) {
      return '';
    }

    const stringValue = String(value);

    if (stringValue.includes(',') || stringValue.includes('"') || stringValue.includes('\n')) {
      return '"' + stringValue.replace(/"/g, '""') + '"';
    }

    return stringValue;
  }

  writeFile(filePath, headers, rows) {
    this.logger.info(`Writing CSV: ${filePath}`, { rowCount: rows.length });

    try {
      const dir = path.dirname(filePath);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }

      const headerLine = headers.join(',');
      const dataLines = rows.map(row => {
        return headers.map(header => {
          const key = this.headerToKey(header);
          return this.escapeValue(row[key]);
        }).join(',');
      });

      const content = [headerLine, ...dataLines].join('\n');
      fs.writeFileSync(filePath, content, 'utf8');

      this.logger.info(`CSV written successfully: ${filePath}`);
      return true;
    } catch (err) {
      this.logger.error(`Failed to write CSV: ${filePath}`, { error: err.message });
      throw err;
    }
  }

  headerToKey(header) {
    const mappings = {
      'Vehicle ID': 'vehicleId',
      'Vehicle Name': 'vehicleName',
      'Odometer (Miles)': 'odometerMiles',
      'Last Communication': 'lastCommunication',
      'Status': 'status',
      'Miles (30D)': 'miles30d',
      'Idle Hours (30D)': 'idleHours30d',
      'Trips (30D)': 'trips30d',
      'Miles/Week': 'milesPerWeek',
      'Idle Hours/Day': 'idleHoursPerDay',
      'Device ID': 'deviceId',
      'Fault Count (30D)': 'faultCount30d',
      'Top Fault Codes': 'topFaultCodes',
      'Has Active Fault': 'hasActiveFault',
      'Fault Code': 'faultCode',
      'Severity': 'severity',
      'Date Time': 'dateTime',
      'Source': 'source',
      'Offline (>24h)': 'offlineOver24h',
      'Has 30D Activity': 'has30dActivity',
      'Has Odometer Data': 'hasOdometerData',
      'Quality Flags': 'qualityFlags'
    };
    return mappings[header] || header.toLowerCase().replace(/\s+/g, '');
  }
}

// ============================================================================
// GEOTAB CONNECTOR CLASS (ORCHESTRATION)
// ============================================================================

class GeotabConnector {
  constructor() {
    this.logger = new Logger(CONFIG.logging.file, CONFIG.logging.debug);
    this.client = new GeotabClient(
      CONFIG.geotab.server,
      CONFIG.geotab.database,
      CONFIG.geotab.user,
      CONFIG.geotab.password,
      this.logger
    );
    this.transformer = new DataTransformer(this.logger, CONFIG.output.daysLookback);
    this.csvWriter = new CsvWriter(this.logger);
    this.outputFolder = CONFIG.output.folder;
  }

  async run() {
    const startTime = new Date();
    this.logger.info('='.repeat(60));
    this.logger.info('Geotab Data Connector - Starting');
    this.logger.info('='.repeat(60));
    this.logger.info('Configuration', {
      server: CONFIG.geotab.server,
      database: CONFIG.geotab.database,
      daysLookback: CONFIG.output.daysLookback,
      outputFolder: this.outputFolder
    });

    try {
      await this.client.authenticate();
    } catch (err) {
      this.logger.fatal('Failed to authenticate - cannot continue', { error: err.message });
      process.exit(1);
    }

    let devices = [];
    let trips = [];
    let faults = [];

    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - CONFIG.output.daysLookback);

    try {
      devices = await this.client.getVehicles();
    } catch (err) {
      this.logger.warn('Failed to fetch vehicles - continuing with empty list');
      devices = [];
    }

    try {
      trips = await this.client.getTrips(cutoffDate);
    } catch (err) {
      this.logger.warn('Failed to fetch trips - continuing with empty data');
      trips = [];
    }

    try {
      faults = await this.client.getFaultData(cutoffDate);
    } catch (err) {
      this.logger.warn('Failed to fetch faults - continuing with empty data');
      faults = [];
    }

    this.logger.info('Data fetch complete', {
      devices: devices.length,
      trips: trips.length,
      faults: faults.length
    });

    try {
      await this.writeAllCsvFiles(devices, trips, faults);
    } catch (err) {
      this.logger.fatal('Failed to write CSV files', { error: err.message });
      process.exit(1);
    }

    const endTime = new Date();
    const durationMs = endTime - startTime;

    this.logger.info('='.repeat(60));
    this.logger.info('Geotab Data Connector - Complete');
    this.logger.info('='.repeat(60));
    this.logger.info('Summary', {
      duration: `${durationMs}ms`,
      vehiclesProcessed: devices.length,
      tripsProcessed: trips.length,
      faultsProcessed: faults.length
    });
  }

  async writeAllCsvFiles(devices, trips, faults) {
    const baselineData = this.transformer.transformBaselineData(devices);
    this.csvWriter.writeFile(
      path.join(this.outputFolder, 'fleet_baseline_current.csv'),
      ['Vehicle ID', 'Vehicle Name', 'Odometer (Miles)', 'Last Communication', 'Status'],
      baselineData
    );

    const opsData = this.transformer.transformOpsData(devices, trips);
    this.csvWriter.writeFile(
      path.join(this.outputFolder, 'fleet_ops_30d.csv'),
      ['Vehicle ID', 'Miles (30D)', 'Idle Hours (30D)', 'Trips (30D)', 'Miles/Week', 'Idle Hours/Day'],
      opsData
    );

    const faultSummary = this.transformer.transformFaultData(devices, faults);
    this.csvWriter.writeFile(
      path.join(this.outputFolder, 'fleet_faults_30d.csv'),
      ['Device ID', 'Fault Count (30D)', 'Top Fault Codes', 'Has Active Fault'],
      faultSummary
    );

    const activeFaults = this.transformer.transformActiveFaults(faults);
    if (activeFaults.length > 0) {
      this.csvWriter.writeFile(
        path.join(this.outputFolder, 'fleet_faults_active.csv'),
        ['Device ID', 'Fault Code', 'Severity', 'Date Time', 'Source'],
        activeFaults
      );
    } else {
      this.logger.info('No active faults found - skipping fleet_faults_active.csv');
    }

    const qualityData = this.transformer.transformDataQuality(devices, trips, faults);
    this.csvWriter.writeFile(
      path.join(this.outputFolder, 'fleet_data_quality.csv'),
      ['Vehicle ID', 'Vehicle Name', 'Last Communication', 'Offline (>24h)', 'Has 30D Activity', 'Has Odometer Data', 'Quality Flags'],
      qualityData
    );
  }
}

// ============================================================================
// MAIN ENTRY POINT
// ============================================================================

async function main() {
  const connector = new GeotabConnector();

  try {
    await connector.run();
    process.exit(0);
  } catch (err) {
    console.error('Unexpected error:', err);
    process.exit(1);
  }
}

main();
