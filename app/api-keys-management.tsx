
import React, { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { authenticatedGet, authenticatedPost, authenticatedDelete, authenticatedPut } from '@/utils/api';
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
  Alert,
} from 'react-native';
import { useLanguage } from '@/contexts/LanguageContext';
import { IconSymbol } from '@/components/IconSymbol';
import { Stack } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

interface PublicAPIKey {
  api_key_id: string;
  key_hash: string;
  permissions_json: any;
  rate_limit: number;
  status: string;
  created_at: string;
  last_used_at: string | null;
}

interface APICallLog {
  log_id: string;
  endpoint: string;
  method: string;
  status_code: number;
  response_time_ms: number;
  ip_address: string;
  created_at: string;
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
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.md,
  },
  addButtonText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
    color: '#FFFFFF',
  },
  keyItem: {
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  keyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  keyHash: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
    fontFamily: 'monospace',
  },
  statusBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.sm,
  },
  statusText: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.semibold,
    color: '#FFFFFF',
  },
  keyDetails: {
    fontSize: typography.sizes.sm,
    marginBottom: spacing.xs,
  },
  keyActions: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  actionButton: {
    flex: 1,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.md,
    alignItems: 'center',
  },
  actionButtonText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
  },
  logItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
  },
  logEndpoint: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium,
    flex: 1,
  },
  logMethod: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.semibold,
    paddingHorizontal: spacing.xs,
    paddingVertical: 2,
    borderRadius: borderRadius.sm,
    marginRight: spacing.sm,
  },
  logStatus: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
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
  modalButtons: {
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: spacing.md,
  },
  modalButton: {
    flex: 1,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.md,
    alignItems: 'center',
  },
  modalButtonText: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
  },
  newKeyDisplay: {
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  newKeyText: {
    fontSize: typography.sizes.sm,
    fontFamily: 'monospace',
    marginBottom: spacing.xs,
  },
  warningText: {
    fontSize: typography.sizes.xs,
    marginTop: spacing.sm,
  },
});

