
import React, { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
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
import { useRouter, Stack } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

interface Subscription {
  subscription_id: string;
  restaurant_id: string;
  restaurant_name: string;
  plan_type: string;
  price: number;
  billing_cycle: string;
  status: string;
  start_date: string;
  end_date: string | null;
}

interface AdminDashboard {
  total_active_restaurants: number;
  total_suspended: number;
  mrr: number;
  churn_rate: number;
  plan_distribution: {
    Basic: number;
    Pro: number;
    Enterprise: number;
  };
  recent_payments: any[];
  system_alerts: any[];
}

interface RevenueAnalytics {
  mrr: number;
  arr: number;
  new_subscriptions: number;
  cancelled_subscriptions: number;
  revenue_by_plan: {
    Basic: number;
    Pro: number;
    Enterprise: number;
  };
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
  subscriptionItem: {
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  subscriptionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  restaurantName: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
  },
  statusBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.sm,
  },
  statusText: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.medium,
  },
  subscriptionDetails: {
    fontSize: typography.sizes.sm,
    marginBottom: spacing.xs,
  },
  planBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.sm,
    alignSelf: 'flex-start',
    marginTop: spacing.sm,
  },
  planText: {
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
  filterButtons: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  filterButton: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.md,
    borderWidth: 1,
  },
  filterButtonText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium,
  },
});

