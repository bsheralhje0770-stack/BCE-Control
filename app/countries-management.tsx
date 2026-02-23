
import React, { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { authenticatedGet, authenticatedPost, authenticatedPut } from '@/utils/api';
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
  TextInput,
} from 'react-native';
import { useLanguage } from '@/contexts/LanguageContext';
import { IconSymbol } from '@/components/IconSymbol';
import { Stack } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

interface Country {
  country_id: string;
  name: string;
  currency: string;
  timezone_default: string;
  tax_rules_json: any;
  labor_law_rules_json: any;
  food_safety_rules_json: any;
}

interface ExchangeRate {
  rate_id: string;
  from_currency: string;
  to_currency: string;
  rate: number;
  updated_at: string;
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
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  cardTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.semibold,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.md,
  },
  addButtonText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
    color: '#FFFFFF',
  },
  countryItem: {
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  countryName: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
    marginBottom: spacing.xs,
  },
  countryDetails: {
    fontSize: typography.sizes.sm,
    marginBottom: spacing.xs,
  },
  rateItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
  },
  rateText: {
    fontSize: typography.sizes.md,
  },
  rateValue: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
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
  modalButtons: {
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: spacing.md,
  },
  modalButton: {
    flex: 1,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.md,
    alignItems: 'center',
  },
  modalButtonText: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
  },
  converterCard: {
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginTop: spacing.md,
  },
  converterRow: {
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  converterInput: {
    flex: 1,
  },
  convertButton: {
    paddingVertical: spacing.md,
    borderRadius: borderRadius.md,
    alignItems: 'center',
  },
  convertButtonText: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
    color: '#FFFFFF',
  },
  resultText: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
    textAlign: 'center',
    marginTop: spacing.md,
  },
});

