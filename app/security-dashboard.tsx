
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
import { Stack } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

interface IPWhitelist {
  whitelist_id: string;
  ip_address: string;
  description: string | null;
  active: boolean;
  created_by: string;
  created_at: string;
}

interface SecurityEvent {
  event_id: string;
  event_type: string;
  severity: string;
  details_json: any;
  ip_address: string | null;
  device_info: string | null;
  resolved: boolean;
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
  ipItem: {
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  ipHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  ipAddress: {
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
  ipDetails: {
    fontSize: typography.sizes.sm,
    marginBottom: spacing.xs,
  },
  deleteButton: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: borderRadius.md,
    alignSelf: 'flex-start',
    marginTop: spacing.sm,
  },
  deleteButtonText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
    color: '#FFFFFF',
  },
  eventItem: {
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  eventHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  eventType: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
  },
  severityBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.sm,
  },
  severityText: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.semibold,
    color: '#FFFFFF',
  },
  eventDetails: {
    fontSize: typography.sizes.sm,
    marginBottom: spacing.xs,
  },
  resolveButton: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: borderRadius.md,
    alignSelf: 'flex-start',
    marginTop: spacing.sm,
  },
  resolveButtonText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
    color: '#FFFFFF',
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
  filterButtons: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  filterButton: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.md,
    borderWidth: 1,
  },
  filterButtonText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium,
  },
});

