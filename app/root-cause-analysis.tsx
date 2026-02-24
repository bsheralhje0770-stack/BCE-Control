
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
  Switch,
} from 'react-native';
import { useAuth } from '@/contexts/AuthContext';
import { colors, spacing, borderRadius, typography } from '@/styles/commonStyles';
import { useLanguage } from '@/contexts/LanguageContext';
import { Stack, useRouter, useLocalSearchParams } from 'expo-router';
import { IconSymbol } from '@/components/IconSymbol';
import { SafeAreaView } from 'react-native-safe-area-context';

interface RootCauseAnalysis {
  rca_id: string;
  incident_id: string;
  incident_description: string;
  why1: string;
  why2?: string;
  why3?: string;
  why4?: string;
  why5?: string;
  final_root_cause: string;
  policy_gap_detected: boolean;
  corrective_policy_update_required: boolean;
  created_by: string;
  created_at: string;
  approved_by?: string;
  approved_at?: string;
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
  cardTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
    color: colors.light.text,
    marginBottom: spacing.md,
  },
  label: {
    fontSize: typography.sizes.sm,
    color: colors.light.textSecondary,
    marginBottom: spacing.xs,
    marginTop: spacing.md,
  },
  input: {
    backgroundColor: colors.light.background,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    fontSize: typography.sizes.md,
    color: colors.light.text,
    borderWidth: 1,
    borderColor: colors.light.border,
    minHeight: 80,
  },
  whyContainer: {
    marginBottom: spacing.md,
  },
  whyNumber: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
    color: colors.light.primary,
    marginBottom: spacing.xs,
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.light.border,
  },
  switchLabel: {
    fontSize: typography.sizes.md,
    color: colors.light.text,
    flex: 1,
  },
  button: {
    backgroundColor: colors.light.primary,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderRadius: borderRadius.md,
    alignItems: 'center',
    marginTop: spacing.md,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
  },
  secondaryButton: {
    backgroundColor: colors.light.secondary,
  },
  disabledButton: {
    backgroundColor: colors.light.border,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  approvedBadge: {
    backgroundColor: colors.light.success,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.md,
    alignSelf: 'flex-start',
    marginBottom: spacing.md,
  },
  approvedText: {
    color: '#FFFFFF',
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
  },
  warningText: {
    fontSize: typography.sizes.sm,
    color: colors.light.warning,
    marginTop: spacing.sm,
    fontStyle: 'italic',
  },
  rcaListItem: {
    backgroundColor: colors.light.background,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
    borderLeftWidth: 4,
    borderLeftColor: colors.light.primary,
  },
  rcaIncident: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
    color: colors.light.text,
    marginBottom: spacing.xs,
  },
  rcaRootCause: {
    fontSize: typography.sizes.sm,
    color: colors.light.textSecondary,
    marginBottom: spacing.xs,
  },
  rcaDate: {
    fontSize: typography.sizes.xs,
    color: colors.light.textSecondary,
  },
});

