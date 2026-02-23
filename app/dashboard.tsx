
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
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { colors, spacing, borderRadius, typography, shadows } from '@/styles/commonStyles';
import { IconSymbol } from '@/components/IconSymbol';
import { useRouter } from 'expo-router';
import { authenticatedGet } from '@/utils/api';

interface Restaurant {
  id: string;
  restaurant_name: string;
  subscription_plan: string;
  subscription_status: string;
  status: string;
  created_at: string;
}

interface Branch {
  id: string;
  branch_name: string;
  location: string;
  status: string;
  created_at: string;
}

interface Analytics {
  total_restaurants: number;
  active_restaurants: number;
  suspended_restaurants: number;
  total_branches: number;
  subscription_breakdown: {
    Basic: number;
    Pro: number;
    Enterprise: number;
  };
}

export default function DashboardScreen() {
  const { user, signOut } = useAuth();
  const { language, setLanguage, t } = useLanguage();
  const colorScheme = useColorScheme();
  const theme = colorScheme === 'dark' ? colors.dark : colors.light;
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [isSuperAdmin, setIsSuperAdmin] = useState(false);
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [branches, setBranches] = useState<Branch[]>([]);
  const [analytics, setAnalytics] = useState<Analytics | null>(null);

  useEffect(() => {
    loadDashboardData();
  }, [user]);

  const loadDashboardData = async () => {
    try {
      console.log('Loading dashboard data for user:', user?.email);

      try {
        console.log('[API] Requesting /api/admin/analytics');
        const analyticsData = await authenticatedGet<Analytics>('/api/admin/analytics');
        setAnalytics(analyticsData);
        setIsSuperAdmin(true);

        console.log('[API] Requesting /api/admin/restaurants');
        const restaurantsData = await authenticatedGet<Restaurant[]>('/api/admin/restaurants');
        setRestaurants(restaurantsData || []);
      } catch (adminErr: any) {
        if (adminErr?.message?.includes('403') || adminErr?.message?.includes('401')) {
          setIsSuperAdmin(false);
        }
        console.log('Not super admin or admin endpoints unavailable:', adminErr?.message);

        try {
          console.log('[API] Requesting /api/restaurant/branches');
          const branchesData = await authenticatedGet<Branch[]>('/api/restaurant/branches');
          setBranches(branchesData || []);
        } catch (branchErr) {
          console.warn('[API] Branches not available:', branchErr);
          setBranches([]);
        }
      }
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    loadDashboardData();
  };

  const handleSignOut = async () => {
    try {
      console.log('User tapped Sign Out button');
      await signOut();
      router.replace('/auth');
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  const toggleLanguage = async () => {
    const newLang = language === 'EN' ? 'AR' : 'EN';
    console.log(`User tapped language toggle - switching to ${newLang}`);
    await setLanguage(newLang);
  };

  if (loading) {
    return (
      <View style={[styles.centered, { backgroundColor: theme.background }]}>
        <ActivityIndicator size="large" color={theme.primary} />
        <Text style={[styles.loadingText, { color: theme.textSecondary }]}>
          {t('loading')}
        </Text>
      </View>
    );
  }

  const userEmail = user?.email || '';
  const welcomeText = t('welcome');

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]} edges={['top']}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: theme.card, borderBottomColor: theme.border }]}>
        <View style={styles.headerLeft}>
          <View style={[styles.logoContainer, { backgroundColor: theme.primary }]}>
            <Text style={styles.logoText}>BCE</Text>
          </View>
          <View>
            <Text style={[styles.headerTitle, { color: theme.text }]}>BCE Control 360</Text>
            <Text style={[styles.headerSubtitle, { color: theme.textSecondary }]}>
              {isSuperAdmin ? t('super_admin') : t('restaurant_admin')}
            </Text>
          </View>
        </View>
        <View style={styles.headerRight}>
          <TouchableOpacity
            style={[styles.iconButton, { backgroundColor: theme.background }]}
            onPress={toggleLanguage}
          >
            <Text style={[styles.languageText, { color: theme.primary }]}>{language}</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.iconButton, { backgroundColor: theme.background }]}
            onPress={handleSignOut}
          >
            <IconSymbol
              ios_icon_name="arrow.right.square"
              android_material_icon_name="logout"
              size={20}
              color={theme.text}
            />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={theme.primary} />
        }
      >
        {/* Welcome Card */}
        <View style={[styles.card, { backgroundColor: theme.card }, shadows.md]}>
          <Text style={[styles.welcomeTitle, { color: theme.text }]}>{welcomeText}</Text>
          <Text style={[styles.welcomeEmail, { color: theme.textSecondary }]}>{userEmail}</Text>
        </View>

        {/* Analytics Cards (Super Admin Only) */}
        {isSuperAdmin && analytics && (
          <View style={styles.analyticsGrid}>
            <View style={[styles.analyticsCard, { backgroundColor: theme.card }, shadows.sm]}>
              <IconSymbol
                ios_icon_name="building.2"
                android_material_icon_name="store"
                size={24}
                color={theme.primary}
              />
              <Text style={[styles.analyticsValue, { color: theme.text }]}>
                {analytics.total_restaurants}
              </Text>
              <Text style={[styles.analyticsLabel, { color: theme.textSecondary }]}>
                {t('total_restaurants')}
              </Text>
            </View>
            <View style={[styles.analyticsCard, { backgroundColor: theme.card }, shadows.sm]}>
              <IconSymbol
                ios_icon_name="mappin.and.ellipse"
                android_material_icon_name="location-on"
                size={24}
                color={theme.secondary}
              />
              <Text style={[styles.analyticsValue, { color: theme.text }]}>
                {analytics.total_branches}
              </Text>
              <Text style={[styles.analyticsLabel, { color: theme.textSecondary }]}>
                {t('total_branches')}
              </Text>
            </View>
          </View>
        )}

        {/* Core Modules */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>Core Modules</Text>
          <View style={styles.moduleGrid}>
            <TouchableOpacity
              style={[styles.moduleCard, { backgroundColor: theme.card }, shadows.sm]}
              onPress={() => router.push('/(tabs)/sales')}
            >
              <IconSymbol
                ios_icon_name="chart.bar"
                android_material_icon_name="bar-chart"
                size={32}
                color="#0F766E"
              />
              <Text style={[styles.moduleText, { color: theme.text }]}>Sales</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.moduleCard, { backgroundColor: theme.card }, shadows.sm]}
              onPress={() => router.push('/(tabs)/hr')}
            >
              <IconSymbol
                ios_icon_name="person.2"
                android_material_icon_name="group"
                size={32}
                color="#14B8A6"
              />
              <Text style={[styles.moduleText, { color: theme.text }]}>HR</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.moduleCard, { backgroundColor: theme.card }, shadows.sm]}
              onPress={() => router.push('/(tabs)/quality')}
            >
              <IconSymbol
                ios_icon_name="checkmark.seal.fill"
                android_material_icon_name="verified"
                size={32}
                color="#10B981"
              />
              <Text style={[styles.moduleText, { color: theme.text }]}>Quality</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.moduleCard, { backgroundColor: theme.card }, shadows.sm]}
              onPress={() => router.push('/compliance')}
            >
              <IconSymbol
                ios_icon_name="doc.text.fill"
                android_material_icon_name="description"
                size={32}
                color="#F59E0B"
              />
              <Text style={[styles.moduleText, { color: theme.text }]}>Compliance</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.moduleCard, { backgroundColor: theme.card }, shadows.sm]}
              onPress={() => router.push('/incidents')}
            >
              <IconSymbol
                ios_icon_name="exclamationmark.triangle.fill"
                android_material_icon_name="warning"
                size={32}
                color="#EF4444"
              />
              <Text style={[styles.moduleText, { color: theme.text }]}>Incidents</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.moduleCard, { backgroundColor: theme.card }, shadows.sm]}
              onPress={() => router.push('/(tabs)/ai-analytics')}
            >
              <IconSymbol
                ios_icon_name="brain"
                android_material_icon_name="lightbulb"
                size={32}
                color="#8B5CF6"
              />
              <Text style={[styles.moduleText, { color: theme.text }]}>AI Analytics</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Governance & Risk */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>Governance & Risk</Text>
          <View style={styles.moduleGrid}>
            <TouchableOpacity
              style={[styles.moduleCard, { backgroundColor: theme.card }, shadows.sm]}
              onPress={() => router.push('/governance-dashboard')}
            >
              <IconSymbol
                ios_icon_name="chart.bar.fill"
                android_material_icon_name="bar-chart"
                size={32}
                color="#8B5CF6"
              />
              <Text style={[styles.moduleText, { color: theme.text }]}>Dashboard</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.moduleCard, { backgroundColor: theme.card }, shadows.sm]}
              onPress={() => router.push('/governance')}
            >
              <IconSymbol
                ios_icon_name="lock.shield.fill"
                android_material_icon_name="lock"
                size={32}
                color="#EF4444"
              />
              <Text style={[styles.moduleText, { color: theme.text }]}>Control</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.moduleCard, { backgroundColor: theme.card }, shadows.sm]}
              onPress={() => router.push('/root-cause-analysis')}
            >
              <IconSymbol
                ios_icon_name="magnifyingglass"
                android_material_icon_name="search"
                size={32}
                color="#F59E0B"
              />
              <Text style={[styles.moduleText, { color: theme.text }]}>Root Cause</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.moduleCard, { backgroundColor: theme.card }, shadows.sm]}
              onPress={() => router.push('/copilot-history')}
            >
              <IconSymbol
                ios_icon_name="sparkles"
                android_material_icon_name="star"
                size={32}
                color="#14B8A6"
              />
              <Text style={[styles.moduleText, { color: theme.text }]}>Copilot</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Automation */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>Automation</Text>
          <View style={styles.moduleGrid}>
            <TouchableOpacity
              style={[styles.moduleCard, { backgroundColor: theme.card }, shadows.sm]}
              onPress={() => router.push('/automation-rules')}
            >
              <IconSymbol
                ios_icon_name="gear"
                android_material_icon_name="settings"
                size={32}
                color="#F59E0B"
              />
              <Text style={[styles.moduleText, { color: theme.text }]}>Rules</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.moduleCard, { backgroundColor: theme.card }, shadows.sm]}
              onPress={() => router.push('/escalation-policies')}
            >
              <IconSymbol
                ios_icon_name="clock"
                android_material_icon_name="schedule"
                size={32}
                color="#10B981"
              />
              <Text style={[styles.moduleText, { color: theme.text }]}>Escalation</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.moduleCard, { backgroundColor: theme.card }, shadows.sm]}
              onPress={() => router.push('/approval-workflows')}
            >
              <IconSymbol
                ios_icon_name="checkmark.circle.fill"
                android_material_icon_name="check-circle"
                size={32}
                color="#14B8A6"
              />
              <Text style={[styles.moduleText, { color: theme.text }]}>Approvals</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.moduleCard, { backgroundColor: theme.card }, shadows.sm]}
              onPress={() => router.push('/evidence-requirements')}
            >
              <IconSymbol
                ios_icon_name="camera.fill"
                android_material_icon_name="camera"
                size={32}
                color="#8B5CF6"
              />
              <Text style={[styles.moduleText, { color: theme.text }]}>Evidence</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Integrations */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>Integrations</Text>
          <View style={styles.moduleGrid}>
            <TouchableOpacity
              style={[styles.moduleCard, { backgroundColor: theme.card }, shadows.sm]}
              onPress={() => router.push('/(tabs)/pos-connector')}
            >
              <IconSymbol
                ios_icon_name="link"
                android_material_icon_name="link"
                size={32}
                color="#0F766E"
              />
              <Text style={[styles.moduleText, { color: theme.text }]}>POS</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.moduleCard, { backgroundColor: theme.card }, shadows.sm]}
              onPress={() => router.push('/(tabs)/franchise')}
            >
              <IconSymbol
                ios_icon_name="building.2"
                android_material_icon_name="store"
                size={32}
                color="#14B8A6"
              />
              <Text style={[styles.moduleText, { color: theme.text }]}>Franchise</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.moduleCard, { backgroundColor: theme.card }, shadows.sm]}
              onPress={() => router.push('/api-keys-management')}
            >
              <IconSymbol
                ios_icon_name="key.fill"
                android_material_icon_name="vpn-key"
                size={32}
                color="#F59E0B"
              />
              <Text style={[styles.moduleText, { color: theme.text }]}>API Keys</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Super Admin Only */}
        {isSuperAdmin && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>Super Admin</Text>
            <View style={styles.moduleGrid}>
              <TouchableOpacity
                style={[styles.moduleCard, { backgroundColor: theme.card }, shadows.sm]}
                onPress={() => router.push('/global-dashboard')}
              >
                <IconSymbol
                  ios_icon_name="globe"
                  android_material_icon_name="public"
                  size={32}
                  color="#0F766E"
                />
                <Text style={[styles.moduleText, { color: theme.text }]}>Global</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.moduleCard, { backgroundColor: theme.card }, shadows.sm]}
                onPress={() => router.push('/saas-admin')}
              >
                <IconSymbol
                  ios_icon_name="building.2"
                  android_material_icon_name="business"
                  size={32}
                  color="#14B8A6"
                />
                <Text style={[styles.moduleText, { color: theme.text }]}>SaaS Admin</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.moduleCard, { backgroundColor: theme.card }, shadows.sm]}
                onPress={() => router.push('/investor-metrics')}
              >
                <IconSymbol
                  ios_icon_name="chart.line.uptrend.xyaxis"
                  android_material_icon_name="trending-up"
                  size={32}
                  color="#10B981"
                />
                <Text style={[styles.moduleText, { color: theme.text }]}>Metrics</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.moduleCard, { backgroundColor: theme.card }, shadows.sm]}
                onPress={() => router.push('/countries-management')}
              >
                <IconSymbol
                  ios_icon_name="flag.fill"
                  android_material_icon_name="flag"
                  size={32}
                  color="#F59E0B"
                />
                <Text style={[styles.moduleText, { color: theme.text }]}>Countries</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.moduleCard, { backgroundColor: theme.card }, shadows.sm]}
                onPress={() => router.push('/regulatory-compliance')}
              >
                <IconSymbol
                  ios_icon_name="doc.text.fill"
                  android_material_icon_name="description"
                  size={32}
                  color="#8B5CF6"
                />
                <Text style={[styles.moduleText, { color: theme.text }]}>Regulatory</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.moduleCard, { backgroundColor: theme.card }, shadows.sm]}
                onPress={() => router.push('/security-dashboard')}
              >
                <IconSymbol
                  ios_icon_name="lock.shield.fill"
                  android_material_icon_name="security"
                  size={32}
                  color="#EF4444"
                />
                <Text style={[styles.moduleText, { color: theme.text }]}>Security</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.moduleCard, { backgroundColor: theme.card }, shadows.sm]}
                onPress={() => router.push('/whitelabel-settings')}
              >
                <IconSymbol
                  ios_icon_name="paintbrush.fill"
                  android_material_icon_name="palette"
                  size={32}
                  color="#14B8A6"
                />
                <Text style={[styles.moduleText, { color: theme.text }]}>Branding</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: spacing.md,
    fontSize: typography.sizes.md,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  logoContainer: {
    width: 40,
    height: 40,
    borderRadius: borderRadius.sm,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  headerTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
  },
  headerSubtitle: {
    fontSize: typography.sizes.xs,
    marginTop: 2,
  },
  headerRight: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: borderRadius.sm,
    justifyContent: 'center',
    alignItems: 'center',
  },
  languageText: {
    fontSize: 14,
    fontWeight: '600',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.md,
    paddingTop: Platform.OS === 'android' ? spacing.lg : spacing.md,
  },
  card: {
    padding: spacing.lg,
    borderRadius: borderRadius.md,
    marginBottom: spacing.md,
  },
  welcomeTitle: {
    fontSize: typography.sizes.xxl,
    fontWeight: typography.weights.bold,
    marginBottom: spacing.xs,
  },
  welcomeEmail: {
    fontSize: typography.sizes.md,
  },
  analyticsGrid: {
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  analyticsCard: {
    flex: 1,
    padding: spacing.lg,
    borderRadius: borderRadius.md,
    alignItems: 'center',
  },
  analyticsValue: {
    fontSize: 32,
    fontWeight: typography.weights.bold,
    marginTop: spacing.sm,
  },
  analyticsLabel: {
    fontSize: typography.sizes.xs,
    textAlign: 'center',
    marginTop: spacing.xs,
  },
  section: {
    marginBottom: spacing.lg,
  },
  sectionTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
    marginBottom: spacing.md,
  },
  moduleGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  moduleCard: {
    width: '30%',
    aspectRatio: 1,
    padding: spacing.md,
    borderRadius: borderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  moduleText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium,
    textAlign: 'center',
  },
});
