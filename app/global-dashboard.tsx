
import React, { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { authenticatedGet } from '@/utils/api';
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
import { useRouter, Stack } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

interface GlobalDashboardData {
  world_map_data: Array<{
    country_id: string;
    country_name: string;
    restaurant_count: number;
    latitude: number;
    longitude: number;
  }>;
  revenue_by_country: Array<{
    country_name: string;
    total_mrr: number;
    active_restaurants: number;
  }>;
  governance_score_by_country: Array<{
    country_name: string;
    avg_governance_score: number;
    grade_distribution: { A: number; B: number; C: number; D: number };
  }>;
  risk_heatmap: Array<{
    country_name: string;
    high_risk_count: number;
    medium_risk_count: number;
    low_risk_count: number;
  }>;
  ai_forecast_summary: {
    predicted_mrr_next_month: number;
    predicted_churn: number;
    confidence_score: number;
  };
  upcoming_compliance_deadlines: Array<{
    country_name: string;
    compliance_type: string;
    inspection_due_date: string;
    affected_restaurants_count: number;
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
  mapPlaceholder: {
    height: 200,
    borderRadius: borderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  mapText: {
    fontSize: typography.sizes.sm,
    marginTop: spacing.sm,
  },
  countryItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
  },
  countryName: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.medium,
    flex: 1,
  },
  countryStats: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  statValue: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
  },
  statLabel: {
    fontSize: typography.sizes.xs,
  },
  riskBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.sm,
  },
  riskText: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.semibold,
    color: '#FFFFFF',
  },
  forecastCard: {
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  forecastRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  forecastLabel: {
    fontSize: typography.sizes.sm,
  },
  forecastValue: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
  },
  confidenceBar: {
    height: 8,
    borderRadius: borderRadius.sm,
    marginTop: spacing.xs,
  },
  complianceItem: {
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  complianceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  complianceType: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
  },
  complianceDate: {
    fontSize: typography.sizes.sm,
  },
  complianceCountry: {
    fontSize: typography.sizes.sm,
    marginTop: spacing.xs,
  },
  gradeDistribution: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  gradeBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.sm,
  },
  gradeText: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.semibold,
  },
});

