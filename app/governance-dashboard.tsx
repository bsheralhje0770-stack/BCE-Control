
import React, { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { colors, spacing, borderRadius, typography } from '@/styles/commonStyles';
import { useLanguage } from '@/contexts/LanguageContext';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  useColorScheme,
  RefreshControl,
  Modal,
  TextInput,
  Dimensions,
} from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { IconSymbol } from '@/components/IconSymbol';
import { SafeAreaView } from 'react-native-safe-area-context';
import { authenticatedGet, authenticatedPost, authenticatedPut } from '@/utils/api';

interface GovernanceScore {
  gs_id: string;
  restaurant_id: string;
  branch_id: string | null;
  period: string;
  qc_component: number;
  kpi_component: number;
  compliance_component: number;
  task_component: number;
  incident_component: number;
  final_governance_score: number;
  grade: string;
  calculated_at: string;
}

interface RiskScore {
  rs_id: string;
  restaurant_id: string;
  branch_id: string | null;
  score: number;
  drivers_json: RiskDriver[];
  status: string;
  calculated_at: string;
}

interface RiskDriver {
  type: string;
  count: number;
  severity: string;
  details: string;
}

interface RiskHeatmapItem {
  branch_id: string;
  branch_name: string;
  risk_score: number;
  status: string;
  top_driver: string;
}

interface AuditMode {
  am_id: string;
  restaurant_id: string;
  branch_id: string | null;
  active: boolean;
  activated_by: string | null;
  activated_at: string | null;
  purpose: string | null;
}

interface InspectionPackLog {
  pack_id: string;
  restaurant_id: string;
  branch_id: string | null;
  created_at: string;
  created_by: string | null;
  created_by_name: string;
  file_link: string;
}

const { width } = Dimensions.get('window');

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.md,
    paddingBottom: 100,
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
    fontSize: typography.sizes.md,
    opacity: 0.7,
  },
  card: {
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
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
  scoreContainer: {
    alignItems: 'center',
    marginVertical: spacing.lg,
  },
  scoreCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 8,
  },
  scoreValue: {
    fontSize: 36,
    fontWeight: typography.weights.bold,
  },
  scoreGrade: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
    marginTop: spacing.xs,
  },
  componentRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(128, 128, 128, 0.1)',
  },
  componentLabel: {
    fontSize: typography.sizes.md,
    flex: 1,
  },
  componentValue: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
    marginLeft: spacing.sm,
  },
  componentBar: {
    height: 6,
    borderRadius: 3,
    marginLeft: spacing.sm,
    width: 60,
  },
  riskItem: {
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
    borderLeftWidth: 4,
  },
  riskHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  riskBranch: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
  },
  riskStatus: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.bold,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.sm,
  },
  riskScore: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
    marginBottom: spacing.xs,
  },
  riskDriver: {
    fontSize: typography.sizes.sm,
    opacity: 0.8,
  },
  driverItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.sm,
    borderRadius: borderRadius.sm,
    marginBottom: spacing.xs,
  },
  driverText: {
    fontSize: typography.sizes.sm,
    marginLeft: spacing.xs,
    flex: 1,
  },
  driverCount: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.bold,
    marginLeft: spacing.sm,
  },
  auditModeCard: {
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
    borderWidth: 2,
  },
  auditModeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  auditModeTitle: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
  },
  auditModeStatus: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.bold,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.sm,
  },
  auditModePurpose: {
    fontSize: typography.sizes.sm,
    opacity: 0.8,
    marginBottom: spacing.xs,
  },
  auditModeDate: {
    fontSize: typography.sizes.xs,
    opacity: 0.6,
  },
  packLogItem: {
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  packLogLeft: {
    flex: 1,
  },
  packLogDate: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
    marginBottom: spacing.xs,
  },
  packLogCreator: {
    fontSize: typography.sizes.sm,
    opacity: 0.8,
  },
  button: {
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderRadius: borderRadius.md,
    alignItems: 'center',
    marginTop: spacing.sm,
  },
  buttonText: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  actionButton: {
    flex: 1,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.md,
    alignItems: 'center',
  },
  emptyState: {
    padding: spacing.xl,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: typography.sizes.md,
    opacity: 0.6,
    textAlign: 'center',
    marginTop: spacing.sm,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: '90%',
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    maxHeight: '80%',
  },
  modalTitle: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
    marginBottom: spacing.md,
  },
  input: {
    borderWidth: 1,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginBottom: spacing.md,
    fontSize: typography.sizes.md,
  },
  label: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
    marginBottom: spacing.sm,
  },
  loader: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  trendItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(128, 128, 128, 0.1)',
  },
  trendPeriod: {
    fontSize: typography.sizes.sm,
    flex: 1,
  },
  trendScore: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
    marginHorizontal: spacing.md,
  },
  trendGrade: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.bold,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.sm,
  },
});

