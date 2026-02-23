
import React, { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { authenticatedGet, authenticatedPost, authenticatedPut, authenticatedDelete } from '@/utils/api';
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
} from 'react-native';
import { useLanguage } from '@/contexts/LanguageContext';
import { IconSymbol } from '@/components/IconSymbol';
import { SafeAreaView } from 'react-native-safe-area-context';

interface POSConnection {
  pos_id: string;
  branch_id: string;
  provider_name: string;
  mode: string;
  sync_status: string;
  last_sync: string | null;
}

interface POSError {
  error_id: string;
  error_type: string;
  error_message: string;
  occurred_at: string;
  resolved: boolean;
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
  connectionItem: {
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  connectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  providerName: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
  },
  statusBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.sm,
  },
  statusText: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.medium,
  },
  connectionDetails: {
    fontSize: typography.sizes.sm,
    marginBottom: spacing.xs,
  },
  connectionActions: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.sm,
    borderRadius: borderRadius.md,
    gap: spacing.xs,
  },
  actionButtonText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
  },
  errorItem: {
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
    borderLeftWidth: 4,
  },
  errorType: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
    marginBottom: spacing.xs,
  },
  errorMessage: {
    fontSize: typography.sizes.sm,
    marginBottom: spacing.xs,
  },
  errorTime: {
    fontSize: typography.sizes.xs,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.md,
    borderRadius: borderRadius.md,
    gap: spacing.xs,
  },
  addButtonText: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
  },
  emptyState: {
    padding: spacing.xl,
    alignItems: 'center',
  },
  emptyStateText: {
    fontSize: typography.sizes.md,
    textAlign: 'center',
    marginTop: spacing.md,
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
    marginBottom: spacing.lg,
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
    gap: spacing.sm,
    marginTop: spacing.md,
  },
});

