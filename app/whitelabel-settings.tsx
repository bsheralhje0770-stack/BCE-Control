
import React, { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { authenticatedGet, authenticatedPut } from '@/utils/api';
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
  TextInput,
  Switch,
} from 'react-native';
import { useLanguage } from '@/contexts/LanguageContext';
import { IconSymbol } from '@/components/IconSymbol';
import { Stack } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

interface WhiteLabelSettings {
  restaurant_id: string;
  custom_domain: string | null;
  remove_bce_branding: boolean;
  custom_email_header: string | null;
  custom_login_background: string | null;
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
  cardTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold,
    marginBottom: spacing.md,
  },
  settingItem: {
    marginBottom: spacing.lg,
  },
  settingLabel: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
    marginBottom: spacing.sm,
  },
  settingDescription: {
    fontSize: typography.sizes.sm,
    marginBottom: spacing.sm,
  },
  input: {
    borderWidth: 1,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    fontSize: typography.sizes.md,
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.sm,
  },
  saveButton: {
    paddingVertical: spacing.md,
    borderRadius: borderRadius.md,
    alignItems: 'center',
    marginTop: spacing.md,
  },
  saveButtonText: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
    color: '#FFFFFF',
  },
  previewCard: {
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginTop: spacing.md,
  },
  previewTitle: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
    marginBottom: spacing.sm,
  },
  previewText: {
    fontSize: typography.sizes.sm,
  },
  enterpriseBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.sm,
    alignSelf: 'flex-start',
    marginBottom: spacing.md,
  },
  enterpriseBadgeText: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.semibold,
    color: '#FFFFFF',
  },
});