export default function RootCauseAnalysisScreen() {
  const colorScheme = useColorScheme();
  const { t } = useLanguage();
  const router = useRouter();
  const { user } = useAuth();
  const params = useLocalSearchParams();
  const incidentId = params.incidentId as string;

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [saving, setSaving] = useState(false);

  const [rcaList, setRcaList] = useState<RootCauseAnalysis[]>([]);
  const [currentRca, setCurrentRca] = useState<RootCauseAnalysis | null>(null);

  // Form state
  const [why1, setWhy1] = useState('');
  const [why2, setWhy2] = useState('');
  const [why3, setWhy3] = useState('');
  const [why4, setWhy4] = useState('');
  const [why5, setWhy5] = useState('');
  const [finalRootCause, setFinalRootCause] = useState('');
  const [policyGapDetected, setPolicyGapDetected] = useState(false);
  const [correctivePolicyUpdateRequired, setCorrectivePolicyUpdateRequired] = useState(false);

  useEffect(() => {
    loadRCAData();
  }, [incidentId]);

  const loadRCAData = async () => {
    if (!user?.id) return;

    try {
      setLoading(true);
      console.log('Loading RCA data...');

      if (incidentId) {
        // Load specific RCA for incident
        console.log('[API] Requesting /api/rca/' + incidentId);
        try {
          const rca = await authenticatedGet<RootCauseAnalysis>(`/api/rca/${incidentId}`);
          setCurrentRca(rca);
          // Populate form fields
          setWhy1(rca.why1 || '');
          setWhy2(rca.why2 || '');
          setWhy3(rca.why3 || '');
          setWhy4(rca.why4 || '');
          setWhy5(rca.why5 || '');
          setFinalRootCause(rca.final_root_cause || '');
          setPolicyGapDetected(rca.policy_gap_detected || false);
          setCorrectivePolicyUpdateRequired(rca.corrective_policy_update_required || false);
        } catch (err: any) {
          // 404 means no RCA yet for this incident - that's fine
          if (!err?.message?.includes('404')) {
            throw err;
          }
          console.log('No RCA found for incident:', incidentId, '- ready to create');
        }
      } else {
        // Load all RCAs
        console.log('[API] Requesting /api/rca/list');
        const list = await authenticatedGet<RootCauseAnalysis[]>('/api/rca/list');
        setRcaList(list || []);
      }

      console.log('RCA data loaded successfully');
    } catch (error) {
      console.error('Error loading RCA data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadRCAData();
    setRefreshing(false);
  };

  const handleSaveRCA = async () => {
    if (!user?.id || !incidentId) return;

    // Validation
    if (!why1.trim() || !finalRootCause.trim()) {
      console.log('Why1 and Final Root Cause are required');
      return;
    }

    const whyCount = [why1, why2, why3, why4, why5].filter(w => w.trim()).length;
    if (whyCount < 3) {
      console.log('At least 3 WHY levels are required');
      return;
    }

    try {
      setSaving(true);
      console.log('Saving RCA...');

      const rcaData = {
        incident_id: incidentId,
        why1,
        why2: why2 || undefined,
        why3: why3 || undefined,
        why4: why4 || undefined,
        why5: why5 || undefined,
        final_root_cause: finalRootCause,
        policy_gap_detected: policyGapDetected,
        corrective_policy_update_required: correctivePolicyUpdateRequired,
      };

      if (currentRca) {
        console.log('[API] Requesting PUT /api/rca/' + currentRca.rca_id);
        const updated = await authenticatedPut<RootCauseAnalysis>(`/api/rca/${currentRca.rca_id}`, rcaData);
        setCurrentRca(updated);
        console.log('RCA updated successfully:', updated);
      } else {
        console.log('[API] Requesting POST /api/rca');
        const created = await authenticatedPost<RootCauseAnalysis>('/api/rca', rcaData);
        setCurrentRca(created);
        console.log('RCA created successfully:', created);
      }

      console.log('RCA saved successfully');
      router.back();
    } catch (error) {
      console.error('Error saving RCA:', error);
    } finally {
      setSaving(false);
    }
  };

  const handleApproveRCA = async (rcaId: string) => {
    try {
      console.log('[API] Requesting POST /api/rca/' + rcaId + '/approve');
      const updated = await authenticatedPost<RootCauseAnalysis>(`/api/rca/${rcaId}/approve`, {});
      setCurrentRca(updated);
      await loadRCAData();
      console.log('RCA approved successfully:', updated);
    } catch (error) {
      console.error('Error approving RCA:', error);
    }
  };

  const isFormValid = () => {
    const whyCount = [why1, why2, why3, why4, why5].filter(w => w.trim()).length;
    return why1.trim() && finalRootCause.trim() && whyCount >= 3;
  };

  if (loading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.light.background }]}>
        <Stack.Screen options={{ title: 'Root Cause Analysis', headerShown: true }} />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.light.primary} />
        </View>
      </SafeAreaView>
    );
  }

  // If viewing list of RCAs
  if (!incidentId) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.light.background }]}>
        <Stack.Screen options={{ title: 'Root Cause Analysis', headerShown: true }} />
        
        <ScrollView
          style={styles.container}
          contentContainerStyle={styles.scrollContent}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />}
        >
          <Text style={styles.cardTitle}>All Root Cause Analyses</Text>

          {rcaList.length === 0 ? (
            <View style={styles.card}>
              <Text style={{ textAlign: 'center', color: colors.light.textSecondary }}>
                No root cause analyses found
              </Text>
            </View>
          ) : (
            rcaList.map((rca) => (
              <TouchableOpacity
                key={rca.rca_id}
                style={styles.rcaListItem}
                onPress={() => router.push(`/root-cause-analysis?incidentId=${rca.incident_id}`)}
              >
                <Text style={styles.rcaIncident}>{rca.incident_description}</Text>
                <Text style={styles.rcaRootCause}>Root Cause: {rca.final_root_cause}</Text>
                <Text style={styles.rcaDate}>
                  Created: {new Date(rca.created_at).toLocaleDateString()}
                  {rca.approved_at && ` • Approved: ${new Date(rca.approved_at).toLocaleDateString()}`}
                </Text>
                {rca.policy_gap_detected && (
                  <Text style={[styles.rcaDate, { color: colors.light.warning, marginTop: spacing.xs }]}>
                    ⚠️ Policy gap detected
                  </Text>
                )}
              </TouchableOpacity>
            ))
          )}
        </ScrollView>
      </SafeAreaView>
    );
  }

  // If creating/editing RCA for specific incident
  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.light.background }]}>
      <Stack.Screen options={{ title: '5 Why Analysis', headerShown: true }} />
      
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />}
      >
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Root Cause Analysis (5 Why)</Text>

          {currentRca?.approved_at && (
            <View style={styles.approvedBadge}>
              <Text style={styles.approvedText}>
                ✓ Approved by {currentRca.approved_by} on {new Date(currentRca.approved_at).toLocaleDateString()}
              </Text>
            </View>
          )}

          <View style={styles.whyContainer}>
            <Text style={styles.whyNumber}>Why 1? *</Text>
            <TextInput
              style={styles.input}
              placeholder="What happened? (Required)"
              placeholderTextColor={colors.light.textSecondary}
              value={why1}
              onChangeText={setWhy1}
              multiline
              editable={!currentRca?.approved_at}
            />
          </View>

          <View style={styles.whyContainer}>
            <Text style={styles.whyNumber}>Why 2?</Text>
            <TextInput
              style={styles.input}
              placeholder="Why did that happen?"
              placeholderTextColor={colors.light.textSecondary}
              value={why2}
              onChangeText={setWhy2}
              multiline
              editable={!currentRca?.approved_at}
            />
          </View>

          <View style={styles.whyContainer}>
            <Text style={styles.whyNumber}>Why 3? *</Text>
            <TextInput
              style={styles.input}
              placeholder="Why did that happen? (Required)"
              placeholderTextColor={colors.light.textSecondary}
              value={why3}
              onChangeText={setWhy3}
              multiline
              editable={!currentRca?.approved_at}
            />
          </View>

          <View style={styles.whyContainer}>
            <Text style={styles.whyNumber}>Why 4?</Text>
            <TextInput
              style={styles.input}
              placeholder="Why did that happen?"
              placeholderTextColor={colors.light.textSecondary}
              value={why4}
              onChangeText={setWhy4}
              multiline
              editable={!currentRca?.approved_at}
            />
          </View>

          <View style={styles.whyContainer}>
            <Text style={styles.whyNumber}>Why 5?</Text>
            <TextInput
              style={styles.input}
              placeholder="Why did that happen?"
              placeholderTextColor={colors.light.textSecondary}
              value={why5}
              onChangeText={setWhy5}
              multiline
              editable={!currentRca?.approved_at}
            />
          </View>

          <Text style={styles.label}>Final Root Cause *</Text>
          <TextInput
            style={styles.input}
            placeholder="What is the fundamental root cause? (Required)"
            placeholderTextColor={colors.light.textSecondary}
            value={finalRootCause}
            onChangeText={setFinalRootCause}
            multiline
            editable={!currentRca?.approved_at}
          />

          <View style={styles.switchRow}>
            <Text style={styles.switchLabel}>Policy Gap Detected?</Text>
            <Switch
              value={policyGapDetected}
              onValueChange={setPolicyGapDetected}
              disabled={!!currentRca?.approved_at}
            />
          </View>

          <View style={styles.switchRow}>
            <Text style={styles.switchLabel}>Corrective Policy Update Required?</Text>
            <Switch
              value={correctivePolicyUpdateRequired}
              onValueChange={setCorrectivePolicyUpdateRequired}
              disabled={!!currentRca?.approved_at}
            />
          </View>

          {!isFormValid() && (
            <Text style={styles.warningText}>
              ⚠️ At least 3 WHY levels and Final Root Cause are required
            </Text>
          )}

          {!currentRca?.approved_at && (
            <TouchableOpacity
              style={[styles.button, !isFormValid() && styles.disabledButton]}
              onPress={handleSaveRCA}
              disabled={saving || !isFormValid()}
            >
              {saving ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.buttonText}>
                  {currentRca ? 'Update RCA' : 'Save RCA'}
                </Text>
              )}
            </TouchableOpacity>
          )}

          {currentRca && !currentRca.approved_at && user?.id !== currentRca.created_by && (
            <TouchableOpacity
              style={[styles.button, styles.secondaryButton]}
              onPress={() => handleApproveRCA(currentRca.rca_id)}
            >
              <Text style={styles.buttonText}>Approve RCA</Text>
            </TouchableOpacity>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