export default function GlobalDashboardScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const { t } = useLanguage();
  const { user } = useAuth();
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [dashboardData, setDashboardData] = useState<GlobalDashboardData | null>(null);

  useEffect(() => {
    loadGlobalDashboard();
  }, []);

  const loadGlobalDashboard = async () => {
    try {
      setLoading(true);
      console.log('Loading Global Dashboard data...');

      // TODO: Backend Integration - GET /api/admin/global-dashboard
      const data = await authenticatedGet<GlobalDashboardData>('/api/admin/global-dashboard');
      setDashboardData(data);
      console.log('Global Dashboard data loaded:', data);
    } catch (error) {
      console.error('Error loading global dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadGlobalDashboard();
    setRefreshing(false);
  };

  const getRiskColor = (highCount: number, mediumCount: number, lowCount: number) => {
    const total = highCount + mediumCount + lowCount;
    if (total === 0) return colors.light.textSecondary;
    const highPercent = (highCount / total) * 100;
    if (highPercent > 50) return colors.error;
    if (highPercent > 25) return colors.warning;
    return colors.success;
  };

  const getGradeColor = (grade: string) => {
    const gradeColors = {
      'A': colors.success,
      'B': colors.light.secondary,
      'C': colors.warning,
      'D': colors.error,
    };
    return gradeColors[grade as keyof typeof gradeColors] || colors.light.textSecondary;
  };

  const renderWorldMap = () => {
    if (!dashboardData) return null;

    return (
      <View style={[styles.card, { backgroundColor: isDark ? colors.dark.card : colors.light.card }]}>
        <View style={styles.cardHeader}>
          <Text style={[styles.cardTitle, { color: isDark ? colors.dark.text : colors.light.text }]}>
            Global Restaurant Distribution
          </Text>
          <IconSymbol
            ios_icon_name="map"
            android_material_icon_name="map"
            size={24}
            color={colors.light.primary}
          />
        </View>

        <View style={[styles.mapPlaceholder, { backgroundColor: isDark ? colors.dark.background : colors.light.primaryLight }]}>
          <IconSymbol
            ios_icon_name="globe"
            android_material_icon_name="public"
            size={48}
            color={colors.light.primary}
          />
          <Text style={[styles.mapText, { color: isDark ? colors.dark.textSecondary : colors.light.textSecondary }]}>
            {dashboardData.world_map_data.length} Countries Active
          </Text>
        </View>

        {dashboardData.world_map_data.map((country) => (
          <View
            key={country.country_id}
            style={[styles.countryItem, { borderBottomColor: isDark ? colors.dark.border : colors.light.border }]}
          >
            <Text style={[styles.countryName, { color: isDark ? colors.dark.text : colors.light.text }]}>
              {country.country_name}
            </Text>
            <View style={styles.countryStats}>
              <View style={{ alignItems: 'flex-end' }}>
                <Text style={[styles.statValue, { color: colors.light.primary }]}>
                  {country.restaurant_count}
                </Text>
                <Text style={[styles.statLabel, { color: isDark ? colors.dark.textSecondary : colors.light.textSecondary }]}>
                  Restaurants
                </Text>
              </View>
            </View>
          </View>
        ))}
      </View>
    );
  };

  const renderRevenueByCountry = () => {
    if (!dashboardData) return null;

    return (
      <View style={[styles.card, { backgroundColor: isDark ? colors.dark.card : colors.light.card }]}>
        <View style={styles.cardHeader}>
          <Text style={[styles.cardTitle, { color: isDark ? colors.dark.text : colors.light.text }]}>
            Revenue by Country
          </Text>
          <IconSymbol
            ios_icon_name="dollarsign.circle"
            android_material_icon_name="attach-money"
            size={24}
            color={colors.success}
          />
        </View>

        {dashboardData.revenue_by_country.map((country, index) => (
          <View
            key={index}
            style={[styles.countryItem, { borderBottomColor: isDark ? colors.dark.border : colors.light.border }]}
          >
            <Text style={[styles.countryName, { color: isDark ? colors.dark.text : colors.light.text }]}>
              {country.country_name}
            </Text>
            <View style={styles.countryStats}>
              <View style={{ alignItems: 'flex-end' }}>
                <Text style={[styles.statValue, { color: colors.success }]}>
                  ${country.total_mrr.toLocaleString()}
                </Text>
                <Text style={[styles.statLabel, { color: isDark ? colors.dark.textSecondary : colors.light.textSecondary }]}>
                  MRR
                </Text>
              </View>
              <View style={{ alignItems: 'flex-end' }}>
                <Text style={[styles.statValue, { color: isDark ? colors.dark.text : colors.light.text }]}>
                  {country.active_restaurants}
                </Text>
                <Text style={[styles.statLabel, { color: isDark ? colors.dark.textSecondary : colors.light.textSecondary }]}>
                  Active
                </Text>
              </View>
            </View>
          </View>
        ))}
      </View>
    );
  };

  const renderGovernanceScores = () => {
    if (!dashboardData) return null;

    return (
      <View style={[styles.card, { backgroundColor: isDark ? colors.dark.card : colors.light.card }]}>
        <View style={styles.cardHeader}>
          <Text style={[styles.cardTitle, { color: isDark ? colors.dark.text : colors.light.text }]}>
            Governance Score by Country
          </Text>
          <IconSymbol
            ios_icon_name="shield.checkered"
            android_material_icon_name="verified-user"
            size={24}
            color={colors.light.primary}
          />
        </View>

        {dashboardData.governance_score_by_country.map((country, index) => {
          const avgScore = country.avg_governance_score;
          const scoreColor = avgScore >= 80 ? colors.success : avgScore >= 60 ? colors.warning : colors.error;

          return (
            <View key={index} style={{ marginBottom: spacing.md }}>
              <View style={[styles.countryItem, { borderBottomColor: isDark ? colors.dark.border : colors.light.border }]}>
                <Text style={[styles.countryName, { color: isDark ? colors.dark.text : colors.light.text }]}>
                  {country.country_name}
                </Text>
                <Text style={[styles.statValue, { color: scoreColor }]}>
                  {avgScore.toFixed(1)}
                </Text>
              </View>
              <View style={styles.gradeDistribution}>
                {Object.entries(country.grade_distribution).map(([grade, count]) => (
                  <View key={grade} style={[styles.gradeBadge, { backgroundColor: getGradeColor(grade) }]}>
                    <Text style={[styles.gradeText, { color: '#FFFFFF' }]}>
                      {grade}: {count}
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          );
        })}
      </View>
    );
  };

  const renderRiskHeatmap = () => {
    if (!dashboardData) return null;

    return (
      <View style={[styles.card, { backgroundColor: isDark ? colors.dark.card : colors.light.card }]}>
        <View style={styles.cardHeader}>
          <Text style={[styles.cardTitle, { color: isDark ? colors.dark.text : colors.light.text }]}>
            Risk Heatmap
          </Text>
          <IconSymbol
            ios_icon_name="exclamationmark.triangle"
            android_material_icon_name="warning"
            size={24}
            color={colors.warning}
          />
        </View>

        {dashboardData.risk_heatmap.map((country, index) => {
          const riskColor = getRiskColor(country.high_risk_count, country.medium_risk_count, country.low_risk_count);
          const totalRisk = country.high_risk_count + country.medium_risk_count + country.low_risk_count;

          return (
            <View
              key={index}
              style={[styles.countryItem, { borderBottomColor: isDark ? colors.dark.border : colors.light.border }]}
            >
              <Text style={[styles.countryName, { color: isDark ? colors.dark.text : colors.light.text }]}>
                {country.country_name}
              </Text>
              <View style={styles.countryStats}>
                <View style={[styles.riskBadge, { backgroundColor: colors.error }]}>
                  <Text style={styles.riskText}>H: {country.high_risk_count}</Text>
                </View>
                <View style={[styles.riskBadge, { backgroundColor: colors.warning }]}>
                  <Text style={styles.riskText}>M: {country.medium_risk_count}</Text>
                </View>
                <View style={[styles.riskBadge, { backgroundColor: colors.success }]}>
                  <Text style={styles.riskText}>L: {country.low_risk_count}</Text>
                </View>
              </View>
            </View>
          );
        })}
      </View>
    );
  };

  const renderAIForecast = () => {
    if (!dashboardData) return null;

    const forecast = dashboardData.ai_forecast_summary;
    const confidencePercent = forecast.confidence_score * 100;

    return (
      <View style={[styles.card, { backgroundColor: isDark ? colors.dark.card : colors.light.card }]}>
        <View style={styles.cardHeader}>
          <Text style={[styles.cardTitle, { color: isDark ? colors.dark.text : colors.light.text }]}>
            AI Forecast Summary
          </Text>
          <IconSymbol
            ios_icon_name="chart.line.uptrend.xyaxis"
            android_material_icon_name="trending-up"
            size={24}
            color={colors.light.secondary}
          />
        </View>

        <View style={[styles.forecastCard, { backgroundColor: isDark ? colors.dark.background : colors.light.primaryLight }]}>
          <View style={styles.forecastRow}>
            <Text style={[styles.forecastLabel, { color: isDark ? colors.dark.textSecondary : colors.light.textSecondary }]}>
              Predicted MRR (Next Month)
            </Text>
            <Text style={[styles.forecastValue, { color: colors.success }]}>
              ${forecast.predicted_mrr_next_month.toLocaleString()}
            </Text>
          </View>

          <View style={styles.forecastRow}>
            <Text style={[styles.forecastLabel, { color: isDark ? colors.dark.textSecondary : colors.light.textSecondary }]}>
              Predicted Churn
            </Text>
            <Text style={[styles.forecastValue, { color: forecast.predicted_churn > 5 ? colors.error : colors.success }]}>
              {forecast.predicted_churn.toFixed(1)}%
            </Text>
          </View>

          <View>
            <Text style={[styles.forecastLabel, { color: isDark ? colors.dark.textSecondary : colors.light.textSecondary, marginBottom: spacing.xs }]}>
              Confidence Score: {confidencePercent.toFixed(0)}%
            </Text>
            <View style={[styles.confidenceBar, { backgroundColor: isDark ? colors.dark.border : colors.light.border }]}>
              <View style={{ width: `${confidencePercent}%`, height: '100%', backgroundColor: colors.light.secondary, borderRadius: borderRadius.sm }} />
            </View>
          </View>
        </View>
      </View>
    );
  };

  const renderComplianceDeadlines = () => {
    if (!dashboardData) return null;

    return (
      <View style={[styles.card, { backgroundColor: isDark ? colors.dark.card : colors.light.card }]}>
        <View style={styles.cardHeader}>
          <Text style={[styles.cardTitle, { color: isDark ? colors.dark.text : colors.light.text }]}>
            Upcoming Compliance Deadlines
          </Text>
          <IconSymbol
            ios_icon_name="calendar.badge.exclamationmark"
            android_material_icon_name="event"
            size={24}
            color={colors.error}
          />
        </View>

        {dashboardData.upcoming_compliance_deadlines.length === 0 ? (
          <Text style={[styles.forecastLabel, { color: isDark ? colors.dark.textSecondary : colors.light.textSecondary }]}>
            No upcoming deadlines
          </Text>
        ) : (
          dashboardData.upcoming_compliance_deadlines.map((deadline, index) => {
            const dueDate = new Date(deadline.inspection_due_date);
            const daysUntil = Math.ceil((dueDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
            const isUrgent = daysUntil <= 7;

            return (
              <View
                key={index}
                style={[
                  styles.complianceItem,
                  { backgroundColor: isUrgent ? (isDark ? '#7F1D1D' : '#FEE2E2') : (isDark ? colors.dark.background : colors.light.background) }
                ]}
              >
                <View style={styles.complianceHeader}>
                  <Text style={[styles.complianceType, { color: isUrgent ? colors.error : (isDark ? colors.dark.text : colors.light.text) }]}>
                    {deadline.compliance_type}
                  </Text>
                  <Text style={[styles.complianceDate, { color: isUrgent ? colors.error : (isDark ? colors.dark.textSecondary : colors.light.textSecondary) }]}>
                    {daysUntil} days
                  </Text>
                </View>
                <Text style={[styles.complianceCountry, { color: isDark ? colors.dark.textSecondary : colors.light.textSecondary }]}>
                  {deadline.country_name} • {deadline.affected_restaurants_count} restaurants affected
                </Text>
                <Text style={[styles.complianceDate, { color: isDark ? colors.dark.textSecondary : colors.light.textSecondary, marginTop: spacing.xs }]}>
                  Due: {dueDate.toLocaleDateString()}
                </Text>
              </View>
            );
          })
        )}
      </View>
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: isDark ? colors.dark.background : colors.light.background }]}>
        <Stack.Screen options={{ title: 'Global Dashboard', headerShown: true }} />
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator size="large" color={colors.light.primary} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: isDark ? colors.dark.background : colors.light.background }]}>
      <Stack.Screen options={{ title: 'Global Dashboard', headerShown: true }} />
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={colors.light.primary} />
        }
      >
        <View style={styles.header}>
          <Text style={[styles.title, { color: isDark ? colors.dark.text : colors.light.text }]}>
            BCE Global Dashboard
          </Text>
          <Text style={[styles.subtitle, { color: isDark ? colors.dark.textSecondary : colors.light.textSecondary }]}>
            Worldwide restaurant intelligence and performance
          </Text>
        </View>

        {renderWorldMap()}
        {renderRevenueByCountry()}
        {renderGovernanceScores()}
        {renderRiskHeatmap()}
        {renderAIForecast()}
        {renderComplianceDeadlines()}
      </ScrollView>
    </SafeAreaView>
  );
}
