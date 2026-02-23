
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
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { colors, spacing, borderRadius, typography } from '@/styles/commonStyles';
import { IconSymbol } from '@/components/IconSymbol';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';

interface Operation {
  id: string;
  date: string;
  shift: string;
  opening_checklist: ChecklistItem[];
  midshift_checklist: ChecklistItem[];
  closing_checklist: ChecklistItem[];
  manager_note: string;
  submitted_at: string;
}

interface ChecklistItem {
  item_name: string;
  status: string;
  note?: string;
  photo_url?: string;
}

interface Alert {
  id: string;
  alert_type: string;
  shift: string;
  date: string;
  resolved: boolean;
}

export default function OperationsScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const router = useRouter();
  const { user } = useAuth();
  const { t } = useLanguage();

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [operations, setOperations] = useState<Operation[]>([]);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [todayOperation, setTodayOperation] = useState<Operation | null>(null);

  useEffect(() => {
    loadOperationsData();
  }, []);

  const loadOperationsData = async () => {
    console.log('Loading operations data...');
    try {
      setLoading(true);
      // TODO: Backend Integration - GET /api/operations with query params for today's date
      // TODO: Backend Integration - GET /api/operations/alerts for pending alerts
      
      // Mock data for now
      const mockOperations: Operation[] = [
        {
          id: '1',
          date: new Date().toISOString(),
          shift: 'AM',
          opening_checklist: [
            { item_name: 'Check equipment', status: 'Done', note: 'All good' },
            { item_name: 'Verify inventory', status: 'Done' },
          ],
          midshift_checklist: [],
          closing_checklist: [],
          manager_note: 'Smooth opening',
          submitted_at: new Date().toISOString(),
        },
      ];

      const mockAlerts: Alert[] = [
        {
          id: '1',
          alert_type: 'CHECKLIST_NOT_SUBMITTED',
          shift: 'PM',
          date: new Date(Date.now() - 86400000).toISOString(),
          resolved: false,
        },
      ];

      setOperations(mockOperations);
      setAlerts(mockAlerts);
      setTodayOperation(mockOperations[0] || null);
    } catch (error) {
      console.error('Error loading operations:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadOperationsData();
    setRefreshing(false);
  };

  const getChecklistProgress = (operation: Operation) => {
    const allItems = [
      ...operation.opening_checklist,
      ...operation.midshift_checklist,
      ...operation.closing_checklist,
    ];
    const completed = allItems.filter(item => item.status === 'Done').length;
    const total = allItems.length;
    return { completed, total, percentage: total > 0 ? (completed / total) * 100 : 0 };
  };

  const renderChecklistCard = () => {
    if (!todayOperation) {
      return (
        <View style={[styles.card, { backgroundColor: isDark ? colors.dark.card : colors.light.card }]}>
          <Text style={[styles.cardTitle, { color: isDark ? colors.dark.text : colors.light.text }]}>
            {t('today_checklist') || 'Today\'s Checklist'}
          </Text>
          <Text style={[styles.emptyText, { color: isDark ? colors.dark.textSecondary : colors.light.textSecondary }]}>
            {t('no_checklist_submitted') || 'No checklist submitted yet'}
          </Text>
          <TouchableOpacity
            style={[styles.button, { backgroundColor: colors.light.primary }]}
            onPress={() => router.push('/operations/create')}
          >
            <IconSymbol
              ios_icon_name="plus"
              android_material_icon_name="add"
              size={20}
              color="#fff"
            />
            <Text style={styles.buttonText}>
              {t('create_checklist') || 'Create Checklist'}
            </Text>
          </TouchableOpacity>
        </View>
      );
    }

    const progress = getChecklistProgress(todayOperation);
    const progressPercentage = progress.percentage;
    const completedCount = progress.completed;
    const totalCount = progress.total;

    return (
      <View style={[styles.card, { backgroundColor: isDark ? colors.dark.card : colors.light.card }]}>
        <View style={styles.cardHeader}>
          <Text style={[styles.cardTitle, { color: isDark ? colors.dark.text : colors.light.text }]}>
            {t('today_checklist') || 'Today\'s Checklist'}
          </Text>
          <View style={[styles.badge, { backgroundColor: colors.light.accent }]}>
            <Text style={styles.badgeText}>{todayOperation.shift}</Text>
          </View>
        </View>

        <View style={styles.progressContainer}>
          <View style={styles.progressBar}>
            <View
              style={[
                styles.progressFill,
                {
                  width: `${progressPercentage}%`,
                  backgroundColor: progressPercentage === 100 ? colors.light.success : colors.light.primary,
                },
              ]}
            />
          </View>
          <Text style={[styles.progressText, { color: isDark ? colors.dark.textSecondary : colors.light.textSecondary }]}>
            {completedCount}
          </Text>
          <Text style={[styles.progressText, { color: isDark ? colors.dark.textSecondary : colors.light.textSecondary }]}>
            /
          </Text>
          <Text style={[styles.progressText, { color: isDark ? colors.dark.textSecondary : colors.light.textSecondary }]}>
            {totalCount}
          </Text>
          <Text style={[styles.progressText, { color: isDark ? colors.dark.textSecondary : colors.light.textSecondary }]}>
            {t('completed') || 'completed'}
          </Text>
        </View>

        <TouchableOpacity
          style={styles.viewButton}
          onPress={() => router.push(`/operations/${todayOperation.id}`)}
        >
          <Text style={[styles.viewButtonText, { color: colors.light.primary }]}>
            {t('view_details') || 'View Details'}
          </Text>
          <IconSymbol
            ios_icon_name="chevron.right"
            android_material_icon_name="chevron-right"
            size={16}
            color={colors.light.primary}
          />
        </TouchableOpacity>
      </View>
    );
  };

  const renderAlertsCard = () => {
    const pendingAlerts = alerts.filter(a => !a.resolved);
    const pendingCount = pendingAlerts.length;

    return (
      <View style={[styles.card, { backgroundColor: isDark ? colors.dark.card : colors.light.card }]}>
        <View style={styles.cardHeader}>
          <Text style={[styles.cardTitle, { color: isDark ? colors.dark.text : colors.light.text }]}>
            {t('alerts') || 'Alerts'}
          </Text>
          {pendingCount > 0 && (
            <View style={[styles.badge, { backgroundColor: colors.light.error }]}>
              <Text style={styles.badgeText}>{pendingCount}</Text>
            </View>
          )}
        </View>

        {pendingCount === 0 ? (
          <Text style={[styles.emptyText, { color: isDark ? colors.dark.textSecondary : colors.light.textSecondary }]}>
            {t('no_pending_alerts') || 'No pending alerts'}
          </Text>
        ) : (
          pendingAlerts.slice(0, 3).map((alert) => {
            const alertDate = new Date(alert.date).toLocaleDateString();
            return (
              <View key={alert.id} style={styles.alertItem}>
                <IconSymbol
                  ios_icon_name="exclamationmark.triangle"
                  android_material_icon_name="warning"
                  size={20}
                  color={colors.light.error}
                />
                <View style={styles.alertContent}>
                  <Text style={[styles.alertText, { color: isDark ? colors.dark.text : colors.light.text }]}>
                    {t('checklist_not_submitted') || 'Checklist not submitted'}
                  </Text>
                  <Text style={[styles.alertSubtext, { color: isDark ? colors.dark.textSecondary : colors.light.textSecondary }]}>
                    {alert.shift}
                  </Text>
                  <Text style={[styles.alertSubtext, { color: isDark ? colors.dark.textSecondary : colors.light.textSecondary }]}>
                    -
                  </Text>
                  <Text style={[styles.alertSubtext, { color: isDark ? colors.dark.textSecondary : colors.light.textSecondary }]}>
                    {alertDate}
                  </Text>
                </View>
              </View>
            );
          })
        )}

        {pendingCount > 3 && (
          <TouchableOpacity style={styles.viewButton}>
            <Text style={[styles.viewButtonText, { color: colors.light.primary }]}>
              {t('view_all_alerts') || 'View All Alerts'}
            </Text>
            <IconSymbol
              ios_icon_name="chevron.right"
              android_material_icon_name="chevron-right"
              size={16}
              color={colors.light.primary}
            />
          </TouchableOpacity>
        )}
      </View>
    );
  };

  const renderQuickActions = () => {
    return (
      <View style={styles.quickActions}>
        <Text style={[styles.sectionTitle, { color: isDark ? colors.dark.text : colors.light.text }]}>
          {t('quick_actions') || 'Quick Actions'}
        </Text>
        <View style={styles.actionsGrid}>
          <TouchableOpacity
            style={[styles.actionCard, { backgroundColor: isDark ? colors.dark.card : colors.light.card }]}
            onPress={() => router.push('/operations/create')}
          >
            <IconSymbol
              ios_icon_name="plus.circle"
              android_material_icon_name="add-circle"
              size={32}
              color={colors.light.primary}
            />
            <Text style={[styles.actionText, { color: isDark ? colors.dark.text : colors.light.text }]}>
              {t('new_checklist') || 'New Checklist'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionCard, { backgroundColor: isDark ? colors.dark.card : colors.light.card }]}
            onPress={() => router.push('/operations/history')}
          >
            <IconSymbol
              ios_icon_name="clock"
              android_material_icon_name="history"
              size={32}
              color={colors.light.secondary}
            />
            <Text style={[styles.actionText, { color: isDark ? colors.dark.text : colors.light.text }]}>
              {t('history') || 'History'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: isDark ? colors.dark.background : colors.light.background }]}>
        <ActivityIndicator size="large" color={colors.light.primary} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: isDark ? colors.dark.background : colors.light.background }]}>
      <ScrollView
        style={styles.scrollView}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />}
      >
        <View style={styles.header}>
          <Text style={[styles.title, { color: isDark ? colors.dark.text : colors.light.text }]}>
            {t('operations') || 'Operations'}
          </Text>
        </View>

        {renderChecklistCard()}
        {renderAlertsCard()}
        {renderQuickActions()}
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
  header: {
    padding: spacing.lg,
    paddingBottom: spacing.md,
  },
  title: {
    fontSize: typography.sizes.xxl,
    fontWeight: typography.weights.bold,
  },
  card: {
    marginHorizontal: spacing.lg,
    marginBottom: spacing.md,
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
  badge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.full,
  },
  badgeText: {
    color: '#fff',
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
  },
  emptyText: {
    fontSize: typography.sizes.md,
    marginBottom: spacing.md,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.md,
    borderRadius: borderRadius.md,
    gap: spacing.sm,
  },
  buttonText: {
    color: '#fff',
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginBottom: spacing.md,
  },
  progressBar: {
    flex: 1,
    height: 8,
    backgroundColor: colors.light.border,
    borderRadius: borderRadius.full,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: borderRadius.full,
  },
  progressText: {
    fontSize: typography.sizes.sm,
  },
  viewButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.sm,
  },
  viewButtonText: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.medium,
  },
  alertItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.light.border,
  },
  alertContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  alertText: {
    fontSize: typography.sizes.md,
  },
  alertSubtext: {
    fontSize: typography.sizes.sm,
  },
  sectionTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold,
    marginBottom: spacing.md,
  },
  quickActions: {
    padding: spacing.lg,
  },
  actionsGrid: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  actionCard: {
    flex: 1,
    alignItems: 'center',
    padding: spacing.lg,
    borderRadius: borderRadius.lg,
    gap: spacing.sm,
  },
  actionText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium,
    textAlign: 'center',
  },
});
