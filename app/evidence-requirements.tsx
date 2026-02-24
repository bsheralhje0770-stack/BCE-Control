
import React, { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { colors, spacing, borderRadius, typography } from '@/styles/commonStyles';
import { useLanguage } from '@/contexts/LanguageContext';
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
  TextInput,
  Switch,
} from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { IconSymbol } from '@/components/IconSymbol';
import { SafeAreaView } from 'react-native-safe-area-context';
import { authenticatedGet, authenticatedPost, authenticatedPut, authenticatedDelete } from '@/utils/api';

interface EvidenceRequirement {
  er_id: string;
  process: string;
  evidence_type: string;
  required: boolean;
  min_count: number;
  notes: string;
}

const PROCESS_OPTIONS = ['Receiving', 'Cleaning', 'TempLog', 'Closing', 'Dispatch', 'QC', 'CAPA'];
const EVIDENCE_TYPE_OPTIONS = ['Photo', 'File', 'Signature'];

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.md,
    paddingBottom: 100,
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
    fontSize: typography.sizes.md,
    opacity: 0.7,
  },
  card: {
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  requirementItem: {
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  requirementLeft: {
    flex: 1,
  },
  requirementProcess: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
    marginBottom: spacing.xs,
  },
  requirementType: {
    fontSize: typography.sizes.sm,
    opacity: 0.8,
    marginBottom: spacing.xs,
  },
  requirementCount: {
    fontSize: typography.sizes.xs,
    opacity: 0.6,
  },
  requirementNotes: {
    fontSize: typography.sizes.xs,
    opacity: 0.6,
    marginTop: spacing.xs,
    fontStyle: 'italic',
  },
  actionButtons: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  button: {
    flex: 1,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.md,
    alignItems: 'center',
  },
  buttonText: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
  },
  createButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.md,
    borderRadius: borderRadius.md,
    marginBottom: spacing.md,
  },
  createButtonText: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
    marginLeft: spacing.sm,
  },
  emptyState: {
    padding: spacing.xl,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: typography.sizes.md,
    opacity: 0.6,
    textAlign: 'center',
    marginTop: spacing.sm,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: '90%',
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    maxHeight: '80%',
  },
  modalTitle: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
    marginBottom: spacing.md,
  },
  input: {
    borderWidth: 1,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginBottom: spacing.md,
    fontSize: typography.sizes.md,
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  switchLabel: {
    fontSize: typography.sizes.md,
  },
  pickerButton: {
    borderWidth: 1,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  pickerButtonText: {
    fontSize: typography.sizes.md,
  },
  loader: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default function EvidenceRequirementsScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const { t } = useLanguage();
  const router = useRouter();
  const { user } = useAuth();

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [requirements, setRequirements] = useState<EvidenceRequirement[]>([]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedProcess, setSelectedProcess] = useState('Closing');
  const [selectedType, setSelectedType] = useState('Photo');
  const [isRequired, setIsRequired] = useState(true);
  const [minCount, setMinCount] = useState('1');
  const [notes, setNotes] = useState('');

  const backgroundColor = isDark ? colors.dark.background : colors.light.background;
  const textColor = isDark ? colors.dark.text : colors.light.text;
  const cardColor = isDark ? colors.dark.card : colors.light.card;

  useEffect(() => {
    loadRequirements();
  }, []);

  const loadRequirements = async () => {
    try {
      console.log('[API] Loading evidence requirements...');
      const data = await authenticatedGet<EvidenceRequirement[]>('/api/evidence-requirements');
      setRequirements(data);
    } catch (error) {
      console.error('Error loading requirements:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    loadRequirements();
  };

  const handleCreateRequirement = async () => {
    try {
      console.log('[API] Creating evidence requirement...');
      const minCountNum = parseInt(minCount) || 1;
      await authenticatedPost('/api/evidence-requirements', {
        process: selectedProcess,
        evidence_type: selectedType,
        required: isRequired,
        min_count: minCountNum,
        notes: notes || undefined,
      });
      setShowCreateModal(false);
      setSelectedProcess('Closing');
      setSelectedType('Photo');
      setIsRequired(true);
      setMinCount('1');
      setNotes('');
      loadRequirements();
    } catch (error) {
      console.error('Error creating requirement:', error);
    }
  };

  const handleToggleRequired = async (erId: string, required: boolean) => {
    try {
      console.log('[API] Toggling requirement:', erId, required);
      await authenticatedPut(`/api/evidence-requirements/${erId}`, { required });
      loadRequirements();
    } catch (error) {
      console.error('Error toggling requirement:', error);
    }
  };

  const handleDeleteRequirement = async (erId: string) => {
    try {
      console.log('[API] Deleting requirement:', erId);
      await authenticatedDelete(`/api/evidence-requirements/${erId}`);
      loadRequirements();
    } catch (error) {
      console.error('Error deleting requirement:', error);
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor }]}>
        <Stack.Screen options={{ title: 'Evidence Requirements', headerShown: true }} />
        <View style={styles.loader}>
          <ActivityIndicator size="large" color={colors.light.primary} />
        </View>
      </SafeAreaView>
    );
  }

  const requiredCount = requirements.filter(r => r.required).length;
  const requiredCountText = `${requiredCount}`;
  const requirementsText = requiredCount === 1 ? 'Required Process' : 'Required Processes';

  return (
    <SafeAreaView style={[styles.container, { backgroundColor }]}>
      <Stack.Screen options={{ title: 'Evidence Requirements', headerShown: true }} />
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
      >
        <View style={styles.header}>
          <Text style={[styles.title, { color: textColor }]}>Evidence Requirements</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Text style={[styles.subtitle, { color: textColor }]}>{requiredCountText}</Text>
            <Text style={[styles.subtitle, { color: textColor, marginLeft: spacing.xs }]}>
              {requirementsText}
            </Text>
          </View>
        </View>

        <TouchableOpacity
          style={[styles.createButton, { backgroundColor: colors.light.primary }]}
          onPress={() => setShowCreateModal(true)}
        >
          <IconSymbol
            ios_icon_name="plus.circle.fill"
            android_material_icon_name="add-circle"
            size={24}
            color="#fff"
          />
          <Text style={[styles.createButtonText, { color: '#fff' }]}>
            Add Requirement
          </Text>
        </TouchableOpacity>

        <View style={[styles.card, { backgroundColor: cardColor }]}>
          {requirements.length === 0 ? (
            <View style={styles.emptyState}>
              <IconSymbol
                ios_icon_name="camera.fill"
                android_material_icon_name="camera"
                size={48}
                color={textColor}
              />
              <Text style={[styles.emptyText, { color: textColor }]}>
                No evidence requirements configured
              </Text>
            </View>
          ) : (
            requirements.map((requirement) => {
              const processText = requirement.process;
              const typeText = requirement.evidence_type;
              const countText = `Min: ${requirement.min_count}`;
              const notesText = requirement.notes;

              return (
                <View
                  key={requirement.er_id}
                  style={[styles.requirementItem, { backgroundColor: isDark ? '#1f2937' : '#f3f4f6' }]}
                >
                  <View style={styles.requirementLeft}>
                    <Text style={[styles.requirementProcess, { color: textColor }]}>
                      {processText}
                    </Text>
                    <Text style={[styles.requirementType, { color: textColor }]}>{typeText}</Text>
                    <Text style={[styles.requirementCount, { color: textColor }]}>{countText}</Text>
                    {notesText && (
                      <Text style={[styles.requirementNotes, { color: textColor }]}>
                        {notesText}
                      </Text>
                    )}
                    <View style={styles.actionButtons}>
                      <TouchableOpacity
                        style={[styles.button, { backgroundColor: '#ef4444' }]}
                        onPress={() => handleDeleteRequirement(requirement.er_id)}
                      >
                        <Text style={[styles.buttonText, { color: '#fff' }]}>Delete</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                  <Switch
                    value={requirement.required}
                    onValueChange={(value) => handleToggleRequired(requirement.er_id, value)}
                    trackColor={{ false: '#767577', true: colors.light.primary }}
                    thumbColor="#fff"
                  />
                </View>
              );
            })
          )}
        </View>
      </ScrollView>

      <Modal
        visible={showCreateModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowCreateModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: cardColor }]}>
            <Text style={[styles.modalTitle, { color: textColor }]}>
              Add Evidence Requirement
            </Text>

            <Text style={[styles.switchLabel, { color: textColor, marginBottom: spacing.sm }]}>
              Process:
            </Text>
            <View
              style={[
                styles.pickerButton,
                {
                  backgroundColor: backgroundColor,
                  borderColor: isDark ? '#374151' : '#d1d5db',
                },
              ]}
            >
              <Text style={[styles.pickerButtonText, { color: textColor }]}>
                {selectedProcess}
              </Text>
            </View>

            <Text style={[styles.switchLabel, { color: textColor, marginBottom: spacing.sm }]}>
              Evidence Type:
            </Text>
            <View
              style={[
                styles.pickerButton,
                {
                  backgroundColor: backgroundColor,
                  borderColor: isDark ? '#374151' : '#d1d5db',
                },
              ]}
            >
              <Text style={[styles.pickerButtonText, { color: textColor }]}>
                {selectedType}
              </Text>
            </View>

            <Text style={[styles.switchLabel, { color: textColor, marginBottom: spacing.sm }]}>
              Minimum Count:
            </Text>
            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: backgroundColor,
                  color: textColor,
                  borderColor: isDark ? '#374151' : '#d1d5db',
                },
              ]}
              placeholder="1"
              placeholderTextColor={isDark ? '#6b7280' : '#9ca3af'}
              value={minCount}
              onChangeText={setMinCount}
              keyboardType="number-pad"
            />

            <Text style={[styles.switchLabel, { color: textColor, marginBottom: spacing.sm }]}>
              Notes:
            </Text>
            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: backgroundColor,
                  color: textColor,
                  borderColor: isDark ? '#374151' : '#d1d5db',
                  height: 80,
                  textAlignVertical: 'top',
                },
              ]}
              placeholder="Optional notes"
              placeholderTextColor={isDark ? '#6b7280' : '#9ca3af'}
              value={notes}
              onChangeText={setNotes}
              multiline
            />

            <View style={styles.switchRow}>
              <Text style={[styles.switchLabel, { color: textColor }]}>Required</Text>
              <Switch
                value={isRequired}
                onValueChange={setIsRequired}
                trackColor={{ false: '#767577', true: colors.primary }}
                thumbColor="#fff"
              />
            </View>

            <View style={styles.actionButtons}>
              <TouchableOpacity
                style={[styles.button, { backgroundColor: '#6b7280' }]}
                onPress={() => setShowCreateModal(false)}
              >
                <Text style={[styles.buttonText, { color: '#fff' }]}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.button, { backgroundColor: colors.light.primary }]}
                onPress={handleCreateRequirement}
              >
                <Text style={[styles.buttonText, { color: '#fff' }]}>Create</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
