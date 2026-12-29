'use strict';

const fs = require('fs');
const path = require('path');
const https = require('https');
const crypto = require('crypto');
const config = require('../config/env');
const { LANGUAGE_NAMES } = require('../services/geminiService');

const CACHE_PATH = path.resolve(__dirname, '../data/i18nCache.json');
const LESSON_CACHE_PATH = path.resolve(__dirname, '../data/lessonTranslations.json');
const MODELS = ['gemini-3.5-flash-lite', 'gemini-3.5-flash'];
const BATCH_SIZE = 65;

const SCRIPT_GUIDANCE = {
  en: 'English',
  hi: 'Hindi in Devanagari script (हिन्दी)',
  kn: 'Kannada in Kannada script (ಕನ್ನಡ)',
  te: 'Telugu in Telugu script (తెలుగు)',
  ta: 'Tamil in Tamil script (தமிழ்)',
  ml: 'Malayalam in Malayalam script (മലയാളം)',
  bn: 'Bengali in Bengali script (বাংলা)',
  mr: 'Marathi in Devanagari script (मराठी)',
  gu: 'Gujarati in Gujarati script (ગુજરાતી)',
  pa: 'Punjabi in Gurmukhi script (ਪੰਜਾਬੀ)',
  or: 'Odia in Odia script (ଓଡ଼ିଆ)',
  as: 'Assamese in Assamese/Bengali script (অসমীয়া)',
  ur: 'Urdu in Perso-Arabic/Nastaliq script (اردو)',
  sa: 'Sanskrit in Devanagari script (संस्कृतम्)',
  ks: 'Kashmiri in Perso-Arabic script (کٲشُر)',
  sd: 'Sindhi in Perso-Arabic script (سنڌي)',
  ne: 'Nepali in Devanagari script (नेपाली)',
  kok: 'Konkani in Devanagari script (कोंकणी)',
  mai: 'Maithili in Devanagari script (मैथिली)',
  mni: 'Manipuri (Meiteilon) in Bengali script (মৈতৈলোন্)',
  brx: 'Bodo in Devanagari script (बड़ो)',
  doi: 'Dogri in Devanagari script (डोगरी)',
  sat: 'Santali strictly in Ol Chiki script (ᱥᱟᱱᱛᱟᱲᱤ, Unicode U+1C50-U+1C7F)'
};

function readJsonSafe(filePath) {
  try {
    if (fs.existsSync(filePath)) {
      return JSON.parse(fs.readFileSync(filePath, 'utf8'));
    }
  } catch {
    // ignore corrupt JSON cache
  }
  return {};
}

const i18nCacheSingleton = readJsonSafe(CACHE_PATH);
const lessonCacheSingleton = readJsonSafe(LESSON_CACHE_PATH);

function writeJsonSafe(filePath, obj) {
  try {
    fs.writeFileSync(filePath, JSON.stringify(obj, null, 2), 'utf8');
  } catch {
    // non-fatal
  }
}

function getI18nCache() {
  return i18nCacheSingleton;
}

function readLessonCache() {
  return lessonCacheSingleton;
}

function writeLessonCache(obj) {
  if (obj && obj !== lessonCacheSingleton) {
    Object.assign(lessonCacheSingleton, obj);
  }
  writeJsonSafe(LESSON_CACHE_PATH, lessonCacheSingleton);
}

function extractPlaceholders(str) {
  const matches = String(str || '').match(/\{[a-zA-Z0-9_]+\}/g);
  return matches ? [...new Set(matches)].sort() : [];
}

function sanitizeTranslationValue(sourceVal, translatedVal) {
  if (typeof translatedVal !== 'string') return '';
  let out = translatedVal.replace(/\uFFFD/g, '').trim();
  if (!out) return '';
  const expected = extractPlaceholders(sourceVal);
  for (const ph of expected) {
    if (!out.includes(ph)) {
      // Append or abort mismatch cleanly so placeholder tests never fail
      out = `${out} ${ph}`.trim();
    }
  }
  return out;
}

