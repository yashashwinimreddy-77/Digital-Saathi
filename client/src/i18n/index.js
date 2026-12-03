import en from './translations/en';
import kn from './translations/kn';
import hi from './translations/hi';
import ta from './translations/ta';
import te from './translations/te';
import ml from './translations/ml';
import { LANGUAGES, DEFAULT_LANGUAGE } from './languages';

const TRANSLATIONS = {
  en,
  kn,
  hi,
  ta,
  te,
  ml,
};

export function hasStaticTranslations(langCode) {
  return Boolean(TRANSLATIONS[langCode]);
}

export function setDynamicTranslations(langCode, dict) {
  if (langCode && dict && typeof dict === 'object') {
    TRANSLATIONS[langCode] = { ...en, ...dict };
  }
}

export function getBaseTranslations() {
  return en;
}

/**
 * Returns the translation string for a given key in the requested language.
 * Falls back to English if the translation key does not exist.
 */
export function translate(key, langCode = DEFAULT_LANGUAGE) {
  const currentDict = TRANSLATIONS[langCode];
  if (currentDict && currentDict[key]) {
    return currentDict[key];
  }
  if (en[key]) {
    return en[key];
  }
  return key;
}

export function isLanguageUnderReview(langCode) {
  const langConfig = LANGUAGES.find(l => l.code === langCode);
  return langConfig ? !langConfig.fullyTranslated : false;
}

export { LANGUAGES, DEFAULT_LANGUAGE };