export default function WhiteLabelSettingsScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const { t } = useLanguage();
  const { user } = useAuth();

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [settings, setSettings] = useState<WhiteLabelSettings | null>(null);

  const [customDomain, setCustomDomain] = useState('');
  const [removeBranding, setRemoveBranding] = useState(false);
  const [customEmailHeader, setCustomEmailHeader] = useState('');
  const [customLoginBackground, setCustomLoginBackground] = useState('');

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      setLoading(true);
      console.log('Loading white-label settings...');

      // TODO: Backend Integration - GET /api/whitelabel-settings/:restaurantId
      const data = await authenticatedGet<WhiteLabelSettings>('/api/whitelabel-settings/current');
      setSettings(data);
      
      setCustomDomain(data.custom_domain || '');
      setRemoveBranding(data.remove_bce_branding);
      setCustomEmailHeader(data.custom_email_header || '');
      setCustomLoginBackground(data.custom_login_background || '');

      console.log('Settings loaded successfully');
    } catch (error) {
      console.error('Error loading settings:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadSettings();
    setRefreshing(false);
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      console.log('Saving white-label settings...');

      // TODO: Backend Integration - PUT /api/whitelabel-settings/:restaurantId
      await authenticatedPut('/api/whitelabel-settings/current', {
        custom_domain: customDomain || null,
        remove_bce_branding: removeBranding,
        custom_email_header: customEmailHeader || null,
        custom_login_background: customLoginBackground || null,
      });

      console.log('Settings saved successfully');
      await loadSettings();
    } catch (error) {
      console.error('Error saving settings:', error);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: isDark ? colors.dark.background : colors.light.background }]}>
        <Stack.Screen options={{ title: 'White-Label Settings', headerShown: true }} />
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator size="large" color={colors.light.primary} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: isDark ? colors.dark.background : colors.light.background }]}>
      <Stack.Screen options={{ title: 'White-Label Settings', headerShown: true }} />
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={colors.light.primary} />
        }
      >
        <View style={styles.header}>
          <Text style={[styles.title, { color: isDark ? colors.dark.text : colors.light.text }]}>
            White-Label Settings
          </Text>
          <Text style={[styles.subtitle, { color: isDark ? colors.dark.textSecondary : colors.light.textSecondary }]}>
            Customize your brand experience
          </Text>
        </View>

        <View style={[styles.enterpriseBadge, { backgroundColor: colors.light.primary }]}>
          <IconSymbol
            ios_icon_name="star.fill"
            android_material_icon_name="star"
            size={16}
            color="#FFFFFF"
          />
          <Text style={styles.enterpriseBadgeText}>Enterprise Feature</Text>
        </View>

        <View style={[styles.card, { backgroundColor: isDark ? colors.dark.card : colors.light.card }]}>
          <Text style={[styles.cardTitle, { color: isDark ? colors.dark.text : colors.light.text }]}>
            Branding Configuration
          </Text>

          <View style={styles.settingItem}>
            <Text style={[styles.settingLabel, { color: isDark ? colors.dark.text : colors.light.text }]}>
              Custom Domain
            </Text>
            <Text style={[styles.settingDescription, { color: isDark ? colors.dark.textSecondary : colors.light.textSecondary }]}>
              Use your own domain for the platform
            </Text>
            <TextInput
              style={[styles.input, { 
                backgroundColor: isDark ? colors.dark.background : colors.light.background,
                color: isDark ? colors.dark.text : colors.light.text,
                borderColor: isDark ? colors.dark.border : colors.light.border,
              }]}
              placeholder="app.yourcompany.com"
              placeholderTextColor={isDark ? colors.dark.textSecondary : colors.light.textSecondary}
              value={customDomain}
              onChangeText={setCustomDomain}
            />
          </View>

          <View style={styles.settingItem}>
            <View style={styles.switchRow}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.settingLabel, { color: isDark ? colors.dark.text : colors.light.text }]}>
                  Remove BCE Branding
                </Text>
                <Text style={[styles.settingDescription, { color: isDark ? colors.dark.textSecondary : colors.light.textSecondary }]}>
                  Hide all BCE logos and branding
                </Text>
              </View>
              <Switch
                value={removeBranding}
                onValueChange={setRemoveBranding}
                trackColor={{ false: isDark ? colors.dark.border : colors.light.border, true: colors.light.primary }}
                thumbColor="#FFFFFF"
              />
            </View>
          </View>

          <View style={styles.settingItem}>
            <Text style={[styles.settingLabel, { color: isDark ? colors.dark.text : colors.light.text }]}>
              Custom Email Header
            </Text>
            <Text style={[styles.settingDescription, { color: isDark ? colors.dark.textSecondary : colors.light.textSecondary }]}>
              Custom text for email headers
            </Text>
            <TextInput
              style={[styles.input, { 
                backgroundColor: isDark ? colors.dark.background : colors.light.background,
                color: isDark ? colors.dark.text : colors.light.text,
                borderColor: isDark ? colors.dark.border : colors.light.border,
              }]}
              placeholder="Your Company Name"
              placeholderTextColor={isDark ? colors.dark.textSecondary : colors.light.textSecondary}
              value={customEmailHeader}
              onChangeText={setCustomEmailHeader}
            />
          </View>

          <View style={styles.settingItem}>
            <Text style={[styles.settingLabel, { color: isDark ? colors.dark.text : colors.light.text }]}>
              Custom Login Background
            </Text>
            <Text style={[styles.settingDescription, { color: isDark ? colors.dark.textSecondary : colors.light.textSecondary }]}>
              URL to custom login page background image
            </Text>
            <TextInput
              style={[styles.input, { 
                backgroundColor: isDark ? colors.dark.background : colors.light.background,
                color: isDark ? colors.dark.text : colors.light.text,
                borderColor: isDark ? colors.dark.border : colors.light.border,
              }]}
              placeholder="https://yourcompany.com/background.jpg"
              placeholderTextColor={isDark ? colors.dark.textSecondary : colors.light.textSecondary}
              value={customLoginBackground}
              onChangeText={setCustomLoginBackground}
            />
          </View>

          <TouchableOpacity
            style={[styles.saveButton, { backgroundColor: colors.light.primary }]}
            onPress={handleSave}
            disabled={saving}
          >
            {saving ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <Text style={styles.saveButtonText}>Save Settings</Text>
            )}
          </TouchableOpacity>
        </View>

        <View style={[styles.card, { backgroundColor: isDark ? colors.dark.card : colors.light.card }]}>
          <Text style={[styles.cardTitle, { color: isDark ? colors.dark.text : colors.light.text }]}>
            Preview
          </Text>

          <View style={[styles.previewCard, { backgroundColor: isDark ? colors.dark.background : colors.light.primaryLight }]}>
            <Text style={[styles.previewTitle, { color: isDark ? colors.dark.text : colors.light.text }]}>
              Current Configuration
            </Text>
            <Text style={[styles.previewText, { color: isDark ? colors.dark.textSecondary : colors.light.textSecondary }]}>
              Domain: {customDomain || 'Default BCE domain'}
            </Text>
            <Text style={[styles.previewText, { color: isDark ? colors.dark.textSecondary : colors.light.textSecondary }]}>
              Branding: {removeBranding ? 'Hidden' : 'Visible'}
            </Text>
            <Text style={[styles.previewText, { color: isDark ? colors.dark.textSecondary : colors.light.textSecondary }]}>
              Email Header: {customEmailHeader || 'Default'}
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
