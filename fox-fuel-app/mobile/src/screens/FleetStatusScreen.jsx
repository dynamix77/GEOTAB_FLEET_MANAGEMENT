import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import api from '../services/api';
import storage from '../services/storage';
import colors, { getHealthColor, getSeverityColor } from '../utils/colors';
import { timeAgo } from '../utils/helpers';
import { VEHICLES } from '../utils/constants';

export default function FleetStatusScreen() {
  const [fleetData, setFleetData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [lastSync, setLastSync] = useState(null);
  const [isOnline, setIsOnline] = useState(true);

  useEffect(() => {
    fetchFleetStatus();

    // Auto-refresh every 30 seconds
    const interval = setInterval(fetchFleetStatus, 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchFleetStatus = async () => {
    try {
      // Try to fetch from backend
      const response = await api.get('/geotab/dashboard');
      setFleetData(response.data);
      setLastSync(new Date().toISOString());
      setIsOnline(true);
    } catch (err) {
      console.log('Fleet status fetch failed:', err.message);
      setIsOnline(false);

      // Generate mock data if API fails
      if (!fleetData) {
        const mockData = generateMockFleetData();
        setFleetData(mockData);
      }
    } finally {
      setLoading(false);
    }
  };

  const generateMockFleetData = () => {
    const vehicles = VEHICLES.map((v) => ({
      ...v,
      status: Math.random() > 0.2 ? 'online' : 'offline',
      health_score: Math.floor(Math.random() * 40) + 60,
      active_faults: Math.floor(Math.random() * 4),
      last_location: 'San Diego, CA',
      last_seen: new Date(
        Date.now() - Math.random() * 3600000
      ).toISOString(),
    }));

    const onlineCount = vehicles.filter((v) => v.status === 'online').length;
    const totalFaults = vehicles.reduce((acc, v) => acc + v.active_faults, 0);
    const criticalCount = vehicles.filter((v) => v.health_score < 40).length;

    return {
      summary: {
        total_vehicles: vehicles.length,
        online: onlineCount,
        offline: vehicles.length - onlineCount,
        total_faults: totalFaults,
        critical: criticalCount,
      },
      vehicles,
    };
  };

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchFleetStatus();
    setRefreshing(false);
  }, []);

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>Loading fleet status...</Text>
      </View>
    );
  }

  const summary = fleetData?.summary || {
    total_vehicles: 0,
    online: 0,
    offline: 0,
    total_faults: 0,
    critical: 0,
  };

  const vehicles = fleetData?.vehicles || [];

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
      {/* Connection Status */}
      <View
        style={[
          styles.connectionBar,
          { backgroundColor: isOnline ? colors.successBg : colors.warningBg },
        ]}
      >
        <View
          style={[
            styles.connectionDot,
            { backgroundColor: isOnline ? colors.success : colors.warning },
          ]}
        />
        <Text
          style={[
            styles.connectionText,
            { color: isOnline ? colors.success : colors.warning },
          ]}
        >
          {isOnline ? 'Connected to Geotab' : 'Offline Mode'}
        </Text>
        {lastSync && (
          <Text style={styles.lastSyncText}>
            Last sync: {timeAgo(lastSync)}
          </Text>
        )}
      </View>

      {/* Summary Cards */}
      <View style={styles.summaryContainer}>
        <View style={styles.summaryRow}>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryNumber}>{summary.total_vehicles}</Text>
            <Text style={styles.summaryLabel}>Total Vehicles</Text>
          </View>
          <View style={[styles.summaryCard, { backgroundColor: colors.successBg }]}>
            <Text style={[styles.summaryNumber, { color: colors.success }]}>
              {summary.online}
            </Text>
            <Text style={styles.summaryLabel}>Online</Text>
          </View>
        </View>
        <View style={styles.summaryRow}>
          <View style={[styles.summaryCard, { backgroundColor: colors.gray100 }]}>
            <Text style={[styles.summaryNumber, { color: colors.gray600 }]}>
              {summary.offline}
            </Text>
            <Text style={styles.summaryLabel}>Offline</Text>
          </View>
          <View style={[styles.summaryCard, { backgroundColor: colors.dangerBg }]}>
            <Text style={[styles.summaryNumber, { color: colors.danger }]}>
              {summary.total_faults}
            </Text>
            <Text style={styles.summaryLabel}>Active Faults</Text>
          </View>
        </View>
      </View>

      {/* Critical Alerts */}
      {summary.critical > 0 && (
        <View style={styles.alertCard}>
          <Text style={styles.alertTitle}>Critical Vehicles</Text>
          <Text style={styles.alertText}>
            {summary.critical} vehicle(s) need immediate attention
          </Text>
        </View>
      )}

      {/* Vehicle List */}
      <View style={styles.vehicleList}>
        <Text style={styles.sectionTitle}>Fleet Overview</Text>
        {vehicles.map((vehicle) => (
          <View key={vehicle.id} style={styles.vehicleItem}>
            <View style={styles.vehicleHeader}>
              <View style={styles.vehicleInfo}>
                <Text style={styles.vehicleNumber}>Unit #{vehicle.number}</Text>
                <View style={styles.statusRow}>
                  <View
                    style={[
                      styles.statusDot,
                      {
                        backgroundColor:
                          vehicle.status === 'online'
                            ? colors.success
                            : colors.gray400,
                      },
                    ]}
                  />
                  <Text style={styles.statusText}>
                    {vehicle.status === 'online' ? 'Online' : 'Offline'}
                  </Text>
                </View>
              </View>
              <View style={styles.vehicleStats}>
                <View
                  style={[
                    styles.healthBadge,
                    { backgroundColor: getHealthColor(vehicle.health_score) + '20' },
                  ]}
                >
                  <Text
                    style={[
                      styles.healthText,
                      { color: getHealthColor(vehicle.health_score) },
                    ]}
                  >
                    {vehicle.health_score}%
                  </Text>
                </View>
              </View>
            </View>
            <View style={styles.vehicleDetails}>
              <Text style={styles.locationText}>
                {vehicle.last_location || 'Location unknown'}
              </Text>
              {vehicle.active_faults > 0 && (
                <View style={styles.faultBadge}>
                  <Text style={styles.faultText}>
                    {vehicle.active_faults} fault(s)
                  </Text>
                </View>
              )}
            </View>
            <View style={styles.healthBar}>
              <View
                style={[
                  styles.healthBarFill,
                  {
                    width: `${vehicle.health_score}%`,
                    backgroundColor: getHealthColor(vehicle.health_score),
                  },
                ]}
              />
            </View>
          </View>
        ))}
      </View>

      {/* Refresh Button */}
      <TouchableOpacity style={styles.refreshButton} onPress={onRefresh}>
        <Text style={styles.refreshButtonText}>Refresh Status</Text>
      </TouchableOpacity>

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
    marginTop: 12,
    fontSize: 14,
    color: colors.textSecondary,
  },
  connectionBar: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    margin: 16,
    marginBottom: 0,
    borderRadius: 8,
  },
  connectionDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8,
  },
  connectionText: {
    fontSize: 14,
    fontWeight: '600',
    flex: 1,
  },
  lastSyncText: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  summaryContainer: {
    padding: 16,
  },
  summaryRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  summaryCard: {
    flex: 1,
    backgroundColor: colors.white,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  summaryNumber: {
    fontSize: 28,
    fontWeight: 'bold',
    color: colors.textPrimary,
  },
  summaryLabel: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 4,
  },
  alertCard: {
    backgroundColor: colors.dangerBg,
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 16,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: colors.danger,
  },
  alertTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.danger,
    marginBottom: 4,
  },
  alertText: {
    fontSize: 14,
    color: colors.textPrimary,
  },
  vehicleList: {
    paddingHorizontal: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: 12,
  },
  vehicleItem: {
    backgroundColor: colors.white,
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  vehicleHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  vehicleInfo: {
    flex: 1,
  },
  vehicleNumber: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.textPrimary,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  statusText: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  vehicleStats: {
    alignItems: 'flex-end',
  },
  healthBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  healthText: {
    fontSize: 14,
    fontWeight: '600',
  },
  vehicleDetails: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  locationText: {
    fontSize: 13,
    color: colors.textSecondary,
    flex: 1,
  },
  faultBadge: {
    backgroundColor: colors.dangerBg,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  faultText: {
    fontSize: 11,
    color: colors.danger,
    fontWeight: '600',
  },
  healthBar: {
    height: 4,
    backgroundColor: colors.gray200,
    borderRadius: 2,
    overflow: 'hidden',
  },
  healthBarFill: {
    height: '100%',
    borderRadius: 2,
  },
  refreshButton: {
    marginHorizontal: 16,
    marginTop: 8,
    padding: 16,
    backgroundColor: colors.primary,
    borderRadius: 12,
    alignItems: 'center',
  },
  refreshButtonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '600',
  },
});
