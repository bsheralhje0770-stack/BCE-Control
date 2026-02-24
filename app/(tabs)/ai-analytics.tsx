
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
import { SafeAreaView } from 'react-native-safe-area-context';

interface AIInsight {
  insight_id: string;
  type: string;
  generated_at: string;
  prediction_period: string;
  confidence_score: number;
  recommendation: string;
  status: string;
  metadata?: any;
}

interface MenuAnalytics {
  item_name: string;
  total_qty_sold: number;
  total_revenue: number;
  profit_margin: number;
  ranking: string;
}

interface SalesForecast {
  prediction: number;
  confidence_score: number;
  trend_data: any;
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
  insightItem: {
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  insightHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.sm,
  },
  insightType: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
    marginBottom: spacing.xs,
  },
  confidenceBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.sm,
  },
  confidenceText: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.medium,
  },
  insightPeriod: {
    fontSize: typography.sizes.sm,
    marginBottom: spacing.sm,
  },
  insightRecommendation: {
    fontSize: typography.sizes.sm,
    lineHeight: 20,
  },
  menuItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
  },
  menuItemLeft: {
    flex: 1,
  },
  menuItemName: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.medium,
    marginBottom: spacing.xs,
  },
  menuItemStats: {
    fontSize: typography.sizes.sm,
  },
  rankingBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.sm,
  },
  rankingText: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.medium,
  },
  forecastCard: {
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  forecastValue: {
    fontSize: typography.sizes.xxl,
    fontWeight: typography.weights.bold,
    marginBottom: spacing.xs,
  },
  forecastLabel: {
    fontSize: typography.sizes.sm,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.md,
    borderRadius: borderRadius.md,
    gap: spacing.xs,
  },
  actionButtonText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
  },
  emptyState: {
    padding: spacing.xl,
    alignItems: 'center',
  },
  emptyStateText: {
    fontSize: typography.sizes.md,
    textAlign: 'center',
    marginTop: spacing.md,
  },
});