export default function GovernanceDashboardScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const { t } = useLanguage();
  const router = useRouter();
  const { user } = useAuth();

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [governanceScores, setGovernanceScores] = useState<GovernanceScore[]>([]);
  const [governanceTrend, setGovernanceTrend] = useState<GovernanceScore[]>([]);
  const [riskScores, setRiskScores] = useState<RiskScore[]>([]);
  const [riskHeatmap, setRiskHeatmap] = useState<RiskHeatmapItem[]>([]);
  const [auditMode, setAuditMode] = useState<AuditMode | null>(null);
  const [packLogs, setPackLogs] = useState<InspectionPackLog[]>([]);
  const [showCalculateModal, setShowCalculateModal] = useState(false);
  const [showAuditModal, setShowAuditModal] = useState(false);
  const [calculatePeriod, setCalculatePeriod] = useState('');
  const [auditPurpose, setAuditPurpose] = useState('HealthInspection');
  const [generatingPack, setGeneratingPack] = useState(false);

  const backgroundColor = isDark ? colors.dark.background : colors.light.background;
  const textColor = isDark ? colors.dark.text : colors.light.text;
  const cardColor = isDark ? colors.dark.card : colors.light.card;

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    if (!user?.id) {
      setLoading(false);
      setRefreshing(false);
      return;
    }
    const restaurantId = user.id;
    try {
      console.log('[API] Loading governance dashboard data for restaurant:', restaurantId);

      const [scoresData, trendData, riskData, heatmapData, auditData, logsData] = await Promise.all([
        authenticatedGet<GovernanceScore[]>(`/api/governance/scores?restaurant_id=${restaurantId}&limit=1`),
        authenticatedGet<GovernanceScore[]>(`/api/governance/trend?restaurant_id=${restaurantId}&periods=6`),
        authenticatedGet<RiskScore[]>(`/api/risk/scores?restaurant_id=${restaurantId}&limit=5`),
        authenticatedGet<RiskHeatmapItem[]>(`/api/risk/heatmap?restaurant_id=${restaurantId}`),
        authenticatedGet<AuditMode>(`/api/audit-mode/status?restaurant_id=${restaurantId}`),
        authenticatedGet<InspectionPackLog[]>(`/api/audit-mode/pack-logs?restaurant_id=${restaurantId}&limit=5`),
      ]);

      setGovernanceScores(Array.isArray(scoresData) ? scoresData : []);
      setGovernanceTrend(Array.isArray(trendData) ? trendData : []);
      setRiskScores(Array.isArray(riskData) ? riskData : []);
      setRiskHeatmap(Array.isArray(heatmapData) ? heatmapData : []);
      setAuditMode(auditData && typeof auditData === 'object' && !Array.isArray(auditData) ? auditData : null);
      setPackLogs(Array.isArray(logsData) ? logsData : []);
    } catch (error) {
      console.error('Error loading governance dashboard:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    loadDashboardData();
  };

  const handleCalculateGovernance = async () => {
    if (!user?.id) return;
    try {
      console.log('[API] Calculating governance score for period:', calculatePeriod);
      await authenticatedPost('/api/governance/calculate', {
        restaurant_id: user.id,
        period: calculatePeriod,
      });
      setShowCalculateModal(false);
      setCalculatePeriod('');
      loadDashboardData();
    } catch (error) {
      console.error('Error calculating governance score:', error);
    }
  };

  const handleCalculateRisk = async () => {
    if (!user?.id) return;
    try {
      console.log('[API] Calculating risk score for restaurant:', user.id);
      await authenticatedPost('/api/risk/calculate', {
        restaurant_id: user.id,
      });
      loadDashboardData();
    } catch (error) {
      console.error('Error calculating risk score:', error);
    }
  };

  const handleActivateAuditMode = async () => {
    if (!user?.id) return;
    try {
      console.log('[API] Activating audit mode with purpose:', auditPurpose);
      await authenticatedPut('/api/audit-mode/activate', {
        restaurant_id: user.id,
        purpose: auditPurpose,
      });
      setShowAuditModal(false);
      loadDashboardData();
    } catch (error) {
      console.error('Error activating audit mode:', error);
    }
  };

  const handleDeactivateAuditMode = async () => {
    if (!user?.id) return;
    try {
      console.log('[API] Deactivating audit mode for restaurant:', user.id);
      await authenticatedPut('/api/audit-mode/deactivate', {
        restaurant_id: user.id,
      });
      loadDashboardData();
    } catch (error) {
      console.error('Error deactivating audit mode:', error);
    }
  };

  const handleGenerateInspectionPack = async () => {
    if (!user?.id) return;
    try {
      setGeneratingPack(true);
      console.log('[API] Generating inspection pack for restaurant:', user.id);
      const result = await authenticatedPost<{ pack_id: string; file_link: string; created_at: string }>('/api/audit-mode/generate-pack', {
        restaurant_id: user.id,
      });
      console.log('[API] Inspection pack generated:', result.file_link);
      loadDashboardData();
    } catch (error) {
      console.error('Error generating inspection pack:', error);
    } finally {
      setGeneratingPack(false);
    }
  };

  const getGradeColor = (grade: string) => {
    const gradeColors = {
      A: '#10b981',
      B: '#3b82f6',
      C: '#f59e0b',
      D: '#ef4444',
    };
    return gradeColors[grade as keyof typeof gradeColors] || '#6b7280';
  };

  const getRiskStatusColor = (status: string) => {
    const statusColors = {
      Low: '#10b981',
      Medium: '#f59e0b',
      High: '#fb923c',
      Critical: '#ef4444',
    };
    return statusColors[status as keyof typeof statusColors] || '#6b7280';
  };

  const renderGovernanceScoreCard = () => {
    const latestScore = governanceScores[0];
    
    if (!latestScore) {
      return (
        <View style={[styles.card, { backgroundColor: cardColor }]}>
          <View style={styles.cardHeader}>
            <Text style={[styles.cardTitle, { color: textColor }]}>Governance Score</Text>
            <TouchableOpacity onPress={() => setShowCalculateModal(true)}>
              <IconSymbol
                ios_icon_name="arrow.clockwise.circle.fill"
                android_material_icon_name="refresh"
                size={28}
                color={colors.primary}
              />
            </TouchableOpacity>
          </View>
          <View style={styles.emptyState}>
            <IconSymbol
              ios_icon_name="chart.bar.fill"
              android_material_icon_name="bar-chart"
              size={48}
              color={textColor}
            />
            <Text style={[styles.emptyText, { color: textColor }]}>
              No governance score calculated yet
            </Text>
            <TouchableOpacity
              style={[styles.button, { backgroundColor: colors.primary }]}
              onPress={() => setShowCalculateModal(true)}
            >
              <Text style={[styles.buttonText, { color: '#fff' }]}>Calculate Score</Text>
            </TouchableOpacity>
          </View>
        </View>
      );
    }

    const scoreText = latestScore.final_governance_score.toFixed(1);
    const gradeText = latestScore.grade;
    const periodText = latestScore.period;
    const gradeColor = getGradeColor(latestScore.grade);

    return (
      <View style={[styles.card, { backgroundColor: cardColor }]}>
        <View style={styles.cardHeader}>
          <Text style={[styles.cardTitle, { color: textColor }]}>Governance Score</Text>
          <TouchableOpacity onPress={() => setShowCalculateModal(true)}>
            <IconSymbol
              ios_icon_name="arrow.clockwise.circle.fill"
              android_material_icon_name="refresh"
              size={28}
              color={colors.primary}
            />
          </TouchableOpacity>
        </View>

        <View style={styles.scoreContainer}>
          <View style={[styles.scoreCircle, { borderColor: gradeColor }]}>
            <Text style={[styles.scoreValue, { color: gradeColor }]}>{scoreText}</Text>
            <Text style={[styles.scoreGrade, { color: gradeColor }]}>Grade {gradeText}</Text>
          </View>
          <Text style={[styles.subtitle, { color: textColor, marginTop: spacing.md }]}>
            Period: {periodText}
          </Text>
        </View>

        <View style={{ marginTop: spacing.md }}>
          <View style={styles.componentRow}>
            <Text style={[styles.componentLabel, { color: textColor }]}>QC Average (30%)</Text>
            <Text style={[styles.componentValue, { color: textColor }]}>
              {latestScore.qc_component.toFixed(1)}
            </Text>
            <View
              style={[
                styles.componentBar,
                { backgroundColor: gradeColor, width: (latestScore.qc_component / 100) * 60 },
              ]}
            />
          </View>

          <View style={styles.componentRow}>
            <Text style={[styles.componentLabel, { color: textColor }]}>KPI Performance (30%)</Text>
            <Text style={[styles.componentValue, { color: textColor }]}>
              {latestScore.kpi_component.toFixed(1)}
            </Text>
            <View
              style={[
                styles.componentBar,
                { backgroundColor: gradeColor, width: (latestScore.kpi_component / 100) * 60 },
              ]}
            />
          </View>

          <View style={styles.componentRow}>
            <Text style={[styles.componentLabel, { color: textColor }]}>Compliance (20%)</Text>
            <Text style={[styles.componentValue, { color: textColor }]}>
              {latestScore.compliance_component.toFixed(1)}
            </Text>
            <View
              style={[
                styles.componentBar,
                { backgroundColor: gradeColor, width: (latestScore.compliance_component / 100) * 60 },
              ]}
            />
          </View>

          <View style={styles.componentRow}>
            <Text style={[styles.componentLabel, { color: textColor }]}>Task On-Time (10%)</Text>
            <Text style={[styles.componentValue, { color: textColor }]}>
              {latestScore.task_component.toFixed(1)}
            </Text>
            <View
              style={[
                styles.componentBar,
                { backgroundColor: gradeColor, width: (latestScore.task_component / 100) * 60 },
              ]}
            />
          </View>

          <View style={styles.componentRow}>
            <Text style={[styles.componentLabel, { color: textColor }]}>Incident Resolution (10%)</Text>
            <Text style={[styles.componentValue, { color: textColor }]}>
              {latestScore.incident_component.toFixed(1)}
            </Text>
            <View
              style={[
                styles.componentBar,
                { backgroundColor: gradeColor, width: (latestScore.incident_component / 100) * 60 },
              ]}
            />
          </View>
        </View>
      </View>
    );
  };

  const renderGovernanceTrendCard = () => {
    return (
      <View style={[styles.card, { backgroundColor: cardColor }]}>
        <View style={styles.cardHeader}>
          <Text style={[styles.cardTitle, { color: textColor }]}>Governance Trend</Text>
          <IconSymbol
            ios_icon_name="chart.line.uptrend.xyaxis"
            android_material_icon_name="trending-up"
            size={24}
            color={colors.primary}
          />
        </View>

        {governanceTrend.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={[styles.emptyText, { color: textColor }]}>No trend data available</Text>
          </View>
        ) : (
          governanceTrend.map((item, index) => {
            const periodText = item.period;
            const scoreText = item.final_governance_score.toFixed(1);
            const gradeText = item.grade;
            const gradeColor = getGradeColor(item.grade);

            return (
              <View key={index} style={styles.trendItem}>
                <Text style={[styles.trendPeriod, { color: textColor }]}>{periodText}</Text>
                <Text style={[styles.trendScore, { color: textColor }]}>{scoreText}</Text>
                <Text style={[styles.trendGrade, { backgroundColor: gradeColor, color: '#fff' }]}>
                  {gradeText}
                </Text>
              </View>
            );
          })
        )}
      </View>
    );
  };

  const renderRiskScoreCard = () => {
    const latestRisk = riskScores[0];

    return (
      <View style={[styles.card, { backgroundColor: cardColor }]}>
        <View style={styles.cardHeader}>
          <Text style={[styles.cardTitle, { color: textColor }]}>Risk Assessment</Text>
          <TouchableOpacity onPress={handleCalculateRisk}>
            <IconSymbol
              ios_icon_name="arrow.clockwise.circle.fill"
              android_material_icon_name="refresh"
              size={28}
              color={colors.primary}
            />
          </TouchableOpacity>
        </View>

        {!latestRisk ? (
          <View style={styles.emptyState}>
            <IconSymbol
              ios_icon_name="exclamationmark.triangle.fill"
              android_material_icon_name="warning"
              size={48}
              color={textColor}
            />
            <Text style={[styles.emptyText, { color: textColor }]}>
              No risk score calculated yet
            </Text>
            <TouchableOpacity
              style={[styles.button, { backgroundColor: colors.primary }]}
              onPress={handleCalculateRisk}
            >
              <Text style={[styles.buttonText, { color: '#fff' }]}>Calculate Risk</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <React.Fragment>
            <View style={styles.scoreContainer}>
              <View
                style={[
                  styles.scoreCircle,
                  { borderColor: getRiskStatusColor(latestRisk.status) },
                ]}
              >
                <Text
                  style={[
                    styles.scoreValue,
                    { color: getRiskStatusColor(latestRisk.status) },
                  ]}
                >
                  {latestRisk.score.toFixed(0)}
                </Text>
                <Text
                  style={[
                    styles.scoreGrade,
                    { color: getRiskStatusColor(latestRisk.status) },
                  ]}
                >
                  {latestRisk.status}
                </Text>
              </View>
            </View>

            <Text style={[styles.label, { color: textColor, marginTop: spacing.md }]}>
              Risk Drivers:
            </Text>
            {latestRisk.drivers_json.map((driver, index) => {
              const driverTypeText = driver.type.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
              const driverCountText = `${driver.count}`;
              const driverDetailsText = driver.details;

              return (
                <View
                  key={index}
                  style={[
                    styles.driverItem,
                    { backgroundColor: isDark ? '#1f2937' : '#f3f4f6' },
                  ]}
                >
                  <IconSymbol
                    ios_icon_name="exclamationmark.circle.fill"
                    android_material_icon_name="error"
                    size={20}
                    color={getRiskStatusColor(driver.severity)}
                  />
                  <Text style={[styles.driverText, { color: textColor }]}>
                    {driverTypeText}
                  </Text>
                  <Text style={[styles.driverCount, { color: textColor }]}>
                    {driverCountText}
                  </Text>
                </View>
              );
            })}
          </React.Fragment>
        )}
      </View>
    );
  };

  const renderRiskHeatmapCard = () => {
    return (
      <View style={[styles.card, { backgroundColor: cardColor }]}>
        <View style={styles.cardHeader}>
          <Text style={[styles.cardTitle, { color: textColor }]}>Risk Heatmap</Text>
          <IconSymbol
            ios_icon_name="map.fill"
            android_material_icon_name="map"
            size={24}
            color={colors.primary}
          />
        </View>

        {riskHeatmap.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={[styles.emptyText, { color: textColor }]}>No heatmap data available</Text>
          </View>
        ) : (
          riskHeatmap.map((item, index) => {
            const branchText = item.branch_name;
            const scoreText = `${item.risk_score.toFixed(0)}`;
            const statusText = item.status;
            const driverText = item.top_driver;
            const statusColor = getRiskStatusColor(item.status);

            return (
              <View
                key={index}
                style={[
                  styles.riskItem,
                  {
                    backgroundColor: isDark ? '#1f2937' : '#f3f4f6',
                    borderLeftColor: statusColor,
                  },
                ]}
              >
                <View style={styles.riskHeader}>
                  <Text style={[styles.riskBranch, { color: textColor }]}>{branchText}</Text>
                  <Text style={[styles.riskStatus, { backgroundColor: statusColor, color: '#fff' }]}>
                    {statusText}
                  </Text>
                </View>
                <Text style={[styles.riskScore, { color: textColor }]}>Risk Score: {scoreText}</Text>
                <Text style={[styles.riskDriver, { color: textColor }]}>Top Driver: {driverText}</Text>
              </View>
            );
          })
        )}
      </View>
    );
  };

  const renderAuditModeCard = () => {
    const isActive = auditMode?.active || false;
    const statusText = isActive ? 'Active' : 'Inactive';
    const statusColor = isActive ? '#10b981' : '#6b7280';
    const purposeText = auditMode?.purpose || 'N/A';
    const activatedAtText = auditMode?.activated_at
      ? new Date(auditMode.activated_at).toLocaleDateString()
      : 'N/A';

    return (
      <View style={[styles.card, { backgroundColor: cardColor }]}>
        <View style={styles.cardHeader}>
          <Text style={[styles.cardTitle, { color: textColor }]}>Audit Mode</Text>
          <IconSymbol
            ios_icon_name="doc.text.magnifyingglass"
            android_material_icon_name="search"
            size={24}
            color={colors.primary}
          />
        </View>

        <View style={[styles.auditModeCard, { backgroundColor: isDark ? '#1f2937' : '#f3f4f6', borderColor: statusColor }]}>
          <View style={styles.auditModeHeader}>
            <Text style={[styles.auditModeTitle, { color: textColor }]}>Status</Text>
            <Text style={[styles.auditModeStatus, { backgroundColor: statusColor, color: '#fff' }]}>
              {statusText}
            </Text>
          </View>
          {isActive && (
            <React.Fragment>
              <Text style={[styles.auditModePurpose, { color: textColor }]}>
                Purpose: {purposeText}
              </Text>
              <Text style={[styles.auditModeDate, { color: textColor }]}>
                Activated: {activatedAtText}
              </Text>
            </React.Fragment>
          )}
        </View>

        <View style={styles.actionButtons}>
          {!isActive ? (
            <TouchableOpacity
              style={[styles.actionButton, { backgroundColor: colors.primary }]}
              onPress={() => setShowAuditModal(true)}
            >
              <Text style={[styles.buttonText, { color: '#fff' }]}>Activate Audit Mode</Text>
            </TouchableOpacity>
          ) : (
            <React.Fragment>
              <TouchableOpacity
                style={[styles.actionButton, { backgroundColor: '#ef4444' }]}
                onPress={handleDeactivateAuditMode}
              >
                <Text style={[styles.buttonText, { color: '#fff' }]}>Deactivate</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.actionButton, { backgroundColor: '#10b981' }]}
                onPress={handleGenerateInspectionPack}
                disabled={generatingPack}
              >
                {generatingPack ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={[styles.buttonText, { color: '#fff' }]}>Generate Pack</Text>
                )}
              </TouchableOpacity>
            </React.Fragment>
          )}
        </View>
      </View>
    );
  };

  const renderInspectionPackLogsCard = () => {
    return (
      <View style={[styles.card, { backgroundColor: cardColor }]}>
        <View style={styles.cardHeader}>
          <Text style={[styles.cardTitle, { color: textColor }]}>Inspection Pack History</Text>
          <IconSymbol
            ios_icon_name="doc.on.doc.fill"
            android_material_icon_name="content-copy"
            size={24}
            color={colors.primary}
          />
        </View>

        {packLogs.length === 0 ? (
          <View style={styles.emptyState}>
            <IconSymbol
              ios_icon_name="doc.fill"
              android_material_icon_name="description"
              size={48}
              color={textColor}
            />
            <Text style={[styles.emptyText, { color: textColor }]}>
              No inspection packs generated yet
            </Text>
          </View>
        ) : (
          packLogs.map((log) => {
            const dateText = new Date(log.created_at).toLocaleDateString();
            const creatorText = `Created by ${log.created_by_name}`;

            return (
              <View
                key={log.pack_id}
                style={[styles.packLogItem, { backgroundColor: isDark ? '#1f2937' : '#f3f4f6' }]}
              >
                <View style={styles.packLogLeft}>
                  <Text style={[styles.packLogDate, { color: textColor }]}>{dateText}</Text>
                  <Text style={[styles.packLogCreator, { color: textColor }]}>{creatorText}</Text>
                </View>
                <TouchableOpacity onPress={() => console.log('Download pack:', log.file_link)}>
                  <IconSymbol
                    ios_icon_name="arrow.down.circle.fill"
                    android_material_icon_name="download"
                    size={28}
                    color={colors.primary}
                  />
                </TouchableOpacity>
              </View>
            );
          })
        )}
      </View>
    );
  };

  const renderCalculateModal = () => {
    return (
      <Modal
        visible={showCalculateModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowCalculateModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: cardColor }]}>
            <Text style={[styles.modalTitle, { color: textColor }]}>
              Calculate Governance Score
            </Text>

            <Text style={[styles.label, { color: textColor }]}>
              Period (e.g., 2024-W23 for week, 2024-06 for month):
            </Text>
            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: backgroundColor,
                  color: textColor,
                  borderColor: isDark ? '#374151' : '#d1d5db',
                },
              ]}
              placeholder="2024-W23 or 2024-06"
              placeholderTextColor={isDark ? '#6b7280' : '#9ca3af'}
              value={calculatePeriod}
              onChangeText={setCalculatePeriod}
            />

            <View style={styles.actionButtons}>
              <TouchableOpacity
                style={[styles.actionButton, { backgroundColor: '#6b7280' }]}
                onPress={() => setShowCalculateModal(false)}
              >
                <Text style={[styles.buttonText, { color: '#fff' }]}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.actionButton, { backgroundColor: colors.primary }]}
                onPress={handleCalculateGovernance}
              >
                <Text style={[styles.buttonText, { color: '#fff' }]}>Calculate</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    );
  };

  const renderAuditModal = () => {
    return (
      <Modal
        visible={showAuditModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowAuditModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: cardColor }]}>
            <Text style={[styles.modalTitle, { color: textColor }]}>Activate Audit Mode</Text>

            <Text style={[styles.label, { color: textColor }]}>Purpose:</Text>
            <View style={{ flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.md }}>
              <TouchableOpacity
                style={[
                  styles.actionButton,
                  {
                    backgroundColor:
                      auditPurpose === 'HealthInspection' ? colors.primary : '#6b7280',
                  },
                ]}
                onPress={() => setAuditPurpose('HealthInspection')}
              >
                <Text style={[styles.buttonText, { color: '#fff' }]}>Health Inspection</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.actionButton,
                  {
                    backgroundColor:
                      auditPurpose === 'InternalAudit' ? colors.primary : '#6b7280',
                  },
                ]}
                onPress={() => setAuditPurpose('InternalAudit')}
              >
                <Text style={[styles.buttonText, { color: '#fff' }]}>Internal Audit</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.actionButtons}>
              <TouchableOpacity
                style={[styles.actionButton, { backgroundColor: '#6b7280' }]}
                onPress={() => setShowAuditModal(false)}
              >
                <Text style={[styles.buttonText, { color: '#fff' }]}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.actionButton, { backgroundColor: colors.primary }]}
                onPress={handleActivateAuditMode}
              >
                <Text style={[styles.buttonText, { color: '#fff' }]}>Activate</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor }]}>
        <Stack.Screen options={{ title: 'Governance Dashboard', headerShown: true }} />
        <View style={styles.loader}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor }]}>
      <Stack.Screen options={{ title: 'Governance Dashboard', headerShown: true }} />
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />}
      >
        <View style={styles.header}>
          <Text style={[styles.title, { color: textColor }]}>Governance Dashboard</Text>
          <Text style={[styles.subtitle, { color: textColor }]}>
            Score trends, risk assessment, and audit mode
          </Text>
        </View>

        {renderGovernanceScoreCard()}
        {renderGovernanceTrendCard()}
        {renderRiskScoreCard()}
        {renderRiskHeatmapCard()}
        {renderAuditModeCard()}
        {renderInspectionPackLogsCard()}
      </ScrollView>

      {renderCalculateModal()}
      {renderAuditModal()}
    </SafeAreaView>
  );
}
