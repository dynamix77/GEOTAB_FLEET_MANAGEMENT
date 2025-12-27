import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import colors, { getSeverityColor } from '../utils/colors';

export default function FaultCodeDisplay({ code, description, severity, category }) {
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.code}>{code}</Text>
        <View
          style={[
            styles.severityBadge,
            { backgroundColor: getSeverityColor(severity) + '20' },
          ]}
        >
          <Text
            style={[styles.severityText, { color: getSeverityColor(severity) }]}
          >
            {severity}
          </Text>
        </View>
      </View>
      <Text style={styles.description}>{description}</Text>
      {category && <Text style={styles.category}>{category}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.gray200,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  code: {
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
  description: {
    fontSize: 14,
    color: colors.textPrimary,
    marginBottom: 2,
  },
  category: {
    fontSize: 12,
    color: colors.textSecondary,
  },
});
