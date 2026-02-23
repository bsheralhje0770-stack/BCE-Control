
import React, { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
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
} from 'react-native';
import { useLanguage } from '@/contexts/LanguageContext';
import { IconSymbol } from '@/components/IconSymbol';
import { SafeAreaView } from 'react-native-safe-area-context';

interface FranchiseSettings {
  royalty_percent: number;
  royalty_calculation_method: string;
  reporting_frequency: string;
  compliance_required_score: number;
}

interface Royalty {
  royalty_id: string;
  branch_id: string;
  period_start: string;
  period_end: string;
  gross_sales: number;
  royalty_amount: number;
  payment_status: string;
  payment_date: string | null;
}

interface FranchiseDashboard {
  total_sales: number;
  total_royalties_due: number;
  compliance_score: number;
  brand_compliance_rate: number;
  branches_summary: any[];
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
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  statCard: {
    flex: 1,
    minWidth: '45%',
    borderRadius: borderRadius.md,
    padding: spacing.md,
  },
  statValue: {
    fontSize: typography.sizes.xxl,
    fontWeight: typography.weights.bold,
    marginBottom: spacing.xs,
  },
  statLabel: {
    fontSize: typography.sizes.sm,
  },
  royaltyItem: {
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  royaltyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  royaltyPeriod: {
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
  royaltyDetails: {
    fontSize: typography.sizes.sm,
    marginBottom: spacing.xs,
  },
  royaltyAmount: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
    marginTop: spacing.sm,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.md,
    borderRadius: borderRadius.md,
    gap: spacing.xs,
    marginTop: spacing.sm,
  },
  actionButtonText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
  },
  settingsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
  },
  settingsLabel: {
    fontSize: typography.sizes.md,
  },
  settingsValue: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
  },
  complianceBar: {
    height: 8,
    borderRadius: borderRadius.sm,
    marginTop: spacing.sm,
    overflow: 'hidden',
  },
  complianceFill: {
    height: '100%',
    borderRadius: borderRadius.sm,
  },
});

