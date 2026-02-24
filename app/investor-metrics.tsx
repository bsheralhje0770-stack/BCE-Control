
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
  Dimensions,
} from 'react-native';
import { useLanguage } from '@/contexts/LanguageContext';
import { IconSymbol } from '@/components/IconSymbol';
import { Stack } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

interface SaaSMetric {
  metric_id: string;
  month: string;
  mrr: number;
  arr: number;
  active_restaurants: number;
  churn_rate: number;
  new_signups: number;
  average_plan_value: number;
  cac: number;
  ltv: number;
  calculated_at: string;
}

interface SaaSDashboard {
  current_mrr: number;
  current_arr: number;
  total_active_restaurants: number;
  churn_rate: number;
  mrr_growth_percent: number;
  arr_growth_percent: number;
  plan_distribution: {
    Basic: number;
    Pro: number;
    Enterprise: number;
  };
  country_distribution: Array<{
    country_name: string;
    restaurant_count: number;
    total_mrr: number;
  }>;
  revenue_trend: Array<{
    month: string;
    mrr: number;
    arr: number;
  }>;
  top_performing_tenants: Array<{
    restaurant_id: string;
    restaurant_name: string;
    mrr: number;
    governance_score: number;
  }>;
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
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  statCard: {
    flex: 1,
    minWidth: '45%',
    borderRadius: borderRadius.md,
    padding: spacing.md,
  },
  statValue: {
    fontSize: typography.sizes.xxl,
    fontWeight: typography.weights.bold,
    marginBottom: spacing.xs,
  },
  statLabel: {
    fontSize: typography.sizes.sm,
  },
  growthIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginTop: spacing.xs,
  },
  growthText: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.semibold,
  },
  chartCard: {
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  chartLabel: {
    fontSize: typography.sizes.sm,
    marginBottom: spacing.xs,
  },
  chartBar: {
    height: 8,
    borderRadius: borderRadius.sm,
    marginBottom: spacing.md,
  },
  chartValue: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
  },
  tenantItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
  },
  tenantName: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.medium,
    flex: 1,
  },
  tenantStats: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  tenantValue: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
  },
  tenantScore: {
    fontSize: typography.sizes.sm,
  },
  calculateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.md,
  },
  calculateButtonText: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
    color: '#FFFFFF',
  },
  trendItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
  },
  trendMonth: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium,
  },
  trendValues: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  trendValue: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
  },
});

