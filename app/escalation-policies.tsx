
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
import { useAuth } from '@/contexts/AuthContext';
import { authenticatedGet, authenticatedPost, authenticatedDelete } from '@/utils/api';
import { colors, spacing, borderRadius, typography } from '@/styles/commonStyles';
import { useLanguage } from '@/contexts/LanguageContext';
import { IconSymbol } from '@/components/IconSymbol';
import { Stack, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

const getTheme = (isDark: boolean) => ({
  cardBg: isDark ? colors.dark.card : colors.light.card,
  text: isDark ? colors.dark.text : colors.light.text,
  textSecondary: isDark ? colors.dark.textSecondary : colors.light.textSecondary,
  background: isDark ? colors.dark.background : colors.light.background,
  primary: colors.light.primary,
  border: isDark ? colors.dark.border : colors.light.border,
});

interface EscalationPolicy {
  policy_id: string;
  applies_to: string;
  level1_hours: number;
  level2_hours: number | null;
  level3_hours: number | null;
  level4_hours: number | null;
}

export default function EscalationPoliciesScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const { t } = useLanguage();
  const router = useRouter();
  const { user } = useAuth();

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [policies, setPolicies] = useState<EscalationPolicy[]>([]);

  useEffect(() => {
    loadPoliciesData();
  }, []);

  const loadPoliciesData = async () => {
    console.log('Loading escalation policies...');
    try {
      setLoading(true);
      console.log('[API] Requesting /api/escalation-policies');
      const policiesData = await authenticatedGet<EscalationPolicy[]>('/api/escalation-policies');
      setPolicies(policiesData || []);
    } catch (error) {
      console.warn('[API] Escalation policies not available:', error);
      setPolicies([]);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadPoliciesData();
    setRefreshing(false);
  };

  const handleCreateDefaultPolicy = async () => {
    try {
      console.log('[API] Requesting POST /api/escalation-policies/default');
      await authenticatedPost('/api/escalation-policies/default', {});
      console.log('Default escalation policy created');
      await loadPoliciesData();
    } catch (error) {
      console.error('Error creating default policy:', error);
    }
  };

  const handleDeletePolicy = async (policyId: string) => {
    try {
      console.log('[API] Requesting DELETE /api/escalation-policies/' + policyId);
      await authenticatedDelete(`/api/escalation-policies/${policyId}`);
      console.log('Policy deleted:', policyId);
      await loadPoliciesData();
    } catch (error) {
      console.error('Error deleting policy:', error);
    }
  };

  const getAppliesIcon = (appliesTo: string) => {
    if (appliesTo === 'Task') return 'task';
    if (appliesTo === 'Incident') return 'warning';
    if (appliesTo === 'CAPA') return 'assignment';
    if (appliesTo === 'Compliance') return 'check-circle';
    return 'settings';
  };

  const renderPoliciesList = () => {
    const theme = getTheme(isDark);
    if (policies.length === 0) {
      return (
        <View style={[styles.card, { backgroundColor: theme.cardBg }]}>
          <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
            No escalation policies found
          </Text>
          <TouchableOpacity
            style={[styles.createButton, { backgroundColor: theme.primary }]}
            onPress={handleCreateDefaultPolicy}
          >
            <Text style={styles.createButtonText}>Create Default Policy</Text>
          </TouchableOpacity>
        </View>
      );
    }

    return (
      <View style={[styles.card, { backgroundColor: theme.cardBg }]}>
        <View style={styles.cardHeader}>
          <Text style={[styles.cardTitle, { color: theme.text }]}>
            Escalation Policies
          </Text>
          <TouchableOpacity onPress={handleCreateDefaultPolicy}>
            <IconSymbol
              ios_icon_name="plus.circle.fill"
              android_material_icon_name="add-circle"
              size={28}
              color={theme.primary}
            />
          </TouchableOpacity>
        </View>
        
        {policies.map((policy) => {
          const appliesIcon = getAppliesIcon(policy.applies_to);
          const level1Text = `${policy.level1_hours}h`;
          const level2Text = policy.level2_hours ? `${policy.level2_hours}h` : 'N/A';
          const level3Text = policy.level3_hours ? `${policy.level3_hours}h` : 'N/A';
          const level4Text = policy.level4_hours ? `${policy.level4_hours}h` : 'N/A';
          
          return (
            <View key={policy.policy_id} style={styles.policyItem}>
              <View style={styles.policyHeader}>
                <View style={styles.policyIconContainer}>
                  <IconSymbol
                    ios_icon_name="clock"
                    android_material_icon_name={appliesIcon}
                    size={24}
                    color={theme.primary}
                  />
                </View>
                <View style={styles.policyContent}>
                  <Text style={[styles.policyTitle, { color: theme.text }]}>
                    {policy.applies_to}
                  </Text>
                  <Text style={[styles.policySubtitle, { color: theme.textSecondary }]}>
                    Escalation Policy
                  </Text>
                </View>
              </View>
              
              <View style={styles.levelsContainer}>
                <View style={styles.levelItem}>
                  <View style={[styles.levelBadge, { backgroundColor: '#3B82F6' }]}>
                    <Text style={styles.levelNumber}>1</Text>
                  </View>
                  <View style={styles.levelInfo}>
                    <Text style={[styles.levelLabel, { color: theme.textSecondary }]}>
                      Level 1
                    </Text>
                    <Text style={[styles.levelHours, { color: theme.text }]}>
                      {level1Text}
                    </Text>
                    <Text style={[styles.levelRole, { color: theme.textSecondary }]}>
                      Branch Manager
                    </Text>
                  </View>
                </View>
                
                {policy.level2_hours && (
                  <View style={styles.levelItem}>
                    <View style={[styles.levelBadge, { backgroundColor: '#F59E0B' }]}>
                      <Text style={styles.levelNumber}>2</Text>
                    </View>
                    <View style={styles.levelInfo}>
                      <Text style={[styles.levelLabel, { color: theme.textSecondary }]}>
                        Level 2
                      </Text>
                      <Text style={[styles.levelHours, { color: theme.text }]}>
                        {level2Text}
                      </Text>
                      <Text style={[styles.levelRole, { color: theme.textSecondary }]}>
                        Operations
                      </Text>
                    </View>
                  </View>
                )}
                
                {policy.level3_hours && (
                  <View style={styles.levelItem}>
                    <View style={[styles.levelBadge, { backgroundColor: '#EA580C' }]}>
                      <Text style={styles.levelNumber}>3</Text>
                    </View>
                    <View style={styles.levelInfo}>
                      <Text style={[styles.levelLabel, { color: theme.textSecondary }]}>
                        Level 3
                      </Text>
                      <Text style={[styles.levelHours, { color: theme.text }]}>
                        {level3Text}
                      </Text>
                      <Text style={[styles.levelRole, { color: theme.textSecondary }]}>
                        HQ Admin
                      </Text>
                    </View>
                  </View>
                )}
                
                {policy.level4_hours && (
                  <View style={styles.levelItem}>
                    <View style={[styles.levelBadge, { backgroundColor: '#DC2626' }]}>
                      <Text style={styles.levelNumber}>4</Text>
                    </View>
                    <View style={styles.levelInfo}>
                      <Text style={[styles.levelLabel, { color: theme.textSecondary }]}>
                        Level 4
                      </Text>
                      <Text style={[styles.levelHours, { color: theme.text }]}>
                        {level4Text}
                      </Text>
                      <Text style={[styles.levelRole, { color: theme.textSecondary }]}>
                        Critical + Lock Branch
                      </Text>
                    </View>
                  </View>
                )}
              </View>
              
              <View style={styles.policyActions}>
                <TouchableOpacity
                  style={[styles.actionButton, { backgroundColor: theme.background }]}
                  onPress={() => console.log('Edit policy:', policy.policy_id)}
                >
                  <IconSymbol
                    ios_icon_name="pencil"
                    android_material_icon_name="edit"
                    size={18}
                    color={theme.primary}
                  />
                  <Text style={[styles.actionButtonText, { color: theme.primary }]}>Edit</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.actionButton, { backgroundColor: theme.background }]}
                  onPress={() => handleDeletePolicy(policy.policy_id)}
                >
                  <IconSymbol
                    ios_icon_name="trash"
                    android_material_icon_name="delete"
                    size={18}
                    color="#EF4444"
                  />
                  <Text style={[styles.actionButtonText, { color: '#EF4444' }]}>Delete</Text>
                </TouchableOpacity>
              </View>
            </View>
          );
        })}
      </View>
    );
  };

  if (loading) {
    const theme = getTheme(isDark);
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
        <Stack.Screen options={{ title: 'Escalation Policies', headerShown: true }} />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.primary} />
        </View>
      </SafeAreaView>
    );
  }

  const theme = getTheme(isDark);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <Stack.Screen options={{ title: 'Escalation Policies', headerShown: true }} />
      <ScrollView
        style={styles.scrollView}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />}
      >
        <View style={styles.header}>
          <Text style={[styles.title, { color: theme.text }]}>
            Escalation Policies
          </Text>
          <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
            Configure time-based escalation rules
          </Text>
        </View>

        {renderPoliciesList()}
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    padding: spacing.lg,
  },
  title: {
    fontSize: typography.sizes.xxl,
    fontWeight: typography.weights.bold,
    marginBottom: spacing.xs,
  },
  subtitle: {
    fontSize: typography.sizes.md,
  },
  card: {
    margin: spacing.md,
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
  policyItem: {
    borderBottomWidth: 1,
    borderBottomColor: colors.light.border,
    paddingVertical: spacing.md,
  },
  policyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  policyIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.light.border,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  policyContent: {
    flex: 1,
  },
  policyTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold,
    marginBottom: spacing.xs,
  },
  policySubtitle: {
    fontSize: typography.sizes.sm,
  },
  levelsContainer: {
    marginBottom: spacing.md,
  },
  levelItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  levelBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.sm,
  },
  levelNumber: {
    color: '#FFFFFF',
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.bold,
  },
  levelInfo: {
    flex: 1,
  },
  levelLabel: {
    fontSize: typography.sizes.xs,
    marginBottom: 2,
  },
  levelHours: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
    marginBottom: 2,
  },
  levelRole: {
    fontSize: typography.sizes.xs,
  },
  policyActions: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.md,
  },
  actionButtonText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium,
  },
  emptyText: {
    textAlign: 'center',
    fontSize: typography.sizes.md,
    padding: spacing.xl,
    marginBottom: spacing.md,
  },
  createButton: {
    paddingVertical: spacing.md,
    borderRadius: borderRadius.md,
    alignItems: 'center',
  },
  createButtonText: {
    color: '#FFFFFF',
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
  },
});
