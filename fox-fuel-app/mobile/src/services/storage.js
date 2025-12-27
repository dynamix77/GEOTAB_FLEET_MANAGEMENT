import AsyncStorage from '@react-native-async-storage/async-storage';

class StorageService {
  async setToken(token) {
    await AsyncStorage.setItem('token', token);
  }

  async getToken() {
    return await AsyncStorage.getItem('token');
  }

  async clearToken() {
    await AsyncStorage.removeItem('token');
  }

  async saveVehicles(vehicles) {
    await AsyncStorage.setItem('vehicles', JSON.stringify(vehicles));
  }

  async getVehicles() {
    const data = await AsyncStorage.getItem('vehicles');
    return data ? JSON.parse(data) : [];
  }

  async saveScan(scan) {
    const scans = await this.getScans();
    scans.unshift({
      ...scan,
      id: Date.now().toString(),
      timestamp: new Date().toISOString(),
      synced: false,
    });
    await AsyncStorage.setItem('scans', JSON.stringify(scans));
  }

  async getScans() {
    const data = await AsyncStorage.getItem('scans');
    return data ? JSON.parse(data) : [];
  }

  async markScanSynced(scanId) {
    const scans = await this.getScans();
    const updated = scans.map(scan =>
      scan.id === scanId ? { ...scan, synced: true } : scan
    );
    await AsyncStorage.setItem('scans', JSON.stringify(updated));
  }

  async getUnsyncedScans() {
    const scans = await this.getScans();
    return scans.filter(scan => !scan.synced);
  }

  async clearScans() {
    await AsyncStorage.removeItem('scans');
  }

  async saveSettings(settings) {
    await AsyncStorage.setItem('settings', JSON.stringify(settings));
  }

  async getSettings() {
    const data = await AsyncStorage.getItem('settings');
    return data ? JSON.parse(data) : {
      apiUrl: 'http://localhost:3000/api',
      offlineMode: false,
      autoSync: true,
    };
  }

  async clearAll() {
    await AsyncStorage.clear();
  }
}

export default new StorageService();
