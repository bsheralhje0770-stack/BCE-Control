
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

      // Try to load admin analytics to determine if user is super admin
      try {
        console.log('[API] Requesting /api/admin/analytics');
        const analyticsData = await authenticatedGet<Analytics>('/api/admin/analytics');
        setAnalytics(analyticsData);
        setIsSuperAdmin(true);

        // Load all restaurants for super admin
        console.log('[API] Requesting /api/admin/restaurants');
        const restaurantsData = await authenticatedGet<Restaurant[]>('/api/admin/restaurants');
        setRestaurants(restaurantsData || []);
      } catch (adminErr: any) {
        // Not a super admin or endpoint not available
        if (adminErr?.message?.includes('403') || adminErr?.message?.includes('401')) {
          setIsSuperAdmin(false);
        }
        console.log('Not super admin or admin endpoints unavailable:', adminErr?.message);

        // Load branches for restaurant admin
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

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>Quick Actions</Text>
          <View style={styles.actionsGrid}>
            {isSuperAdmin && (
              <TouchableOpacity
                style={[styles.actionCard, { backgroundColor: theme.card }, shadows.sm]}
                onPress={() => console.log('Add Restaurant tapped')}
              >
                <IconSymbol
                  ios_icon_name="plus.circle.fill"
                  android_material_icon_name="add-circle"
                  size={32}
                  color={theme.primary}
                />
                <Text style={[styles.actionText, { color: theme.text }]}>{t('add_restaurant')}</Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity
              style={[styles.actionCard, { backgroundColor: theme.card }, shadows.sm]}
              onPress={() => console.log('Add Branch tapped')}
            >
              <IconSymbol
                ios_icon_name="plus.circle.fill"
                android_material_icon_name="add-circle"
                size={32}
                color={theme.secondary}
              />
              <Text style={[styles.actionText, { color: theme.text }]}>{t('add_branch')}</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.actionCard, { backgroundColor: theme.card }, shadows.sm]}
              onPress={() => console.log('Activity Logs tapped')}
            >
              <IconSymbol
                ios_icon_name="list.bullet.clipboard"
                android_material_icon_name="description"
                size={32}
                color={theme.accent}
              />
              <Text style={[styles.actionText, { color: theme.text }]}>{t('activity_logs')}</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Automation & Escalation */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>Automation & Escalation</Text>
          <View style={styles.actionsGrid}>
            <TouchableOpacity
              style={[styles.actionCard, { backgroundColor: theme.card }, shadows.sm]}
              onPress={() => router.push('/automation-rules')}
            >
              <IconSymbol
                ios_icon_name="gear"
                android_material_icon_name="settings"
                size={32}
                color="#F59E0B"
              />
              <Text style={[styles.actionText, { color: theme.text }]}>Automation Rules</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.actionCard, { backgroundColor: theme.card }, shadows.sm]}
              onPress={() => router.push('/escalation-policies')}
            >
              <IconSymbol
                ios_icon_name="clock"
                android_material_icon_name="schedule"
                size={32}
                color="#10B981"
              />
              <Text style={[styles.actionText, { color: theme.text }]}>Escalation Policies</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Governance & Risk */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>Governance & Risk</Text>
          <View style={styles.actionsGrid}>
            <TouchableOpacity
              style={[styles.actionCard, { backgroundColor: theme.card }, shadows.sm]}
              onPress={() => router.push('/governance-dashboard')}
            >
              <IconSymbol
                ios_icon_name="chart.bar.fill"
                android_material_icon_name="bar-chart"
                size={32}
                color="#8B5CF6"
              />
              <Text style={[styles.actionText, { color: theme.text }]}>Governance Dashboard</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.actionCard, { backgroundColor: theme.card }, shadows.sm]}
              onPress={() => router.push('/governance')}
            >
              <IconSymbol
                ios_icon_name="lock.shield.fill"
                android_material_icon_name="lock"
                size={32}
                color="#EF4444"
              />
              <Text style={[styles.actionText, { color: theme.text }]}>Governance Control</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Empty State */}
        <View style={[styles.emptyState, { backgroundColor: theme.card }, shadows.sm]}>
          <IconSymbol
            ios_icon_name="tray"
            android_material_icon_name="inbox"
            size={48}
            color={theme.textSecondary}
          />
          <Text style={[styles.emptyStateText, { color: theme.textSecondary }]}>
            {t('no_data')}
          </Text>
          <Text style={[styles.emptyStateSubtext, { color: theme.textSecondary }]}>
            Start by adding restaurants and branches
          </Text>
        </View>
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
    ...typography.body,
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
    ...typography.h3,
  },
  headerSubtitle: {
    ...typography.caption,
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
    ...typography.h2,
    marginBottom: spacing.xs,
  },
  welcomeEmail: {
    ...typography.body,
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
    ...typography.h1,
    marginTop: spacing.sm,
  },
  analyticsLabel: {
    ...typography.caption,
    textAlign: 'center',
    marginTop: spacing.xs,
  },
  section: {
    marginBottom: spacing.lg,
  },
  sectionTitle: {
    ...typography.h3,
    marginBottom: spacing.md,
  },
  actionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  actionCard: {
    width: '47%',
    padding: spacing.lg,
    borderRadius: borderRadius.md,
    alignItems: 'center',
    gap: spacing.sm,
  },
  actionText: {
    ...typography.bodySmall,
    textAlign: 'center',
  },
  emptyState: {
    padding: spacing.xxl,
    borderRadius: borderRadius.md,
    alignItems: 'center',
    marginTop: spacing.lg,
  },
  emptyStateText: {
    ...typography.h3,
    marginTop: spacing.md,
  },
  emptyStateSubtext: {
    ...typography.bodySmall,
    marginTop: spacing.xs,
    textAlign: 'center',
  },
});