export default function FranchiseScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const { t } = useLanguage();
  const { user } = useAuth();

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [settings, setSettings] = useState<FranchiseSettings | null>(null);
  const [royalties, setRoyalties] = useState<Royalty[]>([]);
  const [dashboard, setDashboard] = useState<FranchiseDashboard | null>(null);

  useEffect(() => {
    loadFranchiseData();
  }, []);

  const loadFranchiseData = async () => {
    try {
      setLoading(true);
      console.log('Loading Franchise data...');
      
      // TODO: Backend Integration - GET /api/franchise/settings?restaurantId=X
      const mockSettings: FranchiseSettings = {
        royalty_percent: 5,
        royalty_calculation_method: 'Gross',
        reporting_frequency: 'Monthly',
        compliance_required_score: 80,
      };
      setSettings(mockSettings);

      // TODO: Backend Integration - GET /api/franchise/royalties?restaurantId=X
      const mockRoyalties: Royalty[] = [
        {
          royalty_id: '1',
          branch_id: 'branch-1',
          period_start: new Date(2024, 0, 1).toISOString(),
          period_end: new Date(2024, 0, 31).toISOString(),
          gross_sales: 125000,
          royalty_amount: 6250,
          payment_status: 'Pending',
          payment_date: null,
        },
        {
          royalty_id: '2',
          branch_id: 'branch-2',
          period_start: new Date(2024, 0, 1).toISOString(),
          period_end: new Date(2024, 0, 31).toISOString(),
          gross_sales: 98000,
          royalty_amount: 4900,
          payment_status: 'Paid',
          payment_date: new Date().toISOString(),
        },
      ];
      setRoyalties(mockRoyalties);

      // TODO: Backend Integration - GET /api/franchise/dashboard?restaurantId=X
      const mockDashboard: FranchiseDashboard = {
        total_sales: 223000,
        total_royalties_due: 6250,
        compliance_score: 87,
        brand_compliance_rate: 92,
        branches_summary: [],
      };
      setDashboard(mockDashboard);

    } catch (error) {
      console.error('Error loading franchise data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadFranchiseData();
    setRefreshing(false);
  };

  const handleMarkPaid = async (royaltyId: string) => {
    console.log('Marking royalty as paid:', royaltyId);
    // TODO: Backend Integration - PUT /api/franchise/royalties/:id/payment with { payment_status: 'Paid', payment_date }
  };

  const getPaymentStatusColor = (status: string) => {
    const statusColors = {
      'Pending': colors.warning,
      'Paid': colors.success,
      'Overdue': colors.error,
    };
    return statusColors[status as keyof typeof statusColors] || colors.light.textSecondary;
  };

  const getComplianceColor = (score: number) => {
    if (score >= 80) return colors.success;
    if (score >= 60) return colors.warning;
    return colors.error;
  };

  const renderDashboardCard = () => {
    if (!dashboard) return null;

    const complianceColor = getComplianceColor(dashboard.compliance_score);

    return (
      <View style={[styles.card, { backgroundColor: isDark ? colors.dark.card : colors.light.card }]}>
        <Text style={[styles.cardTitle, { color: isDark ? colors.dark.text : colors.light.text, marginBottom: spacing.md }]}>
          Franchise Overview
        </Text>
        
        <View style={styles.statsGrid}>
          <View style={[styles.statCard, { backgroundColor: isDark ? colors.dark.background : colors.light.primaryLight }]}>
            <Text style={[styles.statValue, { color: colors.light.primary }]}>
              ${dashboard.total_sales.toLocaleString()}
            </Text>
            <Text style={[styles.statLabel, { color: isDark ? colors.dark.textSecondary : colors.light.textSecondary }]}>
              Total Sales
            </Text>
          </View>
          
          <View style={[styles.statCard, { backgroundColor: isDark ? colors.dark.background : colors.light.primaryLight }]}>
            <Text style={[styles.statValue, { color: colors.warning }]}>
              ${dashboard.total_royalties_due.toLocaleString()}
            </Text>
            <Text style={[styles.statLabel, { color: isDark ? colors.dark.textSecondary : colors.light.textSecondary }]}>
              Royalties Due
            </Text>
          </View>
          
          <View style={[styles.statCard, { backgroundColor: isDark ? colors.dark.background : colors.light.primaryLight }]}>
            <Text style={[styles.statValue, { color: complianceColor }]}>
              {dashboard.compliance_score}%
            </Text>
            <Text style={[styles.statLabel, { color: isDark ? colors.dark.textSecondary : colors.light.textSecondary }]}>
              Compliance Score
            </Text>
            <View style={[styles.complianceBar, { backgroundColor: isDark ? colors.dark.border : colors.light.border }]}>
              <View 
                style={[
                  styles.complianceFill, 
                  { 
                    backgroundColor: complianceColor,
                    width: `${dashboard.compliance_score}%`,
                  }
                ]} 
              />
            </View>
          </View>
          
          <View style={[styles.statCard, { backgroundColor: isDark ? colors.dark.background : colors.light.primaryLight }]}>
            <Text style={[styles.statValue, { color: colors.success }]}>
              {dashboard.brand_compliance_rate}%
            </Text>
            <Text style={[styles.statLabel, { color: isDark ? colors.dark.textSecondary : colors.light.textSecondary }]}>
              Brand Compliance
            </Text>
          </View>
        </View>
      </View>
    );
  };

  const renderSettingsCard = () => {
    if (!settings) return null;

    return (
      <View style={[styles.card, { backgroundColor: isDark ? colors.dark.card : colors.light.card }]}>
        <View style={styles.cardHeader}>
          <Text style={[styles.cardTitle, { color: isDark ? colors.dark.text : colors.light.text }]}>
            Franchise Settings
          </Text>
          <IconSymbol
            ios_icon_name="gear"
            android_material_icon_name="settings"
            size={24}
            color={colors.light.primary}
          />
        </View>

        <View style={[styles.settingsRow, { borderBottomColor: isDark ? colors.dark.border : colors.light.border }]}>
          <Text style={[styles.settingsLabel, { color: isDark ? colors.dark.textSecondary : colors.light.textSecondary }]}>
            Royalty Rate
          </Text>
          <Text style={[styles.settingsValue, { color: isDark ? colors.dark.text : colors.light.text }]}>
            {settings.royalty_percent}%
          </Text>
        </View>

        <View style={[styles.settingsRow, { borderBottomColor: isDark ? colors.dark.border : colors.light.border }]}>
          <Text style={[styles.settingsLabel, { color: isDark ? colors.dark.textSecondary : colors.light.textSecondary }]}>
            Calculation Method
          </Text>
          <Text style={[styles.settingsValue, { color: isDark ? colors.dark.text : colors.light.text }]}>
            {settings.royalty_calculation_method}
          </Text>
        </View>

        <View style={[styles.settingsRow, { borderBottomColor: isDark ? colors.dark.border : colors.light.border }]}>
          <Text style={[styles.settingsLabel, { color: isDark ? colors.dark.textSecondary : colors.light.textSecondary }]}>
            Reporting Frequency
          </Text>
          <Text style={[styles.settingsValue, { color: isDark ? colors.dark.text : colors.light.text }]}>
            {settings.reporting_frequency}
          </Text>
        </View>

        <View style={[styles.settingsRow, { borderBottomWidth: 0 }]}>
          <Text style={[styles.settingsLabel, { color: isDark ? colors.dark.textSecondary : colors.light.textSecondary }]}>
            Required Compliance Score
          </Text>
          <Text style={[styles.settingsValue, { color: isDark ? colors.dark.text : colors.light.text }]}>
            {settings.compliance_required_score}%
          </Text>
        </View>
      </View>
    );
  };

  const renderRoyaltiesCard = () => {
    return (
      <View style={[styles.card, { backgroundColor: isDark ? colors.dark.card : colors.light.card }]}>
        <View style={styles.cardHeader}>
          <Text style={[styles.cardTitle, { color: isDark ? colors.dark.text : colors.light.text }]}>
            Royalty Payments
          </Text>
          <IconSymbol
            ios_icon_name="dollarsign.circle"
            android_material_icon_name="payment"
            size={24}
            color={colors.light.primary}
          />
        </View>

        {royalties.map((royalty) => {
          const statusColor = getPaymentStatusColor(royalty.payment_status);
          const periodStart = new Date(royalty.period_start).toLocaleDateString();
          const periodEnd = new Date(royalty.period_end).toLocaleDateString();
          
          return (
            <View
              key={royalty.royalty_id}
              style={[
                styles.royaltyItem,
                { backgroundColor: isDark ? colors.dark.background : colors.light.background }
              ]}
            >
              <View style={styles.royaltyHeader}>
                <Text style={[styles.royaltyPeriod, { color: isDark ? colors.dark.text : colors.light.text }]}>
                  {periodStart} - {periodEnd}
                </Text>
                <View style={[styles.statusBadge, { backgroundColor: statusColor }]}>
                  <Text style={[styles.statusText, { color: '#FFFFFF' }]}>
                    {royalty.payment_status}
                  </Text>
                </View>
              </View>
              
              <Text style={[styles.royaltyDetails, { color: isDark ? colors.dark.textSecondary : colors.light.textSecondary }]}>
                Gross Sales: ${royalty.gross_sales.toLocaleString()}
              </Text>
              
              <Text style={[styles.royaltyAmount, { color: colors.light.primary }]}>
                Royalty: ${royalty.royalty_amount.toLocaleString()}
              </Text>

              {royalty.payment_status === 'Pending' && (
                <TouchableOpacity
                  style={[styles.actionButton, { backgroundColor: colors.light.primary }]}
                  onPress={() => handleMarkPaid(royalty.royalty_id)}
                >
                  <IconSymbol
                    ios_icon_name="checkmark.circle"
                    android_material_icon_name="check-circle"
                    size={20}
                    color="#FFFFFF"
                  />
                  <Text style={[styles.actionButtonText, { color: '#FFFFFF' }]}>
                    Mark as Paid
                  </Text>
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
            Franchise Control
          </Text>
          <Text style={[styles.subtitle, { color: isDark ? colors.dark.textSecondary : colors.light.textSecondary }]}>
            Manage franchise operations and royalties
          </Text>
        </View>

        {renderDashboardCard()}
        {renderSettingsCard()}
        {renderRoyaltiesCard()}
      </ScrollView>
    </SafeAreaView>
  );
}
