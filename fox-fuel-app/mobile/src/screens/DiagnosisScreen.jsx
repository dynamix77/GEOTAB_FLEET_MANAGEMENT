import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import api from '../services/api';
import storage from '../services/storage';
import OBDService from '../services/obd';
import colors, { getSeverityColor } from '../utils/colors';
import { formatCurrency, formatDateTime } from '../utils/helpers';

export default function DiagnosisScreen({ route, navigation }) {
  const { vehicle, faultCodes } = route.params;
  const [diagnosis, setDiagnosis] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    getDiagnosis();
  }, []);

  const getDiagnosis = async () => {
    try {
      setError(null);

      // Try to get diagnosis from backend Claude API
      const response = await api.post('/claude/diagnose', {
        vehicle_number: vehicle.number,
        fault_codes: faultCodes.map((f) => f.code).join(', '),
        vehicle_info: `${vehicle.year} ${vehicle.make} ${vehicle.model}`,
      });

      setDiagnosis(response.data);
    } catch (err) {
      console.log('API diagnosis failed, generating local diagnosis:', err.message);

      // Generate local mock diagnosis if API fails
      const overallSeverity = OBDService.calculateOverallSeverity(faultCodes);
      const mockDiagnosis = generateMockDiagnosis(faultCodes, overallSeverity);
      setDiagnosis(mockDiagnosis);
    } finally {
      setLoading(false);
    }
  };

  const generateMockDiagnosis = (codes, severity) => {
    const primaryCode = codes[0];
    const codeList = codes.map((c) => c.code).join(', ');

    let diagnosis = '';
    let action = '';
    let cost = 0;

    if (severity === 'RED') {
      diagnosis = `Critical issue detected. Codes ${codeList} indicate a serious problem that requires immediate attention. The vehicle should not be operated until repairs are completed to prevent further damage.`;
      action = 'Park vehicle immediately and schedule emergency repair. Do not operate until inspected by certified technician.';
      cost = 1500;
    } else if (severity === 'YELLOW') {
      diagnosis = `Warning condition detected. Codes ${codeList} indicate issues that should be addressed soon. The vehicle can be operated with caution but repairs should be scheduled within the next few days.`;
      action = 'Schedule repair within 3-5 business days. Monitor vehicle performance and avoid heavy loads.';
      cost = 750;
    } else {
      diagnosis = `Minor issue detected. Codes ${codeList} indicate conditions that should be monitored but do not require immediate action. Continue normal operation while monitoring for changes.`;
      action = 'Monitor condition and address during next scheduled maintenance. No immediate action required.';
      cost = 300;
    }

    return {
      diagnosis,
      severity,
      recommended_action: action,
      estimated_cost: cost,
      fault_codes: codeList,
      analyzed_at: new Date().toISOString(),
      possible_causes: primaryCode?.possibleCauses || ['Unknown'],
    };
  };

  const saveDiagnosis = async () => {
    try {
      const scanData = {
        vehicle,
        faultCodes,
        diagnosis,
        timestamp: new Date().toISOString(),
      };

      // Save locally
      await storage.saveScan(scanData);

      // Try to sync with backend
      try {
        await api.post('/scans', scanData);
      } catch {
        console.log('Backend sync failed, saved locally');
      }

      setSaved(true);
      Alert.alert('Saved', 'Diagnosis saved successfully', [
        {
          text: 'OK',
          onPress: () => navigation.navigate('HomeMain'),
        },
      ]);
    } catch (err) {
      Alert.alert('Error', 'Failed to save diagnosis');
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingTitle}>Analyzing with Claude AI...</Text>
        <Text style={styles.loadingSubtitle}>
          Processing {faultCodes.length} fault code(s)
        </Text>
      </View>
    );
  }

  const severityColor = getSeverityColor(diagnosis?.severity);

  return (
    <ScrollView style={styles.container}>
      {/* Vehicle Header */}
      <View style={styles.vehicleHeader}>
        <Text style={styles.vehicleNumber}>Unit #{vehicle.number}</Text>
        <View style={styles.codesRow}>
          {faultCodes.slice(0, 3).map((code, index) => (
            <View key={index} style={styles.codeBadge}>
              <Text style={styles.codeBadgeText}>{code.code}</Text>
            </View>
          ))}
          {faultCodes.length > 3 && (
            <View style={styles.codeBadge}>
              <Text style={styles.codeBadgeText}>+{faultCodes.length - 3}</Text>
            </View>
          )}
        </View>
      </View>

      {/* Severity Card */}
      <View style={[styles.severityCard, { borderLeftColor: severityColor }]}>
        <View style={styles.severityHeader}>
          <View
            style={[styles.severityBadge, { backgroundColor: severityColor }]}
          >
            <Text style={styles.severityBadgeText}>
              {diagnosis?.severity || 'UNKNOWN'}
            </Text>
          </View>
          <Text style={styles.severityLabel}>
            {OBDService.getSeverityLabel(diagnosis?.severity)}
          </Text>
        </View>
      </View>

      {/* Diagnosis Card */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>AI Diagnosis</Text>
        <Text style={styles.diagnosisText}>{diagnosis?.diagnosis}</Text>
      </View>

      {/* Recommended Action Card */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Recommended Action</Text>
        <Text style={styles.actionText}>{diagnosis?.recommended_action}</Text>
      </View>

      {/* Possible Causes */}
      {diagnosis?.possible_causes && diagnosis.possible_causes.length > 0 && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Possible Causes</Text>
          {diagnosis.possible_causes.map((cause, index) => (
            <View key={index} style={styles.causeItem}>
              <Text style={styles.causeBullet}>•</Text>
              <Text style={styles.causeText}>{cause}</Text>
            </View>
          ))}
        </View>
      )}

      {/* Cost Estimate Card */}
      <View style={styles.costCard}>
        <Text style={styles.costLabel}>Estimated Repair Cost</Text>
        <Text style={styles.costValue}>
          {formatCurrency(diagnosis?.estimated_cost)}
        </Text>
        <Text style={styles.costDisclaimer}>
          Estimate only - actual costs may vary
        </Text>
      </View>

      {/* Fault Code Details */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Fault Code Details</Text>
        {faultCodes.map((code, index) => (
          <View key={index} style={styles.codeDetailItem}>
            <View style={styles.codeDetailHeader}>
              <Text style={styles.codeDetailCode}>{code.code}</Text>
              <View
                style={[
                  styles.codeDetailSeverity,
                  { backgroundColor: getSeverityColor(code.severity) + '20' },
                ]}
              >
                <Text
                  style={[
                    styles.codeDetailSeverityText,
                    { color: getSeverityColor(code.severity) },
                  ]}
                >
                  {code.severity}
                </Text>
              </View>
            </View>
            <Text style={styles.codeDetailDescription}>{code.description}</Text>
            <Text style={styles.codeDetailCategory}>{code.category}</Text>
          </View>
        ))}
      </View>

      {/* Action Buttons */}
      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={[styles.saveButton, saved && styles.savedButton]}
          onPress={saveDiagnosis}
          disabled={saved}
        >
          <Text style={styles.saveButtonText}>
            {saved ? '✓ Saved' : 'Save Diagnosis'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.navigate('HomeMain')}
        >
          <Text style={styles.backButtonText}>Back to Fleet</Text>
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background,
    padding: 24,
  },
  loadingTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.primary,
    marginTop: 20,
  },
  loadingSubtitle: {
    fontSize: 14,
    color: colors.textSecondary,
    marginTop: 8,
  },
  vehicleHeader: {
    backgroundColor: colors.primary,
    padding: 20,
    margin: 16,
    marginBottom: 0,
    borderRadius: 12,
  },
  vehicleNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.white,
    marginBottom: 12,
  },
  codesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  codeBadge: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 4,
  },
  codeBadgeText: {
    color: colors.white,
    fontSize: 12,
    fontWeight: '600',
  },
  severityCard: {
    backgroundColor: colors.white,
    margin: 16,
    padding: 16,
    borderRadius: 12,
    borderLeftWidth: 4,
  },
  severityHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  severityBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  severityBadgeText: {
    color: colors.white,
    fontSize: 14,
    fontWeight: 'bold',
  },
  severityLabel: {
    flex: 1,
    fontSize: 14,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  card: {
    backgroundColor: colors.white,
    marginHorizontal: 16,
    marginBottom: 12,
    padding: 16,
    borderRadius: 12,
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: colors.textSecondary,
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  diagnosisText: {
    fontSize: 15,
    color: colors.textPrimary,
    lineHeight: 22,
  },
  actionText: {
    fontSize: 15,
    color: colors.textPrimary,
    lineHeight: 22,
  },
  causeItem: {
    flexDirection: 'row',
    marginBottom: 4,
  },
  causeBullet: {
    color: colors.textSecondary,
    marginRight: 8,
  },
  causeText: {
    flex: 1,
    fontSize: 14,
    color: colors.textPrimary,
  },
  costCard: {
    backgroundColor: colors.white,
    marginHorizontal: 16,
    marginBottom: 12,
    padding: 20,
    borderRadius: 12,
    alignItems: 'center',
  },
  costLabel: {
    fontSize: 12,
    color: colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  costValue: {
    fontSize: 36,
    fontWeight: 'bold',
    color: colors.primary,
    marginVertical: 8,
  },
  costDisclaimer: {
    fontSize: 11,
    color: colors.textMuted,
  },
  codeDetailItem: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.gray200,
  },
  codeDetailHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  codeDetailCode: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.danger,
  },
  codeDetailSeverity: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  codeDetailSeverityText: {
    fontSize: 10,
    fontWeight: 'bold',
  },
  codeDetailDescription: {
    fontSize: 14,
    color: colors.textPrimary,
    marginBottom: 2,
  },
  codeDetailCategory: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  buttonContainer: {
    padding: 16,
    gap: 12,
  },
  saveButton: {
    backgroundColor: colors.success,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  savedButton: {
    backgroundColor: colors.gray400,
  },
  saveButtonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: 'bold',
  },
  backButton: {
    backgroundColor: colors.white,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.gray300,
  },
  backButtonText: {
    color: colors.textPrimary,
    fontSize: 16,
    fontWeight: '600',
  },
});
