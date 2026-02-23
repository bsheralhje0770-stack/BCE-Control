
import React, { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { authenticatedGet, authenticatedPost } from '@/utils/api';
import { colors, spacing, borderRadius, typography } from '@/styles/commonStyles';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  useColorScheme,
  RefreshControl,
} from 'react-native';
import { useLanguage } from '@/contexts/LanguageContext';
import { IconSymbol } from '@/components/IconSymbol';
import { Stack, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

interface RegulatoryCompliance {
  reg_id: string;
  country_id: string;
  country_name: string;
  compliance_type: string;
  required_documents_json: string[];
  required_logs_json: string[];
  inspection_frequency: string;
  auto_alert_days_before: number;
}

interface ComplianceAlert {
  reg_id: string;
  compliance_type: string;
  next_inspection_due: string;
  days_until_due: number;
  missing_documents: string[];
  missing_logs: string[];
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.md,
  },
  header: {
    marginBottom: spacing.lg,
  },
  title: {
    fontSize: typography.sizes.xxl,
    fontWeight: typography.weights.bold,
    marginBottom: spacing.xs,
  },
  subtitle: {
    fontSize: typography.sizes.sm,
  },
  card: {
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  cardTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold,
  },
  alertItem: {
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  alertHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  alertType: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
  },
  daysUntil: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
  },
  alertDetails: {
    fontSize: typography.sizes.sm,
    marginBottom: spacing.xs,
  },
  missingSection: {
    marginTop: spacing.sm,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
  },
  missingSectionTitle: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
    marginBottom: spacing.xs,
  },
  missingItem: {
    fontSize: typography.sizes.sm,
    marginLeft: spacing.md,
    marginBottom: spacing.xs,
  },
  complianceItem: {
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  complianceType: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
    marginBottom: spacing.xs,
  },
  complianceDetails: {
    fontSize: typography.sizes.sm,
    marginBottom: spacing.xs,
  },
  typeBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.sm,
    alignSelf: 'flex-start',
    marginTop: spacing.sm,
  },
  typeText: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.semibold,
    color: '#FFFFFF',
  },
  generateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.md,
    marginTop: spacing.md,
  },
  generateButtonText: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
    color: '#FFFFFF',
  },
});