export default function APIKeysManagementScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const { t } = useLanguage();
  const { user } = useAuth();

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [apiKeys, setApiKeys] = useState<PublicAPIKey[]>([]);
  const [apiLogs, setApiLogs] = useState<APICallLog[]>([]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showNewKeyModal, setShowNewKeyModal] = useState(false);
  const [newApiKey, setNewApiKey] = useState('');
  const [rateLimit, setRateLimit] = useState('1000');

  useEffect(() => {
    loadAPIKeysData();
  }, []);

  const loadAPIKeysData = async () => {
    try {
      setLoading(true);
      console.log('Loading API keys data...');

      // TODO: Backend Integration - GET /api/public-api-keys
      const keysData = await authenticatedGet<PublicAPIKey[]>('/api/public-api-keys');
      setApiKeys(keysData || []);

      // TODO: Backend Integration - GET /api/public-api-keys/logs
      const logsData = await authenticatedGet<APICallLog[]>('/api/public-api-keys/logs?limit=20');
      setApiLogs(logsData || []);

      console.log('API keys data loaded successfully');
    } catch (error) {
      console.error('Error loading API keys data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadAPIKeysData();
    setRefreshing(false);
  };

  const handleCreateKey = async () => {
    try {
      console.log('Creating new API key...');

      // TODO: Backend Integration - POST /api/public-api-keys
      const response = await authenticatedPost<{ api_key: string }>('/api/public-api-keys', {
        permissions_json: {
          sales: 'read',
          kpi: 'read',
          incidents: 'read',
          governance: 'read',
          branches: 'read',
          ai: 'read',
        },
        rate_limit: parseInt(rateLimit),
      });

      setNewApiKey(response.api_key);
      setShowCreateModal(false);
      setShowNewKeyModal(true);
      await loadAPIKeysData();
    } catch (error) {
      console.error('Error creating API key:', error);
    }
  };

  const handleRevokeKey = async (apiKeyId: string) => {
    try {
      console.log('Revoking API key:', apiKeyId);

      // TODO: Backend Integration - PUT /api/public-api-keys/:apiKeyId/revoke
      await authenticatedPut(`/api/public-api-keys/${apiKeyId}/revoke`, {});
      await loadAPIKeysData();
    } catch (error) {
      console.error('Error revoking API key:', error);
    }
  };

  const handleDeleteKey = async (apiKeyId: string) => {
    try {
      console.log('Deleting API key:', apiKeyId);

      // TODO: Backend Integration - DELETE /api/public-api-keys/:apiKeyId
      await authenticatedDelete(`/api/public-api-keys/${apiKeyId}`);
      await loadAPIKeysData();
    } catch (error) {
      console.error('Error deleting API key:', error);
    }
  };

  const getStatusColor = (status: string) => {
    const statusColors = {
      'Active': colors.success,
      'Inactive': colors.light.textSecondary,
      'Revoked': colors.error,
    };
    return statusColors[status as keyof typeof statusColors] || colors.light.textSecondary;
  };

  const getMethodColor = (method: string) => {
    const methodColors = {
      'GET': colors.light.secondary,
      'POST': colors.success,
      'PUT': colors.warning,
      'DELETE': colors.error,
    };
    return methodColors[method as keyof typeof methodColors] || colors.light.textSecondary;
  };

  const renderAPIKeys = () => {
    return (
      <View style={[styles.card, { backgroundColor: isDark ? colors.dark.card : colors.light.card }]}>
        <View style={styles.cardHeader}>
          <Text style={[styles.cardTitle, { color: isDark ? colors.dark.text : colors.light.text }]}>
            API Keys
          </Text>
          <TouchableOpacity
            style={[styles.addButton, { backgroundColor: colors.light.primary }]}
            onPress={() => setShowCreateModal(true)}
          >
            <IconSymbol
              ios_icon_name="plus"
              android_material_icon_name="add"
              size={20}
              color="#FFFFFF"
            />
            <Text style={styles.addButtonText}>Create Key</Text>
          </TouchableOpacity>
        </View>

        {apiKeys.map((key) => {
          const statusColor = getStatusColor(key.status);

          return (
            <View
              key={key.api_key_id}
              style={[styles.keyItem, { backgroundColor: isDark ? colors.dark.background : colors.light.background }]}
            >
              <View style={styles.keyHeader}>
                <Text style={[styles.keyHash, { color: isDark ? colors.dark.text : colors.light.text }]}>
                  {key.key_hash}
                </Text>
                <View style={[styles.statusBadge, { backgroundColor: statusColor }]}>
                  <Text style={styles.statusText}>{key.status}</Text>
                </View>
              </View>

              <Text style={[styles.keyDetails, { color: isDark ? colors.dark.textSecondary : colors.light.textSecondary }]}>
                Rate Limit: {key.rate_limit} requests/hour
              </Text>

              <Text style={[styles.keyDetails, { color: isDark ? colors.dark.textSecondary : colors.light.textSecondary }]}>
                Created: {new Date(key.created_at).toLocaleDateString()}
              </Text>

              {key.last_used_at && (
                <Text style={[styles.keyDetails, { color: isDark ? colors.dark.textSecondary : colors.light.textSecondary }]}>
                  Last Used: {new Date(key.last_used_at).toLocaleDateString()}
                </Text>
              )}

              <View style={styles.keyActions}>
                {key.status === 'Active' && (
                  <TouchableOpacity
                    style={[styles.actionButton, { backgroundColor: colors.warning }]}
                    onPress={() => handleRevokeKey(key.api_key_id)}
                  >
                    <Text style={[styles.actionButtonText, { color: '#FFFFFF' }]}>
                      Revoke
                    </Text>
                  </TouchableOpacity>
                )}
                <TouchableOpacity
                  style={[styles.actionButton, { backgroundColor: colors.error }]}
                  onPress={() => handleDeleteKey(key.api_key_id)}
                >
                  <Text style={[styles.actionButtonText, { color: '#FFFFFF' }]}>
                    Delete
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          );
        })}
      </View>
    );
  };

  const renderAPILogs = () => {
    return (
      <View style={[styles.card, { backgroundColor: isDark ? colors.dark.card : colors.light.card }]}>
        <View style={styles.cardHeader}>
          <Text style={[styles.cardTitle, { color: isDark ? colors.dark.text : colors.light.text }]}>
            Recent API Calls
          </Text>
          <IconSymbol
            ios_icon_name="list.bullet"
            android_material_icon_name="list"
            size={24}
            color={colors.light.primary}
          />
        </View>

        {apiLogs.map((log) => {
          const methodColor = getMethodColor(log.method);
          const statusColor = log.status_code >= 200 && log.status_code < 300 ? colors.success : colors.error;

          return (
            <View
              key={log.log_id}
              style={[styles.logItem, { borderBottomColor: isDark ? colors.dark.border : colors.light.border }]}
            >
              <View style={{ flex: 1 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: spacing.xs }}>
                  <Text style={[styles.logMethod, { backgroundColor: methodColor, color: '#FFFFFF' }]}>
                    {log.method}
                  </Text>
                  <Text style={[styles.logEndpoint, { color: isDark ? colors.dark.text : colors.light.text }]}>
                    {log.endpoint}
                  </Text>
                </View>
                <Text style={[styles.keyDetails, { color: isDark ? colors.dark.textSecondary : colors.light.textSecondary }]}>
                  {new Date(log.created_at).toLocaleString()} • {log.response_time_ms}ms
                </Text>
              </View>
              <Text style={[styles.logStatus, { color: statusColor }]}>
                {log.status_code}
              </Text>
            </View>
          );
        })}
      </View>
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: isDark ? colors.dark.background : colors.light.background }]}>
        <Stack.Screen options={{ title: 'API Keys Management', headerShown: true }} />
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator size="large" color={colors.light.primary} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: isDark ? colors.dark.background : colors.light.background }]}>
      <Stack.Screen options={{ title: 'API Keys Management', headerShown: true }} />
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={colors.light.primary} />
        }
      >
        <View style={styles.header}>
          <Text style={[styles.title, { color: isDark ? colors.dark.text : colors.light.text }]}>
            Enterprise API Layer
          </Text>
          <Text style={[styles.subtitle, { color: isDark ? colors.dark.textSecondary : colors.light.textSecondary }]}>
            Manage API keys for external integrations
          </Text>
        </View>

        {renderAPIKeys()}
        {renderAPILogs()}
      </ScrollView>

      {/* Create API Key Modal */}
      <Modal visible={showCreateModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: isDark ? colors.dark.card : colors.light.card }]}>
            <Text style={[styles.modalTitle, { color: isDark ? colors.dark.text : colors.light.text }]}>
              Create API Key
            </Text>

            <TextInput
              style={[styles.input, { 
                backgroundColor: isDark ? colors.dark.background : colors.light.background,
                color: isDark ? colors.dark.text : colors.light.text,
                borderColor: isDark ? colors.dark.border : colors.light.border,
              }]}
              placeholder="Rate Limit (requests/hour)"
              placeholderTextColor={isDark ? colors.dark.textSecondary : colors.light.textSecondary}
              value={rateLimit}
              onChangeText={setRateLimit}
              keyboardType="numeric"
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, { backgroundColor: isDark ? colors.dark.border : colors.light.border }]}
                onPress={() => setShowCreateModal(false)}
              >
                <Text style={[styles.modalButtonText, { color: isDark ? colors.dark.text : colors.light.text }]}>
                  Cancel
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, { backgroundColor: colors.light.primary }]}
                onPress={handleCreateKey}
              >
                <Text style={[styles.modalButtonText, { color: '#FFFFFF' }]}>
                  Create
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* New API Key Display Modal */}
      <Modal visible={showNewKeyModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: isDark ? colors.dark.card : colors.light.card }]}>
            <Text style={[styles.modalTitle, { color: isDark ? colors.dark.text : colors.light.text }]}>
              API Key Created
            </Text>

            <View style={[styles.newKeyDisplay, { backgroundColor: isDark ? colors.dark.background : colors.light.primaryLight }]}>
              <Text style={[styles.newKeyText, { color: isDark ? colors.dark.text : colors.light.text }]}>
                {newApiKey}
              </Text>
            </View>

            <Text style={[styles.warningText, { color: colors.error }]}>
              ⚠️ Save this key now! It will not be shown again.
            </Text>

            <TouchableOpacity
              style={[styles.modalButton, { backgroundColor: colors.light.primary, marginTop: spacing.md }]}
              onPress={() => setShowNewKeyModal(false)}
            >
              <Text style={[styles.modalButtonText, { color: '#FFFFFF' }]}>
                I've Saved It
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
