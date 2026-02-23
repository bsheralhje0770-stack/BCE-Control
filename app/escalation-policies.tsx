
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
import { colors, spacing, borderRadius, typography } from '@/styles/commonStyles';
import { useLanguage } from '@/contexts/LanguageContext';
import { IconSymbol } from '@/components/IconSymbol';
import { Stack, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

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
      // TODO: Backend Integration - GET /api/escalation-policies
      
      // Mock data for now
      const mockPolicies: EscalationPolicy[] = [
        {
          policy_id: '1',
          applies_to: 'Task',
          level1_hours: 24,
          level2_hours: 48,
          level3_hours: 72,
          level4_hours: 96,
        },
        {
          policy_id: '2',
          applies_to: 'Incident',
          level1_hours: 24,
          level2_hours: 48,
          level3_hours: 72,
          level4_hours: 96,
        },
        {
          policy_id: '3',
          applies_to: 'CAPA',
          level1_hours: 24,
          level2_hours: 48,
          level3_hours: 72,
          level4_hours: 96,
        },
        {
          policy_id: '4',
          applies_to: 'Compliance',
          level1_hours: 12,
          level2_hours: 24,
          level3_hours: 48,
          level4_hours: 72,
        },
      ];

      setPolicies(mockPolicies);
    } catch (error) {
      console.error('Error loading escalation policies:', error);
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
    console.log('Creating default escalation policy...');
    // TODO: Backend Integration - POST /api/escalation-policies/default
    await loadPoliciesData();
  };

  const handleDeletePolicy = async (policyId: string) => {
    console.log('Deleting policy:', policyId);
    // TODO: Backend Integration - DELETE /api/escalation-policies/:id
    await loadPoliciesData();
  };

  const getAppliesIcon = (appliesTo: string) => {
    if (appliesTo === 'Task') return 'task';
    if (appliesTo === 'Incident') return 'warning';
    if (appliesTo === 'CAPA') return 'assignment';
    if (appliesTo === 'Compliance') return 'check-circle';
    return 'settings';
  };

  const renderPoliciesList = () => {
    if (policies.length === 0) {
      return (
        <View style={[styles.card, { backgroundColor: isDark ? colors.cardDark : colors.cardLight }]}>
          <Text style={[styles.emptyText, { color: isDark ? colors.textSecondaryDark : colors.textSecondaryLight }]}>
            No escalation policies found
          </Text>
          <TouchableOpacity
            style={[styles.createButton, { backgroundColor: colors.primary }]}
            onPress={handleCreateDefaultPolicy}
          >
            <Text style={styles.createButtonText}>Create Default Policy</Text>
          </TouchableOpacity>
        </View>
      );
    }

    return (
      <View style={[styles.card, { backgroundColor: isDark ? colors.cardDark : colors.cardLight }]}>
        <View style={styles.cardHeader}>
          <Text style={[styles.cardTitle, { color: isDark ? colors.textDark : colors.textLight }]}>
            Escalation Policies
          </Text>
          <TouchableOpacity onPress={handleCreateDefaultPolicy}>
            <IconSymbol
              ios_icon_name="plus.circle.fill"
              android_material_icon_name="add-circle"
              size={28}
              color={colors.primary}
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
                    color={colors.primary}
                  />
                </View>
                <View style={styles.policyContent}>
                  <Text style={[styles.policyTitle, { color: isDark ? colors.textDark : colors.textLight }]}>
                    {policy.applies_to}
                  </Text>
                  <Text style={[styles.policySubtitle, { color: isDark ? colors.textSecondaryDark : colors.textSecondaryLight }]}>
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
                    <Text style={[styles.levelLabel, { color: isDark ? colors.textSecondaryDark : colors.textSecondaryLight }]}>
                      Level 1
                    </Text>
                    <Text style={[styles.levelHours, { color: isDark ? colors.textDark : colors.textLight }]}>
                      {level1Text}
                    </Text>
                    <Text style={[styles.levelRole, { color: isDark ? colors.textSecondaryDark : colors.textSecondaryLight }]}>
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
                      <Text style={[styles.levelLabel, { color: isDark ? colors.textSecondaryDark : colors.textSecondaryLight }]}>
                        Level 2
                      </Text>
                      <Text style={[styles.levelHours, { color: isDark ? colors.textDark : colors.textLight }]}>
                        {level2Text}
                      </Text>
                      <Text style={[styles.levelRole, { color: isDark ? colors.textSecondaryDark : colors.textSecondaryLight }]}>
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
                      <Text style={[styles.levelLabel, { color: isDark ? colors.textSecondaryDark : colors.textSecondaryLight }]}>
                        Level 3
                      </Text>
                      <Text style={[styles.levelHours, { color: isDark ? colors.textDark : colors.textLight }]}>
                        {level3Text}
                      </Text>
                      <Text style={[styles.levelRole, { color: isDark ? colors.textSecondaryDark : colors.textSecondaryLight }]}>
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
                      <Text style={[styles.levelLabel, { color: isDark ? colors.textSecondaryDark : colors.textSecondaryLight }]}>
                        Level 4
                      </Text>
                      <Text style={[styles.levelHours, { color: isDark ? colors.textDark : colors.textLight }]}>
                        {level4Text}
                      </Text>
                      <Text style={[styles.levelRole, { color: isDark ? colors.textSecondaryDark : colors.textSecondaryLight }]}>
                        Critical + Lock Branch
                      </Text>
                    </View>
                  </View>
                )}
              </View>
              
              <View style={styles.policyActions}>
                <TouchableOpacity
                  style={[styles.actionButton, { backgroundColor: isDark ? colors.backgroundDark : colors.backgroundLight }]}
                  onPress={() => console.log('Edit policy:', policy.policy_id)}
                >
                  <IconSymbol
                    ios_icon_name="pencil"
                    android_material_icon_name="edit"
                    size={18}
                    color={colors.primary}
                  />
                  <Text style={[styles.actionButtonText, { color: colors.primary }]}>Edit</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.actionButton, { backgroundColor: isDark ? colors.backgroundDark : colors.backgroundLight }]}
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
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: isDark ? colors.backgroundDark : colors.backgroundLight }]}>
        <Stack.Screen options={{ title: 'Escalation Policies', headerShown: true }} />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: isDark ? colors.backgroundDark : colors.backgroundLight }]}>
      <Stack.Screen options={{ title: 'Escalation Policies', headerShown: true }} />
      <ScrollView
        style={styles.scrollView}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />}
      >
        <View style={styles.header}>
          <Text style={[styles.title, { color: isDark ? colors.textDark : colors.textLight }]}>
            Escalation Policies
          </Text>
          <Text style={[styles.subtitle, { color: isDark ? colors.textSecondaryDark : colors.textSecondaryLight }]}>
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
    borderBottomColor: colors.border,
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
    backgroundColor: colors.border,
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
