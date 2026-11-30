import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { LanguageState, LocaleCode } from '@shared/types';
import {
  LOCALE_REGISTRY,
  detectBestLocaleFromBrowser,
  formatLocaleDate,
  formatLocaleNumber,
  getLocaleDefinition,
  type LocaleDefinition,
} from '@shared/locales';
import {
  ensureLocaleLoaded,
  getCachedCatalog,
  isCatalogLoaded,
  type TranslationKey,
} from './localeLoader';

interface I18nContextValue {
  languageState: LanguageState;
  localeDef: LocaleDefinition;
  suggestedLocale: LocaleCode;
  t: (key: TranslationKey) => string;
  setInterfaceLanguage: (code: LocaleCode) => void;
  setArticleLanguage: (code: LocaleCode) => void;
  setRequestedTranslationLanguage: (code: LocaleCode) => void;
  setConversationLanguage: (code: LocaleCode) => void;
  formatDate: (iso: string) => string;
  formatNumber: (n: number) => string;
  allLocales: LocaleDefinition[];
}

const I18nContext = createContext<I18nContextValue | null>(null);

const STORAGE_KEY_INTERFACE = 'flashai.interfaceLanguage';

export const I18nProvider: React.FC<{
  initialInterfaceLanguage?: LocaleCode;
  initialTranslationLanguage?: LocaleCode;
  initialConversationLanguage?: LocaleCode;
  children: React.ReactNode;
}> = ({
  initialInterfaceLanguage,
  initialTranslationLanguage,
  initialConversationLanguage,
  children,
}) => {
  const suggestedLocale = useMemo(
    () => detectBestLocaleFromBrowser(typeof navigator !== 'undefined' ? navigator.languages : ['en-US']),
    []
  );

  const [languageState, setLanguageState] = useState<LanguageState>(() => {
    const saved =
      typeof window !== 'undefined' ? (localStorage.getItem(STORAGE_KEY_INTERFACE) as LocaleCode | null) : null;
    const iface = initialInterfaceLanguage ?? saved ?? suggestedLocale ?? 'en';
    return {
      interfaceLanguage: iface,
      articleLanguage: 'en',
      requestedTranslationLanguage: initialTranslationLanguage ?? iface,
      conversationLanguage: initialConversationLanguage ?? iface,
    };
  });

  const [catalogTick, setCatalogTick] = useState(0);

  const localeDef = useMemo(
    () => getLocaleDefinition(languageState.interfaceLanguage),
    [languageState.interfaceLanguage]
  );

  useEffect(() => {
    const code = languageState.interfaceLanguage;
    let active = true;
    if (!isCatalogLoaded(code)) {
      void ensureLocaleLoaded(code).then(() => {
        if (active) setCatalogTick((t) => t + 1);
      });
    }
    const root = document.documentElement;
    root.dir = localeDef.dir;
    root.lang = localeDef.bcp47;
    root.style.setProperty('--font-locale', localeDef.fontStack);
    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEY_INTERFACE, code);
    }
    return () => {
      active = false;
    };
  }, [localeDef, languageState.interfaceLanguage]);

  const t = useCallback(
    (key: TranslationKey): string => {
      void catalogTick;
      const catalog = getCachedCatalog(languageState.interfaceLanguage);
      return catalog[key] ?? getCachedCatalog('en')[key] ?? key;
    },
    [languageState.interfaceLanguage, catalogTick]
  );

  const setInterfaceLanguage = useCallback((code: LocaleCode) => {
    setLanguageState((prev) => ({
      ...prev,
      interfaceLanguage: code,
    }));
  }, []);

  const setArticleLanguage = useCallback((code: LocaleCode) => {
    setLanguageState((prev) => ({
      ...prev,
      articleLanguage: code,
    }));
  }, []);

  const setRequestedTranslationLanguage = useCallback((code: LocaleCode) => {
    setLanguageState((prev) => ({
      ...prev,
      requestedTranslationLanguage: code,
    }));
  }, []);

  const setConversationLanguage = useCallback((code: LocaleCode) => {
    setLanguageState((prev) => ({
      ...prev,
      conversationLanguage: code,
    }));
  }, []);

  const formatDate = useCallback(
    (iso: string) => formatLocaleDate(iso, languageState.interfaceLanguage),
    [languageState.interfaceLanguage]
  );

  const formatNumber = useCallback(
    (n: number) => formatLocaleNumber(n, languageState.interfaceLanguage),
    [languageState.interfaceLanguage]
  );

  const value: I18nContextValue = useMemo(
    () => ({
      languageState,
      localeDef,
      suggestedLocale,
      t,
      setInterfaceLanguage,
      setArticleLanguage,
      setRequestedTranslationLanguage,
      setConversationLanguage,
      formatDate,
      formatNumber,
      allLocales: LOCALE_REGISTRY,
    }),
    [
      languageState,
      localeDef,
      suggestedLocale,
      t,
      setInterfaceLanguage,
      setArticleLanguage,
      setRequestedTranslationLanguage,
      setConversationLanguage,
      formatDate,
      formatNumber,
    ]
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
};

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n must be used inside I18nProvider');
  return ctx;
}