export default function SecurityDashboardScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const { t } = useLanguage();
  const { user } = useAuth();

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [ipWhitelist, setIpWhitelist] = useState<IPWhitelist[]>([]);
  const [securityEvents, setSecurityEvents] = useState<SecurityEvent[]>([]);
  const [showAddIPModal, setShowAddIPModal] = useState(false);
  const [filterSeverity, setFilterSeverity] = useState<string>('all');

  const [newIPAddress, setNewIPAddress] = useState('');
  const [newIPDescription, setNewIPDescription] = useState('');

  useEffect(() => {
    loadSecurityData();
  }, [filterSeverity]);

  const loadSecurityData = async () => {
    try {
      setLoading(true);
      console.log('Loading security data...');

      // TODO: Backend Integration - GET /api/security/ip-whitelist
      const ipData = await authenticatedGet<IPWhitelist[]>('/api/security/ip-whitelist');
      setIpWhitelist(ipData || []);

      // TODO: Backend Integration - GET /api/security/events
      const eventsQuery = filterSeverity !== 'all' ? `?severity=${filterSeverity}` : '';
      const eventsData = await authenticatedGet<SecurityEvent[]>(`/api/security/events${eventsQuery}&limit=20`);
      setSecurityEvents(eventsData || []);

      console.log('Security data loaded successfully');
    } catch (error) {
      console.error('Error loading security data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadSecurityData();
    setRefreshing(false);
  };

  const handleAddIP = async () => {
    try {
      console.log('Adding IP to whitelist:', newIPAddress);

      // TODO: Backend Integration - POST /api/security/ip-whitelist
      await authenticatedPost('/api/security/ip-whitelist', {
        ip_address: newIPAddress,
        description: newIPDescription || null,
      });

      setShowAddIPModal(false);
      setNewIPAddress('');
      setNewIPDescription('');
      await loadSecurityData();
    } catch (error) {
      console.error('Error adding IP:', error);
    }
  };

  const handleDeleteIP = async (whitelistId: string) => {
    try {
      console.log('Deleting IP from whitelist:', whitelistId);

      // TODO: Backend Integration - DELETE /api/security/ip-whitelist/:whitelistId
      await authenticatedDelete(`/api/security/ip-whitelist/${whitelistId}`);
      await loadSecurityData();
    } catch (error) {
      console.error('Error deleting IP:', error);
    }
  };

  const handleResolveEvent = async (eventId: string) => {
    try {
      console.log('Resolving security event:', eventId);

      // TODO: Backend Integration - PUT /api/security/events/:eventId/resolve
      await authenticatedPut(`/api/security/events/${eventId}/resolve`, {});
      await loadSecurityData();
    } catch (error) {
      console.error('Error resolving event:', error);
    }
  };

  const getSeverityColor = (severity: string) => {
    const severityColors = {
      'Low': colors.light.textSecondary,
      'Medium': colors.warning,
      'High': colors.error,
      'Critical': '#7F1D1D',
    };
    return severityColors[severity as keyof typeof severityColors] || colors.light.textSecondary;
  };

  const renderIPWhitelist = () => {
    return (
      <View style={[styles.card, { backgroundColor: isDark ? colors.dark.card : colors.light.card }]}>
        <View style={styles.cardHeader}>
          <Text style={[styles.cardTitle, { color: isDark ? colors.dark.text : colors.light.text }]}>
            IP Whitelist
          </Text>
          <TouchableOpacity
            style={[styles.addButton, { backgroundColor: colors.light.primary }]}
            onPress={() => setShowAddIPModal(true)}
          >
            <IconSymbol
              ios_icon_name="plus"
              android_material_icon_name="add"
              size={20}
              color="#FFFFFF"
            />
            <Text style={styles.addButtonText}>Add IP</Text>
          </TouchableOpacity>
        </View>

        {ipWhitelist.map((ip) => (
          <View
            key={ip.whitelist_id}
            style={[styles.ipItem, { backgroundColor: isDark ? colors.dark.background : colors.light.background }]}
          >
            <View style={styles.ipHeader}>
              <Text style={[styles.ipAddress, { color: isDark ? colors.dark.text : colors.light.text }]}>
                {ip.ip_address}
              </Text>
              <View style={[styles.statusBadge, { backgroundColor: ip.active ? colors.success : colors.light.textSecondary }]}>
                <Text style={styles.statusText}>{ip.active ? 'Active' : 'Inactive'}</Text>
              </View>
            </View>

            {ip.description && (
              <Text style={[styles.ipDetails, { color: isDark ? colors.dark.textSecondary : colors.light.textSecondary }]}>
                {ip.description}
              </Text>
            )}

            <Text style={[styles.ipDetails, { color: isDark ? colors.dark.textSecondary : colors.light.textSecondary }]}>
              Added: {new Date(ip.created_at).toLocaleDateString()}
            </Text>

            <TouchableOpacity
              style={[styles.deleteButton, { backgroundColor: colors.error }]}
              onPress={() => handleDeleteIP(ip.whitelist_id)}
            >
              <Text style={styles.deleteButtonText}>Remove</Text>
            </TouchableOpacity>
          </View>
        ))}
      </View>
    );
  };

  const renderSecurityEvents = () => {
    return (
      <View style={[styles.card, { backgroundColor: isDark ? colors.dark.card : colors.light.card }]}>
        <View style={styles.cardHeader}>
          <Text style={[styles.cardTitle, { color: isDark ? colors.dark.text : colors.light.text }]}>
            Security Events
          </Text>
          <IconSymbol
            ios_icon_name="shield.checkered"
            android_material_icon_name="security"
            size={24}
            color={colors.error}
          />
        </View>

        <View style={styles.filterButtons}>
          {['all', 'Low', 'Medium', 'High', 'Critical'].map((severity) => {
            const isActive = filterSeverity === severity;
            return (
              <TouchableOpacity
                key={severity}
                style={[
                  styles.filterButton,
                  {
                    backgroundColor: isActive ? colors.light.primary : 'transparent',
                    borderColor: isActive ? colors.light.primary : (isDark ? colors.dark.border : colors.light.border),
                  }
                ]}
                onPress={() => setFilterSeverity(severity)}
              >
                <Text style={[
                  styles.filterButtonText,
                  { color: isActive ? '#FFFFFF' : (isDark ? colors.dark.text : colors.light.text) }
                ]}>
                  {severity}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {securityEvents.map((event) => {
          const severityColor = getSeverityColor(event.severity);

          return (
            <View
              key={event.event_id}
              style={[
                styles.eventItem,
                { backgroundColor: event.severity === 'Critical' ? (isDark ? '#7F1D1D' : '#FEE2E2') : (isDark ? colors.dark.background : colors.light.background) }
              ]}
            >
              <View style={styles.eventHeader}>
                <Text style={[styles.eventType, { color: isDark ? colors.dark.text : colors.light.text }]}>
                  {event.event_type}
                </Text>
                <View style={[styles.severityBadge, { backgroundColor: severityColor }]}>
                  <Text style={styles.severityText}>{event.severity}</Text>
                </View>
              </View>

              {event.ip_address && (
                <Text style={[styles.eventDetails, { color: isDark ? colors.dark.textSecondary : colors.light.textSecondary }]}>
                  IP: {event.ip_address}
                </Text>
              )}

              {event.device_info && (
                <Text style={[styles.eventDetails, { color: isDark ? colors.dark.textSecondary : colors.light.textSecondary }]}>
                  Device: {event.device_info}
                </Text>
              )}

              <Text style={[styles.eventDetails, { color: isDark ? colors.dark.textSecondary : colors.light.textSecondary }]}>
                {new Date(event.created_at).toLocaleString()}
              </Text>

              {!event.resolved && (
                <TouchableOpacity
                  style={[styles.resolveButton, { backgroundColor: colors.success }]}
                  onPress={() => handleResolveEvent(event.event_id)}
                >
                  <Text style={styles.resolveButtonText}>Resolve</Text>
                </TouchableOpacity>
              )}
            </View>
          );
        })}
      </View>
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: isDark ? colors.dark.background : colors.light.background }]}>
        <Stack.Screen options={{ title: 'Security Dashboard', headerShown: true }} />
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator size="large" color={colors.light.primary} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: isDark ? colors.dark.background : colors.light.background }]}>
      <Stack.Screen options={{ title: 'Security Dashboard', headerShown: true }} />
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={colors.light.primary} />
        }
      >
        <View style={styles.header}>
          <Text style={[styles.title, { color: isDark ? colors.dark.text : colors.light.text }]}>
            Enterprise Security
          </Text>
          <Text style={[styles.subtitle, { color: isDark ? colors.dark.textSecondary : colors.light.textSecondary }]}>
            IP whitelisting, anomaly detection, and security monitoring
          </Text>
        </View>

        {renderIPWhitelist()}
        {renderSecurityEvents()}
      </ScrollView>

      {/* Add IP Modal */}
      <Modal visible={showAddIPModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: isDark ? colors.dark.card : colors.light.card }]}>
            <Text style={[styles.modalTitle, { color: isDark ? colors.dark.text : colors.light.text }]}>
              Add IP to Whitelist
            </Text>

            <TextInput
              style={[styles.input, { 
                backgroundColor: isDark ? colors.dark.background : colors.light.background,
                color: isDark ? colors.dark.text : colors.light.text,
                borderColor: isDark ? colors.dark.border : colors.light.border,
              }]}
              placeholder="IP Address (e.g., 192.168.1.1)"
              placeholderTextColor={isDark ? colors.dark.textSecondary : colors.light.textSecondary}
              value={newIPAddress}
              onChangeText={setNewIPAddress}
            />

            <TextInput
              style={[styles.input, { 
                backgroundColor: isDark ? colors.dark.background : colors.light.background,
                color: isDark ? colors.dark.text : colors.light.text,
                borderColor: isDark ? colors.dark.border : colors.light.border,
              }]}
              placeholder="Description (optional)"
              placeholderTextColor={isDark ? colors.dark.textSecondary : colors.light.textSecondary}
              value={newIPDescription}
              onChangeText={setNewIPDescription}
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, { backgroundColor: isDark ? colors.dark.border : colors.light.border }]}
                onPress={() => setShowAddIPModal(false)}
              >
                <Text style={[styles.modalButtonText, { color: isDark ? colors.dark.text : colors.light.text }]}>
                  Cancel
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, { backgroundColor: colors.light.primary }]}
                onPress={handleAddIP}
              >
                <Text style={[styles.modalButtonText, { color: '#FFFFFF' }]}>
                  Add
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
