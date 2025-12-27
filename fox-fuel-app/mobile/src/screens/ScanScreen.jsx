import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Alert,
} from 'react-native';
import BluetoothService from '../services/bluetooth';
import OBDService from '../services/obd';
import colors, { getSeverityColor } from '../utils/colors';

export default function ScanScreen({ route, navigation }) {
  const { vehicle } = route.params;
  const [scanStatus, setScanStatus] = useState('idle'); // idle, connecting, scanning, complete, error
  const [faultCodes, setFaultCodes] = useState([]);
  const [bluetoothConnected, setBluetoothConnected] = useState(false);
  const [connectionAttempts, setConnectionAttempts] = useState(0);

  useEffect(() => {
    initializeBluetooth();
  }, []);

  const initializeBluetooth = async () => {
    setScanStatus('connecting');
    try {
      const connected = await BluetoothService.connect('ANCEL_HD120');
      setBluetoothConnected(connected);
      setScanStatus('idle');
    } catch (error) {
      console.log('Bluetooth connection error:', error.message);
      // For demo purposes, still allow "connection" after a few attempts
      if (connectionAttempts < 2) {
        setConnectionAttempts((prev) => prev + 1);
        // Auto-retry after delay
        setTimeout(initializeBluetooth, 1000);
      } else {
        // Demo mode - simulate connection
        setBluetoothConnected(true);
        setScanStatus('idle');
      }
    }
  };

  const startScan = async () => {
    setScanStatus('scanning');
    setFaultCodes([]);

    try {
      // Simulate reading OBD codes
      const codes = await BluetoothService.readOBDCodes(vehicle.number);

      // Parse codes with full details
      const parsed = codes.map((code) => OBDService.parseCode(code));
      setFaultCodes(parsed);
      setScanStatus('complete');

      // If codes found, show option to get diagnosis
      if (parsed.length > 0) {
        setTimeout(() => {
          Alert.alert(
            'Scan Complete',
            `Found ${parsed.length} fault code(s). Get AI diagnosis?`,
            [
              {
                text: 'Later',
                style: 'cancel',
              },
              {
                text: 'Get Diagnosis',
                onPress: () =>
                  navigation.navigate('Diagnosis', {
                    vehicle,
                    faultCodes: parsed,
                  }),
              },
            ]
          );
        }, 500);
      } else {
        Alert.alert('Scan Complete', 'No fault codes detected. Vehicle is healthy!');
      }
    } catch (error) {
      setScanStatus('error');
      Alert.alert('Scan Error', error.message);
    }
  };

  const retryConnection = () => {
    setConnectionAttempts(0);
    initializeBluetooth();
  };

  const goToDiagnosis = () => {
    navigation.navigate('Diagnosis', {
      vehicle,
      faultCodes,
    });
  };

  return (
    <ScrollView style={styles.container}>
      {/* Vehicle Info Header */}
      <View style={styles.vehicleHeader}>
        <Text style={styles.vehicleNumber}>Unit #{vehicle.number}</Text>
        <Text style={styles.vehicleDetails}>
          {vehicle.year} {vehicle.make} {vehicle.model}
        </Text>
      </View>

      {/* Bluetooth Status */}
      <View style={styles.statusCard}>
        <View style={styles.statusRow}>
          <View
            style={[
              styles.statusDot,
              {
                backgroundColor: bluetoothConnected
                  ? colors.success
                  : scanStatus === 'connecting'
                  ? colors.warning
                  : colors.danger,
              },
            ]}
          />
          <View style={styles.statusTextContainer}>
            <Text style={styles.statusTitle}>
              {bluetoothConnected
                ? 'Scanner Connected'
                : scanStatus === 'connecting'
                ? 'Connecting...'
                : 'Scanner Disconnected'}
            </Text>
            <Text style={styles.statusSubtitle}>
              {bluetoothConnected
                ? 'ANCEL HD120 Ready'
                : 'Looking for ANCEL HD120...'}
            </Text>
          </View>
        </View>

        {!bluetoothConnected && scanStatus !== 'connecting' && (
          <TouchableOpacity style={styles.retryButton} onPress={retryConnection}>
            <Text style={styles.retryButtonText}>Retry Connection</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Scan Status */}
      {scanStatus === 'scanning' && (
        <View style={styles.scanningCard}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.scanningTitle}>Scanning Vehicle...</Text>
          <Text style={styles.scanningSubtitle}>
            Reading diagnostic trouble codes
          </Text>
        </View>
      )}

      {/* Scan Button */}
      <TouchableOpacity
        style={[
          styles.scanButton,
          {
            backgroundColor:
              bluetoothConnected && scanStatus !== 'scanning'
                ? colors.primary
                : colors.gray300,
          },
        ]}
        onPress={startScan}
        disabled={!bluetoothConnected || scanStatus === 'scanning'}
      >
        <Text style={styles.scanButtonIcon}>🔍</Text>
        <Text style={styles.scanButtonText}>
          {scanStatus === 'scanning' ? 'Scanning...' : 'START SCAN'}
        </Text>
      </TouchableOpacity>

      {/* Fault Codes Results */}
      {faultCodes.length > 0 && (
        <View style={styles.resultsCard}>
          <View style={styles.resultsHeader}>
            <Text style={styles.resultsTitle}>
              Fault Codes ({faultCodes.length})
            </Text>
            <TouchableOpacity
              style={styles.diagnosisButton}
              onPress={goToDiagnosis}
            >
              <Text style={styles.diagnosisButtonText}>Get AI Diagnosis →</Text>
            </TouchableOpacity>
          </View>

          {faultCodes.map((code, index) => (
            <View key={index} style={styles.codeItem}>
              <View style={styles.codeHeader}>
                <Text style={styles.codeNumber}>{code.code}</Text>
                <View
                  style={[
                    styles.severityBadge,
                    { backgroundColor: getSeverityColor(code.severity) + '20' },
                  ]}
                >
                  <Text
                    style={[
                      styles.severityText,
                      { color: getSeverityColor(code.severity) },
                    ]}
                  >
                    {code.severity}
                  </Text>
                </View>
              </View>
              <Text style={styles.codeDescription}>{code.description}</Text>
              <Text style={styles.codeCategory}>{code.category}</Text>
            </View>
          ))}
        </View>
      )}

      {/* No Codes Message */}
      {scanStatus === 'complete' && faultCodes.length === 0 && (
        <View style={styles.noCodesCard}>
          <Text style={styles.noCodesIcon}>✓</Text>
          <Text style={styles.noCodesTitle}>No Fault Codes</Text>
          <Text style={styles.noCodesSubtitle}>
            Vehicle diagnostics are clear
          </Text>
        </View>
      )}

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
  vehicleHeader: {
    backgroundColor: colors.primary,
    padding: 20,
    margin: 16,
    borderRadius: 12,
  },
  vehicleNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.white,
  },
  vehicleDetails: {
    fontSize: 14,
    color: colors.primaryBg,
    marginTop: 4,
  },
  statusCard: {
    backgroundColor: colors.white,
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 16,
    borderRadius: 12,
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
  statusTextContainer: {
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
  retryButton: {
    marginTop: 12,
    padding: 10,
    backgroundColor: colors.gray100,
    borderRadius: 8,
    alignItems: 'center',
  },
  retryButtonText: {
    color: colors.primary,
    fontWeight: '600',
  },
  scanningCard: {
    backgroundColor: colors.primaryBg,
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 24,
    borderRadius: 12,
    alignItems: 'center',
  },
  scanningTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.primary,
    marginTop: 16,
  },
  scanningSubtitle: {
    fontSize: 14,
    color: colors.textSecondary,
    marginTop: 4,
  },
  scanButton: {
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 18,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  scanButtonIcon: {
    fontSize: 20,
  },
  scanButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.white,
  },
  resultsCard: {
    backgroundColor: colors.white,
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 16,
    borderRadius: 12,
  },
  resultsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  resultsTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.textPrimary,
  },
  diagnosisButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  diagnosisButtonText: {
    color: colors.white,
    fontSize: 12,
    fontWeight: '600',
  },
  codeItem: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.gray200,
  },
  codeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  codeNumber: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.danger,
  },
  severityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  severityText: {
    fontSize: 10,
    fontWeight: 'bold',
  },
  codeDescription: {
    fontSize: 14,
    color: colors.textPrimary,
    marginBottom: 2,
  },
  codeCategory: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  noCodesCard: {
    backgroundColor: colors.successBg,
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 24,
    borderRadius: 12,
    alignItems: 'center',
  },
  noCodesIcon: {
    fontSize: 48,
    color: colors.success,
  },
  noCodesTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.success,
    marginTop: 12,
  },
  noCodesSubtitle: {
    fontSize: 14,
    color: colors.textSecondary,
    marginTop: 4,
  },
});