export default function POSConnectorScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const { t } = useLanguage();
  const { user } = useAuth();

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [connections, setConnections] = useState<POSConnection[]>([]);
  const [errors, setErrors] = useState<POSError[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newConnection, setNewConnection] = useState({
    provider_name: '',
    mode: 'API',
    branch_id: '',
  });

  useEffect(() => {
    loadPOSData();
  }, []);

  const loadPOSData = async () => {
    try {
      setLoading(true);
      console.log('Loading POS Connector data...');

      // Fetch POS connections
      console.log('[API] Requesting /api/pos/connections');
      try {
        const connectionsData = await authenticatedGet<POSConnection[]>('/api/pos/connections');
        setConnections(connectionsData || []);
      } catch (err) {
        console.warn('[API] POS connections not available:', err);
        setConnections([]);
      }

      // Fetch POS errors
      console.log('[API] Requesting /api/pos/errors?resolved=false');
      try {
        const errorsData = await authenticatedGet<POSError[]>('/api/pos/errors?resolved=false');
        setErrors(errorsData || []);
      } catch (err) {
        console.warn('[API] POS errors not available:', err);
        setErrors([]);
      }

    } catch (error) {
      console.error('Error loading POS data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadPOSData();
    setRefreshing(false);
  };

  const handleSync = async (posId: string, preview: boolean = false) => {
    try {
      console.log('[API] Requesting POST /api/pos/sync/' + posId);
      await authenticatedPost(`/api/pos/sync/${posId}`, { preview });
      console.log('POS sync triggered:', posId, 'Preview:', preview);
      await loadPOSData();
    } catch (error) {
      console.error('Error syncing POS:', error);
    }
  };

  const handleAddConnection = async () => {
    try {
      console.log('[API] Requesting POST /api/pos/connections');
      await authenticatedPost('/api/pos/connections', newConnection);
      console.log('POS connection added:', newConnection.provider_name);
      setShowAddModal(false);
      setNewConnection({ provider_name: '', mode: 'API', branch_id: '' });
      await loadPOSData();
    } catch (error) {
      console.error('Error adding POS connection:', error);
    }
  };

  const handleDeleteConnection = async (posId: string) => {
    try {
      console.log('[API] Requesting DELETE /api/pos/connections/' + posId);
      await authenticatedDelete(`/api/pos/connections/${posId}`);
      console.log('POS connection deleted:', posId);
      await loadPOSData();
    } catch (error) {
      console.error('Error deleting POS connection:', error);
    }
  };

  const handleResolveError = async (errorId: string) => {
    try {
      console.log('[API] Requesting PUT /api/pos/errors/' + errorId + '/resolve');
      await authenticatedPut(`/api/pos/errors/${errorId}/resolve`, {});
      console.log('POS error resolved:', errorId);
      await loadPOSData();
    } catch (error) {
      console.error('Error resolving POS error:', error);
    }
  };

  const getStatusColor = (status: string) => {
    const statusColors = {
      'Active': colors.success,
      'Inactive': colors.light.textSecondary,
      'Error': colors.error,
    };
    return statusColors[status as keyof typeof statusColors] || colors.light.textSecondary;
  };

  const renderConnectionsCard = () => {
    return (
      <View style={[styles.card, { backgroundColor: isDark ? colors.dark.card : colors.light.card }]}>
        <View style={styles.cardHeader}>
          <Text style={[styles.cardTitle, { color: isDark ? colors.dark.text : colors.light.text }]}>
            POS Connections
          </Text>
          <TouchableOpacity onPress={() => setShowAddModal(true)}>
            <IconSymbol
              ios_icon_name="plus.circle.fill"
              android_material_icon_name="add-circle"
              size={28}
              color={colors.light.primary}
            />
          </TouchableOpacity>
        </View>

        {connections.length === 0 ? (
          <View style={styles.emptyState}>
            <IconSymbol
              ios_icon_name="link"
              android_material_icon_name="link"
              size={48}
              color={isDark ? colors.dark.textSecondary : colors.light.textSecondary}
            />
            <Text style={[styles.emptyStateText, { color: isDark ? colors.dark.textSecondary : colors.light.textSecondary }]}>
              No POS connections yet. Add your first connection to start syncing sales data.
            </Text>
          </View>
        ) : (
          connections.map((connection) => {
            const statusColor = getStatusColor(connection.sync_status);
            const lastSyncText = connection.last_sync 
              ? new Date(connection.last_sync).toLocaleString()
              : 'Never';
            
            return (
              <View
                key={connection.pos_id}
                style={[
                  styles.connectionItem,
                  { backgroundColor: isDark ? colors.dark.background : colors.light.background }
                ]}
              >
                <View style={styles.connectionHeader}>
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <IconSymbol
                      ios_icon_name="link"
                      android_material_icon_name="link"
                      size={20}
                      color={colors.light.primary}
                    />
                    <Text style={[styles.providerName, { color: isDark ? colors.dark.text : colors.light.text, marginLeft: spacing.xs }]}>
                      {connection.provider_name}
                    </Text>
                  </View>
                  <View style={[styles.statusBadge, { backgroundColor: statusColor }]}>
                    <Text style={[styles.statusText, { color: '#FFFFFF' }]}>
                      {connection.sync_status}
                    </Text>
                  </View>
                </View>
                <Text style={[styles.connectionDetails, { color: isDark ? colors.dark.textSecondary : colors.light.textSecondary }]}>
                  Mode: {connection.mode}
                </Text>
                <Text style={[styles.connectionDetails, { color: isDark ? colors.dark.textSecondary : colors.light.textSecondary }]}>
                  Last Sync: {lastSyncText}
                </Text>
                <View style={styles.connectionActions}>
                  <TouchableOpacity
                    style={[styles.actionButton, { backgroundColor: colors.light.primary }]}
                    onPress={() => handleSync(connection.pos_id, false)}
                  >
                    <IconSymbol
                      ios_icon_name="arrow.clockwise"
                      android_material_icon_name="sync"
                      size={16}
                      color="#FFFFFF"
                    />
                    <Text style={[styles.actionButtonText, { color: '#FFFFFF' }]}>Sync</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.actionButton, { backgroundColor: colors.light.secondary }]}
                    onPress={() => handleSync(connection.pos_id, true)}
                  >
                    <IconSymbol
                      ios_icon_name="eye"
                      android_material_icon_name="visibility"
                      size={16}
                      color="#FFFFFF"
                    />
                    <Text style={[styles.actionButtonText, { color: '#FFFFFF' }]}>Preview</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.actionButton, { backgroundColor: colors.error }]}
                    onPress={() => handleDeleteConnection(connection.pos_id)}
                  >
                    <IconSymbol
                      ios_icon_name="trash"
                      android_material_icon_name="delete"
                      size={16}
                      color="#FFFFFF"
                    />
                  </TouchableOpacity>
                </View>
              </View>
            );
          })
        )}
      </View>
    );
  };

  const renderErrorsCard = () => {
    const unresolvedErrors = errors.filter(e => !e.resolved);
    
    if (unresolvedErrors.length === 0) return null;

    return (
      <View style={[styles.card, { backgroundColor: isDark ? colors.dark.card : colors.light.card }]}>
        <View style={styles.cardHeader}>
          <Text style={[styles.cardTitle, { color: isDark ? colors.dark.text : colors.light.text }]}>
            Sync Errors
          </Text>
          <View style={[styles.statusBadge, { backgroundColor: colors.error }]}>
            <Text style={[styles.statusText, { color: '#FFFFFF' }]}>
              {unresolvedErrors.length}
            </Text>
          </View>
        </View>

        {unresolvedErrors.map((error) => (
          <View
            key={error.error_id}
            style={[
              styles.errorItem,
              { 
                backgroundColor: isDark ? colors.dark.background : colors.light.background,
                borderLeftColor: colors.error,
              }
            ]}
          >
            <Text style={[styles.errorType, { color: colors.error }]}>
              {error.error_type}
            </Text>
            <Text style={[styles.errorMessage, { color: isDark ? colors.dark.text : colors.light.text }]}>
              {error.error_message}
            </Text>
            <Text style={[styles.errorTime, { color: isDark ? colors.dark.textSecondary : colors.light.textSecondary }]}>
              {new Date(error.occurred_at).toLocaleString()}
            </Text>
            <TouchableOpacity
              style={[styles.actionButton, { backgroundColor: colors.light.primary, marginTop: spacing.sm }]}
              onPress={() => handleResolveError(error.error_id)}
            >
              <Text style={[styles.actionButtonText, { color: '#FFFFFF' }]}>Mark as Resolved</Text>
            </TouchableOpacity>
          </View>
        ))}
      </View>
    );
  };

  const renderAddModal = () => {
    return (
      <Modal
        visible={showAddModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowAddModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: isDark ? colors.dark.card : colors.light.card }]}>
            <Text style={[styles.modalTitle, { color: isDark ? colors.dark.text : colors.light.text }]}>
              Add POS Connection
            </Text>
            
            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: isDark ? colors.dark.background : colors.light.background,
                  borderColor: isDark ? colors.dark.border : colors.light.border,
                  color: isDark ? colors.dark.text : colors.light.text,
                }
              ]}
              placeholder="Provider Name (e.g., Square, Toast)"
              placeholderTextColor={isDark ? colors.dark.textSecondary : colors.light.textSecondary}
              value={newConnection.provider_name}
              onChangeText={(text) => setNewConnection({ ...newConnection, provider_name: text })}
            />
            
            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: isDark ? colors.dark.background : colors.light.background,
                  borderColor: isDark ? colors.dark.border : colors.light.border,
                  color: isDark ? colors.dark.text : colors.light.text,
                }
              ]}
              placeholder="Branch ID"
              placeholderTextColor={isDark ? colors.dark.textSecondary : colors.light.textSecondary}
              value={newConnection.branch_id}
              onChangeText={(text) => setNewConnection({ ...newConnection, branch_id: text })}
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.actionButton, { backgroundColor: isDark ? colors.dark.border : colors.light.border }]}
                onPress={() => setShowAddModal(false)}
              >
                <Text style={[styles.actionButtonText, { color: isDark ? colors.dark.text : colors.light.text }]}>
                  Cancel
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.actionButton, { backgroundColor: colors.light.primary }]}
                onPress={handleAddConnection}
              >
                <Text style={[styles.actionButtonText, { color: '#FFFFFF' }]}>Add Connection</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: isDark ? colors.dark.background : colors.light.background }]}>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator size="large" color={colors.light.primary} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: isDark ? colors.dark.background : colors.light.background }]}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={colors.light.primary} />
        }
      >
        <View style={styles.header}>
          <Text style={[styles.title, { color: isDark ? colors.dark.text : colors.light.text }]}>
            POS Connector
          </Text>
          <Text style={[styles.subtitle, { color: isDark ? colors.dark.textSecondary : colors.light.textSecondary }]}>
            Universal POS integration system
          </Text>
        </View>

        {renderConnectionsCard()}
        {renderErrorsCard()}
      </ScrollView>
      {renderAddModal()}
    </SafeAreaView>
  );
}