export default function InvestorMetricsScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const { t } = useLanguage();
  const { user } = useAuth();

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [calculating, setCalculating] = useState(false);
  const [dashboard, setDashboard] = useState<SaaSDashboard | null>(null);
  const [metrics, setMetrics] = useState<SaaSMetric[]>([]);

  useEffect(() => {
    loadMetricsData();
  }, []);

  const loadMetricsData = async () => {
    try {
      setLoading(true);
      console.log('Loading investor metrics...');

      // TODO: Backend Integration - GET /api/saas-metrics/dashboard
      const dashboardData = await authenticatedGet<SaaSDashboard>('/api/saas-metrics/dashboard');
      setDashboard(dashboardData);

      // TODO: Backend Integration - GET /api/saas-metrics
      const metricsData = await authenticatedGet<SaaSMetric[]>('/api/saas-metrics?limit=12');
      setMetrics(metricsData || []);

      console.log('Metrics loaded successfully');
    } catch (error) {
      console.error('Error loading metrics:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadMetricsData();
    setRefreshing(false);
  };

  const handleCalculateMetrics = async () => {
    try {
      setCalculating(true);
      console.log('Calculating current month metrics...');

      const currentMonth = new Date().toISOString().slice(0, 7);

      // TODO: Backend Integration - POST /api/saas-metrics/calculate
      await authenticatedPost('/api/saas-metrics/calculate', {
        month: currentMonth,
      });

      await loadMetricsData();
    } catch (error) {
      console.error('Error calculating metrics:', error);
    } finally {
      setCalculating(false);
    }
  };

  const renderKeyMetrics = () => {
    if (!dashboard) return null;

    return (
      <View style={[styles.card, { backgroundColor: isDark ? colors.dark.card : colors.light.card }]}>
        <Text style={[styles.cardTitle, { color: isDark ? colors.dark.text : colors.light.text, marginBottom: spacing.md }]}>
          Key Metrics
        </Text>
        
        <View style={styles.statsGrid}>
          <View style={[styles.statCard, { backgroundColor: isDark ? colors.dark.background : colors.light.primaryLight }]}>
            <Text style={[styles.statValue, { color: colors.success }]}>
              ${dashboard.current_mrr.toLocaleString()}
            </Text>
            <Text style={[styles.statLabel, { color: isDark ? colors.dark.textSecondary : colors.light.textSecondary }]}>
              Monthly Recurring Revenue
            </Text>
            <View style={styles.growthIndicator}>
              <IconSymbol
                ios_icon_name={dashboard.mrr_growth_percent >= 0 ? "arrow.up" : "arrow.down"}
                android_material_icon_name={dashboard.mrr_growth_percent >= 0 ? "arrow-upward" : "arrow-downward"}
                size={16}
                color={dashboard.mrr_growth_percent >= 0 ? colors.success : colors.error}
              />
              <Text style={[styles.growthText, { color: dashboard.mrr_growth_percent >= 0 ? colors.success : colors.error }]}>
                {Math.abs(dashboard.mrr_growth_percent).toFixed(1)}%
              </Text>
            </View>
          </View>
          
          <View style={[styles.statCard, { backgroundColor: isDark ? colors.dark.background : colors.light.primaryLight }]}>
            <Text style={[styles.statValue, { color: colors.light.primary }]}>
              ${dashboard.current_arr.toLocaleString()}
            </Text>
            <Text style={[styles.statLabel, { color: isDark ? colors.dark.textSecondary : colors.light.textSecondary }]}>
              Annual Recurring Revenue
            </Text>
            <View style={styles.growthIndicator}>
              <IconSymbol
                ios_icon_name={dashboard.arr_growth_percent >= 0 ? "arrow.up" : "arrow.down"}
                android_material_icon_name={dashboard.arr_growth_percent >= 0 ? "arrow-upward" : "arrow-downward"}
                size={16}
                color={dashboard.arr_growth_percent >= 0 ? colors.success : colors.error}
              />
              <Text style={[styles.growthText, { color: dashboard.arr_growth_percent >= 0 ? colors.success : colors.error }]}>
                {Math.abs(dashboard.arr_growth_percent).toFixed(1)}%
              </Text>
            </View>
          </View>
          
          <View style={[styles.statCard, { backgroundColor: isDark ? colors.dark.background : colors.light.primaryLight }]}>
            <Text style={[styles.statValue, { color: isDark ? colors.dark.text : colors.light.text }]}>
              {dashboard.total_active_restaurants}
            </Text>
            <Text style={[styles.statLabel, { color: isDark ? colors.dark.textSecondary : colors.light.textSecondary }]}>
              Active Restaurants
            </Text>
          </View>
          
          <View style={[styles.statCard, { backgroundColor: isDark ? colors.dark.background : colors.light.primaryLight }]}>
            <Text style={[styles.statValue, { color: dashboard.churn_rate > 5 ? colors.error : colors.success }]}>
              {dashboard.churn_rate.toFixed(1)}%
            </Text>
            <Text style={[styles.statLabel, { color: isDark ? colors.dark.textSecondary : colors.light.textSecondary }]}>
              Churn Rate
            </Text>
          </View>
        </View>

        <TouchableOpacity
          style={[styles.calculateButton, { backgroundColor: colors.light.primary, marginTop: spacing.md }]}
          onPress={handleCalculateMetrics}
          disabled={calculating}
        >
          {calculating ? (
            <ActivityIndicator size="small" color="#FFFFFF" />
          ) : (
            <>
              <IconSymbol
                ios_icon_name="arrow.clockwise"
                android_material_icon_name="refresh"
                size={20}
                color="#FFFFFF"
              />
              <Text style={styles.calculateButtonText}>Recalculate Metrics</Text>
            </>
          )}
        </TouchableOpacity>
      </View>
    );
  };

  const renderPlanDistribution = () => {
    if (!dashboard) return null;

    const total = dashboard.plan_distribution.Basic + dashboard.plan_distribution.Pro + dashboard.plan_distribution.Enterprise;
    const basicPercent = (dashboard.plan_distribution.Basic / total) * 100;
    const proPercent = (dashboard.plan_distribution.Pro / total) * 100;
    const enterprisePercent = (dashboard.plan_distribution.Enterprise / total) * 100;

    return (
      <View style={[styles.card, { backgroundColor: isDark ? colors.dark.card : colors.light.card }]}>
        <View style={styles.cardHeader}>
          <Text style={[styles.cardTitle, { color: isDark ? colors.dark.text : colors.light.text }]}>
            Plan Distribution
          </Text>
          <IconSymbol
            ios_icon_name="chart.pie"
            android_material_icon_name="pie-chart"
            size={24}
            color={colors.light.primary}
          />
        </View>

        <View style={[styles.chartCard, { backgroundColor: isDark ? colors.dark.background : colors.light.background }]}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: spacing.xs }}>
            <Text style={[styles.chartLabel, { color: isDark ? colors.dark.textSecondary : colors.light.textSecondary }]}>
              Basic
            </Text>
            <Text style={[styles.chartValue, { color: isDark ? colors.dark.text : colors.light.text }]}>
              {dashboard.plan_distribution.Basic} ({basicPercent.toFixed(0)}%)
            </Text>
          </View>
          <View style={[styles.chartBar, { backgroundColor: isDark ? colors.dark.border : colors.light.border }]}>
            <View style={{ width: `${basicPercent}%`, height: '100%', backgroundColor: colors.light.textSecondary, borderRadius: borderRadius.sm }} />
          </View>

          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: spacing.xs }}>
            <Text style={[styles.chartLabel, { color: isDark ? colors.dark.textSecondary : colors.light.textSecondary }]}>
              Pro
            </Text>
            <Text style={[styles.chartValue, { color: isDark ? colors.dark.text : colors.light.text }]}>
              {dashboard.plan_distribution.Pro} ({proPercent.toFixed(0)}%)
            </Text>
          </View>
          <View style={[styles.chartBar, { backgroundColor: isDark ? colors.dark.border : colors.light.border }]}>
            <View style={{ width: `${proPercent}%`, height: '100%', backgroundColor: colors.light.secondary, borderRadius: borderRadius.sm }} />
          </View>

          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: spacing.xs }}>
            <Text style={[styles.chartLabel, { color: isDark ? colors.dark.textSecondary : colors.light.textSecondary }]}>
              Enterprise
            </Text>
            <Text style={[styles.chartValue, { color: isDark ? colors.dark.text : colors.light.text }]}>
              {dashboard.plan_distribution.Enterprise} ({enterprisePercent.toFixed(0)}%)
            </Text>
          </View>
          <View style={[styles.chartBar, { backgroundColor: isDark ? colors.dark.border : colors.light.border }]}>
            <View style={{ width: `${enterprisePercent}%`, height: '100%', backgroundColor: colors.light.primary, borderRadius: borderRadius.sm }} />
          </View>
        </View>
      </View>
    );
  };

  const renderCountryDistribution = () => {
    if (!dashboard) return null;

    return (
      <View style={[styles.card, { backgroundColor: isDark ? colors.dark.card : colors.light.card }]}>
        <View style={styles.cardHeader}>
          <Text style={[styles.cardTitle, { color: isDark ? colors.dark.text : colors.light.text }]}>
            Revenue by Country
          </Text>
          <IconSymbol
            ios_icon_name="globe"
            android_material_icon_name="public"
            size={24}
            color={colors.light.secondary}
          />
        </View>

        {dashboard.country_distribution.map((country, index) => (
          <View
            key={index}
            style={[styles.tenantItem, { borderBottomColor: isDark ? colors.dark.border : colors.light.border }]}
          >
            <Text style={[styles.tenantName, { color: isDark ? colors.dark.text : colors.light.text }]}>
              {country.country_name}
            </Text>
            <View style={styles.tenantStats}>
              <View style={{ alignItems: 'flex-end' }}>
                <Text style={[styles.tenantValue, { color: colors.success }]}>
                  ${country.total_mrr.toLocaleString()}
                </Text>
                <Text style={[styles.tenantScore, { color: isDark ? colors.dark.textSecondary : colors.light.textSecondary }]}>
                  {country.restaurant_count} restaurants
                </Text>
              </View>
            </View>
          </View>
        ))}
      </View>
    );
  };

  const renderTopPerformers = () => {
    if (!dashboard) return null;

    return (
      <View style={[styles.card, { backgroundColor: isDark ? colors.dark.card : colors.light.card }]}>
        <View style={styles.cardHeader}>
          <Text style={[styles.cardTitle, { color: isDark ? colors.dark.text : colors.light.text }]}>
            Top Performing Tenants
          </Text>
          <IconSymbol
            ios_icon_name="star.fill"
            android_material_icon_name="star"
            size={24}
            color={colors.warning}
          />
        </View>

        {dashboard.top_performing_tenants.map((tenant, index) => (
          <View
            key={tenant.restaurant_id}
            style={[styles.tenantItem, { borderBottomColor: isDark ? colors.dark.border : colors.light.border }]}
          >
            <Text style={[styles.tenantName, { color: isDark ? colors.dark.text : colors.light.text }]}>
              {index + 1}. {tenant.restaurant_name}
            </Text>
            <View style={styles.tenantStats}>
              <View style={{ alignItems: 'flex-end' }}>
                <Text style={[styles.tenantValue, { color: colors.success }]}>
                  ${tenant.mrr.toLocaleString()}
                </Text>
                <Text style={[styles.tenantScore, { color: isDark ? colors.dark.textSecondary : colors.light.textSecondary }]}>
                  Score: {tenant.governance_score.toFixed(1)}
                </Text>
              </View>
            </View>
          </View>
        ))}
      </View>
    );
  };

  const renderRevenueTrend = () => {
    if (!dashboard) return null;

    return (
      <View style={[styles.card, { backgroundColor: isDark ? colors.dark.card : colors.light.card }]}>
        <View style={styles.cardHeader}>
          <Text style={[styles.cardTitle, { color: isDark ? colors.dark.text : colors.light.text }]}>
            Revenue Trend (Last 12 Months)
          </Text>
          <IconSymbol
            ios_icon_name="chart.line.uptrend.xyaxis"
            android_material_icon_name="trending-up"
            size={24}
            color={colors.light.primary}
          />
        </View>

        {dashboard.revenue_trend.map((trend, index) => (
          <View
            key={index}
            style={[styles.trendItem, { borderBottomColor: isDark ? colors.dark.border : colors.light.border }]}
          >
            <Text style={[styles.trendMonth, { color: isDark ? colors.dark.text : colors.light.text }]}>
              {new Date(trend.month).toLocaleDateString('en-US', { year: 'numeric', month: 'short' })}
            </Text>
            <View style={styles.trendValues}>
              <View style={{ alignItems: 'flex-end' }}>
                <Text style={[styles.trendValue, { color: colors.success }]}>
                  ${trend.mrr.toLocaleString()}
                </Text>
                <Text style={[styles.tenantScore, { color: isDark ? colors.dark.textSecondary : colors.light.textSecondary }]}>
                  MRR
                </Text>
              </View>
              <View style={{ alignItems: 'flex-end' }}>
                <Text style={[styles.trendValue, { color: colors.light.primary }]}>
                  ${trend.arr.toLocaleString()}
                </Text>
                <Text style={[styles.tenantScore, { color: isDark ? colors.dark.textSecondary : colors.light.textSecondary }]}>
                  ARR
                </Text>
              </View>
            </View>
          </View>
        ))}
      </View>
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: isDark ? colors.dark.background : colors.light.background }]}>
        <Stack.Screen options={{ title: 'Investor Metrics', headerShown: true }} />
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator size="large" color={colors.light.primary} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: isDark ? colors.dark.background : colors.light.background }]}>
      <Stack.Screen options={{ title: 'Investor Metrics', headerShown: true }} />
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={colors.light.primary} />
        }
      >
        <View style={styles.header}>
          <Text style={[styles.title, { color: isDark ? colors.dark.text : colors.light.text }]}>
            Investor Metrics
          </Text>
          <Text style={[styles.subtitle, { color: isDark ? colors.dark.textSecondary : colors.light.textSecondary }]}>
            SaaS performance and growth analytics
          </Text>
        </View>

        {renderKeyMetrics()}
        {renderPlanDistribution()}
        {renderCountryDistribution()}
        {renderTopPerformers()}
        {renderRevenueTrend()}
      </ScrollView>
    </SafeAreaView>
  );
}
