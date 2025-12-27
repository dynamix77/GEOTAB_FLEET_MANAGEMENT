import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import colors, { getHealthColor } from '../utils/colors';

export default function VehicleCard({ vehicle, onPress }) {
  return (
    <TouchableOpacity style={styles.card} onPress={onPress}>
      <View style={styles.info}>
        <View style={styles.header}>
          <Text style={styles.number}>Unit #{vehicle.number}</Text>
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
        <Text style={styles.details}>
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
  );
}

const styles = StyleSheet.create({
  card: {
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
  info: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  number: {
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
  details: {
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
