
import React, { useEffect, useState } from 'react';
import { authenticatedGet } from '@/utils/api';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  useColorScheme,
  RefreshControl,
} from 'react-native';
import { useAuth } from '@/contexts/AuthContext';
import { colors, spacing, borderRadius, typography } from '@/styles/commonStyles';
import { useLanguage } from '@/contexts/LanguageContext';
import { Stack } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

interface CopilotQuery {
  query_id: string;
  question: string;
  response: string;
  created_at: string;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.md,
    paddingBottom: 100,
  },
  queryCard: {
    backgroundColor: colors.light.card,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  question: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
    color: colors.light.text,
    marginBottom: spacing.sm,
  },
  response: {
    fontSize: typography.sizes.md,
    color: colors.light.textSecondary,
    lineHeight: 22,
    marginBottom: spacing.sm,
  },
  timestamp: {
    fontSize: typography.sizes.sm,
    color: colors.light.textSecondary,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    fontSize: typography.sizes.md,
    color: colors.light.textSecondary,
    textAlign: 'center',
    marginTop: spacing.xl,
  },
});

export default function CopilotHistoryScreen() {
  const colorScheme = useColorScheme();
  const { t } = useLanguage();
  const { user } = useAuth();

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [queries, setQueries] = useState<CopilotQuery[]>([]);

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    if (!user?.id) return;

    try {
      setLoading(true);
      console.log('[API] Requesting /api/copilot/history?limit=50');
      const data = await authenticatedGet<CopilotQuery[]>('/api/copilot/history?limit=50');
      setQueries(data || []);
      console.log('Copilot history loaded successfully');
    } catch (error) {
      console.error('Error loading copilot history:', error);
      setQueries([]);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadHistory();
    setRefreshing(false);
  };

  if (loading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.light.background }]}>
        <Stack.Screen options={{ title: 'Copilot History', headerShown: true }} />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.light.primary} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.light.background }]}>
      <Stack.Screen options={{ title: 'Copilot History', headerShown: true }} />
      
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />}
      >
        {queries.length === 0 ? (
          <Text style={styles.emptyText}>No queries yet. Ask Copilot a question!</Text>
        ) : (
          queries.map((query) => (
            <View key={query.query_id} style={styles.queryCard}>
              <Text style={styles.question}>Q: {query.question}</Text>
              <Text style={styles.response}>{query.response}</Text>
              <Text style={styles.timestamp}>
                {new Date(query.created_at).toLocaleString()}
              </Text>
            </View>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
