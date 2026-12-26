import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { allTranslations, type TranslationKey } from '@/i18n/registry';
import { translate, type AppLanguage } from '@/i18n/translate';

export type { AppLanguage, TranslationKey };

interface LanguageContextType {
  language: AppLanguage;
  setLanguage: (language: AppLanguage) => void;
  t: (key: TranslationKey, vars?: Record<string, string | number>) => string;
}

const STORAGE_KEY = 'primepep_language';

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<AppLanguage>('es');

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === 'es') setLanguageState(saved);
    } catch {
      // noop
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const setLanguage = (next: AppLanguage) => {
    setLanguageState('es');
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // noop
    }
  };

  const value = useMemo<LanguageContextType>(() => {
    const t = (key: TranslationKey, vars?: Record<string, string | number>) =>
      translate(allTranslations, language, key, vars);
    return { language, setLanguage, t };
  }, [language]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used within LanguageProvider');
  return ctx;
}
