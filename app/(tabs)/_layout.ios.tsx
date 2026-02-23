
import { NativeTabs, Icon, Label } from 'expo-router/unstable-native-tabs';
import React from 'react';

export default function TabLayout() {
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
      <NativeTabs.Trigger name="sales">
        <Label>Sales</Label>
        <Icon sf={{ default: 'chart.bar', selected: 'chart.bar.fill' }} drawable="bar-chart" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="hr">
        <Label>HR</Label>
        <Icon sf={{ default: 'person.2', selected: 'person.2.fill' }} drawable="group" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="kpi">
        <Label>KPI</Label>
        <Icon sf={{ default: 'chart.line.uptrend.xyaxis', selected: 'chart.line.uptrend.xyaxis' }} drawable="trending-up" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="quality">
        <Label>Quality</Label>
        <Icon sf={{ default: 'checkmark.seal', selected: 'checkmark.seal.fill' }} drawable="verified" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="ai-analytics">
        <Label>AI</Label>
        <Icon sf={{ default: 'brain', selected: 'brain.fill' }} drawable="lightbulb" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="pos-connector">
        <Label>POS</Label>
        <Icon sf={{ default: 'link', selected: 'link' }} drawable="link" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="franchise">
        <Label>Franchise</Label>
        <Icon sf={{ default: 'building.2', selected: 'building.2.fill' }} drawable="store" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="profile">
        <Label>Profile</Label>
        <Icon sf={{ default: 'person.circle', selected: 'person.circle.fill' }} drawable="account-circle" />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