export default function CountriesManagementScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const { t } = useLanguage();
  const { user } = useAuth();

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [countries, setCountries] = useState<Country[]>([]);
  const [exchangeRates, setExchangeRates] = useState<ExchangeRate[]>([]);
  const [showCountryModal, setShowCountryModal] = useState(false);
  const [showRateModal, setShowRateModal] = useState(false);

  // Country form
  const [countryName, setCountryName] = useState('');
  const [countryCurrency, setCountryCurrency] = useState('');
  const [countryTimezone, setCountryTimezone] = useState('');

  // Exchange rate form
  const [fromCurrency, setFromCurrency] = useState('');
  const [toCurrency, setToCurrency] = useState('');
  const [rate, setRate] = useState('');

  // Currency converter
  const [convertAmount, setConvertAmount] = useState('');
  const [convertFrom, setConvertFrom] = useState('');
  const [convertTo, setConvertTo] = useState('');
  const [convertedResult, setConvertedResult] = useState<number | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      console.log('Loading countries and exchange rates...');

      // TODO: Backend Integration - GET /api/countries
      const countriesData = await authenticatedGet<Country[]>('/api/countries');
      setCountries(countriesData || []);

      // TODO: Backend Integration - GET /api/exchange-rates
      const ratesData = await authenticatedGet<ExchangeRate[]>('/api/exchange-rates');
      setExchangeRates(ratesData || []);

      console.log('Data loaded successfully');
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const handleAddCountry = async () => {
    try {
      console.log('Adding country:', countryName);

      // TODO: Backend Integration - POST /api/countries
      await authenticatedPost('/api/countries', {
        name: countryName,
        currency: countryCurrency,
        timezone_default: countryTimezone,
      });

      setShowCountryModal(false);
      setCountryName('');
      setCountryCurrency('');
      setCountryTimezone('');
      await loadData();
    } catch (error) {
      console.error('Error adding country:', error);
    }
  };

  const handleAddRate = async () => {
    try {
      console.log('Adding exchange rate:', fromCurrency, toCurrency, rate);

      // TODO: Backend Integration - POST /api/exchange-rates
      await authenticatedPost('/api/exchange-rates', {
        from_currency: fromCurrency,
        to_currency: toCurrency,
        rate: parseFloat(rate),
      });

      setShowRateModal(false);
      setFromCurrency('');
      setToCurrency('');
      setRate('');
      await loadData();
    } catch (error) {
      console.error('Error adding exchange rate:', error);
    }
  };

  const handleConvert = async () => {
    try {
      console.log('Converting currency:', convertAmount, convertFrom, convertTo);

      // TODO: Backend Integration - GET /api/exchange-rates/convert
      const result = await authenticatedGet<{ converted_amount: number }>(
        `/api/exchange-rates/convert?amount=${convertAmount}&from_currency=${convertFrom}&to_currency=${convertTo}`
      );

      setConvertedResult(result.converted_amount);
    } catch (error) {
      console.error('Error converting currency:', error);
    }
  };

  const renderCountries = () => {
    return (
      <View style={[styles.card, { backgroundColor: isDark ? colors.dark.card : colors.light.card }]}>
        <View style={styles.cardHeader}>
          <Text style={[styles.cardTitle, { color: isDark ? colors.dark.text : colors.light.text }]}>
            Countries
          </Text>
          <TouchableOpacity
            style={[styles.addButton, { backgroundColor: colors.light.primary }]}
            onPress={() => setShowCountryModal(true)}
          >
            <IconSymbol
              ios_icon_name="plus"
              android_material_icon_name="add"
              size={20}
              color="#FFFFFF"
            />
            <Text style={styles.addButtonText}>Add Country</Text>
          </TouchableOpacity>
        </View>

        {countries.map((country) => (
          <View
            key={country.country_id}
            style={[styles.countryItem, { backgroundColor: isDark ? colors.dark.background : colors.light.background }]}
          >
            <Text style={[styles.countryName, { color: isDark ? colors.dark.text : colors.light.text }]}>
              {country.name}
            </Text>
            <Text style={[styles.countryDetails, { color: isDark ? colors.dark.textSecondary : colors.light.textSecondary }]}>
              Currency: {country.currency}
            </Text>
            <Text style={[styles.countryDetails, { color: isDark ? colors.dark.textSecondary : colors.light.textSecondary }]}>
              Timezone: {country.timezone_default}
            </Text>
          </View>
        ))}
      </View>
    );
  };

  const renderExchangeRates = () => {
    return (
      <View style={[styles.card, { backgroundColor: isDark ? colors.dark.card : colors.light.card }]}>
        <View style={styles.cardHeader}>
          <Text style={[styles.cardTitle, { color: isDark ? colors.dark.text : colors.light.text }]}>
            Exchange Rates
          </Text>
          <TouchableOpacity
            style={[styles.addButton, { backgroundColor: colors.success }]}
            onPress={() => setShowRateModal(true)}
          >
            <IconSymbol
              ios_icon_name="plus"
              android_material_icon_name="add"
              size={20}
              color="#FFFFFF"
            />
            <Text style={styles.addButtonText}>Add Rate</Text>
          </TouchableOpacity>
        </View>

        {exchangeRates.map((exchangeRate) => (
          <View
            key={exchangeRate.rate_id}
            style={[styles.rateItem, { borderBottomColor: isDark ? colors.dark.border : colors.light.border }]}
          >
            <Text style={[styles.rateText, { color: isDark ? colors.dark.text : colors.light.text }]}>
              {exchangeRate.from_currency} → {exchangeRate.to_currency}
            </Text>
            <Text style={[styles.rateValue, { color: colors.success }]}>
              {exchangeRate.rate.toFixed(4)}
            </Text>
          </View>
        ))}

        <View style={[styles.converterCard, { backgroundColor: isDark ? colors.dark.background : colors.light.primaryLight }]}>
          <Text style={[styles.cardTitle, { color: isDark ? colors.dark.text : colors.light.text, marginBottom: spacing.md }]}>
            Currency Converter
          </Text>
          
          <View style={styles.converterRow}>
            <TextInput
              style={[styles.input, styles.converterInput, { 
                backgroundColor: isDark ? colors.dark.card : colors.light.card,
                color: isDark ? colors.dark.text : colors.light.text,
                borderColor: isDark ? colors.dark.border : colors.light.border,
              }]}
              placeholder="Amount"
              placeholderTextColor={isDark ? colors.dark.textSecondary : colors.light.textSecondary}
              value={convertAmount}
              onChangeText={setConvertAmount}
              keyboardType="numeric"
            />
            <TextInput
              style={[styles.input, styles.converterInput, { 
                backgroundColor: isDark ? colors.dark.card : colors.light.card,
                color: isDark ? colors.dark.text : colors.light.text,
                borderColor: isDark ? colors.dark.border : colors.light.border,
              }]}
              placeholder="From"
              placeholderTextColor={isDark ? colors.dark.textSecondary : colors.light.textSecondary}
              value={convertFrom}
              onChangeText={setConvertFrom}
            />
          </View>

          <TextInput
            style={[styles.input, { 
              backgroundColor: isDark ? colors.dark.card : colors.light.card,
              color: isDark ? colors.dark.text : colors.light.text,
              borderColor: isDark ? colors.dark.border : colors.light.border,
            }]}
            placeholder="To Currency"
            placeholderTextColor={isDark ? colors.dark.textSecondary : colors.light.textSecondary}
            value={convertTo}
            onChangeText={setConvertTo}
          />

          <TouchableOpacity
            style={[styles.convertButton, { backgroundColor: colors.light.primary }]}
            onPress={handleConvert}
          >
            <Text style={styles.convertButtonText}>Convert</Text>
          </TouchableOpacity>

          {convertedResult !== null && (
            <Text style={[styles.resultText, { color: colors.success }]}>
              {convertedResult.toFixed(2)} {convertTo}
            </Text>
          )}
        </View>
      </View>
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: isDark ? colors.dark.background : colors.light.background }]}>
        <Stack.Screen options={{ title: 'Countries & Exchange Rates', headerShown: true }} />
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator size="large" color={colors.light.primary} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: isDark ? colors.dark.background : colors.light.background }]}>
      <Stack.Screen options={{ title: 'Countries & Exchange Rates', headerShown: true }} />
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={colors.light.primary} />
        }
      >
        <View style={styles.header}>
          <Text style={[styles.title, { color: isDark ? colors.dark.text : colors.light.text }]}>
            Global Configuration
          </Text>
          <Text style={[styles.subtitle, { color: isDark ? colors.dark.textSecondary : colors.light.textSecondary }]}>
            Manage countries and exchange rates
          </Text>
        </View>

        {renderCountries()}
        {renderExchangeRates()}
      </ScrollView>

      {/* Add Country Modal */}
      <Modal visible={showCountryModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: isDark ? colors.dark.card : colors.light.card }]}>
            <Text style={[styles.modalTitle, { color: isDark ? colors.dark.text : colors.light.text }]}>
              Add Country
            </Text>

            <TextInput
              style={[styles.input, { 
                backgroundColor: isDark ? colors.dark.background : colors.light.background,
                color: isDark ? colors.dark.text : colors.light.text,
                borderColor: isDark ? colors.dark.border : colors.light.border,
              }]}
              placeholder="Country Name"
              placeholderTextColor={isDark ? colors.dark.textSecondary : colors.light.textSecondary}
              value={countryName}
              onChangeText={setCountryName}
            />

            <TextInput
              style={[styles.input, { 
                backgroundColor: isDark ? colors.dark.background : colors.light.background,
                color: isDark ? colors.dark.text : colors.light.text,
                borderColor: isDark ? colors.dark.border : colors.light.border,
              }]}
              placeholder="Currency (e.g., USD)"
              placeholderTextColor={isDark ? colors.dark.textSecondary : colors.light.textSecondary}
              value={countryCurrency}
              onChangeText={setCountryCurrency}
            />

            <TextInput
              style={[styles.input, { 
                backgroundColor: isDark ? colors.dark.background : colors.light.background,
                color: isDark ? colors.dark.text : colors.light.text,
                borderColor: isDark ? colors.dark.border : colors.light.border,
              }]}
              placeholder="Timezone (e.g., Asia/Dubai)"
              placeholderTextColor={isDark ? colors.dark.textSecondary : colors.light.textSecondary}
              value={countryTimezone}
              onChangeText={setCountryTimezone}
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, { backgroundColor: isDark ? colors.dark.border : colors.light.border }]}
                onPress={() => setShowCountryModal(false)}
              >
                <Text style={[styles.modalButtonText, { color: isDark ? colors.dark.text : colors.light.text }]}>
                  Cancel
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, { backgroundColor: colors.light.primary }]}
                onPress={handleAddCountry}
              >
                <Text style={[styles.modalButtonText, { color: '#FFFFFF' }]}>
                  Add
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Add Exchange Rate Modal */}
      <Modal visible={showRateModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: isDark ? colors.dark.card : colors.light.card }]}>
            <Text style={[styles.modalTitle, { color: isDark ? colors.dark.text : colors.light.text }]}>
              Add Exchange Rate
            </Text>

            <TextInput
              style={[styles.input, { 
                backgroundColor: isDark ? colors.dark.background : colors.light.background,
                color: isDark ? colors.dark.text : colors.light.text,
                borderColor: isDark ? colors.dark.border : colors.light.border,
              }]}
              placeholder="From Currency (e.g., USD)"
              placeholderTextColor={isDark ? colors.dark.textSecondary : colors.light.textSecondary}
              value={fromCurrency}
              onChangeText={setFromCurrency}
            />

            <TextInput
              style={[styles.input, { 
                backgroundColor: isDark ? colors.dark.background : colors.light.background,
                color: isDark ? colors.dark.text : colors.light.text,
                borderColor: isDark ? colors.dark.border : colors.light.border,
              }]}
              placeholder="To Currency (e.g., AED)"
              placeholderTextColor={isDark ? colors.dark.textSecondary : colors.light.textSecondary}
              value={toCurrency}
              onChangeText={setToCurrency}
            />

            <TextInput
              style={[styles.input, { 
                backgroundColor: isDark ? colors.dark.background : colors.light.background,
                color: isDark ? colors.dark.text : colors.light.text,
                borderColor: isDark ? colors.dark.border : colors.light.border,
              }]}
              placeholder="Exchange Rate"
              placeholderTextColor={isDark ? colors.dark.textSecondary : colors.light.textSecondary}
              value={rate}
              onChangeText={setRate}
              keyboardType="decimal-pad"
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, { backgroundColor: isDark ? colors.dark.border : colors.light.border }]}
                onPress={() => setShowRateModal(false)}
              >
                <Text style={[styles.modalButtonText, { color: isDark ? colors.dark.text : colors.light.text }]}>
                  Cancel
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, { backgroundColor: colors.success }]}
                onPress={handleAddRate}
              >
                <Text style={[styles.modalButtonText, { color: '#FFFFFF' }]}>
                  Add
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
