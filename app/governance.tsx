
import { useAuth } from '@/contexts/AuthContext';
import { SafeAreaView } from 'react-native-safe-area-context';
import { IconSymbol } from '@/components/IconSymbol';
import { useLanguage } from '@/contexts/LanguageContext';
import { Stack, useRouter } from 'expo-router';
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
  Modal,
  TextInput,
  Switch,
} from 'react-native';
import { authenticatedGet, authenticatedPost, authenticatedPut } from '@/utils/api';
import React, { useEffect, useState } from 'react';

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
    backgroundColor: colors.light.background,
  },
  scrollContent: {
    padding: spacing.md,
  },
  section: {
    marginBottom: spacing.lg,
  },
  sectionTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold as any,
    color: colors.light.text,
    marginBottom: spacing.md,
  },
  card: {
    backgroundColor: colors.light.card,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  label: {
    fontSize: typography.sizes.sm,
    color: colors.light.textSecondary,
  },
  value: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold as any,
    color: colors.light.text,
  },
  button: {
    backgroundColor: colors.light.primary,
    borderRadius: borderRadius.sm,
    padding: spacing.sm,
    alignItems: 'center',
    marginTop: spacing.sm,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold as any,
  },
  dangerButton: {
    backgroundColor: colors.light.error,
  },
  successButton: {
    backgroundColor: colors.light.success,
  },
  emptyText: {
    fontSize: typography.sizes.md,
    color: colors.light.textSecondary,
    textAlign: 'center',
    marginTop: spacing.lg,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: colors.light.card,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    width: '90%',
    maxWidth: 400,
  },
  modalTitle: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold as any,
    color: colors.light.text,
    marginBottom: spacing.md,
  },
  input: {
    backgroundColor: colors.light.background,
    borderRadius: borderRadius.sm,
    padding: spacing.md,
    marginBottom: spacing.md,
    color: colors.light.text,
    fontSize: typography.sizes.md,
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: spacing.md,
  },
  modalButton: {
    flex: 1,
    padding: spacing.md,
    borderRadius: borderRadius.sm,
    alignItems: 'center',
    marginHorizontal: spacing.xs,
  },
  cancelButton: {
    backgroundColor: colors.light.textSecondary,
  },
});

