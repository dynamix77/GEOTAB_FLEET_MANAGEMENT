// Bluetooth Service for ANCEL HD120 Scanner
// This is a mock implementation - real Bluetooth integration requires native modules

class BluetoothService {
  constructor() {
    this.device = null;
    this.isConnected = false;
    this.deviceName = null;
  }

  async scanForDevices() {
    // In real implementation, use react-native-bluetooth-classic
    // For now, return mock available devices
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve([
          { id: '1', name: 'ANCEL_HD120', address: '00:11:22:33:44:55' },
          { id: '2', name: 'OBD_Scanner_1', address: '00:11:22:33:44:56' },
        ]);
      }, 1000);
    });
  }

  async connect(deviceName) {
    return new Promise((resolve, reject) => {
      console.log(`Connecting to ${deviceName}...`);

      // Simulate connection delay
      setTimeout(() => {
        if (deviceName.includes('ANCEL') || deviceName.includes('OBD')) {
          this.isConnected = true;
          this.deviceName = deviceName;
          console.log(`Connected to ${deviceName}`);
          resolve(true);
        } else {
          reject(new Error('Device not found'));
        }
      }, 1500);
    });
  }

  async disconnect() {
    return new Promise((resolve) => {
      setTimeout(() => {
        this.isConnected = false;
        this.deviceName = null;
        console.log('Disconnected from Bluetooth device');
        resolve(true);
      }, 500);
    });
  }

  async readOBDCodes(vehicleNumber) {
    if (!this.isConnected) {
      throw new Error('Not connected to scanner');
    }

    return new Promise((resolve) => {
      console.log(`Reading OBD codes for vehicle ${vehicleNumber}...`);

      // Simulate scan delay
      setTimeout(() => {
        // Return mock fault codes based on vehicle number for testing
        const mockCodesMap = {
          '117': ['P0087', 'P0171'],
          '118': ['P0420', 'P0128'],
          '119': ['P0100', 'P0101'],
          '120': [],
          '121': ['P0606'],
          '122': ['P0500', 'P0171', 'P0128'],
          '123': ['P0087'],
          '124': [],
          '125': ['P0300', 'P0301', 'P0302'],
        };

        const codes = mockCodesMap[vehicleNumber] || ['P0100'];
        console.log(`Found codes: ${codes.join(', ')}`);
        resolve(codes);
      }, 2000);
    });
  }

  getConnectionStatus() {
    return {
      isConnected: this.isConnected,
      deviceName: this.deviceName,
    };
  }

  // Send raw OBD-II command (for future real implementation)
  async sendCommand(command) {
    if (!this.isConnected) {
      throw new Error('Not connected to scanner');
    }

    return new Promise((resolve) => {
      setTimeout(() => {
        // Mock response
        resolve(`Response to: ${command}`);
      }, 500);
    });
  }
}

export default new BluetoothService();
