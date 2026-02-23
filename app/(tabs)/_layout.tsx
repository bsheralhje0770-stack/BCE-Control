
import { Tabs } from 'expo-router';
import React from 'react';
import { Platform } from 'react-native';
import { IconSymbol } from '@/components/IconSymbol';
import { colors } from '@/styles/commonStyles';
import { useColorScheme } from 'react-native';

export default function TabLayout() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.light.primary,
        tabBarInactiveTintColor: isDark ? colors.dark.textSecondary : colors.light.textSecondary,
        headerShown: false,
        tabBarStyle: {
          backgroundColor: isDark ? colors.dark.card : colors.light.card,
          borderTopWidth: 1,
          borderTopColor: isDark ? colors.dark.border : colors.light.border,
          paddingBottom: Platform.OS === 'ios' ? 20 : 8,
          height: Platform.OS === 'ios' ? 88 : 64,
        },
      }}
    >
      <Tabs.Screen
        name="(home)"
        options={{
          title: 'Dashboard',
          tabBarIcon: ({ color }) => (
            <IconSymbol
              ios_icon_name="house"
              android_material_icon_name="home"
              color={color}
              size={24}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="operations"
        options={{
          title: 'Operations',
          tabBarIcon: ({ color }) => (
            <IconSymbol
              ios_icon_name="checklist"
              android_material_icon_name="checklist"
              color={color}
              size={24}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="kpi"
        options={{
          title: 'KPI',
          tabBarIcon: ({ color }) => (
            <IconSymbol
              ios_icon_name="chart.line.uptrend.xyaxis"
              android_material_icon_name="trending-up"
              color={color}
              size={24}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="alerts"
        options={{
          title: 'Alerts',
          tabBarIcon: ({ color }) => (
            <IconSymbol
              ios_icon_name="bell"
              android_material_icon_name="notifications"
              color={color}
              size={24}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'More',
          tabBarIcon: ({ color }) => (
            <IconSymbol
              ios_icon_name="ellipsis.circle"
              android_material_icon_name="more-horiz"
              color={color}
              size={24}
            />
          ),
        }}
      />
      {/* Hidden tabs - accessible via navigation but not shown in tab bar */}
      <Tabs.Screen
        name="sales"
        options={{
          href: null,
        }}
      />
      <Tabs.Screen
        name="hr"
        options={{
          href: null,
        }}
      />
      <Tabs.Screen
        name="quality"
        options={{
          href: null,
        }}
      />
      <Tabs.Screen
        name="ai-analytics"
        options={{
          href: null,
        }}
      />
      <Tabs.Screen
        name="pos-connector"
        options={{
          href: null,
        }}
      />
      <Tabs.Screen
        name="franchise"
        options={{
          href: null,
        }}
      />
    </Tabs>
  );
}
