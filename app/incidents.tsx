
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
  Modal,
} from 'react-native';

// Flat color aliases for this file
const C = {
  primary: colors.light.primary,
  secondary: colors.light.secondary,
  success: colors.light.success,
  warning: colors.light.warning,
  error: colors.light.error,
  info: colors.light.secondary,
  text: colors.light.text,
  textSecondary: colors.light.textSecondary,
  background: colors.light.background,
  card: colors.light.card,
  surface: colors.light.card,
  border: colors.light.border,
  white: '#FFFFFF',
};
import { useLanguage } from '@/contexts/LanguageContext';
import { IconSymbol } from '@/components/IconSymbol';
import { useRouter, Stack } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { authenticatedGet, authenticatedPut } from '@/utils/api';

interface Incident {
  incident_id: string;
  branch_id: string;
  category: string;
  severity: string;
  description: string;
  status: string;
  created_at: string;
  responsible_user_name: string;
  has_rca: boolean;
  rca_approved: boolean;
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

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.md,
    paddingBottom: 100,
  },
  filterContainer: {
    flexDirection: 'row',
    marginBottom: spacing.md,
    gap: spacing.sm,
  },
  filterButton: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: borderRadius.md,
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: C.border,
  },
  filterButtonActive: {
    backgroundColor: C.primary,
    borderColor: C.primary,
  },
  filterButtonText: {
    fontSize: typography.sizes.sm,
    color: C.text,
  },
  filterButtonTextActive: {
    color: C.white,
  },
  incidentCard: {
    backgroundColor: C.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    marginBottom: spacing.md,
    borderLeftWidth: 4,
  },
  incidentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.sm,
  },
  incidentCategory: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
    color: C.text,
  },
  incidentDescription: {
    fontSize: typography.sizes.md,
    color: C.text,
    marginBottom: spacing.sm,
  },
  incidentMeta: {
    fontSize: typography.sizes.sm,
    color: C.textSecondary,
    marginBottom: spacing.xs,
  },
  badge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.sm,
    alignSelf: 'flex-start',
  },
  badgeText: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.semibold,
    color: C.white,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    fontSize: typography.sizes.md,
    color: C.textSecondary,
    textAlign: 'center',
    marginTop: spacing.xl,
  },
  sectionTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
    color: C.text,
    marginTop: spacing.lg,
    marginBottom: spacing.md,
  },
  capaCard: {
    backgroundColor: C.background,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  capaDescription: {
    fontSize: typography.sizes.md,
    color: C.text,
    marginBottom: spacing.xs,
  },
  capaAssigned: {
    fontSize: typography.sizes.sm,
    color: C.textSecondary,
  },
  button: {
    backgroundColor: C.primary,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: borderRadius.md,
    alignItems: 'center',
    marginTop: spacing.sm,
  },
  buttonText: {
    color: C.white,
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
  },
  warningBadge: {
    backgroundColor: C.warning,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.sm,
    marginTop: spacing.sm,
    alignSelf: 'flex-start',
  },
  warningText: {
    fontSize: typography.sizes.xs,
    color: C.white,
    fontWeight: typography.weights.semibold,
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalContent: {
    backgroundColor: C.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    width: '80%',
  },
  modalTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
    color: C.text,
    marginBottom: spacing.md,
  },
  modalText: {
    fontSize: typography.sizes.md,
    color: C.text,
    marginBottom: spacing.md,
    lineHeight: 22,
  },
  modalButtons: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  modalButton: {
    flex: 1,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.md,
    alignItems: 'center',
  },
  modalButtonPrimary: {
    backgroundColor: C.primary,
  },
  modalButtonSecondary: {
    backgroundColor: C.border,
  },
});

