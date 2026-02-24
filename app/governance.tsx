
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
import { authenticatedGet, authenticatedPost, authenticatedPut } from '@/utils/api';

interface GovernanceWatch {
  gw_id: string;
  branch_id: string;
  branch_name: string;
  status: 'Off' | 'On';
  reason: string;
  started_at: string;
  rules_json: {
    force_daily_reports: boolean;
    block_manual_sales: boolean;
    require_admin_approve: boolean;
  };
}

interface ApprovalRequest {
  req_id: string;
  applies_to: string;
  reference_id: string;
  requested_change_json: any;
  reason: string;
  status: string;
  current_step: number;
  submitted_by_name: string;
  submitted_at: string;
}

interface EvidenceRequirement {
  er_id: string;
  process: string;
  evidence_type: string;
  required: boolean;
  min_count: number;
  notes: string;
}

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
  sectionTitle: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
    marginBottom: spacing.sm,
    marginTop: spacing.md,
  },
  watchItem: {
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
    borderWidth: 2,
  },
  watchHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  watchBranch: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
  },
  watchStatus: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.bold,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.sm,
  },
  watchReason: {
    fontSize: typography.sizes.sm,
    opacity: 0.8,
    marginBottom: spacing.xs,
  },
  watchDate: {
    fontSize: typography.sizes.xs,
    opacity: 0.6,
  },
  rulesContainer: {
    marginTop: spacing.sm,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: 'rgba(128, 128, 128, 0.2)',
  },
  ruleItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  ruleText: {
    fontSize: typography.sizes.sm,
    marginLeft: spacing.xs,
  },
  requestItem: {
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  requestHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  requestType: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
  },
  requestStatus: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.bold,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.sm,
  },
  requestReason: {
    fontSize: typography.sizes.sm,
    opacity: 0.8,
    marginBottom: spacing.xs,
  },
  requestSubmitter: {
    fontSize: typography.sizes.xs,
    opacity: 0.6,
  },
  evidenceItem: {
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  evidenceLeft: {
    flex: 1,
  },
  evidenceProcess: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
    marginBottom: spacing.xs,
  },
  evidenceType: {
    fontSize: typography.sizes.sm,
    opacity: 0.8,
  },
  evidenceCount: {
    fontSize: typography.sizes.xs,
    opacity: 0.6,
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

export default function GovernanceScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const { t } = useLanguage();
  const router = useRouter();
  const { user } = useAuth();

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeWatches, setActiveWatches] = useState<GovernanceWatch[]>([]);
  const [pendingRequests, setPendingRequests] = useState<ApprovalRequest[]>([]);
  const [evidenceRequirements, setEvidenceRequirements] = useState<EvidenceRequirement[]>([]);
  const [showActivateModal, setShowActivateModal] = useState(false);
  const [selectedBranchId, setSelectedBranchId] = useState('');
  const [activateReason, setActivateReason] = useState('');
  const [forceDailyReports, setForceDailyReports] = useState(true);
  const [blockManualSales, setBlockManualSales] = useState(true);
  const [requireAdminApprove, setRequireAdminApprove] = useState(true);

  const backgroundColor = isDark ? colors.dark.background : colors.light.background;
  const textColor = isDark ? colors.dark.text : colors.light.text;
  const cardColor = isDark ? colors.dark.card : colors.light.card;

  useEffect(() => {
    loadGovernanceData();
  }, []);

  const loadGovernanceData = async () => {
    try {
      console.log('[API] Loading governance data...');
      const [watchesData, requestsData, evidenceData] = await Promise.all([
        authenticatedGet<GovernanceWatch[]>('/api/governance-watch/active'),
        authenticatedGet<ApprovalRequest[]>('/api/approval-requests/pending'),
        authenticatedGet<EvidenceRequirement[]>('/api/evidence-requirements'),
      ]);
      setActiveWatches(watchesData);
      setPendingRequests(requestsData);
      setEvidenceRequirements(evidenceData);
    } catch (error) {
      console.error('Error loading governance data:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    loadGovernanceData();
  };

  const handleActivateGovernance = async () => {
    try {
      console.log('[API] Activating governance watch for branch:', selectedBranchId);
      const rulesJson = {
        force_daily_reports: forceDailyReports,
        block_manual_sales: blockManualSales,
        require_admin_approve: requireAdminApprove,
      };
      await authenticatedPost(`/api/governance-watch/branch/${selectedBranchId}/activate`, {
        reason: activateReason,
        rules_json: rulesJson,
      });
      setShowActivateModal(false);
      setActivateReason('');
      loadGovernanceData();
    } catch (error) {
      console.error('Error activating governance:', error);
    }
  };

  const handleDeactivateGovernance = async (gwId: string, branchId: string) => {
    try {
      console.log('[API] Deactivating governance watch:', gwId, 'for branch:', branchId);
      await authenticatedPut(`/api/governance-watch/branch/${branchId}/deactivate`, {});
      loadGovernanceData();
    } catch (error) {
      console.error('Error deactivating governance:', error);
    }
  };

  const handleApproveRequest = async (reqId: string) => {
    try {
      console.log('[API] Approving request:', reqId);
      await authenticatedPut(`/api/approval-requests/${reqId}/decide`, { decision: 'Approved' });
      loadGovernanceData();
    } catch (error) {
      console.error('Error approving request:', error);
    }
  };

  const handleRejectRequest = async (reqId: string) => {
    try {
      console.log('[API] Rejecting request:', reqId);
      await authenticatedPut(`/api/approval-requests/${reqId}/decide`, { decision: 'Rejected' });
      loadGovernanceData();
    } catch (error) {
      console.error('Error rejecting request:', error);
    }
  };

  const getStatusColor = (status: string) => {
    const statusColors = {
      On: '#ef4444',
      Off: '#10b981',
      Submitted: '#f59e0b',
      InReview: '#3b82f6',
      Approved: '#10b981',
      Rejected: '#ef4444',
      Expired: '#6b7280',
    };
    return statusColors[status as keyof typeof statusColors] || '#6b7280';
  };

  const renderActiveWatches = () => {
    const activeCount = activeWatches.filter(w => w.status === 'On').length;
    const activeCountText = `${activeCount}`;
    const watchesText = activeCount === 1 ? 'Active Watch' : 'Active Watches';

    return (
      <View style={[styles.card, { backgroundColor: cardColor }]}>
        <View style={styles.cardHeader}>
          <Text style={[styles.cardTitle, { color: textColor }]}>Governance Lock Mode</Text>
          <TouchableOpacity onPress={() => setShowActivateModal(true)}>
            <IconSymbol
              ios_icon_name="plus.circle.fill"
              android_material_icon_name="add-circle"
              size={28}
              color={colors.primary}
            />
          </TouchableOpacity>
        </View>

        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: spacing.md }}>
          <IconSymbol
            ios_icon_name="lock.shield.fill"
            android_material_icon_name="lock"
            size={24}
            color={activeCount > 0 ? '#ef4444' : '#10b981'}
          />
          <Text style={[styles.subtitle, { color: textColor, marginLeft: spacing.sm }]}>
            {activeCountText}
          </Text>
          <Text style={[styles.subtitle, { color: textColor, marginLeft: spacing.xs }]}>
            {watchesText}
          </Text>
        </View>

        {activeWatches.length === 0 ? (
          <View style={styles.emptyState}>
            <IconSymbol
              ios_icon_name="checkmark.shield.fill"
              android_material_icon_name="verified-user"
              size={48}
              color={textColor}
            />
            <Text style={[styles.emptyText, { color: textColor }]}>
              No active governance watches
            </Text>
          </View>
        ) : (
          activeWatches.map((watch) => {
            const statusText = watch.status;
            const branchText = watch.branch_name;
            const reasonText = watch.reason;
            const dateText = new Date(watch.started_at).toLocaleDateString();

            return (
              <View
                key={watch.gw_id}
                style={[
                  styles.watchItem,
                  { backgroundColor: cardColor, borderColor: getStatusColor(watch.status) },
                ]}
              >
                <View style={styles.watchHeader}>
                  <Text style={[styles.watchBranch, { color: textColor }]}>{branchText}</Text>
                  <Text
                    style={[
                      styles.watchStatus,
                      { backgroundColor: getStatusColor(watch.status), color: '#fff' },
                    ]}
                  >
                    {statusText}
                  </Text>
                </View>
                <Text style={[styles.watchReason, { color: textColor }]}>{reasonText}</Text>
                <Text style={[styles.watchDate, { color: textColor }]}>
                  Started: {dateText}
                </Text>

                {watch.rules_json && (
                  <View style={styles.rulesContainer}>
                    {watch.rules_json.force_daily_reports && (
                      <View style={styles.ruleItem}>
                        <IconSymbol
                          ios_icon_name="checkmark.circle.fill"
                          android_material_icon_name="check-circle"
                          size={16}
                          color="#10b981"
                        />
                        <Text style={[styles.ruleText, { color: textColor }]}>
                          Force daily reports
                        </Text>
                      </View>
                    )}
                    {watch.rules_json.block_manual_sales && (
                      <View style={styles.ruleItem}>
                        <IconSymbol
                          ios_icon_name="checkmark.circle.fill"
                          android_material_icon_name="check-circle"
                          size={16}
                          color="#10b981"
                        />
                        <Text style={[styles.ruleText, { color: textColor }]}>
                          Block manual sales edits
                        </Text>
                      </View>
                    )}
                    {watch.rules_json.require_admin_approve && (
                      <View style={styles.ruleItem}>
                        <IconSymbol
                          ios_icon_name="checkmark.circle.fill"
                          android_material_icon_name="check-circle"
                          size={16}
                          color="#10b981"
                        />
                        <Text style={[styles.ruleText, { color: textColor }]}>
                          Require admin approval
                        </Text>
                      </View>
                    )}
                  </View>
                )}

                {watch.status === 'On' && (
                  <TouchableOpacity
                    style={[styles.button, { backgroundColor: '#ef4444', marginTop: spacing.md }]}
                    onPress={() => handleDeactivateGovernance(watch.gw_id, watch.branch_id)}
                  >
                    <Text style={[styles.buttonText, { color: '#fff' }]}>Deactivate</Text>
                  </TouchableOpacity>
                )}
              </View>
            );
          })
        )}
      </View>
    );
  };

  const renderPendingRequests = () => {
    const pendingCount = pendingRequests.filter(r => r.status === 'Submitted').length;
    const pendingCountText = `${pendingCount}`;
    const requestsText = pendingCount === 1 ? 'Pending Request' : 'Pending Requests';

    return (
      <View style={[styles.card, { backgroundColor: cardColor }]}>
        <View style={styles.cardHeader}>
          <Text style={[styles.cardTitle, { color: textColor }]}>Approval Requests</Text>
          <TouchableOpacity onPress={() => router.push('/approval-workflows')}>
            <IconSymbol
              ios_icon_name="gearshape.fill"
              android_material_icon_name="settings"
              size={24}
              color={colors.primary}
            />
          </TouchableOpacity>
        </View>

        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: spacing.md }}>
          <IconSymbol
            ios_icon_name="doc.text.fill"
            android_material_icon_name="description"
            size={24}
            color="#f59e0b"
          />
          <Text style={[styles.subtitle, { color: textColor, marginLeft: spacing.sm }]}>
            {pendingCountText}
          </Text>
          <Text style={[styles.subtitle, { color: textColor, marginLeft: spacing.xs }]}>
            {requestsText}
          </Text>
        </View>

        {pendingRequests.length === 0 ? (
          <View style={styles.emptyState}>
            <IconSymbol
              ios_icon_name="checkmark.circle.fill"
              android_material_icon_name="check-circle"
              size={48}
              color={textColor}
            />
            <Text style={[styles.emptyText, { color: textColor }]}>
              No pending approval requests
            </Text>
          </View>
        ) : (
          pendingRequests.map((request) => {
            const typeText = request.applies_to.replace(/([A-Z])/g, ' $1').trim();
            const statusText = request.status;
            const reasonText = request.reason;
            const submitterText = `Submitted by ${request.submitted_by_name}`;

            return (
              <View
                key={request.req_id}
                style={[styles.requestItem, { backgroundColor: isDark ? '#1f2937' : '#f3f4f6' }]}
              >
                <View style={styles.requestHeader}>
                  <Text style={[styles.requestType, { color: textColor }]}>{typeText}</Text>
                  <Text
                    style={[
                      styles.requestStatus,
                      { backgroundColor: getStatusColor(request.status), color: '#fff' },
                    ]}
                  >
                    {statusText}
                  </Text>
                </View>
                <Text style={[styles.requestReason, { color: textColor }]}>{reasonText}</Text>
                <Text style={[styles.requestSubmitter, { color: textColor }]}>
                  {submitterText}
                </Text>

                {request.status === 'Submitted' && (
                  <View style={styles.actionButtons}>
                    <TouchableOpacity
                      style={[styles.button, { backgroundColor: '#10b981' }]}
                      onPress={() => handleApproveRequest(request.req_id)}
                    >
                      <Text style={[styles.buttonText, { color: '#fff' }]}>Approve</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.button, { backgroundColor: '#ef4444' }]}
                      onPress={() => handleRejectRequest(request.req_id)}
                    >
                      <Text style={[styles.buttonText, { color: '#fff' }]}>Reject</Text>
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

  const renderEvidenceRequirements = () => {
    const requiredCount = evidenceRequirements.filter(e => e.required).length;
    const requiredCountText = `${requiredCount}`;
    const requirementsText = requiredCount === 1 ? 'Required Process' : 'Required Processes';

    return (
      <View style={[styles.card, { backgroundColor: cardColor }]}>
        <View style={styles.cardHeader}>
          <Text style={[styles.cardTitle, { color: textColor }]}>Evidence Requirements</Text>
          <TouchableOpacity onPress={() => router.push('/evidence-requirements')}>
            <IconSymbol
              ios_icon_name="plus.circle.fill"
              android_material_icon_name="add-circle"
              size={28}
              color={colors.primary}
            />
          </TouchableOpacity>
        </View>

        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: spacing.md }}>
          <IconSymbol
            ios_icon_name="camera.fill"
            android_material_icon_name="camera"
            size={24}
            color="#3b82f6"
          />
          <Text style={[styles.subtitle, { color: textColor, marginLeft: spacing.sm }]}>
            {requiredCountText}
          </Text>
          <Text style={[styles.subtitle, { color: textColor, marginLeft: spacing.xs }]}>
            {requirementsText}
          </Text>
        </View>

        {evidenceRequirements.length === 0 ? (
          <View style={styles.emptyState}>
            <IconSymbol
              ios_icon_name="doc.fill"
              android_material_icon_name="description"
              size={48}
              color={textColor}
            />
            <Text style={[styles.emptyText, { color: textColor }]}>
              No evidence requirements configured
            </Text>
          </View>
        ) : (
          evidenceRequirements.map((evidence) => {
            const processText = evidence.process;
            const typeText = evidence.evidence_type;
            const countText = `Min: ${evidence.min_count}`;

            return (
              <View
                key={evidence.er_id}
                style={[styles.evidenceItem, { backgroundColor: isDark ? '#1f2937' : '#f3f4f6' }]}
              >
                <View style={styles.evidenceLeft}>
                  <Text style={[styles.evidenceProcess, { color: textColor }]}>
                    {processText}
                  </Text>
                  <Text style={[styles.evidenceType, { color: textColor }]}>{typeText}</Text>
                  <Text style={[styles.evidenceCount, { color: textColor }]}>{countText}</Text>
                </View>
                <IconSymbol
                  ios_icon_name={evidence.required ? 'checkmark.circle.fill' : 'circle'}
                  android_material_icon_name={
                    evidence.required ? 'check-circle' : 'radio-button-unchecked'
                  }
                  size={24}
                  color={evidence.required ? '#10b981' : textColor}
                />
              </View>
            );
          })
        )}
      </View>
    );
  };

  const renderActivateModal = () => {
    return (
      <Modal
        visible={showActivateModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowActivateModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: cardColor }]}>
            <Text style={[styles.modalTitle, { color: textColor }]}>
              Activate Governance Lock
            </Text>

            <Text style={[styles.switchLabel, { color: textColor, marginBottom: spacing.sm }]}>
              Branch ID:
            </Text>
            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: backgroundColor,
                  color: textColor,
                  borderColor: isDark ? '#374151' : '#d1d5db',
                },
              ]}
              placeholder="Enter branch ID"
              placeholderTextColor={isDark ? '#6b7280' : '#9ca3af'}
              value={selectedBranchId}
              onChangeText={setSelectedBranchId}
            />

            <Text style={[styles.switchLabel, { color: textColor, marginBottom: spacing.sm }]}>
              Reason:
            </Text>
            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: backgroundColor,
                  color: textColor,
                  borderColor: isDark ? '#374151' : '#d1d5db',
                  height: 80,
                  textAlignVertical: 'top',
                },
              ]}
              placeholder="Enter reason for governance lock"
              placeholderTextColor={isDark ? '#6b7280' : '#9ca3af'}
              value={activateReason}
              onChangeText={setActivateReason}
              multiline
            />

            <Text style={[styles.sectionTitle, { color: textColor }]}>Rules:</Text>

            <View style={styles.switchRow}>
              <Text style={[styles.switchLabel, { color: textColor }]}>
                Force Daily Reports
              </Text>
              <Switch
                value={forceDailyReports}
                onValueChange={setForceDailyReports}
                trackColor={{ false: '#767577', true: colors.primary }}
                thumbColor="#fff"
              />
            </View>

            <View style={styles.switchRow}>
              <Text style={[styles.switchLabel, { color: textColor }]}>
                Block Manual Sales Edits
              </Text>
              <Switch
                value={blockManualSales}
                onValueChange={setBlockManualSales}
                trackColor={{ false: '#767577', true: colors.primary }}
                thumbColor="#fff"
              />
            </View>

            <View style={styles.switchRow}>
              <Text style={[styles.switchLabel, { color: textColor }]}>
                Require Admin Approval
              </Text>
              <Switch
                value={requireAdminApprove}
                onValueChange={setRequireAdminApprove}
                trackColor={{ false: '#767577', true: colors.primary }}
                thumbColor="#fff"
              />
            </View>

            <View style={styles.actionButtons}>
              <TouchableOpacity
                style={[styles.button, { backgroundColor: '#6b7280' }]}
                onPress={() => setShowActivateModal(false)}
              >
                <Text style={[styles.buttonText, { color: '#fff' }]}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.button, { backgroundColor: colors.primary }]}
                onPress={handleActivateGovernance}
              >
                <Text style={[styles.buttonText, { color: '#fff' }]}>Activate</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor }]}>
        <Stack.Screen options={{ title: 'Governance', headerShown: true }} />
        <View style={styles.loader}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor }]}>
      <Stack.Screen options={{ title: 'Governance', headerShown: true }} />
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
      >
        <View style={styles.header}>
          <Text style={[styles.title, { color: textColor }]}>Governance Control</Text>
          <Text style={[styles.subtitle, { color: textColor }]}>
            Manage approvals, evidence, and lock mode
          </Text>
          
          <TouchableOpacity
            style={[styles.button, { backgroundColor: colors.primary, marginTop: spacing.md }]}
            onPress={() => router.push('/governance-dashboard')}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
              <IconSymbol
                ios_icon_name="chart.bar.fill"
                android_material_icon_name="bar-chart"
                size={20}
                color="#fff"
              />
              <Text style={[styles.buttonText, { color: '#fff', marginLeft: spacing.sm }]}>
                View Governance Dashboard
              </Text>
            </View>
          </TouchableOpacity>
        </View>

        {renderActiveWatches()}
        {renderPendingRequests()}
        {renderEvidenceRequirements()}
      </ScrollView>

      {renderActivateModal()}
    </SafeAreaView>
  );
}
