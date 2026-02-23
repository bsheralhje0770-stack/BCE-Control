
import React, { useEffect, useState } from 'react';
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
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { colors, spacing, borderRadius, typography } from '@/styles/commonStyles';
import { IconSymbol } from '@/components/IconSymbol';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';

interface KPIStatus {
  id: string;
  week_start_date: string;
  week_end_date: string;
  food_cost_percent: number;
  labor_cost_percent: number;
  waste_percent: number;
  performance_score: number;
  status: 'Green' | 'Yellow' | 'Red';
}

interface KPIAlert {
  id: string;
  kpi_type: string;
  current_value: number;
  target_value: number;
  severity: string;
  resolved: boolean;
}

interface CostData {
  date: string;
  total_cogs: number;
  labor_cost: number;
  waste_value: number;
}

export default function KPIScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const router = useRouter();
  const { user } = useAuth();
  const { t } = useLanguage();

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [weeklyKPI, setWeeklyKPI] = useState<KPIStatus | null>(null);
  const [alerts, setAlerts] = useState<KPIAlert[]>([]);
  const [costData, setCostData] = useState<CostData[]>([]);

  useEffect(() => {
    loadKPIData();
  }, []);

  const loadKPIData = async () => {
    console.log('Loading KPI data...');
    try {
      setLoading(true);
      // TODO: Backend Integration - GET /api/kpi/status for current week
      // TODO: Backend Integration - GET /api/kpi/alerts for unresolved alerts
      // TODO: Backend Integration - GET /api/cogs, /api/labor-cost, /api/waste for recent data

      // Mock data
      const mockKPI: KPIStatus = {
        id: '1',
        week_start_date: new Date(Date.now() - 7 * 86400000).toISOString(),
        week_end_date: new Date().toISOString(),
        food_cost_percent: 32.5,
        labor_cost_percent: 28.3,
        waste_percent: 4.2,
        performance_score: 85.5,
        status: 'Green',
      };

      const mockAlerts: KPIAlert[] = [
        {
          id: '1',
          kpi_type: 'FOOD_COST',
          current_value: 32.5,
          target_value: 30.0,
          severity: 'Warning',
          resolved: false,
        },
      ];

      const mockCostData: CostData[] = [
        {
          date: new Date().toISOString(),
          total_cogs: 5420.00,
          labor_cost: 4250.00,
          waste_value: 680.00,
        },
      ];

      setWeeklyKPI(mockKPI);
      setAlerts(mockAlerts);
      setCostData(mockCostData);
    } catch (error) {
      console.error('Error loading KPI data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadKPIData();
    setRefreshing(false);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Green':
        return colors.light.success;
      case 'Yellow':
        return colors.light.warning;
      case 'Red':
        return colors.light.error;
      default:
        return colors.light.textSecondary;
    }
  };

  const getKPIColor = (value: number, target: number) => {
    if (value <= target) return colors.light.success;
    if (value <= target * 1.1) return colors.light.warning;
    return colors.light.error;
  };

  const renderKPIOverview = () => {
    if (!weeklyKPI) return null;

    const statusColor = getStatusColor(weeklyKPI.status);
    const foodCostPercent = weeklyKPI.food_cost_percent.toFixed(1);
    const laborCostPercent = weeklyKPI.labor_cost_percent.toFixed(1);
    const wastePercent = weeklyKPI.waste_percent.toFixed(1);
    const performanceScore = weeklyKPI.performance_score.toFixed(1);

    return (
      <View style={[styles.card, { backgroundColor: isDark ? colors.dark.card : colors.light.card }]}>
        <View style={styles.cardHeader}>
          <Text style={[styles.cardTitle, { color: isDark ? colors.dark.text : colors.light.text }]}>
            {t('weekly_kpi_overview') || 'Weekly KPI Overview'}
          </Text>
          <View style={[styles.statusBadge, { backgroundColor: statusColor }]}>
            <Text style={styles.statusBadgeText}>{weeklyKPI.status}</Text>
          </View>
        </View>

        <View style={styles.performanceScore}>
          <Text style={[styles.scoreLabel, { color: isDark ? colors.dark.textSecondary : colors.light.textSecondary }]}>
            {t('performance_score') || 'Performance Score'}
          </Text>
          <Text style={[styles.scoreValue, { color: statusColor }]}>
            {performanceScore}
          </Text>
          <Text style={[styles.scoreMax, { color: isDark ? colors.dark.textSecondary : colors.light.textSecondary }]}>
            /
          </Text>
          <Text style={[styles.scoreMax, { color: isDark ? colors.dark.textSecondary : colors.light.textSecondary }]}>
            100
          </Text>
        </View>

        <View style={styles.kpiGrid}>
          <View style={styles.kpiItem}>
            <IconSymbol
              ios_icon_name="cart"
              android_material_icon_name="shopping-cart"
              size={24}
              color={getKPIColor(weeklyKPI.food_cost_percent, 30)}
            />
            <Text style={[styles.kpiLabel, { color: isDark ? colors.dark.textSecondary : colors.light.textSecondary }]}>
              {t('food_cost') || 'Food Cost'}
            </Text>
            <Text style={[styles.kpiValue, { color: getKPIColor(weeklyKPI.food_cost_percent, 30) }]}>
              {foodCostPercent}
            </Text>
            <Text style={[styles.kpiValue, { color: getKPIColor(weeklyKPI.food_cost_percent, 30) }]}>
              %
            </Text>
          </View>

          <View style={styles.kpiItem}>
            <IconSymbol
              ios_icon_name="person"
              android_material_icon_name="person"
              size={24}
              color={getKPIColor(weeklyKPI.labor_cost_percent, 28)}
            />
            <Text style={[styles.kpiLabel, { color: isDark ? colors.dark.textSecondary : colors.light.textSecondary }]}>
              {t('labor_cost') || 'Labor Cost'}
            </Text>
            <Text style={[styles.kpiValue, { color: getKPIColor(weeklyKPI.labor_cost_percent, 28) }]}>
              {laborCostPercent}
            </Text>
            <Text style={[styles.kpiValue, { color: getKPIColor(weeklyKPI.labor_cost_percent, 28) }]}>
              %
            </Text>
          </View>

          <View style={styles.kpiItem}>
            <IconSymbol
              ios_icon_name="trash"
              android_material_icon_name="delete"
              size={24}
              color={getKPIColor(weeklyKPI.waste_percent, 5)}
            />
            <Text style={[styles.kpiLabel, { color: isDark ? colors.dark.textSecondary : colors.light.textSecondary }]}>
              {t('waste') || 'Waste'}
            </Text>
            <Text style={[styles.kpiValue, { color: getKPIColor(weeklyKPI.waste_percent, 5) }]}>
              {wastePercent}
            </Text>
            <Text style={[styles.kpiValue, { color: getKPIColor(weeklyKPI.waste_percent, 5) }]}>
              %
            </Text>
          </View>
        </View>
      </View>
    );
  };

  const renderAlertsCard = () => {
    const unresolvedAlerts = alerts.filter(a => !a.resolved);
    const alertCount = unresolvedAlerts.length;

    return (
      <View style={[styles.card, { backgroundColor: isDark ? colors.dark.card : colors.light.card }]}>
        <View style={styles.cardHeader}>
          <Text style={[styles.cardTitle, { color: isDark ? colors.dark.text : colors.light.text }]}>
            {t('kpi_alerts') || 'KPI Alerts'}
          </Text>
          {alertCount > 0 && (
            <View style={[styles.badge, { backgroundColor: colors.light.error }]}>
              <Text style={styles.badgeText}>{alertCount}</Text>
            </View>
          )}
        </View>

        {alertCount === 0 ? (
          <Text style={[styles.emptyText, { color: isDark ? colors.dark.textSecondary : colors.light.textSecondary }]}>
            {t('no_active_alerts') || 'No active alerts'}
          </Text>
        ) : (
          unresolvedAlerts.map((alert) => {
            const kpiTypeLabel = alert.kpi_type.replace('_', ' ');
            const currentValueFormatted = alert.current_value.toFixed(1);
            const targetValueFormatted = alert.target_value.toFixed(1);

            return (
              <View key={alert.id} style={styles.alertItem}>
                <IconSymbol
                  ios_icon_name="exclamationmark.triangle"
                  android_material_icon_name="warning"
                  size={20}
                  color={alert.severity === 'Critical' ? colors.light.error : colors.light.warning}
                />
                <View style={styles.alertContent}>
                  <Text style={[styles.alertText, { color: isDark ? colors.dark.text : colors.light.text }]}>
                    {kpiTypeLabel}
                  </Text>
                  <Text style={[styles.alertSubtext, { color: isDark ? colors.dark.textSecondary : colors.light.textSecondary }]}>
                    {currentValueFormatted}
                  </Text>
                  <Text style={[styles.alertSubtext, { color: isDark ? colors.dark.textSecondary : colors.light.textSecondary }]}>
                    %
                  </Text>
                  <Text style={[styles.alertSubtext, { color: isDark ? colors.dark.textSecondary : colors.light.textSecondary }]}>
                    vs
                  </Text>
                  <Text style={[styles.alertSubtext, { color: isDark ? colors.dark.textSecondary : colors.light.textSecondary }]}>
                    {targetValueFormatted}
                  </Text>
                  <Text style={[styles.alertSubtext, { color: isDark ? colors.dark.textSecondary : colors.light.textSecondary }]}>
                    %
                  </Text>
                  <Text style={[styles.alertSubtext, { color: isDark ? colors.dark.textSecondary : colors.light.textSecondary }]}>
                    target
                  </Text>
                </View>
                <View style={[styles.severityBadge, { backgroundColor: alert.severity === 'Critical' ? colors.light.error : colors.light.warning }]}>
                  <Text style={styles.severityBadgeText}>{alert.severity}</Text>
                </View>
              </View>
            );
          })
        )}
      </View>
    );
  };

  const renderCostSnapshot = () => {
    if (costData.length === 0) return null;

    const todayCost = costData[0];
    const totalCogsFormatted = `$${todayCost.total_cogs.toFixed(2)}`;
    const laborCostFormatted = `$${todayCost.labor_cost.toFixed(2)}`;
    const wasteValueFormatted = `$${todayCost.waste_value.toFixed(2)}`;

    return (
      <View style={[styles.card, { backgroundColor: isDark ? colors.dark.card : colors.light.card }]}>
        <Text style={[styles.cardTitle, { color: isDark ? colors.dark.text : colors.light.text }]}>
          {t('today_cost_snapshot') || 'Today\'s Cost Snapshot'}
        </Text>

        <View style={styles.costGrid}>
          <View style={styles.costItem}>
            <IconSymbol
              ios_icon_name="cart"
              android_material_icon_name="shopping-cart"
              size={20}
              color={colors.light.primary}
            />
            <Text style={[styles.costLabel, { color: isDark ? colors.dark.textSecondary : colors.light.textSecondary }]}>
              {t('cogs') || 'COGS'}
            </Text>
            <Text style={[styles.costValue, { color: isDark ? colors.dark.text : colors.light.text }]}>
              {totalCogsFormatted}
            </Text>
          </View>

          <View style={styles.costItem}>
            <IconSymbol
              ios_icon_name="person"
              android_material_icon_name="person"
              size={20}
              color={colors.light.secondary}
            />
            <Text style={[styles.costLabel, { color: isDark ? colors.dark.textSecondary : colors.light.textSecondary }]}>
              {t('labor') || 'Labor'}
            </Text>
            <Text style={[styles.costValue, { color: isDark ? colors.dark.text : colors.light.text }]}>
              {laborCostFormatted}
            </Text>
          </View>

          <View style={styles.costItem}>
            <IconSymbol
              ios_icon_name="trash"
              android_material_icon_name="delete"
              size={20}
              color={colors.light.error}
            />
            <Text style={[styles.costLabel, { color: isDark ? colors.dark.textSecondary : colors.light.textSecondary }]}>
              {t('waste') || 'Waste'}
            </Text>
            <Text style={[styles.costValue, { color: isDark ? colors.dark.text : colors.light.text }]}>
              {wasteValueFormatted}
            </Text>
          </View>
        </View>

        <TouchableOpacity
          style={styles.viewButton}
          onPress={() => router.push('/kpi/cost-details')}
        >
          <Text style={[styles.viewButtonText, { color: colors.light.primary }]}>
            {t('view_detailed_breakdown') || 'View Detailed Breakdown'}
          </Text>
          <IconSymbol
            ios_icon_name="chevron.right"
            android_material_icon_name="chevron-right"
            size={16}
            color={colors.light.primary}
          />
        </TouchableOpacity>
      </View>
    );
  };

  const renderQuickActions = () => {
    return (
      <View style={styles.quickActions}>
        <Text style={[styles.sectionTitle, { color: isDark ? colors.dark.text : colors.light.text }]}>
          {t('quick_actions') || 'Quick Actions'}
        </Text>
        <View style={styles.actionsGrid}>
          <TouchableOpacity
            style={[styles.actionCard, { backgroundColor: isDark ? colors.dark.card : colors.light.card }]}
            onPress={() => router.push('/kpi/add-cogs')}
          >
            <IconSymbol
              ios_icon_name="cart.badge.plus"
              android_material_icon_name="add-shopping-cart"
              size={32}
              color={colors.light.primary}
            />
            <Text style={[styles.actionText, { color: isDark ? colors.dark.text : colors.light.text }]}>
              {t('add_cogs') || 'Add COGS'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionCard, { backgroundColor: isDark ? colors.dark.card : colors.light.card }]}
            onPress={() => router.push('/kpi/add-waste')}
          >
            <IconSymbol
              ios_icon_name="trash.circle"
              android_material_icon_name="delete"
              size={32}
              color={colors.light.error}
            />
            <Text style={[styles.actionText, { color: isDark ? colors.dark.text : colors.light.text }]}>
              {t('log_waste') || 'Log Waste'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: isDark ? colors.dark.background : colors.light.background }]}>
        <ActivityIndicator size="large" color={colors.light.primary} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: isDark ? colors.dark.background : colors.light.background }]}>
      <ScrollView
        style={styles.scrollView}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />}
      >
        <View style={styles.header}>
          <Text style={[styles.title, { color: isDark ? colors.dark.text : colors.light.text }]}>
            {t('kpi_cost_control') || 'KPI & Cost Control'}
          </Text>
        </View>

        {renderKPIOverview()}
        {renderAlertsCard()}
        {renderCostSnapshot()}
        {renderQuickActions()}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  header: {
    padding: spacing.lg,
    paddingBottom: spacing.md,
  },
  title: {
    fontSize: typography.sizes.xxl,
    fontWeight: typography.weights.bold,
  },
  card: {
    marginHorizontal: spacing.lg,
    marginBottom: spacing.md,
    padding: spacing.lg,
    borderRadius: borderRadius.lg,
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
  statusBadge: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.full,
  },
  statusBadgeText: {
    color: '#fff',
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.bold,
  },
  badge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.full,
  },
  badgeText: {
    color: '#fff',
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
  },
  performanceScore: {
    alignItems: 'center',
    paddingVertical: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.light.border,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing.xs,
  },
  scoreLabel: {
    fontSize: typography.sizes.sm,
    marginRight: spacing.md,
  },
  scoreValue: {
    fontSize: 36,
    fontWeight: typography.weights.bold,
  },
  scoreMax: {
    fontSize: typography.sizes.lg,
  },
  kpiGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: spacing.md,
  },
  kpiItem: {
    alignItems: 'center',
    gap: spacing.xs,
  },
  kpiLabel: {
    fontSize: typography.sizes.xs,
    textAlign: 'center',
  },
  kpiValue: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
  },
  emptyText: {
    fontSize: typography.sizes.md,
  },
  alertItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.light.border,
  },
  alertContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    flexWrap: 'wrap',
  },
  alertText: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.medium,
  },
  alertSubtext: {
    fontSize: typography.sizes.sm,
  },
  severityBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.sm,
  },
  severityBadgeText: {
    color: '#fff',
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.semibold,
  },
  costGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: spacing.md,
    marginBottom: spacing.md,
  },
  costItem: {
    alignItems: 'center',
    gap: spacing.xs,
  },
  costLabel: {
    fontSize: typography.sizes.xs,
  },
  costValue: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
  },
  viewButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.sm,
  },
  viewButtonText: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.medium,
  },
  sectionTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold,
    marginBottom: spacing.md,
  },
  quickActions: {
    padding: spacing.lg,
  },
  actionsGrid: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  actionCard: {
    flex: 1,
    alignItems: 'center',
    padding: spacing.lg,
    borderRadius: borderRadius.lg,
    gap: spacing.sm,
  },
  actionText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium,
    textAlign: 'center',
  },
});
