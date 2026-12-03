import React, { createContext, useContext, useState, useEffect } from 'react';
import { LANGUAGES, DEFAULT_LANGUAGE, getLanguageConfig } from '../i18n/languages';
import {
  translate,
  isLanguageUnderReview,
  hasStaticTranslations,
  setDynamicTranslations,
  getBaseTranslations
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
  const [, setTranslationVersion] = useState(0);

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

    // Load or generate translations for non-static Indian languages (Marathi, Bengali, Gujarati, Punjabi, etc.)
    let cancelled = false;
    if (!hasStaticTranslations(currentLanguage)) {
      const cacheKey = `digital_saathi_i18n_v2_${currentLanguage}`;
      try {
        const cached = localStorage.getItem(cacheKey);
        if (cached) {
          setDynamicTranslations(currentLanguage, JSON.parse(cached));
          setTranslationVersion(v => v + 1);
          return;
        }
      } catch {
        // ignore localStorage parse error
      }

      setIsTranslatingUI(true);
      fetch('/api/i18n/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          langCode: currentLanguage,
          sourceDict: getBaseTranslations()
        })
      })
        .then(r => r.json())
        .then(data => {
          if (cancelled) return;
          if (data?.success && data.translations) {
            setDynamicTranslations(currentLanguage, data.translations);
            try {
              localStorage.setItem(cacheKey, JSON.stringify(data.translations));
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
    } else {
      setIsTranslatingUI(false);
    }

    return () => {
      cancelled = true;
    };
  }, [currentLanguage, config]);

  const setLanguage = (langCode) => {
    setCurrentLanguage(langCode);
    setIsPickerOpen(false);
  };

  const t = (key) => translate(key, currentLanguage);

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
        languages: LANGUAGES,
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
