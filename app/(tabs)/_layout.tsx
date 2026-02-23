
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
        name="sales"
        options={{
          title: 'Sales',
          tabBarIcon: ({ color }) => (
            <IconSymbol
              ios_icon_name="chart.bar"
              android_material_icon_name="bar-chart"
              color={color}
              size={24}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="hr"
        options={{
          title: 'HR',
          tabBarIcon: ({ color }) => (
            <IconSymbol
              ios_icon_name="person.2"
              android_material_icon_name="group"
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
        name="quality"
        options={{
          title: 'Quality',
          tabBarIcon: ({ color }) => (
            <IconSymbol
              ios_icon_name="checkmark.seal.fill"
              android_material_icon_name="verified"
              color={color}
              size={24}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="ai-analytics"
        options={{
          title: 'AI',
          tabBarIcon: ({ color }) => (
            <IconSymbol
              ios_icon_name="brain"
              android_material_icon_name="lightbulb"
              color={color}
              size={24}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="pos-connector"
        options={{
          title: 'POS',
          tabBarIcon: ({ color }) => (
            <IconSymbol
              ios_icon_name="link"
              android_material_icon_name="link"
              color={color}
              size={24}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="franchise"
        options={{
          title: 'Franchise',
          tabBarIcon: ({ color }) => (
            <IconSymbol
              ios_icon_name="building.2"
              android_material_icon_name="store"
              color={color}
              size={24}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ color }) => (
            <IconSymbol
              ios_icon_name="person.circle"
              android_material_icon_name="account-circle"
              color={color}
              size={24}
            />
          ),
        }}
      />
    </Tabs>
  );
}
