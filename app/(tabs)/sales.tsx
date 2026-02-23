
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

interface SalesData {
  total_sales: number;
  discounts: number;
  taxes: number;
  service_charges: number;
  payment_breakdown: {
    cash: number;
    card: number;
    mobile: number;
    other: number;
  };
}

export default function SalesScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const router = useRouter();
  const { user } = useAuth();
  const { t } = useLanguage();

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [todaySales, setTodaySales] = useState<SalesData | null>(null);
  const [weeklySales, setWeeklySales] = useState<SalesData | null>(null);
  const [monthlySales, setMonthlySales] = useState<SalesData | null>(null);

  useEffect(() => {
    loadSalesData();
  }, []);

  const loadSalesData = async () => {
    console.log('Loading sales data...');
    try {
      setLoading(true);
      // TODO: Backend Integration - GET /api/sales/aggregates with period=daily for today
      // TODO: Backend Integration - GET /api/sales/aggregates with period=weekly for this week
      // TODO: Backend Integration - GET /api/sales/aggregates with period=monthly for this month

      // Mock data
      const mockTodaySales: SalesData = {
        total_sales: 15420.50,
        discounts: 542.00,
        taxes: 1234.50,
        service_charges: 308.41,
        payment_breakdown: {
          cash: 5000,
          card: 8000,
          mobile: 2420.50,
          other: 0,
        },
      };

      const mockWeeklySales: SalesData = {
        total_sales: 98750.25,
        discounts: 3250.00,
        taxes: 7900.00,
        service_charges: 1975.00,
        payment_breakdown: {
          cash: 35000,
          card: 50000,
          mobile: 13750.25,
          other: 0,
        },
      };

      const mockMonthlySales: SalesData = {
        total_sales: 425680.75,
        discounts: 14250.00,
        taxes: 34054.46,
        service_charges: 8513.62,
        payment_breakdown: {
          cash: 150000,
          card: 220000,
          mobile: 55680.75,
          other: 0,
        },
      };

      setTodaySales(mockTodaySales);
      setWeeklySales(mockWeeklySales);
      setMonthlySales(mockMonthlySales);
    } catch (error) {
      console.error('Error loading sales data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadSalesData();
    setRefreshing(false);
  };

  const formatCurrency = (amount: number) => {
    return `$${amount.toFixed(2)}`;
  };

  const renderSalesCard = (title: string, data: SalesData | null, iconName: string) => {
    if (!data) return null;

    const totalSalesFormatted = formatCurrency(data.total_sales);
    const discountsFormatted = formatCurrency(data.discounts);
    const taxesFormatted = formatCurrency(data.taxes);
    const serviceChargesFormatted = formatCurrency(data.service_charges);
    const netSales = data.total_sales - data.discounts;
    const netSalesFormatted = formatCurrency(netSales);

    return (
      <View style={[styles.card, { backgroundColor: isDark ? colors.dark.card : colors.light.card }]}>
        <View style={styles.cardHeader}>
          <View style={styles.cardTitleContainer}>
            <IconSymbol
              ios_icon_name={iconName}
              android_material_icon_name={iconName === 'calendar.today' ? 'calendar-today' : iconName === 'calendar.week' ? 'date-range' : 'calendar-month'}
              size={24}
              color={colors.light.primary}
            />
            <Text style={[styles.cardTitle, { color: isDark ? colors.dark.text : colors.light.text }]}>
              {title}
            </Text>
          </View>
        </View>

        <View style={styles.salesAmount}>
          <Text style={[styles.salesLabel, { color: isDark ? colors.dark.textSecondary : colors.light.textSecondary }]}>
            {t('total_sales') || 'Total Sales'}
          </Text>
          <Text style={[styles.salesValue, { color: colors.light.primary }]}>
            {totalSalesFormatted}
          </Text>
        </View>

        <View style={styles.salesBreakdown}>
          <View style={styles.breakdownRow}>
            <Text style={[styles.breakdownLabel, { color: isDark ? colors.dark.textSecondary : colors.light.textSecondary }]}>
              {t('discounts') || 'Discounts'}
            </Text>
            <Text style={[styles.breakdownValue, { color: colors.light.error }]}>
              -
            </Text>
            <Text style={[styles.breakdownValue, { color: colors.light.error }]}>
              {discountsFormatted}
            </Text>
          </View>

          <View style={styles.breakdownRow}>
            <Text style={[styles.breakdownLabel, { color: isDark ? colors.dark.textSecondary : colors.light.textSecondary }]}>
              {t('taxes') || 'Taxes'}
            </Text>
            <Text style={[styles.breakdownValue, { color: isDark ? colors.dark.text : colors.light.text }]}>
              {taxesFormatted}
            </Text>
          </View>

          <View style={styles.breakdownRow}>
            <Text style={[styles.breakdownLabel, { color: isDark ? colors.dark.textSecondary : colors.light.textSecondary }]}>
              {t('service_charges') || 'Service Charges'}
            </Text>
            <Text style={[styles.breakdownValue, { color: isDark ? colors.dark.text : colors.light.text }]}>
              {serviceChargesFormatted}
            </Text>
          </View>

          <View style={[styles.breakdownRow, styles.netSalesRow]}>
            <Text style={[styles.breakdownLabel, { color: isDark ? colors.dark.text : colors.light.text, fontWeight: typography.weights.semibold }]}>
              {t('net_sales') || 'Net Sales'}
            </Text>
            <Text style={[styles.breakdownValue, { color: colors.light.success, fontWeight: typography.weights.bold }]}>
              {netSalesFormatted}
            </Text>
          </View>
        </View>

        <View style={styles.paymentBreakdown}>
          <Text style={[styles.paymentTitle, { color: isDark ? colors.dark.text : colors.light.text }]}>
            {t('payment_methods') || 'Payment Methods'}
          </Text>
          <View style={styles.paymentGrid}>
            <View style={styles.paymentItem}>
              <IconSymbol
                ios_icon_name="banknote"
                android_material_icon_name="payments"
                size={20}
                color={colors.light.success}
              />
              <Text style={[styles.paymentLabel, { color: isDark ? colors.dark.textSecondary : colors.light.textSecondary }]}>
                {t('cash') || 'Cash'}
              </Text>
              <Text style={[styles.paymentValue, { color: isDark ? colors.dark.text : colors.light.text }]}>
                {formatCurrency(data.payment_breakdown.cash)}
              </Text>
            </View>

            <View style={styles.paymentItem}>
              <IconSymbol
                ios_icon_name="creditcard"
                android_material_icon_name="credit-card"
                size={20}
                color={colors.light.primary}
              />
              <Text style={[styles.paymentLabel, { color: isDark ? colors.dark.textSecondary : colors.light.textSecondary }]}>
                {t('card') || 'Card'}
              </Text>
              <Text style={[styles.paymentValue, { color: isDark ? colors.dark.text : colors.light.text }]}>
                {formatCurrency(data.payment_breakdown.card)}
              </Text>
            </View>

            <View style={styles.paymentItem}>
              <IconSymbol
                ios_icon_name="phone"
                android_material_icon_name="phone"
                size={20}
                color={colors.light.secondary}
              />
              <Text style={[styles.paymentLabel, { color: isDark ? colors.dark.textSecondary : colors.light.textSecondary }]}>
                {t('mobile') || 'Mobile'}
              </Text>
              <Text style={[styles.paymentValue, { color: isDark ? colors.dark.text : colors.light.text }]}>
                {formatCurrency(data.payment_breakdown.mobile)}
              </Text>
            </View>
          </View>
        </View>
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
            onPress={() => router.push('/sales/create')}
          >
            <IconSymbol
              ios_icon_name="plus.circle"
              android_material_icon_name="add-circle"
              size={32}
              color={colors.light.primary}
            />
            <Text style={[styles.actionText, { color: isDark ? colors.dark.text : colors.light.text }]}>
              {t('add_sales') || 'Add Sales'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionCard, { backgroundColor: isDark ? colors.dark.card : colors.light.card }]}
            onPress={() => router.push('/sales/history')}
          >
            <IconSymbol
              ios_icon_name="chart.bar"
              android_material_icon_name="bar-chart"
              size={32}
              color={colors.light.secondary}
            />
            <Text style={[styles.actionText, { color: isDark ? colors.dark.text : colors.light.text }]}>
              {t('view_reports') || 'View Reports'}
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
            {t('sales') || 'Sales'}
          </Text>
        </View>

        {renderSalesCard(t('today') || 'Today', todaySales, 'calendar.today')}
        {renderSalesCard(t('this_week') || 'This Week', weeklySales, 'calendar.week')}
        {renderSalesCard(t('this_month') || 'This Month', monthlySales, 'calendar.month')}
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
    marginBottom: spacing.md,
  },
  cardTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  cardTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold,
  },
  salesAmount: {
    alignItems: 'center',
    paddingVertical: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.light.border,
  },
  salesLabel: {
    fontSize: typography.sizes.sm,
    marginBottom: spacing.xs,
  },
  salesValue: {
    fontSize: 32,
    fontWeight: typography.weights.bold,
  },
  salesBreakdown: {
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.light.border,
  },
  breakdownRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.sm,
  },
  breakdownLabel: {
    fontSize: typography.sizes.md,
  },
  breakdownValue: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.medium,
  },
  netSalesRow: {
    marginTop: spacing.sm,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.light.border,
  },
  paymentBreakdown: {
    paddingTop: spacing.md,
  },
  paymentTitle: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
    marginBottom: spacing.md,
  },
  paymentGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  paymentItem: {
    alignItems: 'center',
    gap: spacing.xs,
  },
  paymentLabel: {
    fontSize: typography.sizes.xs,
  },
  paymentValue: {
    fontSize: typography.sizes.sm,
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
