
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
import { authenticatedGet } from '@/utils/api';

interface Employee {
  id: string;
  full_name: string;
  position: string;
  status: string;
}

interface AttendanceSummary {
  present: number;
  absent: number;
  late: number;
  total: number;
}

interface Warning {
  id: string;
  employee_id: string;
  reason: string;
  level: string;
  issued_at: string;
}

export default function HRScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const router = useRouter();
  const { user } = useAuth();
  const { t } = useLanguage();

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [attendanceSummary, setAttendanceSummary] = useState<AttendanceSummary>({
    present: 0,
    absent: 0,
    late: 0,
    total: 0,
  });
  const [recentWarnings, setRecentWarnings] = useState<Warning[]>([]);

  useEffect(() => {
    loadHRData();
  }, []);

  const loadHRData = async () => {
    console.log('Loading HR data...');
    try {
      setLoading(true);

      // Fetch employees
      console.log('[API] Requesting /api/employees');
      try {
        const employeesData = await authenticatedGet<Employee[]>('/api/employees');
        setEmployees(employeesData || []);
      } catch (err) {
        console.warn('[API] Employees not available:', err);
        setEmployees([]);
      }

      // Fetch today's attendance summary
      const today = new Date().toISOString().split('T')[0];
      console.log('[API] Requesting /api/attendance?date=' + today);
      try {
        const attendanceData = await authenticatedGet<AttendanceSummary>(`/api/attendance?date=${today}`);
        if (attendanceData) {
          setAttendanceSummary(attendanceData);
        }
      } catch (err) {
        console.warn('[API] Attendance not available:', err);
      }

      // Fetch recent warnings
      console.log('[API] Requesting /api/warnings');
      try {
        const warningsData = await authenticatedGet<Warning[]>('/api/warnings');
        setRecentWarnings(warningsData || []);
      } catch (err) {
        console.warn('[API] Warnings not available:', err);
        setRecentWarnings([]);
      }

    } catch (error) {
      console.error('Error loading HR data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadHRData();
    setRefreshing(false);
  };

  const renderAttendanceCard = () => {
    const presentCount = attendanceSummary.present;
    const absentCount = attendanceSummary.absent;
    const lateCount = attendanceSummary.late;
    const totalCount = attendanceSummary.total;
    const attendanceRate = totalCount > 0 ? ((presentCount / totalCount) * 100).toFixed(1) : '0';

    return (
      <View style={[styles.card, { backgroundColor: isDark ? colors.dark.card : colors.light.card }]}>
        <Text style={[styles.cardTitle, { color: isDark ? colors.dark.text : colors.light.text }]}>
          {t('today_attendance') || 'Today\'s Attendance'}
        </Text>

        <View style={styles.statsGrid}>
          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: colors.light.success }]}>{presentCount}</Text>
            <Text style={[styles.statLabel, { color: isDark ? colors.dark.textSecondary : colors.light.textSecondary }]}>
              {t('present') || 'Present'}
            </Text>
          </View>

          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: colors.light.error }]}>{absentCount}</Text>
            <Text style={[styles.statLabel, { color: isDark ? colors.dark.textSecondary : colors.light.textSecondary }]}>
              {t('absent') || 'Absent'}
            </Text>
          </View>

          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: colors.light.warning }]}>{lateCount}</Text>
            <Text style={[styles.statLabel, { color: isDark ? colors.dark.textSecondary : colors.light.textSecondary }]}>
              {t('late') || 'Late'}
            </Text>
          </View>

          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: colors.light.primary }]}>{attendanceRate}</Text>
            <Text style={[styles.statLabel, { color: isDark ? colors.dark.textSecondary : colors.light.textSecondary }]}>
              %
            </Text>
          </View>
        </View>

        <TouchableOpacity
          style={styles.viewButton}
          onPress={() => router.push('/hr/attendance')}
        >
          <Text style={[styles.viewButtonText, { color: colors.light.primary }]}>
            {t('view_full_attendance') || 'View Full Attendance'}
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

  const renderEmployeesCard = () => {
    const activeCount = employees.filter(e => e.status === 'Active').length;

    return (
      <View style={[styles.card, { backgroundColor: isDark ? colors.dark.card : colors.light.card }]}>
        <View style={styles.cardHeader}>
          <Text style={[styles.cardTitle, { color: isDark ? colors.dark.text : colors.light.text }]}>
            {t('employees') || 'Employees'}
          </Text>
          <View style={[styles.badge, { backgroundColor: colors.light.primary }]}>
            <Text style={styles.badgeText}>{activeCount}</Text>
          </View>
        </View>

        {employees.slice(0, 5).map((employee) => (
          <TouchableOpacity
            key={employee.id}
            style={styles.employeeItem}
            onPress={() => router.push(`/hr/employees/${employee.id}`)}
          >
            <View style={styles.employeeAvatar}>
              <IconSymbol
                ios_icon_name="person"
                android_material_icon_name="person"
                size={24}
                color={colors.light.primary}
              />
            </View>
            <View style={styles.employeeInfo}>
              <Text style={[styles.employeeName, { color: isDark ? colors.dark.text : colors.light.text }]}>
                {employee.full_name}
              </Text>
              <Text style={[styles.employeePosition, { color: isDark ? colors.dark.textSecondary : colors.light.textSecondary }]}>
                {employee.position}
              </Text>
            </View>
            <IconSymbol
              ios_icon_name="chevron.right"
              android_material_icon_name="chevron-right"
              size={20}
              color={isDark ? colors.dark.textSecondary : colors.light.textSecondary}
            />
          </TouchableOpacity>
        ))}

        <TouchableOpacity
          style={styles.viewButton}
          onPress={() => router.push('/hr/employees')}
        >
          <Text style={[styles.viewButtonText, { color: colors.light.primary }]}>
            {t('view_all_employees') || 'View All Employees'}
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

  const renderWarningsCard = () => {
    const warningCount = recentWarnings.length;

    return (
      <View style={[styles.card, { backgroundColor: isDark ? colors.dark.card : colors.light.card }]}>
        <View style={styles.cardHeader}>
          <Text style={[styles.cardTitle, { color: isDark ? colors.dark.text : colors.light.text }]}>
            {t('recent_warnings') || 'Recent Warnings'}
          </Text>
          {warningCount > 0 && (
            <View style={[styles.badge, { backgroundColor: colors.light.warning }]}>
              <Text style={styles.badgeText}>{warningCount}</Text>
            </View>
          )}
        </View>

        {warningCount === 0 ? (
          <Text style={[styles.emptyText, { color: isDark ? colors.dark.textSecondary : colors.light.textSecondary }]}>
            {t('no_recent_warnings') || 'No recent warnings'}
          </Text>
        ) : (
          recentWarnings.map((warning) => {
            const employee = employees.find(e => e.id === warning.employee_id);
            const employeeName = employee?.full_name || 'Unknown';
            const levelText = `Level ${warning.level}`;

            return (
              <View key={warning.id} style={styles.warningItem}>
                <IconSymbol
                  ios_icon_name="exclamationmark.circle"
                  android_material_icon_name="error"
                  size={20}
                  color={colors.light.warning}
                />
                <View style={styles.warningContent}>
                  <Text style={[styles.warningText, { color: isDark ? colors.dark.text : colors.light.text }]}>
                    {employeeName}
                  </Text>
                  <Text style={[styles.warningSubtext, { color: isDark ? colors.dark.textSecondary : colors.light.textSecondary }]}>
                    -
                  </Text>
                  <Text style={[styles.warningSubtext, { color: isDark ? colors.dark.textSecondary : colors.light.textSecondary }]}>
                    {warning.reason}
                  </Text>
                </View>
                <View style={[styles.levelBadge, { backgroundColor: colors.light.warning }]}>
                  <Text style={styles.levelBadgeText}>{levelText}</Text>
                </View>
              </View>
            );
          })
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
            onPress={() => router.push('/hr/employees/create')}
          >
            <IconSymbol
              ios_icon_name="person.badge.plus"
              android_material_icon_name="person-add"
              size={32}
              color={colors.light.primary}
            />
            <Text style={[styles.actionText, { color: isDark ? colors.dark.text : colors.light.text }]}>
              {t('add_employee') || 'Add Employee'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionCard, { backgroundColor: isDark ? colors.dark.card : colors.light.card }]}
            onPress={() => router.push('/hr/attendance/mark')}
          >
            <IconSymbol
              ios_icon_name="checkmark.circle"
              android_material_icon_name="check-circle"
              size={32}
              color={colors.light.success}
            />
            <Text style={[styles.actionText, { color: isDark ? colors.dark.text : colors.light.text }]}>
              {t('mark_attendance') || 'Mark Attendance'}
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
            {t('human_resources') || 'Human Resources'}
          </Text>
        </View>

        {renderAttendanceCard()}
        {renderEmployeesCard()}
        {renderWarningsCard()}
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
  },
  statLabel: {
    fontSize: typography.sizes.sm,
    marginTop: spacing.xs,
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
  employeeItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.light.border,
  },
  employeeAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.light.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  employeeInfo: {
    flex: 1,
  },
  employeeName: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.medium,
  },
  employeePosition: {
    fontSize: typography.sizes.sm,
    marginTop: spacing.xs,
  },
  warningItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.light.border,
  },
  warningContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  warningText: {
    fontSize: typography.sizes.md,
  },
  warningSubtext: {
    fontSize: typography.sizes.sm,
  },
  levelBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.sm,
  },
  levelBadgeText: {
    color: '#fff',
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.semibold,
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
