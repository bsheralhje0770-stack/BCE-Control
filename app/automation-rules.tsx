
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
import { colors, spacing, borderRadius, typography } from '@/styles/commonStyles';
import { useLanguage } from '@/contexts/LanguageContext';
import { IconSymbol } from '@/components/IconSymbol';
import { Stack, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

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
      // TODO: Backend Integration - GET /api/automation-rules
      
      // Mock data for now
      const mockRules: AutomationRule[] = [
        {
          rule_id: '1',
          name: 'Food Cost Alert',
          enabled: true,
          trigger_event: 'KPI_UPDATE',
          severity: 'High',
          created_at: new Date().toISOString(),
        },
        {
          rule_id: '2',
          name: 'QC Score Below Target',
          enabled: true,
          trigger_event: 'QC_AUDIT_SUBMIT',
          severity: 'High',
          created_at: new Date().toISOString(),
        },
        {
          rule_id: '3',
          name: 'Missing Checklist',
          enabled: true,
          trigger_event: 'CHECKLIST_MISSING',
          severity: 'Warning',
          created_at: new Date().toISOString(),
        },
        {
          rule_id: '4',
          name: 'Temperature Violation',
          enabled: true,
          trigger_event: 'TEMP_VIOLATION',
          severity: 'Critical',
          created_at: new Date().toISOString(),
        },
        {
          rule_id: '5',
          name: 'POS Sync Failure',
          enabled: true,
          trigger_event: 'POS_SYNC_FAIL',
          severity: 'Warning',
          created_at: new Date().toISOString(),
        },
      ];

      setRules(mockRules);
    } catch (error) {
      console.error('Error loading automation rules:', error);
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
    console.log('Toggling rule:', ruleId, enabled);
    // TODO: Backend Integration - PUT /api/automation-rules/:id with { enabled }
    await loadRulesData();
  };

  const handleDeleteRule = async (ruleId: string) => {
    console.log('Deleting rule:', ruleId);
    // TODO: Backend Integration - DELETE /api/automation-rules/:id
    await loadRulesData();
  };

  const handleCreateDefaultRules = async () => {
    console.log('Creating default rules...');
    // TODO: Backend Integration - POST /api/automation-rules/default
    await loadRulesData();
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
    if (rules.length === 0) {
      return (
        <View style={[styles.card, { backgroundColor: isDark ? colors.cardDark : colors.cardLight }]}>
          <Text style={[styles.emptyText, { color: isDark ? colors.textSecondaryDark : colors.textSecondaryLight }]}>
            No automation rules found
          </Text>
          <TouchableOpacity
            style={[styles.createButton, { backgroundColor: colors.primary }]}
            onPress={handleCreateDefaultRules}
          >
            <Text style={styles.createButtonText}>Create Default Rules</Text>
          </TouchableOpacity>
        </View>
      );
    }

    return (
      <View style={[styles.card, { backgroundColor: isDark ? colors.cardDark : colors.cardLight }]}>
        <View style={styles.cardHeader}>
          <Text style={[styles.cardTitle, { color: isDark ? colors.textDark : colors.textLight }]}>
            Automation Rules
          </Text>
          <TouchableOpacity onPress={() => setShowAddModal(true)}>
            <IconSymbol
              ios_icon_name="plus.circle.fill"
              android_material_icon_name="add-circle"
              size={28}
              color={colors.primary}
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
                  <Text style={[styles.ruleName, { color: isDark ? colors.textDark : colors.textLight }]}>
                    {rule.name}
                  </Text>
                  <View style={styles.ruleMeta}>
                    <View style={[styles.severityBadge, { backgroundColor: severityColor }]}>
                      <Text style={styles.severityText}>{rule.severity}</Text>
                    </View>
                    <Text style={[styles.triggerText, { color: isDark ? colors.textSecondaryDark : colors.textSecondaryLight }]}>
                      {rule.trigger_event.replace(/_/g, ' ')}
                    </Text>
                  </View>
                  <Text style={[styles.ruleDate, { color: isDark ? colors.textSecondaryDark : colors.textSecondaryLight }]}>
                    Created: {dateText}
                  </Text>
                </View>
                <Switch
                  value={rule.enabled}
                  onValueChange={(value) => handleToggleRule(rule.rule_id, value)}
                  trackColor={{ false: colors.border, true: colors.primary }}
                />
              </View>
              
              <View style={styles.ruleActions}>
                <TouchableOpacity
                  style={[styles.actionButton, { backgroundColor: isDark ? colors.backgroundDark : colors.backgroundLight }]}
                  onPress={() => console.log('Edit rule:', rule.rule_id)}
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
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: isDark ? colors.backgroundDark : colors.backgroundLight }]}>
        <Stack.Screen options={{ title: 'Automation Rules', headerShown: true }} />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: isDark ? colors.backgroundDark : colors.backgroundLight }]}>
      <Stack.Screen options={{ title: 'Automation Rules', headerShown: true }} />
      <ScrollView
        style={styles.scrollView}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />}
      >
        <View style={styles.header}>
          <Text style={[styles.title, { color: isDark ? colors.textDark : colors.textLight }]}>
            Automation Rules
          </Text>
          <Text style={[styles.subtitle, { color: isDark ? colors.textSecondaryDark : colors.textSecondaryLight }]}>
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
    borderBottomColor: colors.border,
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
    backgroundColor: colors.border,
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
