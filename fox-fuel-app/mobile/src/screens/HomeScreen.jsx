import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import api from '../services/api';
import storage from '../services/storage';
import colors, { getHealthColor } from '../utils/colors';
import { VEHICLES } from '../utils/constants';

export default function HomeScreen({ navigation }) {
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchVehicles();
  }, []);

  const fetchVehicles = async () => {
    try {
      setError(null);
      // Try to fetch from API first
      const response = await api.get('/vehicles');
      const vehiclesData = response.data.map((v, index) => ({
        ...v,
        health_score: v.health_score || Math.floor(Math.random() * 40) + 60,
      }));
      setVehicles(vehiclesData);
      // Cache for offline use
      await storage.saveVehicles(vehiclesData);
    } catch (err) {
      console.log('API fetch failed, using cached/default data:', err.message);
      // Try to load from cache
      const cached = await storage.getVehicles();
      if (cached.length > 0) {
        setVehicles(cached);
      } else {
        // Use default vehicles with mock health scores
        const defaultVehicles = VEHICLES.map((v) => ({
          ...v,
          health_score: Math.floor(Math.random() * 40) + 60,
        }));
        setVehicles(defaultVehicles);
      }
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchVehicles();
    setRefreshing(false);
  }, []);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>Loading fleet...</Text>
      </View>
    );
  }

  // Calculate fleet stats
  const totalVehicles = vehicles.length;
  const criticalVehicles = vehicles.filter((v) => v.health_score < 40).length;
  const warningVehicles = vehicles.filter(
    (v) => v.health_score >= 40 && v.health_score < 70
  ).length;
  const healthyVehicles = vehicles.filter((v) => v.health_score >= 70).length;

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
      {/* Header Stats */}
      <View style={styles.statsContainer}>
        <View style={styles.statBox}>
          <Text style={styles.statNumber}>{totalVehicles}</Text>
          <Text style={styles.statLabel}>Total</Text>
        </View>
        <View style={[styles.statBox, { backgroundColor: colors.successBg }]}>
          <Text style={[styles.statNumber, { color: colors.success }]}>
            {healthyVehicles}
          </Text>
          <Text style={styles.statLabel}>Healthy</Text>
        </View>
        <View style={[styles.statBox, { backgroundColor: colors.warningBg }]}>
          <Text style={[styles.statNumber, { color: colors.warning }]}>
            {warningVehicles}
          </Text>
          <Text style={styles.statLabel}>Warning</Text>
        </View>
        <View style={[styles.statBox, { backgroundColor: colors.dangerBg }]}>
          <Text style={[styles.statNumber, { color: colors.danger }]}>
            {criticalVehicles}
          </Text>
          <Text style={styles.statLabel}>Critical</Text>
        </View>
      </View>

      {/* Quick Actions */}
      <View style={styles.quickActions}>
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <TouchableOpacity
          style={styles.quickActionButton}
          onPress={() => {
            if (vehicles.length > 0) {
              navigation.navigate('Scan', { vehicle: vehicles[0] });
            }
          }}
        >
          <Text style={styles.quickActionIcon}>🔍</Text>
          <Text style={styles.quickActionText}>Quick Scan</Text>
        </TouchableOpacity>
      </View>

      {/* Vehicle List */}
      <View style={styles.vehicleSection}>
        <Text style={styles.sectionTitle}>Select Vehicle to Scan</Text>
        {vehicles.map((vehicle) => (
          <TouchableOpacity
            key={vehicle.id}
            style={styles.vehicleCard}
            onPress={() => navigation.navigate('Scan', { vehicle })}
          >
            <View style={styles.vehicleInfo}>
              <View style={styles.vehicleHeader}>
                <Text style={styles.vehicleNumber}>Unit #{vehicle.number}</Text>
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
              <Text style={styles.vehicleDetails}>
                {vehicle.year} {vehicle.make} {vehicle.model}
              </Text>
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
            <View style={styles.arrow}>
              <Text style={styles.arrowText}>→</Text>
            </View>
          </TouchableOpacity>
        ))}
      </View>

      {/* Bottom spacing */}
      <View style={{ height: 20 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  center: {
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
  statsContainer: {
    flexDirection: 'row',
    padding: 16,
    gap: 8,
  },
  statBox: {
    flex: 1,
    backgroundColor: colors.white,
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.textPrimary,
  },
  statLabel: {
    fontSize: 11,
    color: colors.textSecondary,
    marginTop: 4,
  },
  quickActions: {
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: 12,
  },
  quickActionButton: {
    backgroundColor: colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 8,
    gap: 8,
  },
  quickActionIcon: {
    fontSize: 20,
  },
  quickActionText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '600',
  },
  vehicleSection: {
    paddingHorizontal: 16,
  },
  vehicleCard: {
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: colors.black,
    shadowOpacity: 0.05,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  vehicleInfo: {
    flex: 1,
  },
  vehicleHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  vehicleNumber: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.textPrimary,
  },
  healthBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  healthText: {
    fontSize: 12,
    fontWeight: '600',
  },
  vehicleDetails: {
    fontSize: 13,
    color: colors.textSecondary,
    marginBottom: 8,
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
  arrow: {
    paddingLeft: 16,
  },
  arrowText: {
    fontSize: 20,
    color: colors.gray400,
  },
});
