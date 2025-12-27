import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import colors, { getSeverityColor } from '../utils/colors';
import { SEVERITY_LABELS } from '../utils/constants';

export default function SeverityBadge({ severity, showLabel = false, size = 'medium' }) {
  const color = getSeverityColor(severity);
  const label = SEVERITY_LABELS[severity] || 'Unknown';

  const badgeSize = {
    small: { paddingHorizontal: 6, paddingVertical: 2, fontSize: 10 },
    medium: { paddingHorizontal: 10, paddingVertical: 4, fontSize: 12 },
    large: { paddingHorizontal: 14, paddingVertical: 6, fontSize: 14 },
  }[size];

  return (
    <View style={styles.container}>
      <View style={[styles.badge, { backgroundColor: color }, badgeSize]}>
        <Text style={[styles.badgeText, { fontSize: badgeSize.fontSize }]}>
          {severity}
        </Text>
      </View>
      {showLabel && <Text style={styles.label}>{label}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  badge: {
    borderRadius: 4,
  },
  badgeText: {
    color: colors.white,
    fontWeight: 'bold',
  },
  label: {
    fontSize: 14,
    color: colors.textSecondary,
    flex: 1,
  },
});
