import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import colors from '../utils/colors';

export default function BluetoothStatus({ isConnected, deviceName, isConnecting }) {
  let statusColor = colors.danger;
  let statusText = 'Disconnected';

  if (isConnected) {
    statusColor = colors.success;
    statusText = 'Connected';
  } else if (isConnecting) {
    statusColor = colors.warning;
    statusText = 'Connecting...';
  }

  return (
    <View style={styles.container}>
      <View style={[styles.dot, { backgroundColor: statusColor }]} />
      <View style={styles.info}>
        <Text style={styles.status}>{statusText}</Text>
        {deviceName && <Text style={styles.device}>{deviceName}</Text>}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    padding: 16,
    borderRadius: 12,
  },
  dot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 12,
  },
  info: {
    flex: 1,
  },
  status: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  device: {
    fontSize: 13,
    color: colors.textSecondary,
    marginTop: 2,
  },
});