export default function SaaSAdminScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const { t } = useLanguage();
  const { user } = useAuth();
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [dashboard, setDashboard] = useState<AdminDashboard | null>(null);
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [analytics, setAnalytics] = useState<RevenueAnalytics | null>(null);
  const [filterStatus, setFilterStatus] = useState<string>('all');

  useEffect(() => {
    loadAdminData();
  }, []);

  const loadAdminData = async () => {
    try {
      setLoading(true);
      console.log('Loading SaaS Admin data...');
      
      // TODO: Backend Integration - GET /api/admin/dashboard
      const mockDashboard: AdminDashboard = {
        total_active_restaurants: 45,
        total_suspended: 3,
        mrr: 125000,
        churn_rate: 2.5,
        plan_distribution: {
          Basic: 20,
          Pro: 18,
          Enterprise: 7,
        },
        recent_payments: [],
        system_alerts: [],
      };
      setDashboard(mockDashboard);

      // TODO: Backend Integration - GET /api/subscriptions
      const mockSubscriptions: Subscription[] = [
        {
          subscription_id: '1',
          restaurant_id: 'rest-1',
          restaurant_name: 'The Golden Fork',
          plan_type: 'Enterprise',
          price: 499,
          billing_cycle: 'Monthly',
          status: 'Active',
          start_date: new Date(2024, 0, 1).toISOString(),
          end_date: null,
        },
        {
          subscription_id: '2',
          restaurant_id: 'rest-2',
          restaurant_name: 'Bella Italia',
          plan_type: 'Pro',
          price: 199,
          billing_cycle: 'Monthly',
          status: 'Active',
          start_date: new Date(2024, 0, 15).toISOString(),
          end_date: null,
        },
        {
          subscription_id: '3',
          restaurant_id: 'rest-3',
          restaurant_name: 'Sushi Master',
          plan_type: 'Basic',
          price: 99,
          billing_cycle: 'Monthly',
          status: 'Expired',
          start_date: new Date(2023, 11, 1).toISOString(),
          end_date: new Date(2024, 0, 31).toISOString(),
        },
      ];
      setSubscriptions(mockSubscriptions);

      // TODO: Backend Integration - GET /api/admin/revenue-analytics?period=month
      const mockAnalytics: RevenueAnalytics = {
        mrr: 125000,
        arr: 1500000,
        new_subscriptions: 8,
        cancelled_subscriptions: 2,
        revenue_by_plan: {
          Basic: 35000,
          Pro: 55000,
          Enterprise: 35000,
        },
      };
      setAnalytics(mockAnalytics);

    } catch (error) {
      console.error('Error loading admin data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadAdminData();
    setRefreshing(false);
  };

  const getStatusColor = (status: string) => {
    const statusColors = {
      'Active': colors.success,
      'Suspended': colors.warning,
      'Expired': colors.error,
      'Cancelled': colors.light.textSecondary,
    };
    return statusColors[status as keyof typeof statusColors] || colors.light.textSecondary;
  };

  const getPlanColor = (plan: string) => {
    const planColors = {
      'Basic': colors.light.textSecondary,
      'Pro': colors.light.secondary,
      'Enterprise': colors.light.primary,
    };
    return planColors[plan as keyof typeof planColors] || colors.light.textSecondary;
  };

  const renderDashboardCard = () => {
    if (!dashboard) return null;

    return (
      <View style={[styles.card, { backgroundColor: isDark ? colors.dark.card : colors.light.card }]}>
        <Text style={[styles.cardTitle, { color: isDark ? colors.dark.text : colors.light.text, marginBottom: spacing.md }]}>
          System Overview
        </Text>
        
        <View style={styles.statsGrid}>
          <View style={[styles.statCard, { backgroundColor: isDark ? colors.dark.background : colors.light.primaryLight }]}>
            <Text style={[styles.statValue, { color: colors.success }]}>
              {dashboard.total_active_restaurants}
            </Text>
            <Text style={[styles.statLabel, { color: isDark ? colors.dark.textSecondary : colors.light.textSecondary }]}>
              Active Restaurants
            </Text>
          </View>
          
          <View style={[styles.statCard, { backgroundColor: isDark ? colors.dark.background : colors.light.primaryLight }]}>
            <Text style={[styles.statValue, { color: colors.warning }]}>
              {dashboard.total_suspended}
            </Text>
            <Text style={[styles.statLabel, { color: isDark ? colors.dark.textSecondary : colors.light.textSecondary }]}>
              Suspended
            </Text>
          </View>
          
          <View style={[styles.statCard, { backgroundColor: isDark ? colors.dark.background : colors.light.primaryLight }]}>
            <Text style={[styles.statValue, { color: colors.light.primary }]}>
              ${dashboard.mrr.toLocaleString()}
            </Text>
            <Text style={[styles.statLabel, { color: isDark ? colors.dark.textSecondary : colors.light.textSecondary }]}>
              Monthly Recurring Revenue
            </Text>
          </View>
          
          <View style={[styles.statCard, { backgroundColor: isDark ? colors.dark.background : colors.light.primaryLight }]}>
            <Text style={[styles.statValue, { color: dashboard.churn_rate > 5 ? colors.error : colors.success }]}>
              {dashboard.churn_rate}%
            </Text>
            <Text style={[styles.statLabel, { color: isDark ? colors.dark.textSecondary : colors.light.textSecondary }]}>
              Churn Rate
            </Text>
          </View>
        </View>
      </View>
    );
  };

  const renderPlanDistributionCard = () => {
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

  const renderSubscriptionsCard = () => {
    const filteredSubscriptions = filterStatus === 'all' 
      ? subscriptions 
      : subscriptions.filter(s => s.status.toLowerCase() === filterStatus);

    return (
      <View style={[styles.card, { backgroundColor: isDark ? colors.dark.card : colors.light.card }]}>
        <View style={styles.cardHeader}>
          <Text style={[styles.cardTitle, { color: isDark ? colors.dark.text : colors.light.text }]}>
            Subscriptions
          </Text>
          <IconSymbol
            ios_icon_name="list.bullet"
            android_material_icon_name="list"
            size={24}
            color={colors.light.primary}
          />
        </View>

        <View style={styles.filterButtons}>
          {['all', 'active', 'suspended', 'expired'].map((status) => {
            const isActive = filterStatus === status;
            return (
              <TouchableOpacity
                key={status}
                style={[
                  styles.filterButton,
                  {
                    backgroundColor: isActive ? colors.light.primary : 'transparent',
                    borderColor: isActive ? colors.light.primary : (isDark ? colors.dark.border : colors.light.border),
                  }
                ]}
                onPress={() => setFilterStatus(status)}
              >
                <Text style={[
                  styles.filterButtonText,
                  { color: isActive ? '#FFFFFF' : (isDark ? colors.dark.text : colors.light.text) }
                ]}>
                  {status.charAt(0).toUpperCase() + status.slice(1)}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {filteredSubscriptions.map((subscription) => {
          const statusColor = getStatusColor(subscription.status);
          const planColor = getPlanColor(subscription.plan_type);
          
          return (
            <View
              key={subscription.subscription_id}
              style={[
                styles.subscriptionItem,
                { backgroundColor: isDark ? colors.dark.background : colors.light.background }
              ]}
            >
              <View style={styles.subscriptionHeader}>
                <Text style={[styles.restaurantName, { color: isDark ? colors.dark.text : colors.light.text }]}>
                  {subscription.restaurant_name}
                </Text>
                <View style={[styles.statusBadge, { backgroundColor: statusColor }]}>
                  <Text style={[styles.statusText, { color: '#FFFFFF' }]}>
                    {subscription.status}
                  </Text>
                </View>
              </View>
              
              <Text style={[styles.subscriptionDetails, { color: isDark ? colors.dark.textSecondary : colors.light.textSecondary }]}>
                ${subscription.price}/{subscription.billing_cycle}
              </Text>
              
              <Text style={[styles.subscriptionDetails, { color: isDark ? colors.dark.textSecondary : colors.light.textSecondary }]}>
                Started: {new Date(subscription.start_date).toLocaleDateString()}
              </Text>

              <View style={[styles.planBadge, { backgroundColor: planColor }]}>
                <Text style={[styles.planText, { color: '#FFFFFF' }]}>
                  {subscription.plan_type}
                </Text>
              </View>
            </View>
          );
        })}
      </View>
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: isDark ? colors.dark.background : colors.light.background }]}>
        <Stack.Screen options={{ title: 'SaaS Admin', headerShown: true }} />
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator size="large" color={colors.light.primary} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: isDark ? colors.dark.background : colors.light.background }]}>
      <Stack.Screen options={{ title: 'SaaS Admin', headerShown: true }} />
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={colors.light.primary} />
        }
      >
        <View style={styles.header}>
          <Text style={[styles.title, { color: isDark ? colors.dark.text : colors.light.text }]}>
            SaaS Admin Dashboard
          </Text>
          <Text style={[styles.subtitle, { color: isDark ? colors.dark.textSecondary : colors.light.textSecondary }]}>
            System-wide revenue and subscription management
          </Text>
        </View>

        {renderDashboardCard()}
        {renderPlanDistributionCard()}
        {renderSubscriptionsCard()}
      </ScrollView>
    </SafeAreaView>
  );
}
