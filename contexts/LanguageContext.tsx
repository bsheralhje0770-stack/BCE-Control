
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { I18nManager } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

type Language = 'EN' | 'AR';

interface Translation {
  [key: string]: string;
}

interface LanguageContextType {
  language: Language;
  translations: Translation;
  setLanguage: (lang: Language) => Promise<void>;
  t: (key: string) => string;
  loading: boolean;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

const LANGUAGE_STORAGE_KEY = '@bce_language';

// Fallback translations (will be replaced by API data)
const fallbackTranslations: Record<Language, Translation> = {
  EN: {
    dashboard: 'Dashboard',
    restaurants: 'Restaurants',
    branches: 'Branches',
    settings: 'Settings',
    profile: 'Profile',
    logout: 'Logout',
    save: 'Save',
    cancel: 'Cancel',
    edit: 'Edit',
    delete: 'Delete',
    create: 'Create',
    active: 'Active',
    suspended: 'Suspended',
    name: 'Name',
    location: 'Location',
    status: 'Status',
    subscription_plan: 'Subscription Plan',
    created_at: 'Created At',
    updated_at: 'Updated At',
    loading: 'Loading...',
    error: 'Error',
    success: 'Success',
    welcome: 'Welcome',
    sign_in: 'Sign In',
    sign_out: 'Sign Out',
    email: 'Email',
    password: 'Password',
    restaurant_name: 'Restaurant Name',
    branch_name: 'Branch Name',
    total_restaurants: 'Total Restaurants',
    total_branches: 'Total Branches',
    analytics: 'Analytics',
    activity_logs: 'Activity Logs',
    super_admin: 'Super Admin',
    restaurant_admin: 'Restaurant Admin',
    add_restaurant: 'Add Restaurant',
    add_branch: 'Add Branch',
    view_details: 'View Details',
    no_data: 'No data available',
  },
  AR: {
    dashboard: 'لوحة التحكم',
    restaurants: 'المطاعم',
    branches: 'الفروع',
    settings: 'الإعدادات',
    profile: 'الملف الشخصي',
    logout: 'تسجيل الخروج',
    save: 'حفظ',
    cancel: 'إلغاء',
    edit: 'تعديل',
    delete: 'حذف',
    create: 'إنشاء',
    active: 'نشط',
    suspended: 'معلق',
    name: 'الاسم',
    location: 'الموقع',
    status: 'الحالة',
    subscription_plan: 'خطة الاشتراك',
    created_at: 'تاريخ الإنشاء',
    updated_at: 'تاريخ التحديث',
    loading: 'جاري التحميل...',
    error: 'خطأ',
    success: 'نجح',
    welcome: 'مرحباً',
    sign_in: 'تسجيل الدخول',
    sign_out: 'تسجيل الخروج',
    email: 'البريد الإلكتروني',
    password: 'كلمة المرور',
    restaurant_name: 'اسم المطعم',
    branch_name: 'اسم الفرع',
    total_restaurants: 'إجمالي المطاعم',
    total_branches: 'إجمالي الفروع',
    analytics: 'التحليلات',
    activity_logs: 'سجلات النشاط',
    super_admin: 'المدير العام',
    restaurant_admin: 'مدير المطعم',
    add_restaurant: 'إضافة مطعم',
    add_branch: 'إضافة فرع',
    view_details: 'عرض التفاصيل',
    no_data: 'لا توجد بيانات',
  },
};

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>('EN');
  const [translations, setTranslations] = useState<Translation>(fallbackTranslations.EN);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadLanguage();
  }, []);

  const loadLanguage = async () => {
    try {
      const savedLanguage = await AsyncStorage.getItem(LANGUAGE_STORAGE_KEY);
      const lang = (savedLanguage as Language) || 'EN';
      console.log('Loaded language from storage:', lang);
      setLanguageState(lang);
      
      // Use built-in translations (no translations endpoint available in backend)
      setTranslations(fallbackTranslations[lang]);
      
      // Set RTL for Arabic
      if (lang === 'AR' && !I18nManager.isRTL) {
        // Note: Changing RTL requires app restart
        I18nManager.forceRTL(true);
      } else if (lang === 'EN' && I18nManager.isRTL) {
        I18nManager.forceRTL(false);
      }
    } catch (error) {
      console.error('Error loading language:', error);
      // Use default language on error
      setLanguageState('EN');
      setTranslations(fallbackTranslations.EN);
    } finally {
      setLoading(false);
    }
  };

  const setLanguage = async (lang: Language) => {
    try {
      console.log(`User tapped language toggle - switching to ${lang}`);
      await AsyncStorage.setItem(LANGUAGE_STORAGE_KEY, lang);
      setLanguageState(lang);
      
      // Use built-in translations (no translations endpoint available in backend)
      setTranslations(fallbackTranslations[lang]);
      
      console.log(`Language changed successfully to: ${lang}`);
    } catch (error) {
      console.error('Error setting language:', error);
      // Still update the UI even if storage fails
      setLanguageState(lang);
      setTranslations(fallbackTranslations[lang]);
    }
  };

  const t = (key: string): string => {
    return translations[key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, translations, setLanguage, t, loading }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within LanguageProvider');
  }
  return context;
}