export default function IncidentsScreen() {
  const colorScheme = useColorScheme();
  const { t } = useLanguage();
  const router = useRouter();
  const { user } = useAuth();

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [capas, setCapas] = useState<CAPA[]>([]);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [showCloseWarning, setShowCloseWarning] = useState(false);
  const [selectedIncident, setSelectedIncident] = useState<Incident | null>(null);

  useEffect(() => {
    loadIncidentsData();
  }, [filterStatus]);

  const loadIncidentsData = async () => {
    if (!user?.id) return;

    try {
      setLoading(true);
      console.log('Loading incidents data...');

      // Fetch incidents
      const statusParam = filterStatus !== 'all' ? `?status=${encodeURIComponent(filterStatus)}` : '';
      console.log('[API] Requesting /api/incidents' + statusParam);
      try {
        const incidentsData = await authenticatedGet<Incident[]>(`/api/incidents${statusParam}`);
        setIncidents(incidentsData || []);
      } catch (err) {
        console.warn('[API] Incidents not available:', err);
        setIncidents([]);
      }

      // Fetch CAPA items
      console.log('[API] Requesting /api/capa');
      try {
        const capaData = await authenticatedGet<CAPA[]>('/api/capa');
        setCapas(capaData || []);
      } catch (err) {
        console.warn('[API] CAPA not available:', err);
        setCapas([]);
      }

      console.log('Incidents data loaded successfully');
    } catch (error) {
      console.error('Error loading incidents data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadIncidentsData();
    setRefreshing(false);
  };

  const handleCloseIncident = async (incident: Incident) => {
    if (!incident.has_rca || !incident.rca_approved) {
      setSelectedIncident(incident);
      setShowCloseWarning(true);
    } else {
      // Proceed with closing
      try {
        console.log('[API] Requesting PUT /api/incidents/' + incident.incident_id);
        await authenticatedPut(`/api/incidents/${incident.incident_id}`, { status: 'Closed' });
        console.log('Incident closed successfully:', incident.incident_id);
        await loadIncidentsData();
      } catch (error) {
        console.error('Error closing incident:', error);
      }
    }
  };

  const getSeverityColor = (severity: string) => {
    const severityValue = severity.toLowerCase();
    if (severityValue === 'low') return C.success;
    if (severityValue === 'medium') return C.warning;
    if (severityValue === 'high') return C.error;
    return C.error;
  };

  const getStatusColor = (status: string) => {
    const statusValue = status.toLowerCase();
    if (statusValue === 'open') return C.error;
    if (statusValue === 'in progress') return C.warning;
    if (statusValue === 'resolved') return C.info;
    return C.success;
  };

  const getCategoryIcon = (category: string) => {
    const categoryValue = category.toLowerCase();
    if (categoryValue.includes('cost')) return 'attach-money';
    if (categoryValue.includes('qc') || categoryValue.includes('quality')) return 'verified';
    if (categoryValue.includes('hr')) return 'person';
    if (categoryValue.includes('sales')) return 'trending-down';
    return 'warning';
  };

  const renderFilterButtons = () => {
    const filters = ['all', 'open', 'in progress', 'resolved', 'closed'];

    return (
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterContainer}>
        {filters.map((filter) => {
          const isActive = filterStatus === filter;
          const filterLabel = filter.charAt(0).toUpperCase() + filter.slice(1);
          
          return (
            <TouchableOpacity
              key={filter}
              style={[styles.filterButton, isActive && styles.filterButtonActive]}
              onPress={() => setFilterStatus(filter)}
            >
              <Text style={[styles.filterButtonText, isActive && styles.filterButtonTextActive]}>
                {filterLabel}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    );
  };

  const renderIncidentsList = () => {
    const filteredIncidents = filterStatus === 'all' 
      ? incidents 
      : incidents.filter(i => i.status.toLowerCase() === filterStatus);

    if (filteredIncidents.length === 0) {
      const emptyMessage = `No ${filterStatus === 'all' ? '' : filterStatus} incidents found`;
      return <Text style={styles.emptyText}>{emptyMessage}</Text>;
    }

    return filteredIncidents.map((incident) => {
      const severityColor = getSeverityColor(incident.severity);
      const statusColor = getStatusColor(incident.status);
      const categoryIcon = getCategoryIcon(incident.category);
      const canClose = incident.status.toLowerCase() !== 'closed';

      return (
        <View key={incident.incident_id} style={[styles.incidentCard, { borderLeftColor: severityColor }]}>
          <View style={styles.incidentHeader}>
            <View style={{ flex: 1 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: spacing.xs }}>
                <IconSymbol 
                  ios_icon_name="exclamationmark.triangle" 
                  android_material_icon_name={categoryIcon} 
                  size={16} 
                  color={C.text} 
                />
                <Text style={[styles.incidentCategory, { marginLeft: spacing.xs }]}>
                  {incident.category}
                </Text>
              </View>
            </View>
            <View style={[styles.badge, { backgroundColor: severityColor }]}>
              <Text style={styles.badgeText}>{incident.severity}</Text>
            </View>
          </View>

          <Text style={styles.incidentDescription}>{incident.description}</Text>

          <Text style={styles.incidentMeta}>
            Responsible: {incident.responsible_user_name}
          </Text>
          <Text style={styles.incidentMeta}>
            Created: {new Date(incident.created_at).toLocaleDateString()}
          </Text>

          <View style={[styles.badge, { backgroundColor: statusColor, marginTop: spacing.sm }]}>
            <Text style={styles.badgeText}>{incident.status}</Text>
          </View>

          {!incident.has_rca && (
            <View style={styles.warningBadge}>
              <Text style={styles.warningText}>⚠️ RCA Required</Text>
            </View>
          )}

          {incident.has_rca && !incident.rca_approved && (
            <View style={styles.warningBadge}>
              <Text style={styles.warningText}>⚠️ RCA Pending Approval</Text>
            </View>
          )}

          <View style={{ flexDirection: 'row', gap: spacing.sm, marginTop: spacing.sm }}>
            <TouchableOpacity
              style={[styles.button, { flex: 1 }]}
              onPress={() => router.push(`/root-cause-analysis?incidentId=${incident.incident_id}`)}
            >
              <Text style={styles.buttonText}>
                {incident.has_rca ? 'View RCA' : 'Create RCA'}
              </Text>
            </TouchableOpacity>

            {canClose && (
              <TouchableOpacity
                style={[styles.button, { flex: 1, backgroundColor: C.success }]}
                onPress={() => handleCloseIncident(incident)}
              >
                <Text style={styles.buttonText}>Close</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      );
    });
  };

  const renderCAPASection = () => {
    if (capas.length === 0) return null;

    return (
      <>
        <Text style={styles.sectionTitle}>Corrective Actions (CAPA)</Text>
        {capas.map((capa) => {
          const statusColor = getStatusColor(capa.status);
          
          return (
            <View key={capa.capa_id} style={styles.capaCard}>
              <Text style={styles.capaDescription}>{capa.action_description}</Text>
              <Text style={styles.capaAssigned}>
                Assigned to: {capa.assigned_to_name}
              </Text>
              <Text style={styles.capaAssigned}>
                Due: {new Date(capa.due_date).toLocaleDateString()}
              </Text>
              <View style={[styles.badge, { backgroundColor: statusColor, marginTop: spacing.sm }]}>
                <Text style={styles.badgeText}>{capa.status}</Text>
              </View>
            </View>
          );
        })}
      </>
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: C.background }]}>
        <Stack.Screen options={{ title: 'Incidents', headerShown: true }} />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={C.primary} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: C.background }]}>
      <Stack.Screen options={{ title: 'Incidents', headerShown: true }} />
      
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />}
      >
        {renderFilterButtons()}
        {renderIncidentsList()}
        {renderCAPASection()}
      </ScrollView>

      <Modal
        visible={showCloseWarning}
        transparent
        animationType="fade"
        onRequestClose={() => setShowCloseWarning(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Cannot Close Incident</Text>
            <Text style={styles.modalText}>
              This incident cannot be closed because:
              {'\n\n'}
              {!selectedIncident?.has_rca && '• Root Cause Analysis (RCA) is not completed\n'}
              {selectedIncident?.has_rca && !selectedIncident?.rca_approved && '• RCA is not approved by reviewer\n'}
              {'\n'}
              Please complete the RCA with at least 3 WHY levels and get it approved before closing this incident.
            </Text>
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalButtonPrimary]}
                onPress={() => {
                  setShowCloseWarning(false);
                  if (selectedIncident) {
                    router.push(`/root-cause-analysis?incidentId=${selectedIncident.incident_id}`);
                  }
                }}
              >
                <Text style={styles.buttonText}>Go to RCA</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalButtonSecondary]}
                onPress={() => setShowCloseWarning(false)}
              >
                <Text style={[styles.buttonText, { color: C.text }]}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