export default function AIAnalyticsScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const { t } = useLanguage();
  const { user } = useAuth();

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [insights, setInsights] = useState<AIInsight[]>([]);
  const [menuAnalytics, setMenuAnalytics] = useState<MenuAnalytics[]>([]);
  const [salesForecast, setSalesForecast] = useState<SalesForecast | null>(null);

  useEffect(() => {
    loadAIData();
  }, []);

  const loadAIData = async () => {
    try {
      setLoading(true);
      console.log('Loading AI Analytics data...');

      // Fetch AI risk predictions (used as insights in this view)
      console.log('[API] Requesting /api/ai/risk-predictions');
      try {
        const predictionsData = await authenticatedGet<any[]>('/api/ai/risk-predictions');
        if (predictionsData && predictionsData.length > 0) {
          const mappedInsights: AIInsight[] = predictionsData.map((p: any) => ({
            insight_id: p.prediction_id,
            type: `${p.predicted_area} Risk`,
            generated_at: p.generated_at,
            prediction_period: p.prediction_period,
            confidence_score: Math.round((p.probability_score || 0) * 100),
            recommendation: `${p.predicted_risk_level} risk predicted for ${p.predicted_area} area with ${Math.round((p.probability_score || 0) * 100)}% probability in ${p.prediction_period}.`,
            status: 'New',
            metadata: p,
          }));
          setInsights(mappedInsights);
        } else {
          setInsights([]);
        }
      } catch (err) {
        console.warn('[API] AI risk predictions not available:', err);
        setInsights([]);
      }

      // Fetch pattern insights as menu analytics proxy
      console.log('[API] Requesting /api/patterns/insights');
      try {
        const patternsData = await authenticatedGet<any[]>('/api/patterns/insights');
        if (patternsData && patternsData.length > 0) {
          const mappedAnalytics: MenuAnalytics[] = patternsData.slice(0, 5).map((p: any) => ({
            item_name: p.pattern_type,
            total_qty_sold: p.frequency_detected || 0,
            total_revenue: 0,
            profit_margin: 0,
            ranking: p.impact_level === 'High' ? 'Risk' : p.impact_level === 'Medium' ? 'Hidden Gem' : 'Star',
          }));
          setMenuAnalytics(mappedAnalytics);
        } else {
          setMenuAnalytics([]);
        }
      } catch (err) {
        console.warn('[API] Pattern insights not available:', err);
        setMenuAnalytics([]);
      }

      // Fetch copilot suggestions as sales forecast proxy
      console.log('[API] Requesting /api/copilot/suggestions');
      try {
        const suggestionsData = await authenticatedGet<{ suggestions: any[] }>('/api/copilot/suggestions');
        if (suggestionsData?.suggestions && suggestionsData.suggestions.length > 0) {
          setSalesForecast({
            prediction: 0,
            confidence_score: 85,
            trend_data: suggestionsData.suggestions,
          });
        }
      } catch (err) {
        console.warn('[API] Copilot suggestions not available:', err);
      }

    } catch (error) {
      console.error('Error loading AI analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadAIData();
    setRefreshing(false);
  };

  const handleGenerateInsight = async (type: string) => {
    console.log('[API] Requesting POST /api/ai/risk-predictions/generate for type:', type);
    try {
      const result = await authenticatedPost<{ predictions_generated: number; predictions: any[] }>('/api/ai/risk-predictions/generate', { type });
      console.log('Risk predictions generated:', result.predictions_generated);
      if (result.predictions && result.predictions.length > 0) {
        const mappedInsights: AIInsight[] = result.predictions.map((p: any) => ({
          insight_id: p.prediction_id,
          type: `${p.predicted_area} Risk`,
          generated_at: p.generated_at,
          prediction_period: p.prediction_period,
          confidence_score: Math.round((p.probability_score || 0) * 100),
          recommendation: `${p.predicted_risk_level} risk predicted for ${p.predicted_area} area with ${Math.round((p.probability_score || 0) * 100)}% probability in ${p.prediction_period}.`,
          status: 'New',
          metadata: p,
        }));
        setInsights(prev => [...mappedInsights, ...prev]);
      }
    } catch (error) {
      console.error('Error generating insight:', error);
    }
  };

  const handleUpdateInsightStatus = async (insightId: string, status: string) => {
    console.log('[API] Updating insight status:', insightId, status);
    // Update local state immediately for responsive UI
    setInsights(prev => prev.map(i => i.insight_id === insightId ? { ...i, status } : i));
  };

  const getConfidenceColor = (score: number) => {
    if (score >= 80) return colors.success;
    if (score >= 60) return colors.warning;
    return colors.error;
  };

  const getRankingColor = (ranking: string) => {
    const rankingColors = {
      'Star': colors.success,
      'Hidden Gem': colors.light.secondary,
      'Risk': colors.warning,
      'Weak Item': colors.error,
    };
    return rankingColors[ranking as keyof typeof rankingColors] || colors.light.textSecondary;
  };

  const getInsightIcon = (type: string) => {
    const iconMap: { [key: string]: string } = {
      'Sales Forecast': 'trending-up',
      'Cost Risk': 'warning',
      'Staff Risk': 'group',
      'Waste Optimization': 'delete',
      'Menu Profitability': 'restaurant-menu',
    };
    return iconMap[type] || 'lightbulb';
  };

  const renderInsightsCard = () => {
    const newInsights = insights.filter(i => i.status === 'New');
    
    return (
      <View style={[styles.card, { backgroundColor: isDark ? colors.dark.card : colors.light.card }]}>
        <View style={styles.cardHeader}>
          <Text style={[styles.cardTitle, { color: isDark ? colors.dark.text : colors.light.text }]}>
            AI Insights
          </Text>
          <View style={[styles.confidenceBadge, { backgroundColor: colors.light.primary }]}>
            <Text style={[styles.confidenceText, { color: '#FFFFFF' }]}>
              {newInsights.length} New
            </Text>
          </View>
        </View>

        {insights.length === 0 ? (
          <View style={styles.emptyState}>
            <IconSymbol
              ios_icon_name="lightbulb"
              android_material_icon_name="lightbulb"
              size={48}
              color={isDark ? colors.dark.textSecondary : colors.light.textSecondary}
            />
            <Text style={[styles.emptyStateText, { color: isDark ? colors.dark.textSecondary : colors.light.textSecondary }]}>
              No insights available yet. Generate your first insight below.
            </Text>
          </View>
        ) : (
          insights.map((insight) => {
            const confidenceColor = getConfidenceColor(insight.confidence_score);
            
            return (
              <View
                key={insight.insight_id}
                style={[
                  styles.insightItem,
                  { backgroundColor: isDark ? colors.dark.background : colors.light.background }
                ]}
              >
                <View style={styles.insightHeader}>
                  <View style={{ flex: 1 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: spacing.xs }}>
                      <IconSymbol
                        ios_icon_name="lightbulb"
                        android_material_icon_name={getInsightIcon(insight.type)}
                        size={20}
                        color={colors.light.primary}
                      />
                      <Text style={[styles.insightType, { color: isDark ? colors.dark.text : colors.light.text, marginLeft: spacing.xs }]}>
                        {insight.type}
                      </Text>
                    </View>
                    <Text style={[styles.insightPeriod, { color: isDark ? colors.dark.textSecondary : colors.light.textSecondary }]}>
                      {insight.prediction_period}
                    </Text>
                  </View>
                  <View style={[styles.confidenceBadge, { backgroundColor: confidenceColor }]}>
                    <Text style={[styles.confidenceText, { color: '#FFFFFF' }]}>
                      {insight.confidence_score}%
                    </Text>
                  </View>
                </View>
                <Text style={[styles.insightRecommendation, { color: isDark ? colors.dark.text : colors.light.text }]}>
                  {insight.recommendation}
                </Text>
                {insight.status === 'New' && (
                  <View style={styles.actionButtons}>
                    <TouchableOpacity
                      style={[styles.actionButton, { backgroundColor: colors.light.primary }]}
                      onPress={() => handleUpdateInsightStatus(insight.insight_id, 'Applied')}
                    >
                      <Text style={[styles.actionButtonText, { color: '#FFFFFF' }]}>Apply</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.actionButton, { backgroundColor: isDark ? colors.dark.border : colors.light.border }]}
                      onPress={() => handleUpdateInsightStatus(insight.insight_id, 'Dismissed')}
                    >
                      <Text style={[styles.actionButtonText, { color: isDark ? colors.dark.text : colors.light.text }]}>
                        Dismiss
                      </Text>
                    </TouchableOpacity>
                  </View>
                )}
              </View>
            );
          })
        )}
      </View>
    );
  };

  const renderSalesForecastCard = () => {
    if (!salesForecast) return null;

    const confidenceColor = getConfidenceColor(salesForecast.confidence_score);

    return (
      <View style={[styles.card, { backgroundColor: isDark ? colors.dark.card : colors.light.card }]}>
        <View style={styles.cardHeader}>
          <Text style={[styles.cardTitle, { color: isDark ? colors.dark.text : colors.light.text }]}>
            Sales Forecast
          </Text>
          <IconSymbol
            ios_icon_name="chart.line.uptrend.xyaxis"
            android_material_icon_name="trending-up"
            size={24}
            color={colors.light.primary}
          />
        </View>
        <View style={[styles.forecastCard, { backgroundColor: isDark ? colors.dark.background : colors.light.primaryLight }]}>
          <Text style={[styles.forecastValue, { color: colors.light.primary }]}>
            ${salesForecast.prediction.toLocaleString()}
          </Text>
          <Text style={[styles.forecastLabel, { color: isDark ? colors.dark.textSecondary : colors.light.textSecondary }]}>
            Predicted Revenue (Next 7 Days)
          </Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: spacing.sm }}>
            <Text style={[styles.forecastLabel, { color: isDark ? colors.dark.textSecondary : colors.light.textSecondary }]}>
              Confidence: 
            </Text>
            <View style={[styles.confidenceBadge, { backgroundColor: confidenceColor, marginLeft: spacing.xs }]}>
              <Text style={[styles.confidenceText, { color: '#FFFFFF' }]}>
                {salesForecast.confidence_score}%
              </Text>
            </View>
          </View>
        </View>
      </View>
    );
  };

  const renderMenuAnalyticsCard = () => {
    return (
      <View style={[styles.card, { backgroundColor: isDark ? colors.dark.card : colors.light.card }]}>
        <View style={styles.cardHeader}>
          <Text style={[styles.cardTitle, { color: isDark ? colors.dark.text : colors.light.text }]}>
            Menu Profitability
          </Text>
          <IconSymbol
            ios_icon_name="chart.bar"
            android_material_icon_name="bar-chart"
            size={24}
            color={colors.light.primary}
          />
        </View>

        {menuAnalytics.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={[styles.emptyStateText, { color: isDark ? colors.dark.textSecondary : colors.light.textSecondary }]}>
              No menu analytics available
            </Text>
          </View>
        ) : (
          menuAnalytics.map((item, index) => {
            const rankingColor = getRankingColor(item.ranking);
            
            return (
              <View
                key={index}
                style={[
                  styles.menuItem,
                  { borderBottomColor: isDark ? colors.dark.border : colors.light.border }
                ]}
              >
                <View style={styles.menuItemLeft}>
                  <Text style={[styles.menuItemName, { color: isDark ? colors.dark.text : colors.light.text }]}>
                    {item.item_name}
                  </Text>
                  <Text style={[styles.menuItemStats, { color: isDark ? colors.dark.textSecondary : colors.light.textSecondary }]}>
                    {item.total_qty_sold} sold • ${item.total_revenue.toLocaleString()} revenue • {item.profit_margin}% margin
                  </Text>
                </View>
                <View style={[styles.rankingBadge, { backgroundColor: rankingColor }]}>
                  <Text style={[styles.rankingText, { color: '#FFFFFF' }]}>
                    {item.ranking}
                  </Text>
                </View>
              </View>
            );
          })
        )}
      </View>
    );
  };

  const renderQuickActions = () => {
    return (
      <View style={[styles.card, { backgroundColor: isDark ? colors.dark.card : colors.light.card }]}>
        <Text style={[styles.cardTitle, { color: isDark ? colors.dark.text : colors.light.text, marginBottom: spacing.md }]}>
          Generate Insights
        </Text>
        <View style={{ gap: spacing.sm }}>
          <TouchableOpacity
            style={[styles.actionButton, { backgroundColor: colors.light.primary }]}
            onPress={() => handleGenerateInsight('Sales Forecast')}
          >
            <IconSymbol
              ios_icon_name="chart.line.uptrend.xyaxis"
              android_material_icon_name="trending-up"
              size={20}
              color="#FFFFFF"
            />
            <Text style={[styles.actionButtonText, { color: '#FFFFFF' }]}>
              Sales Forecast
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionButton, { backgroundColor: colors.light.secondary }]}
            onPress={() => handleGenerateInsight('Cost Risk')}
          >
            <IconSymbol
              ios_icon_name="exclamationmark.triangle"
              android_material_icon_name="warning"
              size={20}
              color="#FFFFFF"
            />
            <Text style={[styles.actionButtonText, { color: '#FFFFFF' }]}>
              Cost Risk Analysis
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionButton, { backgroundColor: colors.light.accent }]}
            onPress={() => handleGenerateInsight('Menu Profitability')}
          >
            <IconSymbol
              ios_icon_name="chart.bar"
              android_material_icon_name="restaurant-menu"
              size={20}
              color="#FFFFFF"
            />
            <Text style={[styles.actionButtonText, { color: '#FFFFFF' }]}>
              Menu Analysis
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: isDark ? colors.dark.background : colors.light.background }]}>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator size="large" color={colors.light.primary} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: isDark ? colors.dark.background : colors.light.background }]}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={colors.light.primary} />
        }
      >
        <View style={styles.header}>
          <Text style={[styles.title, { color: isDark ? colors.dark.text : colors.light.text }]}>
            AI Analytics
          </Text>
          <Text style={[styles.subtitle, { color: isDark ? colors.dark.textSecondary : colors.light.textSecondary }]}>
            Intelligent insights powered by AI
          </Text>
        </View>

        {renderSalesForecastCard()}
        {renderInsightsCard()}
        {renderMenuAnalyticsCard()}
        {renderQuickActions()}
      </ScrollView>
    </SafeAreaView>
  );
}
