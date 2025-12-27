import React from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import colors from '../utils/colors';

export default function SyncStatus({ isSyncing, pendingCount, lastSync }) {
  if (isSyncing) {
    return (
      <View style={[styles.container, styles.syncing]}>
        <ActivityIndicator size="small" color={colors.primary} />
        <Text style={styles.syncingText}>Syncing...</Text>
      </View>
    );
  }

  if (pendingCount > 0) {
    return (
      <View style={[styles.container, styles.pending]}>
        <View style={styles.pendingDot} />
        <Text style={styles.pendingText}>
          {pendingCount} pending sync
        </Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, styles.synced]}>
      <Text style={styles.syncedIcon}>✓</Text>
      <Text style={styles.syncedText}>
        {lastSync ? `Last sync: ${lastSync}` : 'All synced'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 8,
    borderRadius: 8,
    gap: 8,
  },
  syncing: {
    backgroundColor: colors.primaryBg,
  },
  syncingText: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: '500',
  },
  pending: {
    backgroundColor: colors.warningBg,
  },
  pendingDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.warning,
  },
  pendingText: {
    color: colors.warning,
    fontSize: 12,
    fontWeight: '500',
  },
  synced: {
    backgroundColor: colors.successBg,
  },
  syncedIcon: {
    color: colors.success,
    fontSize: 12,
    fontWeight: 'bold',
  },
  syncedText: {
    color: colors.success,
    fontSize: 12,
    fontWeight: '500',
  },
});
