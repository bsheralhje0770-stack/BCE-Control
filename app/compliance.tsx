
import React, { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { authenticatedGet } from '@/utils/api';
import { colors, spacing, borderRadius, typography } from '@/styles/commonStyles';
import { useRouter, Stack } from 'expo-router';

// Flat color aliases
const C = {
  success: colors.light.success,
  error: colors.light.error,
  warning: colors.light.warning,
  primary: colors.light.primary,
  text: colors.light.text,
  textSecondary: colors.light.textSecondary,
  border: colors.light.border,
  cardLight: colors.light.card,
  cardDark: colors.dark.card,
  textLight: colors.light.text,
  textDark: colors.dark.text,
  backgroundLight: colors.light.background,
  backgroundDark: colors.dark.background,
};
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

      // Fetch compliance items
      console.log('[API] Requesting /api/compliance');
      try {
        const itemsData = await authenticatedGet<ComplianceItem[]>('/api/compliance');
        setComplianceItems(itemsData || []);
      } catch (err) {
        console.warn('[API] Compliance items not available:', err);
        setComplianceItems([]);
      }

      // Fetch compliance rate
      console.log('[API] Requesting /api/compliance/rate');
      try {
        const rateData = await authenticatedGet<{ total: number; compliant: number; non_compliant: number; rate_percentage: number }>('/api/compliance/rate');
        if (rateData) {
          setComplianceRate(rateData);
        }
      } catch (err) {
        console.warn('[API] Compliance rate not available:', err);
      }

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
      Compliant: C.success,
      'Non-Compliant': C.error,
      Pending: C.warning,
    };
    return statusColorMap[status as keyof typeof statusColorMap] || C.textSecondary;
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
      <View style={[styles.card, { backgroundColor: isDark ? C.cardDark : C.cardLight }]}>
        <Text style={[styles.cardTitle, { color: isDark ? C.textDark : C.textLight }]}>
          Compliance Rate
        </Text>
        <View style={styles.rateContainer}>
          <Text style={[styles.rateValue, { color: C.success }]}>
            {rateText}
          </Text>
          <View style={styles.rateBreakdown}>
            <View style={styles.rateItem}>
              <Text style={[styles.rateLabel, { color: C.textSecondary }]}>Compliant</Text>
              <Text style={[styles.rateNumber, { color: C.success }]}>{compliantText}</Text>
            </View>
            <View style={styles.rateItem}>
              <Text style={[styles.rateLabel, { color: C.textSecondary }]}>Non-Compliant</Text>
              <Text style={[styles.rateNumber, { color: C.error }]}>{nonCompliantText}</Text>
            </View>
            <View style={styles.rateItem}>
              <Text style={[styles.rateLabel, { color: C.textSecondary }]}>Total</Text>
              <Text style={[styles.rateNumber, { color: isDark ? C.textDark : C.textLight }]}>{totalText}</Text>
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
        <View style={[styles.card, { backgroundColor: isDark ? C.cardDark : C.cardLight }]}>
          <View style={styles.sectionHeader}>
            <IconSymbol
              ios_icon_name="checkmark.circle.fill"
              android_material_icon_name={iconName}
              size={24}
              color={iconColor}
            />
            <Text style={[styles.sectionTitle, { color: isDark ? C.textDark : C.textLight }]}>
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
                    <Text style={[styles.itemType, { color: isDark ? C.textDark : C.textLight }]}>
                      {item.type}
                    </Text>
                    <Text style={[styles.itemDueDate, { color: C.textSecondary }]}>
                      Due: {item.due_date}
                    </Text>
                  </View>
                </View>
                <View style={styles.itemRight}>
                  {item.required && (
                    <View style={[styles.requiredBadge, { backgroundColor: C.error }]}>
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
        {renderSection('Overdue', overdueItems, 'error', C.error)}
        {renderSection('Pending', pendingItems, 'schedule', C.warning)}
        {renderSection('Compliant', compliantItems, 'check-circle', C.success)}
      </>
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: isDark ? C.backgroundDark : C.backgroundLight }]}>
        <Stack.Screen options={{ title: 'Compliance Tracker', headerShown: true }} />
        <ActivityIndicator size="large" color={C.primary} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: isDark ? C.backgroundDark : C.backgroundLight }]}>
      <Stack.Screen options={{ title: 'Compliance Tracker', headerShown: true }} />
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={C.primary} />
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
    borderBottomColor: colors.light.border,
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
