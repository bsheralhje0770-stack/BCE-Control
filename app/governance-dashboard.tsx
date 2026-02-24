
import React, { useEffect, useState } from 'react';
import { authenticatedGet, authenticatedPost, authenticatedPut } from '@/utils/api';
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
import { useAuth } from '@/contexts/AuthContext';
import { colors, spacing, borderRadius, typography } from '@/styles/commonStyles';
import { useLanguage } from '@/contexts/LanguageContext';
import { Stack, useRouter } from 'expo-router';
import { IconSymbol } from '@/components/IconSymbol';
import { SafeAreaView } from 'react-native-safe-area-context';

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

interface PatternInsight {
  insight_id: string;
  pattern_type: string;
  description: string;
  frequency_detected: number;
  impact_level: string;
  suggested_action: string;
  detected_period: string;
  created_at: string;
}

interface Recommendation {
  rec_id: string;
  source: string;
  recommendation_text: string;
  estimated_impact: string;
  priority: string;
  status: string;
  created_at: string;
  branch_id: string | null;
}

interface AIRiskPrediction {
  prediction_id: string;
  predicted_risk_level: string;
  predicted_area: string;
  probability_score: number;
  prediction_period: string;
  generated_at: string;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.md,
    paddingBottom: 100,
  },
  card: {
    backgroundColor: colors.light.card,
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
    fontWeight: typography.weights.bold,
    color: colors.light.text,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.light.border,
  },
  label: {
    fontSize: typography.sizes.md,
    color: colors.light.textSecondary,
  },
  value: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
    color: colors.light.text,
  },
  scoreCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'center',
    marginVertical: spacing.md,
  },
  scoreText: {
    fontSize: 36,
    fontWeight: typography.weights.bold,
    color: '#FFFFFF',
  },
  gradeText: {
    fontSize: typography.sizes.md,
    color: '#FFFFFF',
    marginTop: spacing.xs,
  },
  button: {
    backgroundColor: colors.light.primary,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: borderRadius.md,
    alignItems: 'center',
    marginTop: spacing.sm,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
  },
  secondaryButton: {
    backgroundColor: colors.light.secondary,
  },
  dangerButton: {
    backgroundColor: colors.light.error,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    fontSize: typography.sizes.md,
    color: colors.light.textSecondary,
    textAlign: 'center',
    marginVertical: spacing.lg,
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalContent: {
    backgroundColor: colors.light.card,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    width: Dimensions.get('window').width - 40,
    maxHeight: Dimensions.get('window').height * 0.8,
  },
  modalTitle: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
    color: colors.light.text,
    marginBottom: spacing.md,
  },
  input: {
    backgroundColor: colors.light.background,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    fontSize: typography.sizes.md,
    color: colors.light.text,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.light.border,
  },
  insightCard: {
    backgroundColor: colors.light.background,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
    borderLeftWidth: 4,
  },
  insightHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  insightType: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
    color: colors.light.text,
  },
  insightDescription: {
    fontSize: typography.sizes.md,
    color: colors.light.text,
    marginBottom: spacing.xs,
  },
  insightAction: {
    fontSize: typography.sizes.sm,
    color: colors.light.textSecondary,
    fontStyle: 'italic',
  },
  badge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.sm,
    alignSelf: 'flex-start',
  },
  badgeText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
    color: '#FFFFFF',
  },
  copilotInput: {
    backgroundColor: colors.light.background,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    fontSize: typography.sizes.md,
    color: colors.light.text,
    minHeight: 80,
    borderWidth: 1,
    borderColor: colors.light.border,
    marginBottom: spacing.md,
  },
  copilotResponse: {
    backgroundColor: colors.light.background,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginTop: spacing.md,
  },
  copilotResponseText: {
    fontSize: typography.sizes.md,
    color: colors.light.text,
    lineHeight: 22,
  },
});

