import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  RefreshControl,
  Alert,
} from 'react-native';
import storage from '../services/storage';
import api from '../services/api';
import colors, { getSeverityColor } from '../utils/colors';
import { formatDateTime, timeAgo } from '../utils/helpers';

export default function HistoryScreen({ navigation }) {
  const [scans, setScans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [pendingCount, setPendingCount] = useState(0);

  useEffect(() => {
    loadScans();
  }, []);

  const loadScans = async () => {
    try {
      const localScans = await storage.getScans();
      setScans(localScans);

      const pending = localScans.filter((s) => !s.synced).length;
      setPendingCount(pending);
    } catch (err) {
      console.log('Failed to load scans:', err.message);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadScans();
    setRefreshing(false);
  }, []);

  const syncScans = async () => {
    setSyncing(true);
    try {
      const unsyncedScans = await storage.getUnsyncedScans();

      for (const scan of unsyncedScans) {
        try {
          await api.post('/scans', scan);
          await storage.markScanSynced(scan.id);
        } catch (err) {
          console.log(`Failed to sync scan ${scan.id}:`, err.message);
        }
      }

      await loadScans();
      Alert.alert('Sync Complete', 'Scans have been synced with the server');
    } catch (err) {
      Alert.alert('Sync Failed', 'Unable to sync scans. Please try again later.');
    } finally {
      setSyncing(false);
    }
  };

  const clearHistory = () => {
    Alert.alert(
      'Clear History',
      'Are you sure you want to clear all scan history?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear',
          style: 'destructive',
          onPress: async () => {
            await storage.clearScans();
            setScans([]);
            setPendingCount(0);
          },
        },
      ]
    );
  };

  const viewScanDetails = (scan) => {
    Alert.alert(
      `Scan - Unit #${scan.vehicle?.number || 'Unknown'}`,
      `Date: ${formatDateTime(scan.timestamp)}\n\nFault Codes: ${
        scan.faultCodes?.map((c) => c.code).join(', ') || 'None'
      }\n\nSeverity: ${scan.diagnosis?.severity || 'Unknown'}\n\nDiagnosis: ${
        scan.diagnosis?.diagnosis || 'N/A'
      }`,
      [{ text: 'OK' }]
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading scan history...</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          colors={[colors.primary]}
        />
      }
    >
      {/* Sync Status */}
      {pendingCount > 0 && (
        <View style={styles.syncCard}>
          <View style={styles.syncInfo}>
            <Text style={styles.syncTitle}>{pendingCount} Pending Sync</Text>
            <Text style={styles.syncText}>
              {pendingCount} scan(s) waiting to be synced
            </Text>
          </View>
          <TouchableOpacity
            style={[styles.syncButton, syncing && styles.syncButtonDisabled]}
            onPress={syncScans}
            disabled={syncing}
          >
            <Text style={styles.syncButtonText}>
              {syncing ? 'Syncing...' : 'Sync Now'}
            </Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Stats */}
      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{scans.length}</Text>
          <Text style={styles.statLabel}>Total Scans</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={[styles.statNumber, { color: colors.success }]}>
            {scans.filter((s) => s.synced).length}
          </Text>
          <Text style={styles.statLabel}>Synced</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={[styles.statNumber, { color: colors.warning }]}>
            {pendingCount}
          </Text>
          <Text style={styles.statLabel}>Pending</Text>
        </View>
      </View>

      {/* Scan History List */}
      <View style={styles.historySection}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Scan History</Text>
          {scans.length > 0 && (
            <TouchableOpacity onPress={clearHistory}>
              <Text style={styles.clearButton}>Clear All</Text>
            </TouchableOpacity>
          )}
        </View>

        {scans.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>📋</Text>
            <Text style={styles.emptyTitle}>No Scans Yet</Text>
            <Text style={styles.emptyText}>
              Scan a vehicle to see history here
            </Text>
          </View>
        ) : (
          scans.map((scan, index) => (
            <TouchableOpacity
              key={scan.id || index}
              style={styles.scanItem}
              onPress={() => viewScanDetails(scan)}
            >
              <View style={styles.scanHeader}>
                <View style={styles.scanInfo}>
                  <Text style={styles.scanVehicle}>
                    Unit #{scan.vehicle?.number || 'Unknown'}
                  </Text>
                  <Text style={styles.scanDate}>
                    {timeAgo(scan.timestamp)}
                  </Text>
                </View>
                <View style={styles.scanStatus}>
                  {scan.diagnosis?.severity && (
                    <View
                      style={[
                        styles.severityBadge,
                        {
                          backgroundColor:
                            getSeverityColor(scan.diagnosis.severity) + '20',
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.severityText,
                          { color: getSeverityColor(scan.diagnosis.severity) },
                        ]}
                      >
                        {scan.diagnosis.severity}
                      </Text>
                    </View>
                  )}
                  <View
                    style={[
                      styles.syncBadge,
                      {
                        backgroundColor: scan.synced
                          ? colors.successBg
                          : colors.warningBg,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.syncBadgeText,
                        {
                          color: scan.synced ? colors.success : colors.warning,
                        },
                      ]}
                    >
                      {scan.synced ? '✓ Synced' : 'Pending'}
                    </Text>
                  </View>
                </View>
              </View>

              {scan.faultCodes && scan.faultCodes.length > 0 && (
                <View style={styles.codesRow}>
                  {scan.faultCodes.slice(0, 3).map((code, i) => (
                    <View key={i} style={styles.codeBadge}>
                      <Text style={styles.codeBadgeText}>{code.code}</Text>
                    </View>
                  ))}
                  {scan.faultCodes.length > 3 && (
                    <View style={styles.codeBadge}>
                      <Text style={styles.codeBadgeText}>
                        +{scan.faultCodes.length - 3}
                      </Text>
                    </View>
                  )}
                </View>
              )}

              {scan.diagnosis?.diagnosis && (
                <Text style={styles.diagnosisPreview} numberOfLines={2}>
                  {scan.diagnosis.diagnosis}
                </Text>
              )}
            </TouchableOpacity>
          ))
        )}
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background,
  },
  loadingText: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  syncCard: {
    backgroundColor: colors.warningBg,
    margin: 16,
    padding: 16,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  syncInfo: {
    flex: 1,
  },
  syncTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.warning,
  },
  syncText: {
    fontSize: 13,
    color: colors.textSecondary,
    marginTop: 2,
  },
  syncButton: {
    backgroundColor: colors.warning,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  syncButtonDisabled: {
    opacity: 0.5,
  },
  syncButtonText: {
    color: colors.white,
    fontWeight: '600',
    fontSize: 14,
  },
  statsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 12,
    marginBottom: 16,
  },
  statCard: {
    flex: 1,
    backgroundColor: colors.white,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.textPrimary,
  },
  statLabel: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 4,
  },
  historySection: {
    paddingHorizontal: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  clearButton: {
    fontSize: 14,
    color: colors.danger,
    fontWeight: '500',
  },
  emptyState: {
    backgroundColor: colors.white,
    padding: 40,
    borderRadius: 12,
    alignItems: 'center',
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  scanItem: {
    backgroundColor: colors.white,
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  scanHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  scanInfo: {
    flex: 1,
  },
  scanVehicle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.textPrimary,
  },
  scanDate: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 2,
  },
  scanStatus: {
    flexDirection: 'row',
    gap: 8,
  },
  severityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  severityText: {
    fontSize: 10,
    fontWeight: 'bold',
  },
  syncBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  syncBadgeText: {
    fontSize: 10,
    fontWeight: '600',
  },
  codesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 8,
  },
  codeBadge: {
    backgroundColor: colors.dangerBg,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
  },
  codeBadgeText: {
    fontSize: 11,
    color: colors.danger,
    fontWeight: '600',
  },
  diagnosisPreview: {
    fontSize: 13,
    color: colors.textSecondary,
    lineHeight: 18,
  },
});
