import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { LANGUAGES, DEFAULT_LANGUAGE, getLanguageConfig } from '../i18n/languages';
import {
  translate,
  translateWithMeta,
  hasStaticTranslations,
  setDynamicTranslations,
  getBaseTranslations,
  getMissingKeysForLanguage,
  isLanguageUnderReview,
  getMissingTranslationsReport
} from '../i18n/index';

const LanguageContext = createContext();

export function LanguageProvider({ children }) {
  const [currentLanguage, setCurrentLanguage] = useState(() => {
    try {
      return localStorage.getItem('digital_saathi_lang') || DEFAULT_LANGUAGE;
    } catch {
      return DEFAULT_LANGUAGE;
    }
  });

  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const [isTranslatingUI, setIsTranslatingUI] = useState(false);
  const [translationVersion, setTranslationVersion] = useState(0);

  const config = getLanguageConfig(currentLanguage);

  useEffect(() => {
    try {
      localStorage.setItem('digital_saathi_lang', currentLanguage);
    } catch {
      // Safe catch
    }
    // Update HTML lang and direction (RTL for Urdu, Kashmiri, Sindhi)
    document.documentElement.lang = currentLanguage;
    document.documentElement.dir = config.dir || 'ltr';

    // Update page <title> dynamically in active language
    const pageTitle = translate('appPageTitle', currentLanguage);
    if (pageTitle && pageTitle !== 'appPageTitle') {
      document.title = pageTitle;
    } else {
      document.title = translate('appName', currentLanguage);
    }
  }, [currentLanguage, config, translationVersion]);

  useEffect(() => {
    let cancelled = false;
    if (currentLanguage === 'en' || hasStaticTranslations(currentLanguage)) {
      setIsTranslatingUI(false);
      return;
    }

    const cacheKey = `digital_saathi_i18n_v3_${currentLanguage}`;
    try {
      const cached = localStorage.getItem(cacheKey);
      if (cached) {
        setDynamicTranslations(currentLanguage, JSON.parse(cached));
        setTranslationVersion(v => v + 1);
      }
    } catch {
      // ignore localStorage parse error
    }

    const missingKeys = getMissingKeysForLanguage(currentLanguage);
    if (missingKeys.length === 0) {
      setIsTranslatingUI(false);
      return;
    }

    const baseDict = getBaseTranslations();
    const missingDict = {};
    for (const k of missingKeys) {
      missingDict[k] = baseDict[k];
    }

    setIsTranslatingUI(true);
    fetch('/api/i18n/translate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        langCode: currentLanguage,
        sourceDict: missingDict
      })
    })
      .then(r => r.json())
      .then(data => {
        if (cancelled) return;
        if (data?.success && data.translations) {
          setDynamicTranslations(currentLanguage, data.translations);
          try {
            const existing = JSON.parse(localStorage.getItem(cacheKey) || '{}');
            localStorage.setItem(cacheKey, JSON.stringify({ ...existing, ...data.translations }));
          } catch {
            // ignore quota error
          }
          setTranslationVersion(v => v + 1);
        }
      })
      .catch(() => {
        // graceful fallback
      })
      .finally(() => {
        if (!cancelled) setIsTranslatingUI(false);
      });

    return () => {
      cancelled = true;
    };
  }, [currentLanguage, config]);

  const setLanguage = (langCode) => {
    setCurrentLanguage(langCode);
    setIsPickerOpen(false);
  };

  const t = useCallback((key, vars = null) => translate(key, currentLanguage, vars), [currentLanguage, translationVersion]);
  const tMeta = useCallback((key, vars = null) => translateWithMeta(key, currentLanguage, vars), [currentLanguage, translationVersion]);

  return (
    <LanguageContext.Provider
      value={{
        currentLanguage,
        setLanguage,
        languageConfig: config,
        isUnderReview: isLanguageUnderReview(currentLanguage),
        isTranslatingUI,
        isPickerOpen,
        setIsPickerOpen,
        openPicker: () => setIsPickerOpen(true),
        closePicker: () => setIsPickerOpen(false),
        t,
        tMeta,
        getMissingTranslationsReport,
        languages: LANGUAGES
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}
