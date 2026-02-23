
import React from 'react';
import { NativeTabs, Icon, Label } from 'expo-router/unstable-native-tabs';

export default function TabLayout() {
  return (
    <NativeTabs>
      <NativeTabs.Trigger key="home" name="(home)">
        <Icon sf="house.fill" />
        <Label>Dashboard</Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger key="operations" name="operations">
        <Icon sf="checklist" />
        <Label>Operations</Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger key="sales" name="sales">
        <Icon sf="chart.bar.fill" />
        <Label>Sales</Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger key="hr" name="hr">
        <Icon sf="person.2.fill" />
        <Label>HR</Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger key="kpi" name="kpi">
        <Icon sf="chart.line.uptrend.xyaxis" />
        <Label>KPI</Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger key="quality" name="quality">
        <Icon sf="checkmark.seal.fill" />
        <Label>Quality</Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger key="profile" name="profile">
        <Icon sf="person.circle.fill" />
        <Label>Profile</Label>
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