export default function RegulatoryComplianceScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const { t } = useLanguage();
  const { user } = useAuth();
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [complianceRules, setComplianceRules] = useState<RegulatoryCompliance[]>([]);
  const [alerts, setAlerts] = useState<ComplianceAlert[]>([]);

  useEffect(() => {
    loadComplianceData();
  }, []);

  const loadComplianceData = async () => {
    try {
      setLoading(true);
      console.log('Loading regulatory compliance data...');

      // TODO: Backend Integration - GET /api/regulatory-compliance
      const rulesData = await authenticatedGet<RegulatoryCompliance[]>('/api/regulatory-compliance');
      setComplianceRules(rulesData || []);

      // TODO: Backend Integration - GET /api/regulatory-compliance/alerts
      const alertsData = await authenticatedGet<ComplianceAlert[]>('/api/regulatory-compliance/alerts');
      setAlerts(alertsData || []);

      console.log('Compliance data loaded successfully');
    } catch (error) {
      console.error('Error loading compliance data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadComplianceData();
    setRefreshing(false);
  };

  const handleGenerateReport = async (countryId: string) => {
    try {
      console.log('Generating compliance report for country:', countryId);

      // TODO: Backend Integration - GET /api/regulatory-compliance/report/:countryId
      const report = await authenticatedGet(`/api/regulatory-compliance/report/${countryId}`);
      console.log('Report generated:', report);
      // In a real app, this would download or display the PDF report
    } catch (error) {
      console.error('Error generating report:', error);
    }
  };

  const getTypeColor = (type: string) => {
    const typeColors = {
      'Health': colors.error,
      'Tax': colors.warning,
      'Labor': colors.light.secondary,
      'FoodSafety': colors.success,
    };
    return typeColors[type as keyof typeof typeColors] || colors.light.textSecondary;
  };

  const renderAlerts = () => {
    return (
      <View style={[styles.card, { backgroundColor: isDark ? colors.dark.card : colors.light.card }]}>
        <View style={styles.cardHeader}>
          <Text style={[styles.cardTitle, { color: isDark ? colors.dark.text : colors.light.text }]}>
            Upcoming Compliance Deadlines
          </Text>
          <IconSymbol
            ios_icon_name="exclamationmark.triangle"
            android_material_icon_name="warning"
            size={24}
            color={colors.warning}
          />
        </View>

        {alerts.length === 0 ? (
          <Text style={[styles.alertDetails, { color: isDark ? colors.dark.textSecondary : colors.light.textSecondary }]}>
            No upcoming deadlines
          </Text>
        ) : (
          alerts.map((alert) => {
            const isUrgent = alert.days_until_due <= 7;
            const hasMissing = alert.missing_documents.length > 0 || alert.missing_logs.length > 0;

            return (
              <View
                key={alert.reg_id}
                style={[
                  styles.alertItem,
                  { backgroundColor: isUrgent ? (isDark ? '#7F1D1D' : '#FEE2E2') : (isDark ? colors.dark.background : colors.light.background) }
                ]}
              >
                <View style={styles.alertHeader}>
                  <Text style={[styles.alertType, { color: isUrgent ? colors.error : (isDark ? colors.dark.text : colors.light.text) }]}>
                    {alert.compliance_type}
                  </Text>
                  <Text style={[styles.daysUntil, { color: isUrgent ? colors.error : colors.success }]}>
                    {alert.days_until_due} days
                  </Text>
                </View>

                <Text style={[styles.alertDetails, { color: isDark ? colors.dark.textSecondary : colors.light.textSecondary }]}>
                  Due: {new Date(alert.next_inspection_due).toLocaleDateString()}
                </Text>

                {hasMissing && (
                  <View style={[styles.missingSection, { borderTopColor: isDark ? colors.dark.border : colors.light.border }]}>
                    {alert.missing_documents.length > 0 && (
                      <>
                        <Text style={[styles.missingSectionTitle, { color: colors.error }]}>
                          Missing Documents:
                        </Text>
                        {alert.missing_documents.map((doc, index) => (
                          <Text key={index} style={[styles.missingItem, { color: isDark ? colors.dark.textSecondary : colors.light.textSecondary }]}>
                            • {doc}
                          </Text>
                        ))}
                      </>
                    )}

                    {alert.missing_logs.length > 0 && (
                      <>
                        <Text style={[styles.missingSectionTitle, { color: colors.error, marginTop: spacing.sm }]}>
                          Missing Logs:
                        </Text>
                        {alert.missing_logs.map((log, index) => (
                          <Text key={index} style={[styles.missingItem, { color: isDark ? colors.dark.textSecondary : colors.light.textSecondary }]}>
                            • {log}
                          </Text>
                        ))}
                      </>
                    )}
                  </View>
                )}
              </View>
            );
          })
        )}
      </View>
    );
  };

  const renderComplianceRules = () => {
    return (
      <View style={[styles.card, { backgroundColor: isDark ? colors.dark.card : colors.light.card }]}>
        <View style={styles.cardHeader}>
          <Text style={[styles.cardTitle, { color: isDark ? colors.dark.text : colors.light.text }]}>
            Compliance Rules by Country
          </Text>
          <IconSymbol
            ios_icon_name="doc.text"
            android_material_icon_name="description"
            size={24}
            color={colors.light.primary}
          />
        </View>

        {complianceRules.map((rule) => {
          const typeColor = getTypeColor(rule.compliance_type);

          return (
            <View
              key={rule.reg_id}
              style={[styles.complianceItem, { backgroundColor: isDark ? colors.dark.background : colors.light.background }]}
            >
              <Text style={[styles.complianceType, { color: isDark ? colors.dark.text : colors.light.text }]}>
                {rule.country_name}
              </Text>

              <View style={[styles.typeBadge, { backgroundColor: typeColor }]}>
                <Text style={styles.typeText}>{rule.compliance_type}</Text>
              </View>

              <Text style={[styles.complianceDetails, { color: isDark ? colors.dark.textSecondary : colors.light.textSecondary, marginTop: spacing.sm }]}>
                Inspection Frequency: {rule.inspection_frequency}
              </Text>

              <Text style={[styles.complianceDetails, { color: isDark ? colors.dark.textSecondary : colors.light.textSecondary }]}>
                Alert {rule.auto_alert_days_before} days before inspection
              </Text>

              <TouchableOpacity
                style={[styles.generateButton, { backgroundColor: colors.light.primary }]}
                onPress={() => handleGenerateReport(rule.country_id)}
              >
                <IconSymbol
                  ios_icon_name="doc.text"
                  android_material_icon_name="description"
                  size={20}
                  color="#FFFFFF"
                />
                <Text style={styles.generateButtonText}>Generate Report</Text>
              </TouchableOpacity>
            </View>
          );
        })}
      </View>
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: isDark ? colors.dark.background : colors.light.background }]}>
        <Stack.Screen options={{ title: 'Regulatory Compliance', headerShown: true }} />
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator size="large" color={colors.light.primary} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: isDark ? colors.dark.background : colors.light.background }]}>
      <Stack.Screen options={{ title: 'Regulatory Compliance', headerShown: true }} />
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={colors.light.primary} />
        }
      >
        <View style={styles.header}>
          <Text style={[styles.title, { color: isDark ? colors.dark.text : colors.light.text }]}>
            Regulatory Compliance
          </Text>
          <Text style={[styles.subtitle, { color: isDark ? colors.dark.textSecondary : colors.light.textSecondary }]}>
            Country-specific compliance tracking and reporting
          </Text>
        </View>

        {renderAlerts()}
        {renderComplianceRules()}
      </ScrollView>
    </SafeAreaView>
  );
}
