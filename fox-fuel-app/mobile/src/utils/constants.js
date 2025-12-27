// Fox Fuel Mobile App Constants

// Fleet vehicles
export const VEHICLES = [
  { id: '1', number: '117', year: 2019, make: 'Freightliner', model: 'M2 106', vin: 'VIN117XXX' },
  { id: '2', number: '118', year: 2020, make: 'Freightliner', model: 'M2 106', vin: 'VIN118XXX' },
  { id: '3', number: '119', year: 2018, make: 'Freightliner', model: 'M2 106', vin: 'VIN119XXX' },
  { id: '4', number: '120', year: 2021, make: 'Freightliner', model: 'M2 106', vin: 'VIN120XXX' },
  { id: '5', number: '121', year: 2019, make: 'Freightliner', model: 'M2 106', vin: 'VIN121XXX' },
  { id: '6', number: '122', year: 2020, make: 'Freightliner', model: 'M2 106', vin: 'VIN122XXX' },
  { id: '7', number: '123', year: 2017, make: 'Freightliner', model: 'M2 106', vin: 'VIN123XXX' },
  { id: '8', number: '124', year: 2022, make: 'Freightliner', model: 'M2 106', vin: 'VIN124XXX' },
  { id: '9', number: '125', year: 2018, make: 'Freightliner', model: 'M2 106', vin: 'VIN125XXX' },
];

// API Configuration
export const API_CONFIG = {
  baseUrl: process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000/api',
  timeout: 10000,
};

// Bluetooth device patterns
export const BLUETOOTH_DEVICES = {
  ANCEL_HD120: 'ANCEL_HD120',
  SUPPORTED_PREFIXES: ['ANCEL', 'OBD', 'ELM327'],
};

// Scan status
export const SCAN_STATUS = {
  IDLE: 'idle',
  CONNECTING: 'connecting',
  SCANNING: 'scanning',
  COMPLETE: 'complete',
  ERROR: 'error',
};

// Severity levels
export const SEVERITY = {
  RED: 'RED',
  YELLOW: 'YELLOW',
  GREEN: 'GREEN',
};

// Severity labels
export const SEVERITY_LABELS = {
  RED: 'URGENT - Park immediately',
  YELLOW: 'WARNING - Plan repair',
  GREEN: 'MONITOR - No immediate action needed',
};

// Sync status
export const SYNC_STATUS = {
  SYNCED: 'synced',
  PENDING: 'pending',
  ERROR: 'error',
};

// Screen names
export const SCREENS = {
  HOME: 'Home',
  SCAN: 'Scan',
  DIAGNOSIS: 'Diagnosis',
  FLEET_STATUS: 'FleetStatus',
  HISTORY: 'History',
  SETTINGS: 'Settings',
};

// Storage keys
export const STORAGE_KEYS = {
  TOKEN: 'token',
  VEHICLES: 'vehicles',
  SCANS: 'scans',
  SETTINGS: 'settings',
};

// Refresh intervals (in milliseconds)
export const REFRESH_INTERVALS = {
  FLEET_STATUS: 30000, // 30 seconds
  SYNC_CHECK: 60000, // 1 minute
};

export default {
  VEHICLES,
  API_CONFIG,
  BLUETOOTH_DEVICES,
  SCAN_STATUS,
  SEVERITY,
  SEVERITY_LABELS,
  SYNC_STATUS,
  SCREENS,
  STORAGE_KEYS,
  REFRESH_INTERVALS,
};