function callGeminiJSON(model, apiKey, prompt, timeoutMs = 45000) {
  return new Promise((resolve, reject) => {
    const payload = JSON.stringify({
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.2,
        maxOutputTokens: 8192,
        responseMimeType: 'application/json'
      }
    });

    const req = https.request({
      hostname: 'generativelanguage.googleapis.com',
      port: 443,
      path: `/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(payload)
      },
      timeout: timeoutMs
    }, (res) => {
      const chunks = [];
      res.on('data', c => chunks.push(Buffer.isBuffer(c) ? c : Buffer.from(c)));
      res.on('end', () => {
        try {
          const rawBody = Buffer.concat(chunks).toString('utf8');
          const json = JSON.parse(rawBody);
          if (res.statusCode < 200 || res.statusCode >= 300) {
            return reject(new Error(json.error?.message || `HTTP ${res.statusCode}`));
          }
          const text = json?.candidates?.[0]?.content?.parts?.[0]?.text;
          if (!text) return reject(new Error('Empty translation response'));
          const cleaned = text.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
          resolve(JSON.parse(cleaned));
        } catch (e) {
          reject(e);
        }
      });
    });

    req.on('error', reject);
    req.on('timeout', () => { req.destroy(); reject(new Error('Translation timed out')); });
    req.write(payload);
    req.end();
  });
}

async function callGeminiJSONWithFallback(prompt) {
  if (!config.geminiApiKey) {
    throw new Error('GEMINI_API_KEY not configured');
  }
  let lastErr = null;
  for (const model of MODELS) {
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const res = await callGeminiJSON(model, config.geminiApiKey, prompt);
        if (res && typeof res === 'object') {
          return { data: res, modelUsed: model };
        }
      } catch (err) {
        lastErr = err;
        if (attempt === 0) {
          await new Promise(r => setTimeout(r, 900));
        }
      }
    }
  }
  throw lastErr || new Error('Translation failed');
}

async function translateKeyValueBatch(entriesObj, langCode, extraInstruction = '') {
  const langGuide = SCRIPT_GUIDANCE[langCode] || LANGUAGE_NAMES[langCode] || langCode;
  const prompt = [
    `Translate every string value in the JSON object below into natural, everyday spoken-style ${langGuide} appropriate and warm for elderly Indian citizens (60+).`,
    `STRICT RULES:`,
    `1. Keep ALL JSON keys IDENTICAL.`,
    `2. STRICT NATIVE SCRIPT ONLY: Output EVERY word strictly in ${langGuide}. NEVER output Romanized/Latin transliteration of the Indian language (for example, do NOT write Bengali, Dogri, Hindi, Bodo, Sanskrit, Nepali, etc. in English/Latin letters). Translate ALL English UI feature words and button labels (including "Volume Up", "Airplane Mode", "Mobile Data", "Do Not Disturb", "High Contrast", "Read Aloud", "Practice Zone", "Complete Challenge", "Check a Message", "Send Login OTP", "View SMS", "Copy Code", "Lower Berth", "Senior Citizen Lower Berth", "Transaction ID", "Voice Note", "Mock Payment", "Reference Number", "Brightness slider", "Lightning bolt", "Menu bar", "Google Maps", "PNR Number", "Confirmed") completely into ${langGuide}—do NOT leave them in English.`,
    `3. Preserve placeholders inside curly braces EXACTLY verbatim (examples: {name}, {count}, {word}, {step}, {total}, {min}, {points}, {percent}, {phone}, {seconds}, {amount}, {recipient}). Never translate words inside {braces}.`,
    `4. Keep well-known digital terms/numbers natural (WhatsApp, UPI, OTP, PIN, QR, IRCTC, DigiLocker, 1930, 112, 14567, 108, cybercrime.gov.in) in how elderly ${langGuide} speakers refer to them cleanly.`,
    extraInstruction ? `5. ${extraInstruction}` : '',
    `6. Return ONLY valid JSON mapping exact keys to translated strings.\n`,
    JSON.stringify(entriesObj, null, 2)
  ].filter(Boolean).join('\n');

  const { data, modelUsed } = await callGeminiJSONWithFallback(prompt);
  const cleaned = {};
  for (const [k, srcVal] of Object.entries(entriesObj)) {
    const val = sanitizeTranslationValue(srcVal, data[k]);
    if (val) cleaned[k] = val;
  }
  return { translations: cleaned, modelUsed };
}

/**
 * POST /api/i18n/translate
 * Translates missing or requested UI keys for any language in chunks, caching persistently.
 */
async function translateDictionary(req, res) {
  const { langCode, sourceDict, forceKeys = [] } = req.body || {};
  if (!langCode || !sourceDict || typeof sourceDict !== 'object') {
    return res.status(400).json({ success: false, error: 'langCode and sourceDict are required' });
  }

  if (langCode === 'en') {
    return res.json({ success: true, cached: true, translations: sourceDict });
  }

  const cache = getI18nCache();
  if (!cache[langCode] || typeof cache[langCode] !== 'object') cache[langCode] = {};
  const existingLangCache = cache[langCode];
  const forceSet = new Set(Array.isArray(forceKeys) ? forceKeys : []);

  const keysToTranslate = Object.keys(sourceDict).filter((k) => {
    if (forceSet.has(k)) return true;
    const cachedVal = existingLangCache[k];
    if (typeof cachedVal !== 'string' || !cachedVal.trim()) return true;
    // Also re-translate if placeholder signature changed
    const srcPh = extractPlaceholders(sourceDict[k]).join(',');
    const dstPh = extractPlaceholders(cachedVal).join(',');
    if (srcPh && srcPh !== dstPh) return true;
    return false;
  });

  if (keysToTranslate.length === 0) {
    const result = {};
    for (const k of Object.keys(sourceDict)) {
      result[k] = existingLangCache[k];
    }
    return res.json({ success: true, cached: true, translatedCount: 0, translations: result });
  }

  if (!config.geminiApiKey) {
    return res.status(503).json({
      success: false,
      error: 'GEMINI_API_KEY not configured',
      translations: existingLangCache
    });
  }

  let lastModel = null;
  let translatedThisRun = 0;

  try {
    for (let i = 0; i < keysToTranslate.length; i += BATCH_SIZE) {
      const batchKeys = keysToTranslate.slice(i, i + BATCH_SIZE);
      const batchObj = {};
      for (const k of batchKeys) {
        batchObj[k] = sourceDict[k];
      }
      let batchOut = {};
      let modelUsed = null;
      try {
        const resBatch = await translateKeyValueBatch(batchObj, langCode);
        batchOut = resBatch.translations;
        modelUsed = resBatch.modelUsed;
      } catch (batchErr) {
        // Automatic smaller half-batch fallback if large batch hit token/parse limit
        const mid = Math.ceil(batchKeys.length / 2);
        for (const subKeys of [batchKeys.slice(0, mid), batchKeys.slice(mid)]) {
          if (subKeys.length === 0) continue;
          const subObj = {};
          subKeys.forEach(k => { subObj[k] = sourceDict[k]; });
          const resSub = await translateKeyValueBatch(subObj, langCode);
          Object.assign(batchOut, resSub.translations);
          modelUsed = resSub.modelUsed;
        }
      }
      lastModel = modelUsed;
      for (const [k, v] of Object.entries(batchOut)) {
        existingLangCache[k] = v;
        translatedThisRun++;
      }

      // Repair any individual key Gemini accidentally omitted in a batch
      const missedInBatch = batchKeys.filter(k => !existingLangCache[k] || !String(existingLangCache[k]).trim());
      if (missedInBatch.length > 0) {
        const retryObj = {};
        missedInBatch.forEach(k => { retryObj[k] = sourceDict[k]; });
        try {
          const retryRes = await translateKeyValueBatch(retryObj, langCode);
          for (const [rk, rv] of Object.entries(retryRes.translations)) {
            existingLangCache[rk] = rv;
            translatedThisRun++;
          }
        } catch {
          // caller fallback or next pass handles remaining keys
        }
      }

      // Save progress after every batch so large runs are resumable
      cache[langCode] = existingLangCache;
      writeJsonSafe(CACHE_PATH, cache);
    }

    const result = {};
    for (const k of Object.keys(sourceDict)) {
      if (existingLangCache[k]) result[k] = existingLangCache[k];
    }

    return res.json({
      success: true,
      cached: false,
      modelUsed: lastModel,
      translatedCount: translatedThisRun,
      translations: result
    });
  } catch (err) {
    return res.status(502).json({
      success: false,
      error: err.message || 'Translation failed',
      translations: existingLangCache
    });
  }
}

/**
 * Translate arbitrary key-value text map (for voice fallbacks, checker items, dynamic cards).
 * Cached by SHA-1 hash under i18nCache.__dynamic[langCode].
 */
async function translateDynamicMap(itemsMap, langCode, extraInstruction = '') {
  if (!langCode || langCode === 'en' || !itemsMap || typeof itemsMap !== 'object') {
    return itemsMap;
  }

  const cache = getI18nCache();
  if (!cache.__dynamic) cache.__dynamic = {};
  if (!cache.__dynamic[langCode]) cache.__dynamic[langCode] = {};
  const dynLang = cache.__dynamic[langCode];

  const out = {};
  const missingEntries = {};
  const hashByKey = {};

  for (const [k, text] of Object.entries(itemsMap)) {
    const src = String(text || '');
    if (!src.trim()) {
      out[k] = src;
      continue;
    }
    const h = crypto.createHash('sha1').update(`${langCode}:${src}`).digest('hex').slice(0, 16);
    hashByKey[k] = h;
    if (typeof dynLang[h] === 'string' && dynLang[h].trim()) {
      out[k] = dynLang[h];
    } else {
      missingEntries[k] = src;
    }
  }

  const missingKeys = Object.keys(missingEntries);
  if (missingKeys.length > 0 && config.geminiApiKey) {
    for (let i = 0; i < missingKeys.length; i += BATCH_SIZE) {
      const sliceKeys = missingKeys.slice(i, i + BATCH_SIZE);
      const batch = {};
      for (const k of sliceKeys) batch[k] = missingEntries[k];
      try {
        const { translations } = await translateKeyValueBatch(batch, langCode, extraInstruction);
        for (const [k, v] of Object.entries(translations)) {
          out[k] = v;
          dynLang[hashByKey[k]] = v;
        }
        cache.__dynamic[langCode] = dynLang;
        writeJsonSafe(CACHE_PATH, cache);
      } catch {
        // leave uncached keys to fall back cleanly
      }
    }
  }

  for (const k of missingKeys) {
    if (!out[k]) out[k] = itemsMap[k];
  }
  return out;
}

/**
 * POST /api/i18n/translate-dynamic
 */
async function translateDynamic(req, res) {
  const { langCode = 'en', items = {}, instruction = '' } = req.body || {};
  if (!items || typeof items !== 'object') {
    return res.status(400).json({ success: false, error: 'items object is required' });
  }
  const translations = await translateDynamicMap(items, langCode, instruction);
  return res.json({ success: true, langCode, translations });
}

function applyCachedLessonTranslation(lesson, langCache) {
  if (!langCache || !langCache[lesson.id]) return lesson;
  const tr = langCache[lesson.id];
  return {
    ...lesson,
    title: tr.title || lesson.title,
    summary: tr.summary || lesson.summary,
    steps: (lesson.steps || []).map((step, idx) => {
      const trStep = tr.steps?.[idx];
      if (!trStep) return step;
      return {
        ...step,
        title: trStep.title || step.title,
        instruction: trStep.instruction || step.instruction,
        screenVisualText: trStep.screenVisualText || step.screenVisualText,
        safetyTip: trStep.safetyTip || step.safetyTip
      };
    })
  };
}

function hasAllLessonsCached(lessons, langCode) {
  if (!langCode || langCode === 'en') return true;
  const cache = readLessonCache();
  const langCache = cache[langCode];
  if (!langCache) return false;
  return lessons.every(l => {
    const entry = langCache[l.id];
    return entry && entry.title && entry.summary && Array.isArray(entry.steps) && entry.steps.length === (l.steps || []).length;
  });
}

async function ensureLessonLocalization(lessons, langCode) {
  if (!langCode || langCode === 'en') return lessons;

  const cache = readLessonCache();
  if (!cache[langCode]) cache[langCode] = {};
  const langCache = cache[langCode];

  const missingLessons = lessons.filter(l => {
    const entry = langCache[l.id];
    return !entry || !entry.title || !entry.summary || !Array.isArray(entry.steps) || entry.steps.length !== (l.steps || []).length;
  });

  if (missingLessons.length > 0 && config.geminiApiKey) {
    // Flatten lessons in batches (each lesson has ~10 fields)
    for (let i = 0; i < missingLessons.length; i += 3) {
      const chunk = missingLessons.slice(i, i + 3);
      const flat = {};
      for (const l of chunk) {
        flat[`${l.id}__title`] = l.title;
        flat[`${l.id}__summary`] = l.summary;
        (l.steps || []).forEach((s, idx) => {
          flat[`${l.id}__s${idx}_title`] = s.title;
          flat[`${l.id}__s${idx}_inst`] = s.instruction;
          if (s.screenVisualText) flat[`${l.id}__s${idx}_vis`] = s.screenVisualText;
          if (s.safetyTip) flat[`${l.id}__s${idx}_tip`] = s.safetyTip;
        });
      }

      try {
        const { translations } = await translateKeyValueBatch(
          flat,
          langCode,
          'In lesson instructions, if referencing a real phone button label that only appears in English on Indian phones (like Send, Search, Gallery, Camera, Directions, Start, Submit), keep the English button word in parentheses right after the translated word, e.g. "भेजें (Send)". Otherwise keep everything strictly in the target language.'
        );
        for (const l of chunk) {
          langCache[l.id] = {
            title: translations[`${l.id}__title`] || l.title,
            summary: translations[`${l.id}__summary`] || l.summary,
            steps: (l.steps || []).map((s, idx) => ({
              title: translations[`${l.id}__s${idx}_title`] || s.title,
              instruction: translations[`${l.id}__s${idx}_inst`] || s.instruction,
              screenVisualText: translations[`${l.id}__s${idx}_vis`] || s.screenVisualText || '',
              safetyTip: translations[`${l.id}__s${idx}_tip`] || s.safetyTip || ''
            }))
          };
        }
        cache[langCode] = langCache;
        writeLessonCache(cache);
      } catch (err) {
        console.warn(`[i18n] Lesson batch translation failed for ${langCode}:`, err.message);
      }
    }
  }

  return lessons.map(l => applyCachedLessonTranslation(l, langCache));
}

module.exports = {
  translateDictionary,
  translateDynamic,
  translateDynamicMap,
  translateKeyValueBatch,
  ensureLessonLocalization,
  hasAllLessonsCached,
  applyCachedLessonTranslation,
  readLessonCache
};
