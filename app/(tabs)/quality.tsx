
import React, { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { colors, spacing, borderRadius, typography } from '@/styles/commonStyles';
import { useRouter } from 'expo-router';
import { authenticatedGet } from '@/utils/api';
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
import { SafeAreaView } from 'react-native-safe-area-context';

// Flat color aliases used in this file
const flatColors = {
  primary: colors.light.primary,
  secondary: colors.light.secondary,
  success: colors.light.success,
  warning: colors.light.warning,
  error: colors.light.error,
  info: colors.light.secondary,
  text: colors.light.text,
  textSecondary: colors.light.textSecondary,
  border: colors.light.border,
  cardLight: colors.light.card,
  cardDark: colors.dark.card,
  textLight: colors.light.text,
  textDark: colors.dark.text,
  backgroundLight: colors.light.background,
  backgroundDark: colors.dark.background,
};

interface QCAudit {
  audit_id: string;
  branch_id: string;
  date: string;
  audit_type: string;
  final_score: number;
  grade: string;
  critical_violation: boolean;
  auditor_name: string;
}

interface QCTrend {
  date: string;
  avg_score: number;
}

interface Violation {
  branch_id: string;
  violation_count: number;
  last_violation_date: string;
}

const QualityScreen = () => {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const { t } = useLanguage();
  const router = useRouter();
  const { user } = useAuth();

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [audits, setAudits] = useState<QCAudit[]>([]);
  const [trends, setTrends] = useState<QCTrend[]>([]);
  const [violations, setViolations] = useState<Violation[]>([]);
  const [complianceRate, setComplianceRate] = useState(0);
  const [openIncidents, setOpenIncidents] = useState(0);
  const [criticalAlerts, setCriticalAlerts] = useState(0);

  useEffect(() => {
    loadQualityData();
  }, []);

  const loadQualityData = async () => {
    try {
      console.log('Loading quality control data...');

      // Fetch QC audits
      console.log('[API] Requesting /api/qc/audits');
      try {
        const auditsData = await authenticatedGet<QCAudit[]>('/api/qc/audits');
        setAudits(auditsData || []);
      } catch (err) {
        console.warn('[API] QC audits not available:', err);
        setAudits([]);
      }

      // Fetch QC trends
      console.log('[API] Requesting /api/qc/audits/trends');
      try {
        const trendsData = await authenticatedGet<QCTrend[]>('/api/qc/audits/trends');
        setTrends(trendsData || []);
      } catch (err) {
        console.warn('[API] QC trends not available:', err);
        setTrends([]);
      }

      // Fetch violations
      console.log('[API] Requesting /api/qc/audits/violations');
      try {
        const violationsData = await authenticatedGet<Violation[]>('/api/qc/audits/violations');
        setViolations(violationsData || []);
      } catch (err) {
        console.warn('[API] QC violations not available:', err);
        setViolations([]);
      }

      // Fetch quality dashboard summary
      console.log('[API] Requesting /api/quality/dashboard');
      try {
        const dashboardData = await authenticatedGet<{ compliance_rate: number; open_incidents: number; critical_alerts: number }>('/api/quality/dashboard');
        if (dashboardData) {
          setComplianceRate(dashboardData.compliance_rate || 0);
          setOpenIncidents(dashboardData.open_incidents || 0);
          setCriticalAlerts(dashboardData.critical_alerts || 0);
        }
      } catch (err) {
        console.warn('[API] Quality dashboard not available:', err);
      }

    } catch (error) {
      console.error('Error loading quality data:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    loadQualityData();
  };

  const getGradeColor = (grade: string) => {
    const gradeColorMap = {
      A: flatColors.success,
      B: flatColors.info,
      C: flatColors.warning,
      D: flatColors.error,
    };
    return gradeColorMap[grade as keyof typeof gradeColorMap] || flatColors.text;
  };

  const renderQCTrendCard = () => {
    const latestScore = trends.length > 0 ? trends[trends.length - 1].avg_score : 0;
    const previousScore = trends.length > 1 ? trends[trends.length - 2].avg_score : 0;
    const trendDirection = latestScore >= previousScore ? 'arrow-upward' : 'arrow-downward';
    const trendColor = latestScore >= previousScore ? flatColors.success : flatColors.error;

    return (
      <View style={[styles.card, { backgroundColor: isDark ? flatColors.cardDark : flatColors.cardLight }]}>
        <View style={styles.cardHeader}>
          <Text style={[styles.cardTitle, { color: isDark ? flatColors.textDark : flatColors.textLight }]}>
            QC Score Trend
          </Text>
          <IconSymbol
            ios_icon_name="chart.line.uptrend.xyaxis"
            android_material_icon_name="trending-up"
            size={24}
            color={flatColors.primary}
          />
        </View>
        <View style={styles.trendContainer}>
          <Text style={[styles.trendScore, { color: isDark ? flatColors.textDark : flatColors.textLight }]}>
            {latestScore.toFixed(1)}
          </Text>
          <View style={styles.trendIndicator}>
            <IconSymbol
              ios_icon_name={trendDirection === 'arrow-upward' ? 'arrow.up' : 'arrow.down'}
              android_material_icon_name={trendDirection}
              size={20}
              color={trendColor}
            />
            <Text style={[styles.trendChange, { color: trendColor }]}>
              {Math.abs(latestScore - previousScore).toFixed(1)}
            </Text>
          </View>
        </View>
        <View style={styles.miniChart}>
          {trends.map((trend, index) => {
            const heightPercent = (trend.avg_score / 100) * 100;
            return (
              <View
                key={index}
                style={[
                  styles.chartBar,
                  {
                    height: `${heightPercent}%`,
                    backgroundColor: flatColors.primary,
                    opacity: 0.3 + (index / trends.length) * 0.7,
                  },
                ]}
              />
            );
          })}
        </View>
      </View>
    );
  };

  const renderRecentAuditsCard = () => {
    return (
      <View style={[styles.card, { backgroundColor: isDark ? flatColors.cardDark : flatColors.cardLight }]}>
        <View style={styles.cardHeader}>
          <Text style={[styles.cardTitle, { color: isDark ? flatColors.textDark : flatColors.textLight }]}>
            Recent Audits
          </Text>
          <TouchableOpacity onPress={() => console.log('View all audits')}>
            <Text style={[styles.viewAllText, { color: flatColors.primary }]}>View All</Text>
          </TouchableOpacity>
        </View>
        {audits.slice(0, 3).map((audit) => {
          const scoreText = audit.final_score.toString();
          const gradeColor = getGradeColor(audit.grade);

          return (
            <TouchableOpacity
              key={audit.audit_id}
              style={styles.auditItem}
              onPress={() => console.log('View audit details:', audit.audit_id)}
            >
              <View style={styles.auditLeft}>
                <View style={[styles.gradeBadge, { backgroundColor: gradeColor }]}>
                  <Text style={styles.gradeText}>{audit.grade}</Text>
                </View>
                <View style={styles.auditInfo}>
                  <Text style={[styles.auditType, { color: isDark ? flatColors.textDark : flatColors.textLight }]}>
                    {audit.audit_type}
                  </Text>
                  <Text style={[styles.auditDate, { color: flatColors.textSecondary }]}>
                    {audit.date}
                  </Text>
                </View>
              </View>
              <View style={styles.auditRight}>
                <Text style={[styles.auditScore, { color: isDark ? flatColors.textDark : flatColors.textLight }]}>
                  {scoreText}
                </Text>
                {audit.critical_violation && (
                  <IconSymbol
                    ios_icon_name="exclamationmark.triangle.fill"
                    android_material_icon_name="warning"
                    size={20}
                    color={flatColors.error}
                  />
                )}
              </View>
            </TouchableOpacity>
          );
        })}
      </View>
    );
  };

  const renderStatsCard = () => {
    const complianceRateText = `${complianceRate.toFixed(1)}%`;
    const openIncidentsText = openIncidents.toString();
    const criticalAlertsText = criticalAlerts.toString();

    return (
      <View style={[styles.card, { backgroundColor: isDark ? flatColors.cardDark : flatColors.cardLight }]}>
        <Text style={[styles.cardTitle, { color: isDark ? flatColors.textDark : flatColors.textLight }]}>
          Quality Overview
        </Text>
        <View style={styles.statsGrid}>
          <View style={styles.statItem}>
            <IconSymbol
              ios_icon_name="checkmark.circle.fill"
              android_material_icon_name="check-circle"
              size={32}
              color={flatColors.success}
            />
            <Text style={[styles.statValue, { color: isDark ? flatColors.textDark : flatColors.textLight }]}>
              {complianceRateText}
            </Text>
            <Text style={[styles.statLabel, { color: flatColors.textSecondary }]}>
              Compliance Rate
            </Text>
          </View>
          <View style={styles.statItem}>
            <IconSymbol
              ios_icon_name="exclamationmark.circle.fill"
              android_material_icon_name="error"
              size={32}
              color={flatColors.warning}
            />
            <Text style={[styles.statValue, { color: isDark ? flatColors.textDark : flatColors.textLight }]}>
              {openIncidentsText}
            </Text>
            <Text style={[styles.statLabel, { color: flatColors.textSecondary }]}>
              Open Incidents
            </Text>
          </View>
          <View style={styles.statItem}>
            <IconSymbol
              ios_icon_name="bell.badge.fill"
              android_material_icon_name="notification-important"
              size={32}
              color={flatColors.error}
            />
            <Text style={[styles.statValue, { color: isDark ? flatColors.textDark : flatColors.textLight }]}>
              {criticalAlertsText}
            </Text>
            <Text style={[styles.statLabel, { color: flatColors.textSecondary }]}>
              Critical Alerts
            </Text>
          </View>
        </View>
      </View>
    );
  };

  const renderViolationsCard = () => {
    if (violations.length === 0) {
      return null;
    }

    return (
      <View style={[styles.card, { backgroundColor: isDark ? flatColors.cardDark : flatColors.cardLight }]}>
        <View style={styles.cardHeader}>
          <Text style={[styles.cardTitle, { color: isDark ? flatColors.textDark : flatColors.textLight }]}>
            Repeated Violations
          </Text>
          <IconSymbol
            ios_icon_name="exclamationmark.triangle.fill"
            android_material_icon_name="warning"
            size={24}
            color={flatColors.error}
          />
        </View>
        {violations.map((violation, index) => {
          const violationCountText = violation.violation_count.toString();

          return (
            <View key={index} style={styles.violationItem}>
              <View style={styles.violationLeft}>
                <Text style={[styles.violationBranch, { color: isDark ? flatColors.textDark : flatColors.textLight }]}>
                  Branch {violation.branch_id}
                </Text>
                <Text style={[styles.violationDate, { color: flatColors.textSecondary }]}>
                  Last: {violation.last_violation_date}
                </Text>
              </View>
              <View style={[styles.violationBadge, { backgroundColor: flatColors.error }]}>
                <Text style={styles.violationCount}>{violationCountText}</Text>
              </View>
            </View>
          );
        })}
      </View>
    );
  };

  const renderQuickActions = () => {
    return (
      <View style={[styles.card, { backgroundColor: isDark ? flatColors.cardDark : flatColors.cardLight }]}>
        <Text style={[styles.cardTitle, { color: isDark ? flatColors.textDark : flatColors.textLight }]}>
          Quick Actions
        </Text>
        <View style={styles.actionsGrid}>
          <TouchableOpacity
            style={[styles.actionButton, { backgroundColor: flatColors.primary }]}
            onPress={() => console.log('Create new audit')}
          >
            <IconSymbol
              ios_icon_name="plus.circle.fill"
              android_material_icon_name="add-circle"
              size={28}
              color="#FFFFFF"
            />
            <Text style={styles.actionText}>New Audit</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionButton, { backgroundColor: flatColors.info }]}
            onPress={() => router.push('/compliance' as any)}
          >
            <IconSymbol
              ios_icon_name="checkmark.seal.fill"
              android_material_icon_name="verified"
              size={28}
              color="#FFFFFF"
            />
            <Text style={styles.actionText}>Compliance</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionButton, { backgroundColor: flatColors.warning }]}
            onPress={() => router.push('/incidents' as any)}
          >
            <IconSymbol
              ios_icon_name="exclamationmark.triangle.fill"
              android_material_icon_name="warning"
              size={28}
              color="#FFFFFF"
            />
            <Text style={styles.actionText}>Incidents</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: isDark ? flatColors.backgroundDark : flatColors.backgroundLight }]}>
        <ActivityIndicator size="large" color={flatColors.primary} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: isDark ? flatColors.backgroundDark : flatColors.backgroundLight }]}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={flatColors.primary} />
        }
      >
        <View style={styles.header}>
          <Text style={[styles.title, { color: isDark ? flatColors.textDark : flatColors.textLight }]}>
            Quality Control
          </Text>
        </View>

        {renderQCTrendCard()}
        {renderStatsCard()}
        {renderRecentAuditsCard()}
        {renderViolationsCard()}
        {renderQuickActions()}

        <View style={{ height: 100 }} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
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
    fontWeight: typography.weights.bold as any,
  },
  card: {
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  cardTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold as any,
  },
  viewAllText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium as any,
  },
  trendContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  trendScore: {
    fontSize: 48,
    fontWeight: typography.weights.bold as any,
  },
  trendIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  trendChange: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold as any,
  },
  miniChart: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    height: 60,
    gap: spacing.xs,
  },
  chartBar: {
    flex: 1,
    borderRadius: borderRadius.sm,
  },
  auditItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.light.border,
  },
  auditLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  gradeBadge: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  gradeText: {
    color: '#FFFFFF',
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold as any,
  },
  auditInfo: {
    gap: spacing.xs,
  },
  auditType: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.medium as any,
  },
  auditDate: {
    fontSize: typography.sizes.sm,
  },
  auditRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  auditScore: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.semibold as any,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: spacing.md,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
    gap: spacing.sm,
  },
  statValue: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold as any,
  },
  statLabel: {
    fontSize: typography.sizes.xs,
    textAlign: 'center',
  },
  violationItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.light.border,
  },
  violationLeft: {
    gap: spacing.xs,
  },
  violationBranch: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.medium as any,
  },
  violationDate: {
    fontSize: typography.sizes.sm,
  },
  violationBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  violationCount: {
    color: '#FFFFFF',
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.bold as any,
  },
  actionsGrid: {
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: spacing.md,
  },
  actionButton: {
    flex: 1,
    padding: spacing.md,
    borderRadius: borderRadius.md,
    alignItems: 'center',
    gap: spacing.sm,
  },
  actionText: {
    color: '#FFFFFF',
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold as any,
  },
});

export default QualityScreen;
