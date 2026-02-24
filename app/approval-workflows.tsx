
import React, { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { colors, spacing, borderRadius, typography } from '@/styles/commonStyles';
import { useLanguage } from '@/contexts/LanguageContext';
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
import { Stack, useRouter } from 'expo-router';
import { IconSymbol } from '@/components/IconSymbol';
import { SafeAreaView } from 'react-native-safe-area-context';
import { authenticatedGet, authenticatedPost, authenticatedPut, authenticatedDelete } from '@/utils/api';

interface ApprovalWorkflow {
  wf_id: string;
  workflow_name: string;
  applies_to: string;
  steps_json: Array<{
    role: string;
    action_required: string;
    timeout_hours: number;
  }>;
  enabled: boolean;
}

const APPLIES_TO_OPTIONS = [
  'SalesCorrection',
  'PriceChange',
  'WasteDelete',
  'IncidentClose',
  'CAPA_Close',
  'UserRoleChange',
];

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.md,
    paddingBottom: 100,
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
    fontSize: typography.sizes.md,
    opacity: 0.7,
  },
  card: {
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  workflowItem: {
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  workflowHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  workflowName: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
    flex: 1,
  },
  workflowType: {
    fontSize: typography.sizes.sm,
    opacity: 0.8,
    marginBottom: spacing.xs,
  },
  stepsContainer: {
    marginTop: spacing.sm,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: 'rgba(128, 128, 128, 0.2)',
  },
  stepItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  stepNumber: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.light.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.sm,
  },
  stepNumberText: {
    color: '#fff',
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
  },
  stepText: {
    fontSize: typography.sizes.sm,
    flex: 1,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  button: {
    flex: 1,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.md,
    alignItems: 'center',
  },
  buttonText: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
  },
  createButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.md,
    borderRadius: borderRadius.md,
    marginBottom: spacing.md,
  },
  createButtonText: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
    marginLeft: spacing.sm,
  },
  emptyState: {
    padding: spacing.xl,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: typography.sizes.md,
    opacity: 0.6,
    textAlign: 'center',
    marginTop: spacing.sm,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: '90%',
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    maxHeight: '80%',
  },
  modalTitle: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
    marginBottom: spacing.md,
  },
  input: {
    borderWidth: 1,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginBottom: spacing.md,
    fontSize: typography.sizes.md,
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  switchLabel: {
    fontSize: typography.sizes.md,
  },
  loader: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default function ApprovalWorkflowsScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const { t } = useLanguage();
  const router = useRouter();
  const { user } = useAuth();

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [workflows, setWorkflows] = useState<ApprovalWorkflow[]>([]);

  const backgroundColor = isDark ? colors.dark.background : colors.light.background;
  const textColor = isDark ? colors.dark.text : colors.light.text;
  const cardColor = isDark ? colors.dark.card : colors.light.card;

  useEffect(() => {
    loadWorkflows();
  }, []);

  const loadWorkflows = async () => {
    try {
      console.log('[API] Loading approval workflows...');
      const data = await authenticatedGet<ApprovalWorkflow[]>('/api/approval-workflows');
      setWorkflows(data);
    } catch (error) {
      console.error('Error loading workflows:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    loadWorkflows();
  };

  const handleToggleWorkflow = async (wfId: string, enabled: boolean) => {
    try {
      console.log('[API] Toggling workflow:', wfId, enabled);
      await authenticatedPut(`/api/approval-workflows/${wfId}`, { enabled });
      loadWorkflows();
    } catch (error) {
      console.error('Error toggling workflow:', error);
    }
  };

  const handleDeleteWorkflow = async (wfId: string) => {
    try {
      console.log('[API] Deleting workflow:', wfId);
      await authenticatedDelete(`/api/approval-workflows/${wfId}`);
      loadWorkflows();
    } catch (error) {
      console.error('Error deleting workflow:', error);
    }
  };

  const handleCreateDefaults = async () => {
    try {
      console.log('[API] Creating default workflows...');
      await authenticatedPost('/api/approval-workflows/create-defaults', {});
      loadWorkflows();
    } catch (error) {
      console.error('Error creating defaults:', error);
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor }]}>
        <Stack.Screen options={{ title: 'Approval Workflows', headerShown: true }} />
        <View style={styles.loader}>
          <ActivityIndicator size="large" color={colors.light.primary} />
        </View>
      </SafeAreaView>
    );
  }

  const enabledCount = workflows.filter(w => w.enabled).length;
  const enabledCountText = `${enabledCount}`;
  const workflowsText = enabledCount === 1 ? 'Active Workflow' : 'Active Workflows';

  return (
    <SafeAreaView style={[styles.container, { backgroundColor }]}>
      <Stack.Screen options={{ title: 'Approval Workflows', headerShown: true }} />
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
      >
        <View style={styles.header}>
          <Text style={[styles.title, { color: textColor }]}>Approval Workflows</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Text style={[styles.subtitle, { color: textColor }]}>{enabledCountText}</Text>
            <Text style={[styles.subtitle, { color: textColor, marginLeft: spacing.xs }]}>
              {workflowsText}
            </Text>
          </View>
        </View>

        <TouchableOpacity
          style={[styles.createButton, { backgroundColor: colors.light.primary }]}
          onPress={handleCreateDefaults}
        >
          <IconSymbol
            ios_icon_name="plus.circle.fill"
            android_material_icon_name="add-circle"
            size={24}
            color="#fff"
          />
          <Text style={[styles.createButtonText, { color: '#fff' }]}>
            Create Default Workflows
          </Text>
        </TouchableOpacity>

        <View style={[styles.card, { backgroundColor: cardColor }]}>
          {workflows.length === 0 ? (
            <View style={styles.emptyState}>
              <IconSymbol
                ios_icon_name="doc.text.fill"
                android_material_icon_name="description"
                size={48}
                color={textColor}
              />
              <Text style={[styles.emptyText, { color: textColor }]}>
                No workflows configured. Create default workflows to get started.
              </Text>
            </View>
          ) : (
            workflows.map((workflow) => {
              const nameText = workflow.workflow_name;
              const typeText = workflow.applies_to.replace(/([A-Z])/g, ' $1').trim();

              return (
                <View
                  key={workflow.wf_id}
                  style={[styles.workflowItem, { backgroundColor: isDark ? '#1f2937' : '#f3f4f6' }]}
                >
                  <View style={styles.workflowHeader}>
                    <Text style={[styles.workflowName, { color: textColor }]}>{nameText}</Text>
                    <Switch
                      value={workflow.enabled}
                      onValueChange={(value) => handleToggleWorkflow(workflow.wf_id, value)}
                      trackColor={{ false: '#767577', true: colors.light.primary }}
                      thumbColor="#fff"
                    />
                  </View>
                  <Text style={[styles.workflowType, { color: textColor }]}>
                    Applies to: {typeText}
                  </Text>

                  <View style={styles.stepsContainer}>
                    {workflow.steps_json.map((step, index) => {
                      const stepNumber = `${index + 1}`;
                      const stepText = `${step.role} - ${step.action_required} (${step.timeout_hours}h)`;

                      return (
                        <View key={index} style={styles.stepItem}>
                          <View style={styles.stepNumber}>
                            <Text style={styles.stepNumberText}>{stepNumber}</Text>
                          </View>
                          <Text style={[styles.stepText, { color: textColor }]}>{stepText}</Text>
                        </View>
                      );
                    })}
                  </View>

                  <TouchableOpacity
                    style={[styles.button, { backgroundColor: '#ef4444', marginTop: spacing.md }]}
                    onPress={() => handleDeleteWorkflow(workflow.wf_id)}
                  >
                    <Text style={[styles.buttonText, { color: '#fff' }]}>Delete</Text>
                  </TouchableOpacity>
                </View>
              );
            })
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
