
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
  Modal,
  TextInput,
  Switch,
} from 'react-native';
import { useAuth } from '@/contexts/AuthContext';
import { authenticatedGet, authenticatedPut, authenticatedPost, authenticatedDelete } from '@/utils/api';
import { colors, spacing, borderRadius, typography } from '@/styles/commonStyles';
import { useLanguage } from '@/contexts/LanguageContext';
import { IconSymbol } from '@/components/IconSymbol';
import { Stack, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

// Theme helper
const getTheme = (isDark: boolean) => ({
  cardBg: isDark ? colors.dark.card : colors.light.card,
  text: isDark ? colors.dark.text : colors.light.text,
  textSecondary: isDark ? colors.dark.textSecondary : colors.light.textSecondary,
  background: isDark ? colors.dark.background : colors.light.background,
  primary: colors.light.primary,
  border: isDark ? colors.dark.border : colors.light.border,
});

interface AutomationRule {
  rule_id: string;
  name: string;
  enabled: boolean;
  trigger_event: string;
  severity: string;
  created_at: string;
}

export default function AutomationRulesScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const { t } = useLanguage();
  const router = useRouter();
  const { user } = useAuth();

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [rules, setRules] = useState<AutomationRule[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);

  useEffect(() => {
    loadRulesData();
  }, []);

  const loadRulesData = async () => {
    console.log('Loading automation rules...');
    try {
      setLoading(true);
      console.log('[API] Requesting /api/automation-rules');
      const rulesData = await authenticatedGet<AutomationRule[]>('/api/automation-rules');
      setRules(rulesData || []);
    } catch (error) {
      console.warn('[API] Automation rules not available:', error);
      setRules([]);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadRulesData();
    setRefreshing(false);
  };

  const handleToggleRule = async (ruleId: string, enabled: boolean) => {
    try {
      console.log('[API] Requesting PUT /api/automation-rules/' + ruleId);
      await authenticatedPut(`/api/automation-rules/${ruleId}`, { enabled });
      console.log('Rule toggled:', ruleId, enabled);
      await loadRulesData();
    } catch (error) {
      console.error('Error toggling rule:', error);
    }
  };

  const handleDeleteRule = async (ruleId: string) => {
    try {
      console.log('[API] Requesting DELETE /api/automation-rules/' + ruleId);
      await authenticatedDelete(`/api/automation-rules/${ruleId}`);
      console.log('Rule deleted:', ruleId);
      await loadRulesData();
    } catch (error) {
      console.error('Error deleting rule:', error);
    }
  };

  const handleCreateDefaultRules = async () => {
    try {
      console.log('[API] Requesting POST /api/automation-rules/default');
      await authenticatedPost('/api/automation-rules/default', {});
      console.log('Default rules created');
      await loadRulesData();
    } catch (error) {
      console.error('Error creating default rules:', error);
    }
  };

  const getSeverityColor = (severity: string) => {
    const severityLower = severity.toLowerCase();
    if (severityLower === 'critical') return '#DC2626';
    if (severityLower === 'high') return '#EA580C';
    if (severityLower === 'warning') return '#F59E0B';
    return '#3B82F6';
  };

  const getTriggerIcon = (trigger: string) => {
    if (trigger.includes('KPI')) return 'trending-up';
    if (trigger.includes('QC')) return 'check-circle';
    if (trigger.includes('CHECKLIST')) return 'assignment';
    if (trigger.includes('TEMP')) return 'thermostat';
    if (trigger.includes('POS')) return 'point-of-sale';
    if (trigger.includes('TASK')) return 'task';
    return 'settings';
  };

  const renderRulesList = () => {
    const theme = getTheme(isDark);
    if (rules.length === 0) {
      return (
        <View style={[styles.card, { backgroundColor: theme.cardBg }]}>
          <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
            No automation rules found
          </Text>
          <TouchableOpacity
            style={[styles.createButton, { backgroundColor: theme.primary }]}
            onPress={handleCreateDefaultRules}
          >
            <Text style={styles.createButtonText}>Create Default Rules</Text>
          </TouchableOpacity>
        </View>
      );
    }

    return (
      <View style={[styles.card, { backgroundColor: theme.cardBg }]}>
        <View style={styles.cardHeader}>
          <Text style={[styles.cardTitle, { color: theme.text }]}>
            Automation Rules
          </Text>
          <TouchableOpacity onPress={() => setShowAddModal(true)}>
            <IconSymbol
              ios_icon_name="plus.circle.fill"
              android_material_icon_name="add-circle"
              size={28}
              color={theme.primary}
            />
          </TouchableOpacity>
        </View>
        
        {rules.map((rule) => {
          const severityColor = getSeverityColor(rule.severity);
          const triggerIcon = getTriggerIcon(rule.trigger_event);
          const dateText = new Date(rule.created_at).toLocaleDateString();
          
          return (
            <View key={rule.rule_id} style={styles.ruleItem}>
              <View style={styles.ruleHeader}>
                <View style={styles.ruleIconContainer}>
                  <IconSymbol
                    ios_icon_name="gear"
                    android_material_icon_name={triggerIcon}
                    size={24}
                    color={severityColor}
                  />
                </View>
                <View style={styles.ruleContent}>
                  <Text style={[styles.ruleName, { color: theme.text }]}>
                    {rule.name}
                  </Text>
                  <View style={styles.ruleMeta}>
                    <View style={[styles.severityBadge, { backgroundColor: severityColor }]}>
                      <Text style={styles.severityText}>{rule.severity}</Text>
                    </View>
                    <Text style={[styles.triggerText, { color: theme.textSecondary }]}>
                      {rule.trigger_event.replace(/_/g, ' ')}
                    </Text>
                  </View>
                  <Text style={[styles.ruleDate, { color: theme.textSecondary }]}>
                    Created: {dateText}
                  </Text>
                </View>
                <Switch
                  value={rule.enabled}
                  onValueChange={(value) => handleToggleRule(rule.rule_id, value)}
                  trackColor={{ false: theme.border, true: theme.primary }}
                />
              </View>
              
              <View style={styles.ruleActions}>
                <TouchableOpacity
                  style={[styles.actionButton, { backgroundColor: theme.background }]}
                  onPress={() => console.log('Edit rule:', rule.rule_id)}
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
                  onPress={() => handleDeleteRule(rule.rule_id)}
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
        <Stack.Screen options={{ title: 'Automation Rules', headerShown: true }} />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.primary} />
        </View>
      </SafeAreaView>
    );
  }

  const theme = getTheme(isDark);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <Stack.Screen options={{ title: 'Automation Rules', headerShown: true }} />
      <ScrollView
        style={styles.scrollView}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />}
      >
        <View style={styles.header}>
          <Text style={[styles.title, { color: theme.text }]}>
            Automation Rules
          </Text>
          <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
            Configure IF/THEN rules for automated actions
          </Text>
        </View>

        {renderRulesList()}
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
  ruleItem: {
    borderBottomWidth: 1,
    borderBottomColor: colors.light.border,
    paddingVertical: spacing.md,
  },
  ruleHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: spacing.sm,
  },
  ruleIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.light.border,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.sm,
  },
  ruleContent: {
    flex: 1,
  },
  ruleName: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
    marginBottom: spacing.xs,
  },
  ruleMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.xs,
  },
  severityBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: borderRadius.sm,
  },
  severityText: {
    color: '#FFFFFF',
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.medium,
  },
  triggerText: {
    fontSize: typography.sizes.xs,
    textTransform: 'capitalize',
  },
  ruleDate: {
    fontSize: typography.sizes.xs,
  },
  ruleActions: {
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
