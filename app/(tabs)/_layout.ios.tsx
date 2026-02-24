
import { NativeTabs, Icon, Label } from 'expo-router/unstable-native-tabs';
import React from 'react';
import { colors } from '@/styles/commonStyles';
import { useColorScheme } from 'react-native';

export default function TabLayout() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  return (
    <NativeTabs>
      <NativeTabs.Trigger name="(home)">
        <Label>Dashboard</Label>
        <Icon sf={{ default: 'house', selected: 'house.fill' }} drawable="home" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="operations">
        <Label>Operations</Label>
        <Icon sf={{ default: 'checklist', selected: 'checklist' }} drawable="checklist" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="kpi">
        <Label>KPI</Label>
        <Icon sf={{ default: 'chart.line.uptrend.xyaxis', selected: 'chart.line.uptrend.xyaxis' }} drawable="trending-up" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="alerts">
        <Label>Alerts</Label>
        <Icon sf={{ default: 'bell', selected: 'bell.fill' }} drawable="notifications" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="profile">
        <Label>More</Label>
        <Icon sf={{ default: 'ellipsis.circle', selected: 'ellipsis.circle.fill' }} drawable="more-horiz" />
      </NativeTabs.Trigger>
      {/* Hidden tabs */}
      <NativeTabs.Trigger name="sales" hidden />
      <NativeTabs.Trigger name="hr" hidden />
      <NativeTabs.Trigger name="quality" hidden />
      <NativeTabs.Trigger name="ai-analytics" hidden />
      <NativeTabs.Trigger name="pos-connector" hidden />
      <NativeTabs.Trigger name="franchise" hidden />
    </NativeTabs>
  );
}
