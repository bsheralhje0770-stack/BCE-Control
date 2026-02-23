
import React, { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { colors, spacing, borderRadius, typography } from '@/styles/commonStyles';
import { useRouter, Stack } from 'expo-router';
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
import { useLanguage } from '@/contexts/LanguageContext';
import { IconSymbol } from '@/components/IconSymbol';
import { SafeAreaView } from 'react-native-safe-area-context';

interface ComplianceItem {
  compliance_id: string;
  branch_id: string;
  type: string;
  required: boolean;
  submitted: boolean;
  due_date: string;
  status: string;
}

const ComplianceScreen = () => {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const { t } = useLanguage();
  const router = useRouter();
  const { user } = useAuth();

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [complianceItems, setComplianceItems] = useState<ComplianceItem[]>([]);
  const [complianceRate, setComplianceRate] = useState({ total: 0, compliant: 0, non_compliant: 0, rate_percentage: 0 });

  useEffect(() => {
    loadComplianceData();
  }, []);

  const loadComplianceData = async () => {
    try {
      console.log('Loading compliance data...');
      // TODO: Backend Integration - GET /api/compliance → [{ compliance_id, branch_id, type, required, submitted, due_date, status }]
      // TODO: Backend Integration - GET /api/compliance/rate → { total, compliant, non_compliant, rate_percentage }

      // Mock data
      setComplianceItems([
        {
          compliance_id: '1',
          branch_id: 'branch-1',
          type: 'HACCP',
          required: true,
          submitted: true,
          due_date: '2024-01-20',
          status: 'Compliant',
        },
        {
          compliance_id: '2',
          branch_id: 'branch-1',
          type: 'Temp Log',
          required: true,
          submitted: false,
          due_date: '2024-01-18',
          status: 'Non-Compliant',
        },
        {
          compliance_id: '3',
          branch_id: 'branch-2',
          type: 'Checklist',
          required: true,
          submitted: true,
          due_date: '2024-01-22',
          status: 'Compliant',
        },
        {
          compliance_id: '4',
          branch_id: 'branch-1',
          type: 'Inspection',
          required: false,
          submitted: false,
          due_date: '2024-01-25',
          status: 'Pending',
        },
      ]);

      setComplianceRate({
        total: 4,
        compliant: 2,
        non_compliant: 1,
        rate_percentage: 66.7,
      });
    } catch (error) {
      console.error('Error loading compliance data:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    loadComplianceData();
  };

  const getStatusColor = (status: string) => {
    const statusColorMap = {
      Compliant: colors.success,
      'Non-Compliant': colors.error,
      Pending: colors.warning,
    };
    return statusColorMap[status as keyof typeof statusColorMap] || colors.textSecondary;
  };

  const getTypeIcon = (type: string) => {
    const typeIconMap = {
      HACCP: 'verified',
      'Temp Log': 'thermostat',
      Checklist: 'checklist',
      Inspection: 'search',
    };
    return typeIconMap[type as keyof typeof typeIconMap] || 'description';
  };

  const renderComplianceRateCard = () => {
    const rateText = `${complianceRate.rate_percentage.toFixed(1)}%`;
    const compliantText = complianceRate.compliant.toString();
    const nonCompliantText = complianceRate.non_compliant.toString();
    const totalText = complianceRate.total.toString();

    return (
      <View style={[styles.card, { backgroundColor: isDark ? colors.cardDark : colors.cardLight }]}>
        <Text style={[styles.cardTitle, { color: isDark ? colors.textDark : colors.textLight }]}>
          Compliance Rate
        </Text>
        <View style={styles.rateContainer}>
          <Text style={[styles.rateValue, { color: colors.success }]}>
            {rateText}
          </Text>
          <View style={styles.rateBreakdown}>
            <View style={styles.rateItem}>
              <Text style={[styles.rateLabel, { color: colors.textSecondary }]}>Compliant</Text>
              <Text style={[styles.rateNumber, { color: colors.success }]}>{compliantText}</Text>
            </View>
            <View style={styles.rateItem}>
              <Text style={[styles.rateLabel, { color: colors.textSecondary }]}>Non-Compliant</Text>
              <Text style={[styles.rateNumber, { color: colors.error }]}>{nonCompliantText}</Text>
            </View>
            <View style={styles.rateItem}>
              <Text style={[styles.rateLabel, { color: colors.textSecondary }]}>Total</Text>
              <Text style={[styles.rateNumber, { color: isDark ? colors.textDark : colors.textLight }]}>{totalText}</Text>
            </View>
          </View>
        </View>
      </View>
    );
  };

  const renderComplianceList = () => {
    const overdueItems = complianceItems.filter(item => item.status === 'Non-Compliant');
    const pendingItems = complianceItems.filter(item => item.status === 'Pending');
    const compliantItems = complianceItems.filter(item => item.status === 'Compliant');

    const renderSection = (title: string, items: ComplianceItem[], iconName: string, iconColor: string) => {
      if (items.length === 0) {
        return null;
      }

      return (
        <View style={[styles.card, { backgroundColor: isDark ? colors.cardDark : colors.cardLight }]}>
          <View style={styles.sectionHeader}>
            <IconSymbol
              ios_icon_name="checkmark.circle.fill"
              android_material_icon_name={iconName}
              size={24}
              color={iconColor}
            />
            <Text style={[styles.sectionTitle, { color: isDark ? colors.textDark : colors.textLight }]}>
              {title}
            </Text>
          </View>
          {items.map((item) => {
            const statusColor = getStatusColor(item.status);
            const typeIcon = getTypeIcon(item.type);

            return (
              <TouchableOpacity
                key={item.compliance_id}
                style={styles.complianceItem}
                onPress={() => console.log('View compliance item:', item.compliance_id)}
              >
                <View style={styles.itemLeft}>
                  <IconSymbol
                    ios_icon_name="doc.text.fill"
                    android_material_icon_name={typeIcon}
                    size={24}
                    color={statusColor}
                  />
                  <View style={styles.itemInfo}>
                    <Text style={[styles.itemType, { color: isDark ? colors.textDark : colors.textLight }]}>
                      {item.type}
                    </Text>
                    <Text style={[styles.itemDueDate, { color: colors.textSecondary }]}>
                      Due: {item.due_date}
                    </Text>
                  </View>
                </View>
                <View style={styles.itemRight}>
                  {item.required && (
                    <View style={[styles.requiredBadge, { backgroundColor: colors.error }]}>
                      <Text style={styles.requiredText}>Required</Text>
                    </View>
                  )}
                  <View style={[styles.statusBadge, { backgroundColor: statusColor }]}>
                    <Text style={styles.statusText}>{item.status}</Text>
                  </View>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>
      );
    };

    return (
      <>
        {renderSection('Overdue', overdueItems, 'error', colors.error)}
        {renderSection('Pending', pendingItems, 'schedule', colors.warning)}
        {renderSection('Compliant', compliantItems, 'check-circle', colors.success)}
      </>
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: isDark ? colors.backgroundDark : colors.backgroundLight }]}>
        <Stack.Screen options={{ title: 'Compliance Tracker', headerShown: true }} />
        <ActivityIndicator size="large" color={colors.primary} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: isDark ? colors.backgroundDark : colors.backgroundLight }]}>
      <Stack.Screen options={{ title: 'Compliance Tracker', headerShown: true }} />
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={colors.primary} />
        }
      >
        {renderComplianceRateCard()}
        {renderComplianceList()}
        <View style={{ height: 100 }} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.md,
  },
  card: {
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold as any,
    marginBottom: spacing.md,
  },
  rateContainer: {
    alignItems: 'center',
    gap: spacing.lg,
  },
  rateValue: {
    fontSize: 56,
    fontWeight: typography.weights.bold as any,
  },
  rateBreakdown: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
  },
  rateItem: {
    alignItems: 'center',
    gap: spacing.xs,
  },
  rateLabel: {
    fontSize: typography.sizes.sm,
  },
  rateNumber: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold as any,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  sectionTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold as any,
  },
  complianceItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  itemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    flex: 1,
  },
  itemInfo: {
    gap: spacing.xs,
  },
  itemType: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.medium as any,
  },
  itemDueDate: {
    fontSize: typography.sizes.sm,
  },
  itemRight: {
    flexDirection: 'row',
    gap: spacing.sm,
    alignItems: 'center',
  },
  requiredBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.sm,
  },
  requiredText: {
    color: '#FFFFFF',
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.semibold as any,
  },
  statusBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.sm,
  },
  statusText: {
    color: '#FFFFFF',
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.semibold as any,
  },
});

export default ComplianceScreen;