export default function GovernanceDashboardScreen() {
  const colorScheme = useColorScheme();
  const { t } = useLanguage();
  const router = useRouter();
  const { user } = useAuth();

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Existing state
  const [governanceScore, setGovernanceScore] = useState<GovernanceScore | null>(null);
  const [governanceTrend, setGovernanceTrend] = useState<GovernanceScore[]>([]);
  const [riskScore, setRiskScore] = useState<RiskScore | null>(null);
  const [riskHeatmap, setRiskHeatmap] = useState<RiskHeatmapItem[]>([]);
  const [auditMode, setAuditMode] = useState<AuditMode | null>(null);
  const [inspectionPacks, setInspectionPacks] = useState<InspectionPackLog[]>([]);

  // New state for AI features
  const [patternInsights, setPatternInsights] = useState<PatternInsight[]>([]);
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [aiRiskPredictions, setAiRiskPredictions] = useState<AIRiskPrediction[]>([]);
  const [copilotQuestion, setCopilotQuestion] = useState('');
  const [copilotResponse, setCopilotResponse] = useState('');
  const [copilotLoading, setCopilotLoading] = useState(false);

  // Modals
  const [showCalculateModal, setShowCalculateModal] = useState(false);
  const [showAuditModal, setShowAuditModal] = useState(false);
  const [calculateType, setCalculateType] = useState<'governance' | 'risk'>('governance');

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    if (!user?.id) return;

    try {
      setLoading(true);
      console.log('Loading governance dashboard data...');

      // Fetch governance scores
      console.log('[API] Requesting /api/governance/scores?period=month');
      try {
        const govData = await authenticatedGet<{ scores: GovernanceScore[]; latest: GovernanceScore }>('/api/governance/scores?period=month');
        if (govData?.latest) {
          setGovernanceScore(govData.latest);
        }
        if (govData?.scores) {
          setGovernanceTrend(govData.scores);
        }
      } catch (err) {
        console.warn('[API] Governance scores not available:', err);
      }

      // Fetch risk scores
      console.log('[API] Requesting /api/risk/scores');
      try {
        const riskData = await authenticatedGet<{ scores: RiskScore[]; latest: RiskScore; heatmap: RiskHeatmapItem[] }>('/api/risk/scores');
        if (riskData?.latest) {
          setRiskScore(riskData.latest);
        }
        if (riskData?.heatmap) {
          setRiskHeatmap(riskData.heatmap);
        }
      } catch (err) {
        console.warn('[API] Risk scores not available:', err);
      }

      // Fetch audit mode status
      console.log('[API] Requesting /api/audit-mode/status');
      try {
        const auditData = await authenticatedGet<AuditMode>('/api/audit-mode/status');
        setAuditMode(auditData);
      } catch (err) {
        console.warn('[API] Audit mode status not available:', err);
      }

      // Fetch inspection packs
      console.log('[API] Requesting /api/audit-mode/inspection-packs');
      try {
        const packsData = await authenticatedGet<InspectionPackLog[]>('/api/audit-mode/inspection-packs');
        setInspectionPacks(packsData || []);
      } catch (err) {
        console.warn('[API] Inspection packs not available:', err);
      }

      // Fetch pattern insights (High impact)
      console.log('[API] Requesting /api/patterns/insights?impact_level=High');
      try {
        const patternsData = await authenticatedGet<PatternInsight[]>('/api/patterns/insights?impact_level=High');
        setPatternInsights(patternsData || []);
      } catch (err) {
        console.warn('[API] Pattern insights not available:', err);
      }

      // Fetch new recommendations
      console.log('[API] Requesting /api/recommendations?status=New');
      try {
        const recsData = await authenticatedGet<Recommendation[]>('/api/recommendations?status=New');
        setRecommendations(recsData || []);
      } catch (err) {
        console.warn('[API] Recommendations not available:', err);
      }

      // Fetch AI risk predictions
      console.log('[API] Requesting /api/ai/risk-predictions');
      try {
        const predictionsData = await authenticatedGet<AIRiskPrediction[]>('/api/ai/risk-predictions');
        setAiRiskPredictions(predictionsData || []);
      } catch (err) {
        console.warn('[API] AI risk predictions not available:', err);
      }

      console.log('Dashboard data loaded successfully');
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadDashboardData();
    setRefreshing(false);
  };

  const handleCopilotQuery = async () => {
    if (!copilotQuestion.trim() || !user?.id) return;

    try {
      setCopilotLoading(true);
      console.log('[API] Requesting POST /api/copilot/query');
      const result = await authenticatedPost<{ query_id: string; question: string; response: string; context_json: any }>('/api/copilot/query', {
        question: copilotQuestion,
      });
      setCopilotResponse(result.response);
      console.log('Copilot query completed:', result.query_id);
    } catch (error) {
      console.error('Error submitting copilot query:', error);
      setCopilotResponse('Error processing your question. Please try again.');
    } finally {
      setCopilotLoading(false);
    }
  };

  const handleAcceptRecommendation = async (recId: string) => {
    try {
      console.log('[API] Requesting POST /api/recommendations/' + recId + '/accept');
      const result = await authenticatedPost<{ recommendation: Recommendation; task_id: string }>(`/api/recommendations/${recId}/accept`, {});
      console.log('Recommendation accepted and task created:', result.task_id);
      await loadDashboardData();
    } catch (error) {
      console.error('Error accepting recommendation:', error);
    }
  };

  const handleRejectRecommendation = async (recId: string) => {
    try {
      console.log('[API] Requesting POST /api/recommendations/' + recId + '/reject');
      const result = await authenticatedPost<{ recommendation: Recommendation }>(`/api/recommendations/${recId}/reject`, {});
      console.log('Recommendation rejected:', result.recommendation?.rec_id);
      await loadDashboardData();
    } catch (error) {
      console.error('Error rejecting recommendation:', error);
    }
  };

  const handleGenerateRiskPredictions = async () => {
    try {
      console.log('[API] Requesting POST /api/ai/risk-predictions/generate');
      const result = await authenticatedPost<{ predictions_generated: number; predictions: AIRiskPrediction[] }>('/api/ai/risk-predictions/generate', {});
      console.log('Risk predictions generated:', result.predictions_generated);
      if (result.predictions) {
        setAiRiskPredictions(result.predictions);
      }
    } catch (error) {
      console.error('Error generating risk predictions:', error);
    }
  };

  const handleScanPatterns = async () => {
    try {
      console.log('[API] Requesting POST /api/patterns/scan');
      const result = await authenticatedPost<{ scanned: boolean; insights_generated: number }>('/api/patterns/scan', {});
      console.log('Pattern scan completed, insights generated:', result.insights_generated);
      // Reload pattern insights after scan
      try {
        const patternsData = await authenticatedGet<PatternInsight[]>('/api/patterns/insights?impact_level=High');
        setPatternInsights(patternsData || []);
      } catch (err) {
        console.warn('[API] Could not reload pattern insights:', err);
      }
    } catch (error) {
      console.error('Error scanning patterns:', error);
    }
  };

  const getGradeColor = (grade: string) => {
    const gradeValue = grade.toUpperCase();
    if (gradeValue === 'A') return colors.light.success;
    if (gradeValue === 'B') return colors.light.secondary;
    if (gradeValue === 'C') return colors.light.warning;
    return colors.light.error;
  };

  const getRiskStatusColor = (status: string) => {
    const statusValue = status.toLowerCase();
    if (statusValue === 'low') return colors.light.success;
    if (statusValue === 'medium') return colors.light.warning;
    return colors.light.error;
  };

  const getImpactColor = (impact: string) => {
    const impactValue = impact.toLowerCase();
    if (impactValue === 'low') return colors.light.success;
    if (impactValue === 'medium') return colors.light.warning;
    return colors.light.error;
  };

  const getPriorityColor = (priority: string) => {
    const priorityValue = priority.toLowerCase();
    if (priorityValue === 'low') return colors.light.success;
    if (priorityValue === 'medium') return colors.light.warning;
    return colors.light.error;
  };

  const renderGovernanceScoreCard = () => {
    if (!governanceScore) return null;

    const scoreValue = governanceScore.final_governance_score.toFixed(1);
    const gradeValue = governanceScore.grade;

    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.cardTitle}>Governance Score</Text>
          <TouchableOpacity onPress={() => router.push('/governance')}>
            <IconSymbol ios_icon_name="chevron.right" android_material_icon_name="chevron-right" size={24} color={colors.light.primary} />
          </TouchableOpacity>
        </View>

        <View style={[styles.scoreCircle, { backgroundColor: getGradeColor(gradeValue) }]}>
          <Text style={styles.scoreText}>{scoreValue}</Text>
          <Text style={styles.gradeText}>Grade {gradeValue}</Text>
        </View>

        <View style={styles.row}>
          <Text style={styles.label}>QC Component</Text>
          <Text style={styles.value}>{governanceScore.qc_component}%</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>KPI Component</Text>
          <Text style={styles.value}>{governanceScore.kpi_component}%</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>Compliance</Text>
          <Text style={styles.value}>{governanceScore.compliance_component}%</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>Task Completion</Text>
          <Text style={styles.value}>{governanceScore.task_component}%</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>Incident Resolution</Text>
          <Text style={styles.value}>{governanceScore.incident_component}%</Text>
        </View>
      </View>
    );
  };

  const renderRiskScoreCard = () => {
    if (!riskScore) return null;

    const scoreValue = riskScore.score;
    const statusValue = riskScore.status;

    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.cardTitle}>Risk Score</Text>
        </View>

        <View style={[styles.scoreCircle, { backgroundColor: getRiskStatusColor(statusValue) }]}>
          <Text style={styles.scoreText}>{scoreValue}</Text>
          <Text style={styles.gradeText}>{statusValue} Risk</Text>
        </View>

        <Text style={[styles.label, { marginBottom: spacing.sm }]}>Top Risk Drivers:</Text>
        {riskScore.drivers_json.map((driver, index) => (
          <View key={index} style={[styles.insightCard, { borderLeftColor: getImpactColor(driver.severity) }]}>
            <View style={styles.insightHeader}>
              <Text style={styles.insightType}>{driver.type}</Text>
              <View style={[styles.badge, { backgroundColor: getImpactColor(driver.severity) }]}>
                <Text style={styles.badgeText}>{driver.severity}</Text>
              </View>
            </View>
            <Text style={styles.insightDescription}>{driver.details}</Text>
            <Text style={styles.insightAction}>Count: {driver.count}</Text>
          </View>
        ))}
      </View>
    );
  };

  const renderPatternInsightsCard = () => {
    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.cardTitle}>Pattern Insights</Text>
          <TouchableOpacity onPress={handleScanPatterns}>
            <IconSymbol ios_icon_name="arrow.clockwise" android_material_icon_name="refresh" size={24} color={colors.light.primary} />
          </TouchableOpacity>
        </View>

        {patternInsights.length === 0 ? (
          <Text style={styles.emptyText}>No patterns detected</Text>
        ) : (
          patternInsights.map((insight) => (
            <View key={insight.insight_id} style={[styles.insightCard, { borderLeftColor: getImpactColor(insight.impact_level) }]}>
              <View style={styles.insightHeader}>
                <Text style={styles.insightType}>{insight.pattern_type}</Text>
                <View style={[styles.badge, { backgroundColor: getImpactColor(insight.impact_level) }]}>
                  <Text style={styles.badgeText}>{insight.impact_level}</Text>
                </View>
              </View>
              <Text style={styles.insightDescription}>{insight.description}</Text>
              <Text style={styles.insightAction}>💡 {insight.suggested_action}</Text>
              <Text style={[styles.label, { marginTop: spacing.xs }]}>
                Detected: {insight.frequency_detected}x in {insight.detected_period}
              </Text>
            </View>
          ))
        )}
      </View>
    );
  };

  const renderRecommendationsCard = () => {
    const newRecommendations = recommendations.filter(r => r.status === 'New');

    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.cardTitle}>Recommendations</Text>
        </View>

        {newRecommendations.length === 0 ? (
          <Text style={styles.emptyText}>No new recommendations</Text>
        ) : (
          newRecommendations.map((rec) => (
            <View key={rec.rec_id} style={[styles.insightCard, { borderLeftColor: getPriorityColor(rec.priority) }]}>
              <View style={styles.insightHeader}>
                <Text style={styles.insightType}>{rec.source}</Text>
                <View style={[styles.badge, { backgroundColor: getPriorityColor(rec.priority) }]}>
                  <Text style={styles.badgeText}>{rec.priority}</Text>
                </View>
              </View>
              <Text style={styles.insightDescription}>{rec.recommendation_text}</Text>
              <Text style={styles.insightAction}>Impact: {rec.estimated_impact}</Text>
              
              <View style={{ flexDirection: 'row', marginTop: spacing.sm, gap: spacing.sm }}>
                <TouchableOpacity 
                  style={[styles.button, { flex: 1 }]} 
                  onPress={() => handleAcceptRecommendation(rec.rec_id)}
                >
                  <Text style={styles.buttonText}>Accept & Create Task</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  style={[styles.button, styles.dangerButton, { flex: 1 }]} 
                  onPress={() => handleRejectRecommendation(rec.rec_id)}
                >
                  <Text style={styles.buttonText}>Reject</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))
        )}
      </View>
    );
  };

  const renderAIRiskForecastCard = () => {
    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.cardTitle}>AI Risk Forecast</Text>
          <TouchableOpacity onPress={handleGenerateRiskPredictions}>
            <IconSymbol ios_icon_name="wand.and.stars" android_material_icon_name="auto-awesome" size={24} color={colors.light.primary} />
          </TouchableOpacity>
        </View>

        {aiRiskPredictions.length === 0 ? (
          <Text style={styles.emptyText}>No risk predictions available</Text>
        ) : (
          aiRiskPredictions.map((prediction) => {
            const probabilityPercent = (prediction.probability_score * 100).toFixed(0);
            
            return (
              <View key={prediction.prediction_id} style={[styles.insightCard, { borderLeftColor: getRiskStatusColor(prediction.predicted_risk_level) }]}>
                <View style={styles.insightHeader}>
                  <Text style={styles.insightType}>{prediction.predicted_area} Risk</Text>
                  <View style={[styles.badge, { backgroundColor: getRiskStatusColor(prediction.predicted_risk_level) }]}>
                    <Text style={styles.badgeText}>{prediction.predicted_risk_level}</Text>
                  </View>
                </View>
                <Text style={styles.insightDescription}>
                  {probabilityPercent}% probability of {prediction.predicted_risk_level.toLowerCase()} risk in {prediction.predicted_area}
                </Text>
                <Text style={styles.insightAction}>Period: {prediction.prediction_period}</Text>
              </View>
            );
          })
        )}
      </View>
    );
  };

  const renderCopilotCard = () => {
    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.cardTitle}>BCE Copilot</Text>
          <IconSymbol ios_icon_name="sparkles" android_material_icon_name="auto-awesome" size={24} color={colors.light.primary} />
        </View>

        <Text style={[styles.label, { marginBottom: spacing.sm }]}>Ask me anything about your operations:</Text>
        
        <TextInput
          style={styles.copilotInput}
          placeholder="e.g., Why did FoodCost increase this week?"
          placeholderTextColor={colors.light.textSecondary}
          value={copilotQuestion}
          onChangeText={setCopilotQuestion}
          multiline
        />

        <TouchableOpacity 
          style={styles.button} 
          onPress={handleCopilotQuery}
          disabled={copilotLoading || !copilotQuestion.trim()}
        >
          {copilotLoading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.buttonText}>Ask Copilot</Text>
          )}
        </TouchableOpacity>

        {copilotResponse ? (
          <View style={styles.copilotResponse}>
            <Text style={styles.copilotResponseText}>{copilotResponse}</Text>
          </View>
        ) : null}

        <TouchableOpacity 
          style={[styles.button, styles.secondaryButton, { marginTop: spacing.sm }]} 
          onPress={() => router.push('/copilot-history')}
        >
          <Text style={styles.buttonText}>View Query History</Text>
        </TouchableOpacity>
      </View>
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.light.background }]}>
        <Stack.Screen options={{ title: 'Governance Dashboard', headerShown: true }} />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.light.primary} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.light.background }]}>
      <Stack.Screen options={{ title: 'Governance Dashboard', headerShown: true }} />
      
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />}
      >
        {renderGovernanceScoreCard()}
        {renderRiskScoreCard()}
        {renderPatternInsightsCard()}
        {renderRecommendationsCard()}
        {renderAIRiskForecastCard()}
        {renderCopilotCard()}
      </ScrollView>
    </SafeAreaView>
  );
}
