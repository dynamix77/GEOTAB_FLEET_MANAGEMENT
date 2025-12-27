import React, { useState, useEffect, useContext } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Switch,
  TextInput,
  Alert,
} from 'react-native';
import storage from '../services/storage';
import BluetoothService from '../services/bluetooth';
import colors from '../utils/colors';
import { AuthContext } from '../context/AuthContext';

export default function SettingsScreen() {
  const authContext = useContext(AuthContext);
  const [settings, setSettings] = useState({
    apiUrl: 'http://localhost:3000/api',
    offlineMode: false,
    autoSync: true,
  });
  const [bluetoothStatus, setBluetoothStatus] = useState({
    isConnected: false,
    deviceName: null,
  });
  const [availableDevices, setAvailableDevices] = useState([]);
  const [scanning, setScanning] = useState(false);

  useEffect(() => {
    loadSettings();
    checkBluetoothStatus();
  }, []);

  const loadSettings = async () => {
    const savedSettings = await storage.getSettings();
    setSettings(savedSettings);
  };

  const saveSettings = async (newSettings) => {
    setSettings(newSettings);
    await storage.saveSettings(newSettings);
  };

  const checkBluetoothStatus = () => {
    const status = BluetoothService.getConnectionStatus();
    setBluetoothStatus(status);
  };

  const scanForDevices = async () => {
    setScanning(true);
    try {
      const devices = await BluetoothService.scanForDevices();
      setAvailableDevices(devices);
    } catch (err) {
      Alert.alert('Scan Error', 'Failed to scan for Bluetooth devices');
    } finally {
      setScanning(false);
    }
  };

  const connectToDevice = async (device) => {
    try {
      await BluetoothService.connect(device.name);
      checkBluetoothStatus();
      Alert.alert('Connected', `Connected to ${device.name}`);
    } catch (err) {
      Alert.alert('Connection Failed', `Could not connect to ${device.name}`);
    }
  };

  const disconnectDevice = async () => {
    await BluetoothService.disconnect();
    checkBluetoothStatus();
  };

  const clearCache = async () => {
    Alert.alert(
      'Clear Cache',
      'This will clear all cached data including scan history. Continue?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear',
          style: 'destructive',
          onPress: async () => {
            await storage.clearAll();
            Alert.alert('Cache Cleared', 'All cached data has been cleared');
          },
        },
      ]
    );
  };

  const signOut = async () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign Out',
        onPress: async () => {
          await authContext.signOut();
        },
      },
    ]);
  };

  return (
    <ScrollView style={styles.container}>
      {/* Bluetooth Settings */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Bluetooth Scanner</Text>

        <View style={styles.card}>
          <View style={styles.statusRow}>
            <View
              style={[
                styles.statusDot,
                {
                  backgroundColor: bluetoothStatus.isConnected
                    ? colors.success
                    : colors.gray400,
                },
              ]}
            />
            <View style={styles.statusInfo}>
              <Text style={styles.statusTitle}>
                {bluetoothStatus.isConnected
                  ? 'Connected'
                  : 'Not Connected'}
              </Text>
              {bluetoothStatus.deviceName && (
                <Text style={styles.statusSubtitle}>
                  {bluetoothStatus.deviceName}
                </Text>
              )}
            </View>
            {bluetoothStatus.isConnected ? (
              <TouchableOpacity
                style={styles.disconnectButton}
                onPress={disconnectDevice}
              >
                <Text style={styles.disconnectButtonText}>Disconnect</Text>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity
                style={[styles.scanButton, scanning && styles.scanButtonDisabled]}
                onPress={scanForDevices}
                disabled={scanning}
              >
                <Text style={styles.scanButtonText}>
                  {scanning ? 'Scanning...' : 'Scan'}
                </Text>
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Available Devices */}
        {availableDevices.length > 0 && (
          <View style={styles.deviceList}>
            <Text style={styles.deviceListTitle}>Available Devices</Text>
            {availableDevices.map((device) => (
              <TouchableOpacity
                key={device.id}
                style={styles.deviceItem}
                onPress={() => connectToDevice(device)}
              >
                <Text style={styles.deviceName}>{device.name}</Text>
                <Text style={styles.deviceAddress}>{device.address}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </View>

      {/* API Settings */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Backend Connection</Text>

        <View style={styles.card}>
          <Text style={styles.inputLabel}>API URL</Text>
          <TextInput
            style={styles.input}
            value={settings.apiUrl}
            onChangeText={(text) =>
              saveSettings({ ...settings, apiUrl: text })
            }
            placeholder="http://localhost:3000/api"
            autoCapitalize="none"
            autoCorrect={false}
          />
        </View>
      </View>

      {/* Sync Settings */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Sync Settings</Text>

        <View style={styles.card}>
          <View style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingTitle}>Offline Mode</Text>
              <Text style={styles.settingSubtitle}>
                Work without internet connection
              </Text>
            </View>
            <Switch
              value={settings.offlineMode}
              onValueChange={(value) =>
                saveSettings({ ...settings, offlineMode: value })
              }
              trackColor={{ false: colors.gray300, true: colors.primary }}
              thumbColor={colors.white}
            />
          </View>

          <View style={styles.divider} />

          <View style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingTitle}>Auto Sync</Text>
              <Text style={styles.settingSubtitle}>
                Automatically sync when online
              </Text>
            </View>
            <Switch
              value={settings.autoSync}
              onValueChange={(value) =>
                saveSettings({ ...settings, autoSync: value })
              }
              trackColor={{ false: colors.gray300, true: colors.primary }}
              thumbColor={colors.white}
            />
          </View>
        </View>
      </View>

      {/* Data Management */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Data Management</Text>

        <View style={styles.card}>
          <TouchableOpacity style={styles.actionRow} onPress={clearCache}>
            <Text style={styles.actionText}>Clear Cache</Text>
            <Text style={styles.actionArrow}>→</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* App Info */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>About</Text>

        <View style={styles.card}>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>App Version</Text>
            <Text style={styles.infoValue}>1.0.0</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Build</Text>
            <Text style={styles.infoValue}>Week 5 - Mobile App</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Platform</Text>
            <Text style={styles.infoValue}>React Native + Expo</Text>
          </View>
        </View>
      </View>

      {/* Sign Out */}
      <View style={styles.section}>
        <TouchableOpacity style={styles.signOutButton} onPress={signOut}>
          <Text style={styles.signOutButtonText}>Sign Out</Text>
        </TouchableOpacity>
      </View>

      {/* Bottom spacing */}
      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  section: {
    paddingHorizontal: 16,
    marginTop: 24,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textSecondary,
    marginBottom: 12,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  card: {
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: 16,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 12,
  },
  statusInfo: {
    flex: 1,
  },
  statusTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  statusSubtitle: {
    fontSize: 13,
    color: colors.textSecondary,
    marginTop: 2,
  },
  scanButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  scanButtonDisabled: {
    opacity: 0.5,
  },
  scanButtonText: {
    color: colors.white,
    fontWeight: '600',
    fontSize: 14,
  },
  disconnectButton: {
    backgroundColor: colors.dangerBg,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  disconnectButtonText: {
    color: colors.danger,
    fontWeight: '600',
    fontSize: 14,
  },
  deviceList: {
    marginTop: 16,
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: 16,
  },
  deviceListTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textSecondary,
    marginBottom: 12,
  },
  deviceItem: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.gray200,
  },
  deviceName: {
    fontSize: 16,
    fontWeight: '500',
    color: colors.textPrimary,
  },
  deviceAddress: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 2,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.textSecondary,
    marginBottom: 8,
  },
  input: {
    backgroundColor: colors.gray100,
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: colors.textPrimary,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },
  settingInfo: {
    flex: 1,
  },
  settingTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: colors.textPrimary,
  },
  settingSubtitle: {
    fontSize: 13,
    color: colors.textSecondary,
    marginTop: 2,
  },
  divider: {
    height: 1,
    backgroundColor: colors.gray200,
    marginVertical: 8,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
  },
  actionText: {
    flex: 1,
    fontSize: 16,
    color: colors.danger,
    fontWeight: '500',
  },
  actionArrow: {
    fontSize: 18,
    color: colors.gray400,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
  },
  infoLabel: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  infoValue: {
    fontSize: 14,
    color: colors.textPrimary,
    fontWeight: '500',
  },
  signOutButton: {
    backgroundColor: colors.white,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.danger,
  },
  signOutButtonText: {
    color: colors.danger,
    fontSize: 16,
    fontWeight: '600',
  },
});
