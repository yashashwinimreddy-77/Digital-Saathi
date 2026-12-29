import en from './translations/en';
import kn from './translations/kn';
import hi from './translations/hi';
import ta from './translations/ta';
import te from './translations/te';
import ml from './translations/ml';
import as from './translations/as';
import bn from './translations/bn';
import brx from './translations/brx';
import doi from './translations/doi';
import gu from './translations/gu';
import ks from './translations/ks';
import kok from './translations/kok';
import mai from './translations/mai';
import mni from './translations/mni';
import mr from './translations/mr';
import ne from './translations/ne';
import or from './translations/or';
import pa from './translations/pa';
import sa from './translations/sa';
import sat from './translations/sat';
import sd from './translations/sd';
import ur from './translations/ur';
import { LANGUAGES, DEFAULT_LANGUAGE } from './languages';

const TRANSLATIONS = {
  en, kn, hi, ta, te, ml,
  as, bn, brx, doi, gu, ks, kok, mai, mni, mr, ne, or, pa, sa, sat, sd, ur
};

const dynamicTranslations = {};
const missingReportMap = new Map();

export function formatString(str, vars = null) {
  let out = String(str ?? '');
  if (!vars || typeof vars !== 'object') return out;
  for (const [k, v] of Object.entries(vars)) {
    out = out.replace(new RegExp(`\\{${k}\\}`, 'g'), String(v ?? ''));
  }
  return out;
}

export function recordMissingTranslation(langCode, key, englishText = '') {
  const mapKey = `${langCode}:${key}`;
  if (missingReportMap.has(mapKey)) return;

  const entry = {
    langCode,
    key,
    englishText: englishText || en[key] || key,
    timestamp: new Date().toISOString()
  };
  missingReportMap.set(mapKey, entry);

  if (typeof window !== 'undefined') {
    window.__MISSING_TRANSLATIONS__ = Array.from(missingReportMap.values());
    try {
      localStorage.setItem('digital_saathi_missing_i18n', JSON.stringify(window.__MISSING_TRANSLATIONS__.slice(-200)));
    } catch {
      // ignore storage quota errors
    }
  }
}

export function getMissingTranslationsReport() {
  return Array.from(missingReportMap.values());
}

export function clearMissingTranslationsReport() {
  missingReportMap.clear();
  if (typeof window !== 'undefined') {
    window.__MISSING_TRANSLATIONS__ = [];
    try {
      localStorage.removeItem('digital_saathi_missing_i18n');
    } catch {
      // ignore
    }
  }
}

export function getMissingKeysForLanguage(langCode) {
  if (!langCode || langCode === 'en') return [];
  const staticDict = TRANSLATIONS[langCode] || {};
  const dynDict = dynamicTranslations[langCode] || {};
  return Object.keys(en).filter((k) => {
    const val = dynDict[k] || staticDict[k];
    return typeof val !== 'string' || val.trim().length === 0;
  });
}

export function hasStaticTranslations(langCode) {
  if (langCode === 'en') return true;
  const staticDict = TRANSLATIONS[langCode];
  if (!staticDict || Object.keys(staticDict).length === 0) return false;
  return getMissingKeysForLanguage(langCode).length === 0;
}

export function setDynamicTranslations(langCode, dict) {
  if (dict && typeof dict === 'object') {
    dynamicTranslations[langCode] = {
      ...(dynamicTranslations[langCode] || {}),
      ...dict
    };
    TRANSLATIONS[langCode] = {
      ...(TRANSLATIONS[langCode] || {}),
      ...dict
    };
  }
}

export function getBaseTranslations() {
  return en;
}

export function getDictionaryForLanguage(langCode) {
  return TRANSLATIONS[langCode] || {};
}

export function translateWithMeta(key, langCode = DEFAULT_LANGUAGE, vars = null) {
  const currentDict = TRANSLATIONS[langCode];
  const rawVal = currentDict?.[key] || dynamicTranslations[langCode]?.[key];
  if (typeof rawVal === 'string' && rawVal.trim().length > 0) {
    return { text: formatString(rawVal, vars), isFallbackEnglish: false, key };
  }

  if (en[key]) {
    const formattedEn = formatString(en[key], vars);
    if (langCode && langCode !== 'en') {
      recordMissingTranslation(langCode, key, formattedEn);
      return {
        text: `${formattedEn} (English)`,
        isFallbackEnglish: true,
        key
      };
    }
    return { text: formattedEn, isFallbackEnglish: false, key };
  }

  if (langCode && langCode !== 'en') {
    recordMissingTranslation(langCode, key, key);
  }
  return { text: String(key), isFallbackEnglish: langCode !== 'en', key };
}

export function translate(key, langCode = DEFAULT_LANGUAGE, vars = null) {
  return translateWithMeta(key, langCode, vars).text;
}

export function isLanguageUnderReview(langCode) {
  const lang = LANGUAGES.find(l => l.code === langCode);
  return lang ? !lang.fullyTranslated : false;
}

export { LANGUAGES, DEFAULT_LANGUAGE };
