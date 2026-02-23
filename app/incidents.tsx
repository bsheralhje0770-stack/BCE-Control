
import React, { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { colors, spacing, borderRadius, typography } from '@/styles/commonStyles';
import { useRouter, Stack } from 'expo-router';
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

interface Incident {
  incident_id: string;
  branch_id: string;
  category: string;
  severity: string;
  description: string;
  status: string;
  created_at: string;
  responsible_user_name: string;
}

interface CAPA {
  capa_id: string;
  incident_id: string;
  action_description: string;
  assigned_to_name: string;
  due_date: string;
  status: string;
  verification_status: string;
}

const IncidentsScreen = () => {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const { t } = useLanguage();
  const router = useRouter();
  const { user } = useAuth();

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [capaItems, setCapaItems] = useState<CAPA[]>([]);
  const [selectedFilter, setSelectedFilter] = useState<string>('All');

  useEffect(() => {
    loadIncidentsData();
  }, []);

  const loadIncidentsData = async () => {
    try {
      console.log('Loading incidents data...');
      // TODO: Backend Integration - GET /api/incidents → [{ incident_id, branch_id, category, severity, description, status, created_at, responsible_user_name }]
      // TODO: Backend Integration - GET /api/capa → [{ capa_id, incident_id, action_description, assigned_to_name, due_date, status, verification_status }]
      // TODO: Backend Integration - GET /api/incidents/critical → critical incidents with branch locked status

      // Mock data
      setIncidents([
        {
          incident_id: '1',
          branch_id: 'branch-1',
          category: 'Sales Drop',
          severity: 'High',
          description: 'Sales dropped 25% compared to last week',
          status: 'Open',
          created_at: '2024-01-15T10:30:00Z',
          responsible_user_name: 'John Doe',
        },
        {
          incident_id: '2',
          branch_id: 'branch-2',
          category: 'QC Failure',
          severity: 'Critical',
          description: 'Critical hygiene violation detected during surprise audit',
          status: 'In Progress',
          created_at: '2024-01-14T14:20:00Z',
          responsible_user_name: 'Jane Smith',
        },
        {
          incident_id: '3',
          branch_id: 'branch-1',
          category: 'Cost Spike',
          severity: 'Medium',
          description: 'Food cost percentage exceeded target for 2 consecutive weeks',
          status: 'Open',
          created_at: '2024-01-13T09:15:00Z',
          responsible_user_name: 'Mike Johnson',
        },
        {
          incident_id: '4',
          branch_id: 'branch-3',
          category: 'Equipment',
          severity: 'Low',
          description: 'Refrigerator temperature fluctuation',
          status: 'Resolved',
          created_at: '2024-01-12T16:45:00Z',
          responsible_user_name: 'Sarah Williams',
        },
      ]);

      setCapaItems([
        {
          capa_id: '1',
          incident_id: '1',
          action_description: 'Review menu pricing and promotional strategy',
          assigned_to_name: 'John Doe',
          due_date: '2024-01-20',
          status: 'In Progress',
          verification_status: 'Pending',
        },
        {
          capa_id: '2',
          incident_id: '2',
          action_description: 'Conduct staff retraining on hygiene protocols',
          assigned_to_name: 'Jane Smith',
          due_date: '2024-01-18',
          status: 'Pending',
          verification_status: 'Pending',
        },
      ]);
    } catch (error) {
      console.error('Error loading incidents data:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    loadIncidentsData();
  };

  const getSeverityColor = (severity: string) => {
    const severityColorMap = {
      Critical: colors.error,
      High: colors.warning,
      Medium: colors.info,
      Low: colors.textSecondary,
    };
    return severityColorMap[severity as keyof typeof severityColorMap] || colors.textSecondary;
  };

  const getStatusColor = (status: string) => {
    const statusColorMap = {
      Open: colors.error,
      'In Progress': colors.warning,
      Resolved: colors.success,
      Closed: colors.textSecondary,
    };
    return statusColorMap[status as keyof typeof statusColorMap] || colors.textSecondary;
  };

  const getCategoryIcon = (category: string) => {
    const categoryIconMap = {
      'Sales Drop': 'trending-down',
      'Cost Spike': 'attach-money',
      'QC Failure': 'warning',
      'HR Issue': 'person',
      Equipment: 'build',
      Other: 'info',
    };
    return categoryIconMap[category as keyof typeof categoryIconMap] || 'info';
  };

  const renderFilterButtons = () => {
    const filters = ['All', 'Critical', 'High', 'Open', 'In Progress'];

    return (
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.filterContainer}
        contentContainerStyle={styles.filterContent}
      >
        {filters.map((filter) => {
          const isSelected = selectedFilter === filter;
          return (
            <TouchableOpacity
              key={filter}
              style={[
                styles.filterButton,
                {
                  backgroundColor: isSelected ? colors.primary : (isDark ? colors.cardDark : colors.cardLight),
                },
              ]}
              onPress={() => setSelectedFilter(filter)}
            >
              <Text
                style={[
                  styles.filterText,
                  {
                    color: isSelected ? '#FFFFFF' : (isDark ? colors.textDark : colors.textLight),
                  },
                ]}
              >
                {filter}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    );
  };

  const renderIncidentsList = () => {
    const filteredIncidents = incidents.filter((incident) => {
      if (selectedFilter === 'All') {
        return true;
      }
      if (selectedFilter === 'Critical' || selectedFilter === 'High') {
        return incident.severity === selectedFilter;
      }
      return incident.status === selectedFilter;
    });

    if (filteredIncidents.length === 0) {
      return (
        <View style={[styles.card, { backgroundColor: isDark ? colors.cardDark : colors.cardLight }]}>
          <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
            No incidents found
          </Text>
        </View>
      );
    }

    return filteredIncidents.map((incident) => {
      const severityColor = getSeverityColor(incident.severity);
      const statusColor = getStatusColor(incident.status);
      const categoryIcon = getCategoryIcon(incident.category);

      return (
        <TouchableOpacity
          key={incident.incident_id}
          style={[styles.card, { backgroundColor: isDark ? colors.cardDark : colors.cardLight }]}
          onPress={() => console.log('View incident details:', incident.incident_id)}
        >
          <View style={styles.incidentHeader}>
            <View style={styles.incidentLeft}>
              <IconSymbol
                ios_icon_name="exclamationmark.triangle.fill"
                android_material_icon_name={categoryIcon}
                size={24}
                color={severityColor}
              />
              <View style={styles.incidentInfo}>
                <Text style={[styles.incidentCategory, { color: isDark ? colors.textDark : colors.textLight }]}>
                  {incident.category}
                </Text>
                <Text style={[styles.incidentDate, { color: colors.textSecondary }]}>
                  {new Date(incident.created_at).toLocaleDateString()}
                </Text>
              </View>
            </View>
            <View style={styles.incidentBadges}>
              <View style={[styles.severityBadge, { backgroundColor: severityColor }]}>
                <Text style={styles.badgeText}>{incident.severity}</Text>
              </View>
              <View style={[styles.statusBadge, { backgroundColor: statusColor }]}>
                <Text style={styles.badgeText}>{incident.status}</Text>
              </View>
            </View>
          </View>
          <Text style={[styles.incidentDescription, { color: isDark ? colors.textDark : colors.textLight }]}>
            {incident.description}
          </Text>
          <View style={styles.incidentFooter}>
            <Text style={[styles.responsibleUser, { color: colors.textSecondary }]}>
              Assigned to: {incident.responsible_user_name}
            </Text>
          </View>
        </TouchableOpacity>
      );
    });
  };

  const renderCAPASection = () => {
    if (capaItems.length === 0) {
      return null;
    }

    return (
      <View style={[styles.card, { backgroundColor: isDark ? colors.cardDark : colors.cardLight }]}>
        <View style={styles.capaHeader}>
          <Text style={[styles.cardTitle, { color: isDark ? colors.textDark : colors.textLight }]}>
            Active CAPA Items
          </Text>
          <IconSymbol
            ios_icon_name="checkmark.seal.fill"
            android_material_icon_name="verified"
            size={24}
            color={colors.primary}
          />
        </View>
        {capaItems.map((capa) => {
          const statusColor = capa.status === 'Completed' ? colors.success : colors.warning;

          return (
            <TouchableOpacity
              key={capa.capa_id}
              style={styles.capaItem}
              onPress={() => console.log('View CAPA details:', capa.capa_id)}
            >
              <View style={styles.capaLeft}>
                <IconSymbol
                  ios_icon_name="checkmark.circle.fill"
                  android_material_icon_name="check-circle"
                  size={20}
                  color={statusColor}
                />
                <View style={styles.capaInfo}>
                  <Text style={[styles.capaDescription, { color: isDark ? colors.textDark : colors.textLight }]}>
                    {capa.action_description}
                  </Text>
                  <Text style={[styles.capaAssigned, { color: colors.textSecondary }]}>
                    {capa.assigned_to_name} • Due: {capa.due_date}
                  </Text>
                </View>
              </View>
              <View style={[styles.capaStatusBadge, { backgroundColor: statusColor }]}>
                <Text style={styles.badgeText}>{capa.status}</Text>
              </View>
            </TouchableOpacity>
          );
        })}
      </View>
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: isDark ? colors.backgroundDark : colors.backgroundLight }]}>
        <Stack.Screen options={{ title: 'Incident Management', headerShown: true }} />
        <ActivityIndicator size="large" color={colors.primary} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: isDark ? colors.backgroundDark : colors.backgroundLight }]}>
      <Stack.Screen options={{ title: 'Incident Management', headerShown: true }} />
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={colors.primary} />
        }
      >
        {renderFilterButtons()}
        {renderCAPASection()}
        {renderIncidentsList()}
        <View style={{ height: 100 }} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.md,
  },
  filterContainer: {
    marginBottom: spacing.md,
  },
  filterContent: {
    gap: spacing.sm,
  },
  filterButton: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.full,
  },
  filterText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium as any,
  },
  card: {
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold as any,
  },
  emptyText: {
    fontSize: typography.sizes.md,
    textAlign: 'center',
  },
  incidentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.md,
  },
  incidentLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    flex: 1,
  },
  incidentInfo: {
    gap: spacing.xs,
  },
  incidentCategory: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold as any,
  },
  incidentDate: {
    fontSize: typography.sizes.sm,
  },
  incidentBadges: {
    gap: spacing.xs,
    alignItems: 'flex-end',
  },
  severityBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.sm,
  },
  statusBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.sm,
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.semibold as any,
  },
  incidentDescription: {
    fontSize: typography.sizes.md,
    marginBottom: spacing.md,
    lineHeight: 20,
  },
  incidentFooter: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: spacing.sm,
  },
  responsibleUser: {
    fontSize: typography.sizes.sm,
  },
  capaHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  capaItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  capaLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    flex: 1,
  },
  capaInfo: {
    gap: spacing.xs,
    flex: 1,
  },
  capaDescription: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.medium as any,
  },
  capaAssigned: {
    fontSize: typography.sizes.sm,
  },
  capaStatusBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.sm,
  },
});

export default IncidentsScreen;
