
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
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';

interface Alert {
  alert_id: string;
  severity: string;
  title: string;
  message: string;
  status: string;
  reference_type: string;
  branch_id?: string;
  created_at: string;
}

interface AlertStats {
  total: number;
  new: number;
  acked: number;
  resolved: number;
  by_severity: {
    Info: number;
    Warning: number;
    High: number;
    Critical: number;
  };
}

export default function AlertsScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const { t } = useLanguage();
  const router = useRouter();
  const { user } = useAuth();

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [stats, setStats] = useState<AlertStats | null>(null);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterSeverity, setFilterSeverity] = useState<string>('all');

  useEffect(() => {
    loadAlertsData();
  }, [filterStatus, filterSeverity]);

  const loadAlertsData = async () => {
    console.log('Loading alerts data...');
    try {
      setLoading(true);
      // TODO: Backend Integration - GET /api/alerts with query params status and severity
      // TODO: Backend Integration - GET /api/alerts/stats for statistics
      
      // Mock data for now
      const mockAlerts: Alert[] = [
        {
          alert_id: '1',
          severity: 'Critical',
          title: 'Temperature Violation Detected',
          message: 'Refrigerator temperature exceeded safe threshold',
          status: 'New',
          reference_type: 'QC',
          created_at: new Date().toISOString(),
        },
        {
          alert_id: '2',
          severity: 'High',
          title: 'Food Cost Above Target',
          message: 'Food cost percentage exceeded target for 3 consecutive days',
          status: 'New',
          reference_type: 'KPI',
          created_at: new Date(Date.now() - 86400000).toISOString(),
        },
        {
          alert_id: '3',
          severity: 'Warning',
          title: 'Checklist Missing',
          message: 'Closing checklist not submitted for evening shift',
          status: 'Acked',
          reference_type: 'Checklist',
          created_at: new Date(Date.now() - 172800000).toISOString(),
        },
      ];

      const mockStats: AlertStats = {
        total: 15,
        new: 8,
        acked: 4,
        resolved: 3,
        by_severity: {
          Info: 3,
          Warning: 5,
          High: 4,
          Critical: 3,
        },
      };

      setAlerts(mockAlerts);
      setStats(mockStats);
    } catch (error) {
      console.error('Error loading alerts:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadAlertsData();
    setRefreshing(false);
  };

  const handleAcknowledge = async (alertId: string) => {
    console.log('Acknowledging alert:', alertId);
    // TODO: Backend Integration - PUT /api/alerts/:id/acknowledge
    await loadAlertsData();
  };

  const handleResolve = async (alertId: string) => {
    console.log('Resolving alert:', alertId);
    // TODO: Backend Integration - PUT /api/alerts/:id/resolve
    await loadAlertsData();
  };

  const getSeverityColor = (severity: string) => {
    const severityLower = severity.toLowerCase();
    if (severityLower === 'critical') return '#DC2626';
    if (severityLower === 'high') return '#EA580C';
    if (severityLower === 'warning') return '#F59E0B';
    return '#3B82F6';
  };

  const getStatusColor = (status: string) => {
    const statusLower = status.toLowerCase();
    if (statusLower === 'new') return '#EF4444';
    if (statusLower === 'acked') return '#F59E0B';
    return '#10B981';
  };

  const renderStatsCard = () => {
    if (!stats) return null;

    const totalText = `${stats.total}`;
    const newText = `${stats.new}`;
    const ackedText = `${stats.acked}`;
    const resolvedText = `${stats.resolved}`;
    const criticalText = `${stats.by_severity.Critical}`;
    const highText = `${stats.by_severity.High}`;
    const warningText = `${stats.by_severity.Warning}`;
    const infoText = `${stats.by_severity.Info}`;

    return (
      <View style={[styles.card, { backgroundColor: isDark ? colors.cardDark : colors.cardLight }]}>
        <Text style={[styles.cardTitle, { color: isDark ? colors.textDark : colors.textLight }]}>
          Alert Statistics
        </Text>
        
        <View style={styles.statsGrid}>
          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: isDark ? colors.textDark : colors.textLight }]}>
              {totalText}
            </Text>
            <Text style={[styles.statLabel, { color: isDark ? colors.textSecondaryDark : colors.textSecondaryLight }]}>
              Total
            </Text>
          </View>
          
          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: '#EF4444' }]}>
              {newText}
            </Text>
            <Text style={[styles.statLabel, { color: isDark ? colors.textSecondaryDark : colors.textSecondaryLight }]}>
              New
            </Text>
          </View>
          
          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: '#F59E0B' }]}>
              {ackedText}
            </Text>
            <Text style={[styles.statLabel, { color: isDark ? colors.textSecondaryDark : colors.textSecondaryLight }]}>
              Acknowledged
            </Text>
          </View>
          
          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: '#10B981' }]}>
              {resolvedText}
            </Text>
            <Text style={[styles.statLabel, { color: isDark ? colors.textSecondaryDark : colors.textSecondaryLight }]}>
              Resolved
            </Text>
          </View>
        </View>

        <View style={styles.divider} />

        <Text style={[styles.sectionTitle, { color: isDark ? colors.textDark : colors.textLight }]}>
          By Severity
        </Text>
        
        <View style={styles.severityGrid}>
          <View style={styles.severityItem}>
            <View style={[styles.severityBadge, { backgroundColor: '#DC2626' }]}>
              <Text style={styles.severityText}>{criticalText}</Text>
            </View>
            <Text style={[styles.severityLabel, { color: isDark ? colors.textSecondaryDark : colors.textSecondaryLight }]}>
              Critical
            </Text>
          </View>
          
          <View style={styles.severityItem}>
            <View style={[styles.severityBadge, { backgroundColor: '#EA580C' }]}>
              <Text style={styles.severityText}>{highText}</Text>
            </View>
            <Text style={[styles.severityLabel, { color: isDark ? colors.textSecondaryDark : colors.textSecondaryLight }]}>
              High
            </Text>
          </View>
          
          <View style={styles.severityItem}>
            <View style={[styles.severityBadge, { backgroundColor: '#F59E0B' }]}>
              <Text style={styles.severityText}>{warningText}</Text>
            </View>
            <Text style={[styles.severityLabel, { color: isDark ? colors.textSecondaryDark : colors.textSecondaryLight }]}>
              Warning
            </Text>
          </View>
          
          <View style={styles.severityItem}>
            <View style={[styles.severityBadge, { backgroundColor: '#3B82F6' }]}>
              <Text style={styles.severityText}>{infoText}</Text>
            </View>
            <Text style={[styles.severityLabel, { color: isDark ? colors.textSecondaryDark : colors.textSecondaryLight }]}>
              Info
            </Text>
          </View>
        </View>
      </View>
    );
  };

  const renderFilterButtons = () => {
    return (
      <View style={styles.filterContainer}>
        <Text style={[styles.filterTitle, { color: isDark ? colors.textDark : colors.textLight }]}>
          Filter by Status
        </Text>
        <View style={styles.filterButtons}>
          {['all', 'New', 'Acked', 'Resolved'].map((status) => {
            const isActive = filterStatus === status;
            const buttonText = status === 'all' ? 'All' : status;
            return (
              <TouchableOpacity
                key={status}
                style={[
                  styles.filterButton,
                  {
                    backgroundColor: isActive
                      ? colors.primary
                      : isDark
                      ? colors.cardDark
                      : colors.cardLight,
                  },
                ]}
                onPress={() => setFilterStatus(status)}
              >
                <Text
                  style={[
                    styles.filterButtonText,
                    {
                      color: isActive
                        ? '#FFFFFF'
                        : isDark
                        ? colors.textDark
                        : colors.textLight,
                    },
                  ]}
                >
                  {buttonText}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
    );
  };

  const renderAlertsList = () => {
    if (alerts.length === 0) {
      return (
        <View style={[styles.card, { backgroundColor: isDark ? colors.cardDark : colors.cardLight }]}>
          <Text style={[styles.emptyText, { color: isDark ? colors.textSecondaryDark : colors.textSecondaryLight }]}>
            No alerts found
          </Text>
        </View>
      );
    }

    return (
      <View style={[styles.card, { backgroundColor: isDark ? colors.cardDark : colors.cardLight }]}>
        <Text style={[styles.cardTitle, { color: isDark ? colors.textDark : colors.textLight }]}>
          Recent Alerts
        </Text>
        
        {alerts.map((alert) => {
          const severityColor = getSeverityColor(alert.severity);
          const statusColor = getStatusColor(alert.status);
          const dateText = new Date(alert.created_at).toLocaleDateString();
          const timeText = new Date(alert.created_at).toLocaleTimeString();
          
          return (
            <View key={alert.alert_id} style={styles.alertItem}>
              <View style={styles.alertHeader}>
                <View style={[styles.severityIndicator, { backgroundColor: severityColor }]} />
                <View style={styles.alertHeaderContent}>
                  <Text style={[styles.alertTitle, { color: isDark ? colors.textDark : colors.textLight }]}>
                    {alert.title}
                  </Text>
                  <View style={styles.alertMeta}>
                    <View style={[styles.statusBadge, { backgroundColor: statusColor }]}>
                      <Text style={styles.statusText}>{alert.status}</Text>
                    </View>
                    <Text style={[styles.alertType, { color: isDark ? colors.textSecondaryDark : colors.textSecondaryLight }]}>
                      {alert.reference_type}
                    </Text>
                  </View>
                </View>
              </View>
              
              <Text style={[styles.alertMessage, { color: isDark ? colors.textSecondaryDark : colors.textSecondaryLight }]}>
                {alert.message}
              </Text>
              
              <View style={styles.alertFooter}>
                <Text style={[styles.alertDate, { color: isDark ? colors.textSecondaryDark : colors.textSecondaryLight }]}>
                  {dateText}
                </Text>
                <Text style={[styles.alertDate, { color: isDark ? colors.textSecondaryDark : colors.textSecondaryLight }]}>
                  {timeText}
                </Text>
              </View>
              
              {alert.status === 'New' && (
                <View style={styles.alertActions}>
                  <TouchableOpacity
                    style={[styles.actionButton, { backgroundColor: '#F59E0B' }]}
                    onPress={() => handleAcknowledge(alert.alert_id)}
                  >
                    <Text style={styles.actionButtonText}>Acknowledge</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.actionButton, { backgroundColor: '#10B981' }]}
                    onPress={() => handleResolve(alert.alert_id)}
                  >
                    <Text style={styles.actionButtonText}>Resolve</Text>
                  </TouchableOpacity>
                </View>
              )}
              
              {alert.status === 'Acked' && (
                <View style={styles.alertActions}>
                  <TouchableOpacity
                    style={[styles.actionButton, { backgroundColor: '#10B981' }]}
                    onPress={() => handleResolve(alert.alert_id)}
                  >
                    <Text style={styles.actionButtonText}>Resolve</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          );
        })}
      </View>
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: isDark ? colors.backgroundDark : colors.backgroundLight }]}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: isDark ? colors.backgroundDark : colors.backgroundLight }]}>
      <ScrollView
        style={styles.scrollView}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />}
      >
        <View style={styles.header}>
          <Text style={[styles.title, { color: isDark ? colors.textDark : colors.textLight }]}>
            Alerts & Notifications
          </Text>
          <Text style={[styles.subtitle, { color: isDark ? colors.textSecondaryDark : colors.textSecondaryLight }]}>
            Monitor and manage system alerts
          </Text>
        </View>

        {renderStatsCard()}
        {renderFilterButtons()}
        {renderAlertsList()}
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
  cardTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold,
    marginBottom: spacing.md,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: typography.sizes.xxl,
    fontWeight: typography.weights.bold,
    marginBottom: spacing.xs,
  },
  statLabel: {
    fontSize: typography.sizes.sm,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: spacing.md,
  },
  sectionTitle: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
    marginBottom: spacing.md,
  },
  severityGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  severityItem: {
    alignItems: 'center',
  },
  severityBadge: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  severityText: {
    color: '#FFFFFF',
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
  },
  severityLabel: {
    fontSize: typography.sizes.xs,
  },
  filterContainer: {
    marginHorizontal: spacing.md,
    marginBottom: spacing.md,
  },
  filterTitle: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
    marginBottom: spacing.sm,
  },
  filterButtons: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  filterButton: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.md,
  },
  filterButtonText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium,
  },
  alertItem: {
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    paddingVertical: spacing.md,
  },
  alertHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: spacing.sm,
  },
  severityIndicator: {
    width: 4,
    height: '100%',
    borderRadius: 2,
    marginRight: spacing.sm,
  },
  alertHeaderContent: {
    flex: 1,
  },
  alertTitle: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
    marginBottom: spacing.xs,
  },
  alertMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  statusBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: borderRadius.sm,
  },
  statusText: {
    color: '#FFFFFF',
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.medium,
  },
  alertType: {
    fontSize: typography.sizes.xs,
  },
  alertMessage: {
    fontSize: typography.sizes.sm,
    marginBottom: spacing.sm,
    lineHeight: 20,
  },
  alertFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  alertDate: {
    fontSize: typography.sizes.xs,
  },
  alertActions: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  actionButton: {
    flex: 1,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.md,
    alignItems: 'center',
  },
  actionButtonText: {
    color: '#FFFFFF',
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
  },
  emptyText: {
    textAlign: 'center',
    fontSize: typography.sizes.md,
    padding: spacing.xl,
  },
});