export default function GovernanceScreen() {
  const { t } = useLanguage();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const { user } = useAuth();
  const colorScheme = useColorScheme();
  const router = useRouter();

  const [activeWatches, setActiveWatches] = useState<GovernanceWatch[]>([]);
  const [pendingRequests, setPendingRequests] = useState<ApprovalRequest[]>([]);
  const [evidenceRequirements, setEvidenceRequirements] = useState<EvidenceRequirement[]>([]);

  const [showActivateModal, setShowActivateModal] = useState(false);
  const [newWatch, setNewWatch] = useState({
    branch_id: '',
    reason: '',
    force_daily_reports: true,
    block_manual_sales: true,
    require_admin_approve: true,
  });

  useEffect(() => {
    loadGovernanceData();
  }, []);

  const loadGovernanceData = async () => {
    if (!user?.id) {
      console.log('No user ID, skipping governance data load');
      setLoading(false);
      return;
    }

    try {
      console.log('Loading governance data...');
      setLoading(true);

      const [watchesRes, requestsRes, evidenceRes] = await Promise.all([
        authenticatedGet('/api/governance/watches').catch((e) => {
          console.warn('[API] Governance watches not available:', e);
          return { data: [] };
        }),
        authenticatedGet('/api/approval-workflows/requests?status=Pending').catch((e) => {
          console.warn('[API] Approval requests not available:', e);
          return { data: [] };
        }),
        authenticatedGet('/api/evidence-requirements').catch((e) => {
          console.warn('[API] Evidence requirements not available:', e);
          return { data: [] };
        }),
      ]);

      setActiveWatches(watchesRes.data || []);
      setPendingRequests(requestsRes.data || []);
      setEvidenceRequirements(evidenceRes.data || []);

      console.log('Governance data loaded successfully');
    } catch (error) {
      console.error('Error loading governance data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadGovernanceData();
    setRefreshing(false);
  };

  const handleActivateGovernance = async () => {
    if (!newWatch.branch_id || !newWatch.reason) {
      console.warn('Branch ID and reason are required');
      return;
    }

    try {
      console.log('Activating governance watch:', newWatch);
      await authenticatedPost('/api/governance/activate', {
        branch_id: newWatch.branch_id,
        reason: newWatch.reason,
        rules_json: {
          force_daily_reports: newWatch.force_daily_reports,
          block_manual_sales: newWatch.block_manual_sales,
          require_admin_approve: newWatch.require_admin_approve,
        },
      });

      setShowActivateModal(false);
      setNewWatch({
        branch_id: '',
        reason: '',
        force_daily_reports: true,
        block_manual_sales: true,
        require_admin_approve: true,
      });
      await loadGovernanceData();
      console.log('Governance watch activated successfully');
    } catch (error) {
      console.error('Error activating governance watch:', error);
    }
  };

  const handleDeactivateGovernance = async (gwId: string, branchId: string) => {
    try {
      console.log('Deactivating governance watch:', gwId);
      await authenticatedPut(`/api/governance/deactivate/${gwId}`, {
        branch_id: branchId,
      });
      await loadGovernanceData();
      console.log('Governance watch deactivated successfully');
    } catch (error) {
      console.error('Error deactivating governance watch:', error);
    }
  };

  const handleApproveRequest = async (reqId: string) => {
    try {
      console.log('Approving request:', reqId);
      await authenticatedPut(`/api/approval-workflows/requests/${reqId}/approve`, {});
      await loadGovernanceData();
      console.log('Request approved successfully');
    } catch (error) {
      console.error('Error approving request:', error);
    }
  };

  const handleRejectRequest = async (reqId: string) => {
    try {
      console.log('Rejecting request:', reqId);
      await authenticatedPut(`/api/approval-workflows/requests/${reqId}/reject`, {});
      await loadGovernanceData();
      console.log('Request rejected successfully');
    } catch (error) {
      console.error('Error rejecting request:', error);
    }
  };

  const getStatusColor = (status: string) => {
    const statusLower = status.toLowerCase();
    if (statusLower === 'on' || statusLower === 'active') return colors.light.success;
    if (statusLower === 'off' || statusLower === 'inactive') return colors.light.textSecondary;
    if (statusLower === 'pending') return colors.light.warning;
    return colors.light.text;
  };

  const renderActiveWatches = () => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Active Governance Watches</Text>
      {activeWatches.length === 0 ? (
        <Text style={styles.emptyText}>No active governance watches</Text>
      ) : (
        activeWatches.map((watch) => (
          <View key={watch.gw_id} style={styles.card}>
            <View style={styles.row}>
              <Text style={styles.label}>Branch:</Text>
              <Text style={styles.value}>{watch.branch_name}</Text>
            </View>
            <View style={styles.row}>
              <Text style={styles.label}>Status:</Text>
              <Text style={[styles.value, { color: getStatusColor(watch.status) }]}>
                {watch.status}
              </Text>
            </View>
            <View style={styles.row}>
              <Text style={styles.label}>Reason:</Text>
              <Text style={styles.value}>{watch.reason}</Text>
            </View>
            <View style={styles.row}>
              <Text style={styles.label}>Started:</Text>
              <Text style={styles.value}>
                {new Date(watch.started_at).toLocaleDateString()}
              </Text>
            </View>
            <TouchableOpacity
              style={[styles.button, styles.dangerButton]}
              onPress={() => handleDeactivateGovernance(watch.gw_id, watch.branch_id)}
            >
              <Text style={styles.buttonText}>Deactivate</Text>
            </TouchableOpacity>
          </View>
        ))
      )}
      <TouchableOpacity
        style={styles.button}
        onPress={() => setShowActivateModal(true)}
      >
        <Text style={styles.buttonText}>+ Activate Governance Watch</Text>
      </TouchableOpacity>
    </View>
  );

  const renderPendingRequests = () => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Pending Approval Requests</Text>
      {pendingRequests.length === 0 ? (
        <Text style={styles.emptyText}>No pending approval requests</Text>
      ) : (
        pendingRequests.map((request) => (
          <View key={request.req_id} style={styles.card}>
            <View style={styles.row}>
              <Text style={styles.label}>Type:</Text>
              <Text style={styles.value}>{request.applies_to}</Text>
            </View>
            <View style={styles.row}>
              <Text style={styles.label}>Submitted By:</Text>
              <Text style={styles.value}>{request.submitted_by_name}</Text>
            </View>
            <View style={styles.row}>
              <Text style={styles.label}>Reason:</Text>
              <Text style={styles.value}>{request.reason}</Text>
            </View>
            <View style={styles.row}>
              <Text style={styles.label}>Step:</Text>
              <Text style={styles.value}>{request.current_step}</Text>
            </View>
            <View style={{ flexDirection: 'row', marginTop: spacing.sm }}>
              <TouchableOpacity
                style={[styles.button, styles.successButton, { flex: 1, marginRight: spacing.xs }]}
                onPress={() => handleApproveRequest(request.req_id)}
              >
                <Text style={styles.buttonText}>Approve</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.button, styles.dangerButton, { flex: 1, marginLeft: spacing.xs }]}
                onPress={() => handleRejectRequest(request.req_id)}
              >
                <Text style={styles.buttonText}>Reject</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))
      )}
    </View>
  );

  const renderEvidenceRequirements = () => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Evidence Requirements</Text>
      {evidenceRequirements.length === 0 ? (
        <Text style={styles.emptyText}>No evidence requirements configured</Text>
      ) : (
        evidenceRequirements.map((req) => (
          <View key={req.er_id} style={styles.card}>
            <View style={styles.row}>
              <Text style={styles.label}>Process:</Text>
              <Text style={styles.value}>{req.process}</Text>
            </View>
            <View style={styles.row}>
              <Text style={styles.label}>Evidence Type:</Text>
              <Text style={styles.value}>{req.evidence_type}</Text>
            </View>
            <View style={styles.row}>
              <Text style={styles.label}>Required:</Text>
              <Text style={[styles.value, { color: req.required ? colors.light.success : colors.light.textSecondary }]}>
                {req.required ? 'Yes' : 'No'}
              </Text>
            </View>
            <View style={styles.row}>
              <Text style={styles.label}>Min Count:</Text>
              <Text style={styles.value}>{req.min_count}</Text>
            </View>
            {req.notes && (
              <View style={styles.row}>
                <Text style={styles.label}>Notes:</Text>
                <Text style={styles.value}>{req.notes}</Text>
              </View>
            )}
          </View>
        ))
      )}
    </View>
  );

  const renderActivateModal = () => (
    <Modal
      visible={showActivateModal}
      transparent
      animationType="fade"
      onRequestClose={() => setShowActivateModal(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>Activate Governance Watch</Text>
          
          <TextInput
            style={styles.input}
            placeholder="Branch ID"
            placeholderTextColor={colors.light.textSecondary}
            value={newWatch.branch_id}
            onChangeText={(text) => setNewWatch({ ...newWatch, branch_id: text })}
          />
          
          <TextInput
            style={[styles.input, { height: 80 }]}
            placeholder="Reason for activation"
            placeholderTextColor={colors.light.textSecondary}
            value={newWatch.reason}
            onChangeText={(text) => setNewWatch({ ...newWatch, reason: text })}
            multiline
          />

          <View style={styles.switchRow}>
            <Text style={styles.label}>Force Daily Reports</Text>
            <Switch
              value={newWatch.force_daily_reports}
              onValueChange={(value) => setNewWatch({ ...newWatch, force_daily_reports: value })}
            />
          </View>

          <View style={styles.switchRow}>
            <Text style={styles.label}>Block Manual Sales</Text>
            <Switch
              value={newWatch.block_manual_sales}
              onValueChange={(value) => setNewWatch({ ...newWatch, block_manual_sales: value })}
            />
          </View>

          <View style={styles.switchRow}>
            <Text style={styles.label}>Require Admin Approval</Text>
            <Switch
              value={newWatch.require_admin_approve}
              onValueChange={(value) => setNewWatch({ ...newWatch, require_admin_approve: value })}
            />
          </View>

          <View style={styles.modalButtons}>
            <TouchableOpacity
              style={[styles.modalButton, styles.cancelButton]}
              onPress={() => setShowActivateModal(false)}
            >
              <Text style={styles.buttonText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.modalButton, styles.button]}
              onPress={handleActivateGovernance}
            >
              <Text style={styles.buttonText}>Activate</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <Stack.Screen options={{ title: 'Governance Control', headerShown: true }} />
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator size="large" color={colors.light.primary} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <Stack.Screen options={{ title: 'Governance Control', headerShown: true }} />
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
      >
        {renderActiveWatches()}
        {renderPendingRequests()}
        {renderEvidenceRequirements()}
      </ScrollView>
      {renderActivateModal()}
    </SafeAreaView>
  );
}
