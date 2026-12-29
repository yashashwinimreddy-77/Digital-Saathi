/**
 * Dictionary Controller - Digital Dictionary for Elderly Indian Users
 * Supports:
 * - 269+ curated words across security, banking, internet, basics, and apps
 * - Smart local search: exact match, plural/word-ending stems, native-script lookup, and typo suggestions ("Did you mean ...?")
 * - Server-side Gemini word lookup for ANY word or short phrase, written for elderly users, cached on disk & added to bank
 * - Graceful localized fallback to Voice Saathi when Gemini is unavailable
 * - Daily 8-word unseen rotation engine with Gemini top-up & oldest-word fallback
 * - Multi-language translation & disk caching for all 23 Indian languages
 */

const fs = require('fs');
const path = require('path');
const config = require('../config/env');
const { callGeminiAPI, GEMINI_MODELS, LANGUAGE_NAMES } = require('../services/geminiService');

const DICT_FILE = path.join(__dirname, '../data/dictionaryTerms.json');
const CACHE_FILE = path.join(__dirname, '../data/dictionaryCache.json');

const STATIC_LANGS = new Set(['en', 'hi', 'te', 'kn', 'ta', 'ml']);
const VALID_CATEGORIES = ['security', 'banking', 'internet', 'basics', 'apps'];

let dictionaryTerms = [];
try {
  dictionaryTerms = JSON.parse(fs.readFileSync(DICT_FILE, 'utf8'));
} catch (e) {
  console.error('[DICT] Failed to load dictionaryTerms.json:', e.message);
  dictionaryTerms = [];
}

let dictionaryCache = { queries: {} };
try {
  if (fs.existsSync(CACHE_FILE)) {
    const raw = JSON.parse(fs.readFileSync(CACHE_FILE, 'utf8'));
    dictionaryCache = { queries: raw.queries || {} };
  }
} catch (e) {
  dictionaryCache = { queries: {} };
}

function saveDictionaryTerms() {
  try {
    fs.writeFileSync(DICT_FILE, JSON.stringify(dictionaryTerms, null, 2), 'utf8');
  } catch (err) {
    console.error('[DICT] Error saving dictionaryTerms.json:', err.message);
  }
}

function saveDictionaryCache() {
  try {
    fs.writeFileSync(CACHE_FILE, JSON.stringify(dictionaryCache, null, 2), 'utf8');
  } catch (err) {
    console.error('[DICT] Error saving dictionaryCache.json:', err.message);
  }
}

function sanitizeText(str) {
  if (!str) return '';
  let s = String(str);
  s = s.replace(/\b([6-9]\d)(\d{6})(\d{2})\b/g, '$1XXXXXX$3');
  s = s.replace(/https?:\/\/([a-zA-Z0-9.-]+)(?!\.example)(\/[^\s"']*)?/gi, (_, host, p = '') => {
    if (host.endsWith('.example') || host === 'abha.abdm.gov.in' || host === 'www.irctc.co.in') {
      return `https://${host}${p}`;
    }
    return `https://${host}.example${p}`;
  });
  return s.trim();
}

function stripJsonFences(rawText) {
  return String(rawText || '')
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/```$/i, '')
    .trim();
}

function normalizeQuery(str) {
  return String(str || '')
    .toLowerCase()
    .replace(/[?!.,:;'"()[\]{}]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function stripParentheses(str) {
  return normalizeQuery(String(str || '').replace(/\([^)]*\)/g, ' '));
}

function stemVariants(norm) {
  const variants = new Set([norm]);
  if (!norm) return variants;

  // Compact form without hyphens or spaces (e.g., "wi fi" -> "wifi", "qr-code" -> "qrcode")
  const compact = norm.replace(/[-\s]+/g, '');
  if (compact.length >= 2) variants.add(compact);
  if (norm.includes('-')) variants.add(norm.replace(/-/g, ' '));

  const words = norm.split(' ');
  const last = words[words.length - 1];
  const prefix = words.slice(0, -1).join(' ');
  const pushLast = (v) => {
    if (!v || v.length < 2) return;
    variants.add(prefix ? `${prefix} ${v}` : v);
    if (!prefix) variants.add(v);
  };

  if (last.endsWith("'s") || last.endsWith('s\'')) {
    pushLast(last.slice(0, -2));
  }
  if (last.endsWith('ies') && last.length > 4) {
    pushLast(last.slice(0, -3) + 'y');
  }
  if (last.endsWith('es') && last.length > 4) {
    pushLast(last.slice(0, -2));
    pushLast(last.slice(0, -1));
  }
  if (last.endsWith('s') && !last.endsWith('ss') && last.length > 3) {
    pushLast(last.slice(0, -1));
  }
  if (last.endsWith('ing') && last.length > 5) {
    pushLast(last.slice(0, -3));
    pushLast(last.slice(0, -3) + 'e');
  }
  if (last.endsWith('ed') && last.length > 4) {
    pushLast(last.slice(0, -2));
    pushLast(last.slice(0, -1));
  }

  return variants;
}

function levenshtein(a, b) {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost
      );
      // Allow single adjacent transposition (Damerau-Levenshtein) for cleaner typo detection like "kcy" -> "kyc"
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        dp[i][j] = Math.min(dp[i][j], dp[i - 2][j - 2] + cost);
      }
    }
  }
  return dp[m][n];
}

/**
 * Localizes one dictionary item cleanly, always preserving englishTerm beside localized title.
 */
function localizeTerm(item, lang = 'en') {
  if (!item) return null;
  const l = (lang || 'en').toLowerCase();
  const trRaw = l === 'en' ? null : (item.translations && item.translations[l]);
  const tr = trRaw && typeof trRaw === 'object' ? trRaw : null;
  const legacyTitle = typeof trRaw === 'string' ? trRaw : null;

  const localizedTitle = tr?.title || legacyTitle || item.term;

  return {
    id: item.id,
    term: localizedTitle,
    title: localizedTitle,
    englishTerm: item.term,
    category: item.category || 'basics',
    pronunciation: tr?.pronunciation || item.pronunciation || '',
    simpleMeaning: tr?.simpleMeaning || item.simpleMeaning || '',
    example: tr?.example || item.example || '',
    rule: tr?.rule || item.rule || '',
    source: item.source || 'bank'
  };
}

/**
 * Gathers searchable normalized keyword labels for a term.
 */
function getSearchLabels(item) {
  const labels = new Set();
  const addLabel = (raw) => {
    const n = normalizeQuery(raw);
    if (!n) return;
    labels.add(n);
    const noHyphen = n.replace(/-/g, ' ');
    if (noHyphen !== n) labels.add(noHyphen);
    const compact = n.replace(/[-\s]+/g, '');
    if (compact.length >= 2) labels.add(compact);
  };

  addLabel(item.id);
  addLabel(item.term);
  addLabel(stripParentheses(item.term));
  if (Array.isArray(item.aliases)) {
    for (const a of item.aliases) addLabel(a);
  }
  if (item.translations && typeof item.translations === 'object') {
    for (const tr of Object.values(item.translations)) {
      if (typeof tr === 'string') {
        addLabel(tr);
        addLabel(stripParentheses(tr));
      } else if (tr && tr.title) {
        addLabel(tr.title);
        addLabel(stripParentheses(tr.title));
      }
    }
  }
  return Array.from(labels);
}

/**
 * Finds exact/stem matches, close spelling matches ("Did you mean...?"), and weak related matches.
 */
function matchLocalDictionary(rawQuery, category = 'all') {
  const norm = normalizeQuery(rawQuery);
  const variants = stemVariants(norm);

  const pool = category && category !== 'all'
    ? dictionaryTerms.filter(t => t.category === category)
    : dictionaryTerms;

  // 1) Check query cache first (could point to any dynamically learned word in dictionaryTerms)
  for (const v of variants) {
    const cachedId = dictionaryCache.queries[v];
    if (cachedId) {
      const found = dictionaryTerms.find(t => t.id === cachedId);
      if (found && (!category || category === 'all' || found.category === category)) {
        return { exact: [found], didYouMean: [], related: [], matchSource: 'cache' };
      }
    }
  }

  const exact = [];
  const exactIds = new Set();
  const fuzzyScored = [];
  const related = [];

  for (const item of pool) {
    const labels = getSearchLabels(item);
    let isExact = false;

    for (const v of variants) {
      if (labels.includes(v)) {
        isExact = true;
        break;
      }
    }

    if (isExact) {
      exact.push(item);
      exactIds.add(item.id);
      continue;
    }

    // Spelling distance check against primary English/native labels
    let bestDist = Infinity;
    for (const label of labels) {
      if (label.length < 3) continue;
      // Only compare strings of reasonably similar length
      if (Math.abs(label.length - norm.length) > 3) continue;
      // Avoid cross-script false positives
      const qAscii = /^[\x00-\x7F]+$/.test(norm);
      const lAscii = /^[\x00-\x7F]+$/.test(label);
      if (qAscii !== lAscii) continue;

      const dist = levenshtein(norm, label);
      if (dist < bestDist) bestDist = dist;
    }

    const maxAllowed = norm.length >= 8 ? 2 : (norm.length >= 5 ? 1 : 1);
    const isShortTransposition = norm.length >= 3 && norm.length <= 4 && bestDist === 1 &&
      labels.some(l => l.length === norm.length && l.split('').sort().join('') === norm.split('').sort().join(''));

    if ((norm.length >= 5 && bestDist <= maxAllowed) || isShortTransposition) {
      fuzzyScored.push({ item, dist: bestDist });
    } else if (
      norm.length >= 4 &&
      (normalizeQuery(item.term).includes(norm) || normalizeQuery(item.simpleMeaning).includes(norm))
    ) {
      related.push(item);
    }
  }

  fuzzyScored.sort((a, b) => a.dist - b.dist);
  const didYouMean = fuzzyScored.slice(0, 4).map(f => f.item);

  return {
    exact,
    didYouMean,
    related: related.slice(0, 6),
    matchSource: exact.length > 0 ? 'bank' : (didYouMean.length > 0 ? 'spelling' : 'none')
  };
}

/**
 * Translates and caches missing localizations for any non-English language via server Gemini API.
 */
async function ensureDictionaryTranslations(items, lang = 'en') {
  const l = (lang || 'en').toLowerCase();
  if (!l || l === 'en' || !Array.isArray(items) || items.length === 0) return;

  const missing = items.filter(t => {
    if (!t || !t.id) return false;
    const tr = t.translations && t.translations[l];
    return !tr || typeof tr === 'string' || !tr.simpleMeaning || !tr.title;
  });

  if (missing.length === 0 || !config.geminiApiKey) return;

  const langName = LANGUAGE_NAMES[l] || l;
  const BATCH_SIZE = 20;

  for (let i = 0; i < missing.length; i += BATCH_SIZE) {
    const batch = missing.slice(i, i + BATCH_SIZE);
    const inputPayload = batch.map(t => ({
      id: t.id,
      term: t.term,
      pronunciation: t.pronunciation,
      simpleMeaning: t.simpleMeaning,
      example: t.example,
      rule: t.rule
    }));

    const prompt = `Translate these digital-literacy dictionary entries into simple, warm, respectful ${langName} (strictly in ${langName} native script, written for elderly Indian citizens 60+).
Keep common digital acronyms readable when helpful (e.g. OTP, UPI, QR, PIN, KYC).
For each item return the exact same "id" plus:
- "title": clear translated term title in ${langName} native script
- "pronunciation": easy phonetic pronunciation hint written in ${langName} script
- "simpleMeaning": 1 to 2 short plain sentences explaining what it means
- "example": short everyday Indian real-life example
- "rule": helpful safety tip or practical tip (empty string only if none)

Return ONLY a valid JSON array of objects with keys: id, title, pronunciation, simpleMeaning, example, rule.

${JSON.stringify(inputPayload)}`;

    const payload = {
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.2,
        maxOutputTokens: 8192,
        responseMimeType: 'application/json'
      }
    };

    let translatedBatch = false;
    for (const model of GEMINI_MODELS) {
      try {
        const response = await callGeminiAPI(model, config.geminiApiKey, payload, 28000);
        const rawText = response?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (!rawText) continue;
        const parsed = JSON.parse(stripJsonFences(rawText));
        if (Array.isArray(parsed) && parsed.length > 0) {
          let updated = false;
          for (const trItem of parsed) {
            const target = dictionaryTerms.find(t => t.id === trItem.id);
            if (target && trItem.title && trItem.simpleMeaning) {
              if (!target.translations || typeof target.translations !== 'object') {
                target.translations = {};
              }
              target.translations[l] = {
                title: sanitizeText(trItem.title),
                pronunciation: sanitizeText(trItem.pronunciation || target.pronunciation),
                simpleMeaning: sanitizeText(trItem.simpleMeaning),
                example: sanitizeText(trItem.example || target.example),
                rule: sanitizeText(trItem.rule || target.rule)
              };
              updated = true;
            }
          }
          if (updated) {
            saveDictionaryTerms();
            console.log(`[DICT] Cached ${parsed.length} ${langName} (${l}) dictionary translations.`);
          }
          translatedBatch = true;
          break;
        }
      } catch (err) {
        console.warn(`[DICT TRANSLATE] Failed on ${model} for ${l}: ${err.message}`);
      }
    }
    if (!translatedBatch) break;
  }
}

/**
 * Generates an elder-friendly dictionary explanation for any word or phrase using Gemini on the server.
 */
async function askGeminiForWord(rawQuery, lang = 'en') {
  const apiKey = config.geminiApiKey;
  if (!apiKey) return null;

  const l = (lang || 'en').toLowerCase();
  const langName = LANGUAGE_NAMES[l] || 'English';

  const prompt = `You are Digital Saathi, helping an elderly Indian user (60+) understand ANY smartphone, technology, banking, or internet word simply.
The user searched for: "${sanitizeText(rawQuery)}"
Selected app language: ${langName} (${l}).

Explain this word or short phrase clearly for an elderly Indian user:
- Use 1 or 2 very short, warm, jargon-free sentences for meaning.
- Give 1 practical Indian real-life example (never use real personal phone numbers, real names, or real personal URLs).
- Give how to say it phonetically.
- Give a short safety tip if relevant (or helpful practical tip if not a safety risk).
- CRITICAL RULE: "englishTerm", "englishPronunciation", "englishMeaning", "englishExample", and "englishRule" MUST ALWAYS be written strictly in simple ENGLISH (Latin alphabet A-Z) so the app can display the English term and switch back to English cleanly.
- If ${langName} is NOT English, write "localizedTitle", "localizedPronunciation", "localizedMeaning", "localizedExample", and "localizedRule" in natural ${langName} (${l}) native script (never mix English into Hindi/Telugu fields except unavoidable acronyms like OTP, UPI, QR, PVC, NFC). If ${langName} IS English, set localized fields equal to the English fields.

Return ONLY a valid JSON object (no markdown fences) with these exact keys:
{
  "englishTerm": "...",
  "category": "security | banking | internet | basics | apps",
  "englishPronunciation": "...",
  "englishMeaning": "...",
  "englishExample": "...",
  "englishRule": "...",
  "localizedTitle": "...",
  "localizedPronunciation": "...",
  "localizedMeaning": "...",
  "localizedExample": "...",
  "localizedRule": "...",
  "didYouMeanNote": "",
  "aliases": ["...", "..."]
}`;

  const payload = {
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    generationConfig: {
      temperature: 0.3,
      maxOutputTokens: 2048,
      responseMimeType: 'application/json'
    }
  };

  for (const model of GEMINI_MODELS) {
    try {
      const response = await callGeminiAPI(model, apiKey, payload, 25000);
      const rawText = response?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!rawText) continue;
      const item = JSON.parse(stripJsonFences(rawText));
      if (!item || !item.englishTerm || !item.englishMeaning) continue;

      const cleanEnglish = sanitizeText(item.englishTerm);
      const slugBase = normalizeQuery(stripParentheses(cleanEnglish)).replace(/\s+/g, '-').slice(0, 40) || 'term';
      let id = `ai-${slugBase}`;
      if (dictionaryTerms.some(t => t.id === id)) {
        id = `${id}-${Date.now().toString(36)}`;
      }

      const normQuery = normalizeQuery(rawQuery);
      const normCleanEnglish = normalizeQuery(stripParentheses(cleanEnglish));
      const existingByEnglish = dictionaryTerms.find(t =>
        normalizeQuery(stripParentheses(t.term)) === normCleanEnglish
      );

      if (existingByEnglish) {
        if (!existingByEnglish.translations || typeof existingByEnglish.translations !== 'object') {
          existingByEnglish.translations = {};
        }
        if (l !== 'en' && item.localizedMeaning) {
          existingByEnglish.translations[l] = {
            title: sanitizeText(item.localizedTitle || cleanEnglish),
            pronunciation: sanitizeText(item.localizedPronunciation || existingByEnglish.pronunciation),
            simpleMeaning: sanitizeText(item.localizedMeaning),
            example: sanitizeText(item.localizedExample || existingByEnglish.example),
            rule: sanitizeText(item.localizedRule || existingByEnglish.rule)
          };
        }
        existingByEnglish.aliases = Array.from(new Set([...(existingByEnglish.aliases || []), normQuery]));
        dictionaryCache.queries[normQuery] = existingByEnglish.id;
        saveDictionaryTerms();
        saveDictionaryCache();
        return existingByEnglish;
      }

      const category = VALID_CATEGORIES.includes(item.category) ? item.category : 'basics';
      const aliasSet = new Set([
        normQuery,
        normCleanEnglish,
        ...(Array.isArray(item.aliases) ? item.aliases.map(a => normalizeQuery(a)).filter(Boolean) : [])
      ]);

      const newEntry = {
        id,
        term: cleanEnglish,
        category,
        pronunciation: sanitizeText(item.englishPronunciation || cleanEnglish),
        simpleMeaning: sanitizeText(item.englishMeaning),
        example: sanitizeText(item.englishExample || ''),
        rule: sanitizeText(item.englishRule || ''),
        aliases: Array.from(aliasSet),
        source: 'gemini',
        translations: {}
      };

      if (l !== 'en' && item.localizedMeaning) {
        newEntry.translations[l] = {
          title: sanitizeText(item.localizedTitle || cleanEnglish),
          pronunciation: sanitizeText(item.localizedPronunciation || newEntry.pronunciation),
          simpleMeaning: sanitizeText(item.localizedMeaning),
          example: sanitizeText(item.localizedExample || newEntry.example),
          rule: sanitizeText(item.localizedRule || newEntry.rule)
        };
      }

      // Persist both into the dictionary bank AND the query cache so the same word is never asked twice
      dictionaryTerms.push(newEntry);
      for (const a of newEntry.aliases) {
        dictionaryCache.queries[a] = newEntry.id;
      }
      for (const v of stemVariants(normalizeQuery(stripParentheses(cleanEnglish)))) {
        dictionaryCache.queries[v] = newEntry.id;
      }

      saveDictionaryTerms();
      saveDictionaryCache();
      console.log(`[DICT] Learned & cached new word via Gemini (${model}, ${l}): ${newEntry.id}`);

      return newEntry;
    } catch (err) {
      console.warn(`[DICT SEARCH GEMINI] Failed on ${model} for "${rawQuery}": ${err.message}`);
    }
  }

  return null;
}

/**
 * Generates `count` brand-new elder-friendly dictionary words via Gemini when unseen bank runs low.
 */
async function generateNewDailyWordsWithGemini(count = 8, lang = 'en') {
  const apiKey = config.geminiApiKey;
  if (!apiKey) return [];

  const existingSample = dictionaryTerms
    .map(t => stripParentheses(t.term))
    .join(', ');

  const l = (lang || 'en').toLowerCase();
  const langName = LANGUAGE_NAMES[l] || 'English';

  const prompt = `Create ${count} practical, brand-new digital literacy dictionary words for elderly Indian smartphone users (60+).
Spread them across categories: "security", "banking", "internet", "basics", and "apps".
CRITICAL: Do NOT repeat or duplicate ANY of these ${dictionaryTerms.length} existing dictionary words: ${existingSample}.
Pick useful everyday concepts not listed above (for example: screen brightness auto-mode, split keyboard, call waiting, conference call, UPI Autopay pause, e-Passbook PDF, emergency ICE contacts, voice assistant wake word, offline maps download, Wi-Fi QR share, accessibility captions, digital receipt archive, screen timeout, aeroplane Wi-Fi, smart speaker mute).
Never use real personal phone numbers, real names, or real links.
${l !== 'en' ? `Also include natural ${langName} (${l}) native-script translations in localizedTitle, localizedPronunciation, localizedMeaning, localizedExample, localizedRule.` : ''}

Return ONLY a valid JSON array of ${count} objects, each with:
- "term": clean English title
- "category": one of "security", "banking", "internet", "basics", "apps"
- "pronunciation": easy phonetic pronunciation
- "simpleMeaning": 1-2 short plain sentences
- "example": short everyday Indian example
- "rule": helpful safety or practical tip
${l !== 'en' ? `- "localizedTitle": "..."\n- "localizedPronunciation": "..."\n- "localizedMeaning": "..."\n- "localizedExample": "..."\n- "localizedRule": "..."` : ''}`;

  const payload = {
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    generationConfig: {
      temperature: 0.5,
      maxOutputTokens: 8192,
      responseMimeType: 'application/json'
    }
  };

  for (const model of GEMINI_MODELS) {
    try {
      const response = await callGeminiAPI(model, apiKey, payload, 28000);
      const rawText = response?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!rawText) continue;
      const parsed = JSON.parse(stripJsonFences(rawText));
      if (!Array.isArray(parsed) || parsed.length === 0) continue;

      const added = [];
      for (const rawItem of parsed) {
        if (!rawItem || !rawItem.term || !rawItem.simpleMeaning) continue;
        const cleanEnglish = sanitizeText(rawItem.term);
        const normClean = normalizeQuery(stripParentheses(cleanEnglish));
        if (!normClean) continue;
        if (dictionaryTerms.some(t => normalizeQuery(stripParentheses(t.term)) === normClean)) continue;

        const id = `daily-${normClean.replace(/\s+/g, '-').slice(0, 36)}-${Date.now().toString(36).slice(-4)}`;
        const category = VALID_CATEGORIES.includes(rawItem.category) ? rawItem.category : 'basics';

        const entry = {
          id,
          term: cleanEnglish,
          category,
          pronunciation: sanitizeText(rawItem.pronunciation || cleanEnglish),
          simpleMeaning: sanitizeText(rawItem.simpleMeaning),
          example: sanitizeText(rawItem.example || ''),
          rule: sanitizeText(rawItem.rule || ''),
          aliases: [normClean],
          source: 'gemini-daily',
          translations: {}
        };

        if (l !== 'en' && rawItem.localizedMeaning) {
          entry.translations[l] = {
            title: sanitizeText(rawItem.localizedTitle || cleanEnglish),
            pronunciation: sanitizeText(rawItem.localizedPronunciation || entry.pronunciation),
            simpleMeaning: sanitizeText(rawItem.localizedMeaning),
            example: sanitizeText(rawItem.localizedExample || entry.example),
            rule: sanitizeText(rawItem.localizedRule || entry.rule)
          };
        }

        dictionaryTerms.push(entry);
        dictionaryCache.queries[normClean] = entry.id;
        added.push(entry);
      }

      if (added.length > 0) {
        saveDictionaryTerms();
        saveDictionaryCache();
        console.log(`[DICT] Added ${added.length} new daily bank words via Gemini (${model}).`);
        return added;
      }
    } catch (err) {
      console.warn(`[DICT DAILY GEMINI] Failed on ${model}: ${err.message}`);
    }
  }

  return [];
}

/**
 * Picks `count` unseen words balancing across the 5 categories cleanly.
 */
function pickDiverseDailyTerms(pool, count = 8) {
  if (!Array.isArray(pool) || pool.length === 0) return [];
  if (pool.length <= count) return [...pool];

  const byCat = new Map();
  for (const t of pool) {
    const c = t.category || 'basics';
    if (!byCat.has(c)) byCat.set(c, []);
    byCat.get(c).push(t);
  }

  // Deterministic-friendly variety mix across categories using random order within categories
  const shuffle = (arr) => {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };

  for (const [k, list] of byCat.entries()) {
    byCat.set(k, shuffle(list));
  }

  const cats = shuffle(Array.from(byCat.keys()));
  const picked = [];
  let added = true;
  while (picked.length < count && added) {
    added = false;
    for (const c of cats) {
      if (picked.length >= count) break;
      const arr = byCat.get(c);
      if (arr && arr.length > 0) {
        picked.push(arr.shift());
        added = true;
      }
    }
  }

  return picked;
}

// ─────────────────────────────────────────────────────────
//  GET /api/dictionary (Synchronous for unit test compatibility)
// ─────────────────────────────────────────────────────────
function getAllTerms(req, res) {
  const { query, category, lang } = req.query || {};
  let terms = [...dictionaryTerms];

  if (category && category !== 'all') {
    terms = terms.filter(t => t.category === category);
  }

  if (query) {
    const matched = matchLocalDictionary(query, category || 'all');
    if (matched.exact.length > 0) {
      terms = matched.exact;
    } else if (matched.didYouMean.length > 0) {
      terms = matched.didYouMean;
    } else {
      const q = normalizeQuery(query);
      terms = terms.filter(t =>
        normalizeQuery(t.term).includes(q) ||
        normalizeQuery(t.simpleMeaning).includes(q) ||
        normalizeQuery(t.example).includes(q)
      );
    }
  }

  const localizedTerms = terms.map(t => localizeTerm(t, lang));
  res.status(200).json({
    success: true,
    totalCount: dictionaryTerms.length,
    terms: localizedTerms
  });
}

// ─────────────────────────────────────────────────────────
//  GET /api/dictionary/:id (Synchronous)
// ─────────────────────────────────────────────────────────
function getTermById(req, res) {
  const { lang } = req.query || {};
  const found = dictionaryTerms.find(t => t.id === req.params.id);
  if (!found) {
    return res.status(404).json({ success: false, message: 'Term not found' });
  }
  res.status(200).json({ success: true, term: localizeTerm(found, lang) });
}

// ─────────────────────────────────────────────────────────
//  POST /api/dictionary/search (Async - smart local + Gemini fallback + cache)
// ─────────────────────────────────────────────────────────
async function searchDictionaryTerm(req, res) {
  try {
    const { query = '', category = 'all', lang = 'en' } = req.body || {};
    const trimmed = String(query || '').trim();
    const l = (lang || 'en').toLowerCase();

    if (!trimmed) {
      const basePool = category && category !== 'all'
        ? dictionaryTerms.filter(t => t.category === category)
        : dictionaryTerms;
      await ensureDictionaryTranslations(basePool.slice(0, 20), l);
      return res.status(200).json({
        success: true,
        matched: true,
        source: 'bank',
        results: basePool.map(t => localizeTerm(t, l)),
        didYouMean: []
      });
    }

    const localMatch = matchLocalDictionary(trimmed, category);

    if (localMatch.exact.length > 0) {
      await ensureDictionaryTranslations(localMatch.exact, l);
      return res.status(200).json({
        success: true,
        matched: true,
        source: localMatch.matchSource,
        geminiUnavailable: false,
        results: localMatch.exact.map(t => localizeTerm(t, l)),
        didYouMean: []
      });
    }

    // Close spelling typo in the bank (e.g., "blutooth", "screnshot", "kcy") -> show close match + "Did you mean...?"
    if (localMatch.didYouMean.length > 0) {
      await ensureDictionaryTranslations(localMatch.didYouMean, l);
      return res.status(200).json({
        success: true,
        matched: true,
        source: 'spelling',
        geminiUnavailable: false,
        results: [localizeTerm(localMatch.didYouMean[0], l)],
        didYouMean: localMatch.didYouMean.map(t => localizeTerm(t, l))
      });
    }

    // Also check if another category had an exact match when user has a category pill selected
    if (category && category !== 'all') {
      const acrossAll = matchLocalDictionary(trimmed, 'all');
      if (acrossAll.exact.length > 0) {
        await ensureDictionaryTranslations(acrossAll.exact, l);
        return res.status(200).json({
          success: true,
          matched: true,
          source: acrossAll.matchSource,
          geminiUnavailable: false,
          results: acrossAll.exact.map(t => localizeTerm(t, l)),
          didYouMean: []
        });
      }
    }

    // Word is genuinely NOT in our bank or cache -> ask Gemini through the server!
    const learned = await askGeminiForWord(trimmed, l);
    if (learned) {
      if (!STATIC_LANGS.has(l)) {
        await ensureDictionaryTranslations([learned], l);
      }
      return res.status(200).json({
        success: true,
        matched: true,
        source: 'gemini',
        geminiUnavailable: false,
        results: [localizeTerm(learned, l)],
        didYouMean: []
      });
    }

    // Gemini failed or offline -> kindly suggest Voice Saathi & any related bank terms
    if (localMatch.related.length > 0) {
      await ensureDictionaryTranslations(localMatch.related, l);
    }

    return res.status(200).json({
      success: true,
      matched: false,
      source: 'unavailable',
      geminiUnavailable: true,
      query: trimmed,
      results: [],
      didYouMean: localMatch.related.slice(0, 3).map(t => localizeTerm(t, l))
    });
  } catch (err) {
    console.error('[DICT SEARCH ERROR]', err);
    return res.status(200).json({
      success: true,
      matched: false,
      source: 'unavailable',
      geminiUnavailable: true,
      query: String(req.body?.query || ''),
      results: [],
      didYouMean: []
    });
  }
}

// ─────────────────────────────────────────────────────────
//  POST /api/dictionary/daily (Async - Today's 8 unseen words + bank refill + localization)
// ─────────────────────────────────────────────────────────
async function getDailyWords(req, res) {
  try {
    const {
      seenIds = [],
      existingTodayIds = [],
      yesterdayIds = [],
      learnedIds = [],
      lang = 'en',
      count = 8
    } = req.body || {};

    const l = (lang || 'en').toLowerCase();
    const targetCount = Math.max(1, Math.min(20, Number(count) || 8));

    let todayItems = [];
    let generatedByGemini = false;
    let fallbackUsed = false;

    // 1) If today's set was already chosen for this user's local date, keep the exact same words!
    if (Array.isArray(existingTodayIds) && existingTodayIds.length > 0) {
      const byId = new Map(dictionaryTerms.map(t => [t.id, t]));
      todayItems = existingTodayIds.map(id => byId.get(id)).filter(Boolean);
    }

    // 2) Otherwise pick 8 brand-new unseen words
    if (todayItems.length === 0) {
      const seenSet = new Set(Array.isArray(seenIds) ? seenIds : []);
      let unseen = dictionaryTerms.filter(t => !seenSet.has(t.id));

      // Bank running low (< 8 unseen words left) -> ask Gemini to generate new unseen words first!
      let refillAttempts = 0;
      while (unseen.length < targetCount && refillAttempts < 2) {
        refillAttempts++;
        const needed = Math.max(targetCount - unseen.length + 5, 10);
        const generated = await generateNewDailyWordsWithGemini(needed, l);
        if (generated.length > 0) {
          generatedByGemini = true;
          unseen = dictionaryTerms.filter(t => !seenSet.has(t.id));
        } else {
          break;
        }
      }

      todayItems = pickDiverseDailyTerms(unseen, targetCount);

      // Gemini unavailable & < 8 unseen left -> fill remaining slots with oldest seen words + notice
      if (todayItems.length < targetCount) {
        fallbackUsed = true;
        const alreadyPickedIds = new Set(todayItems.map(t => t.id));
        const byId = new Map(dictionaryTerms.map(t => [t.id, t]));
        const oldestOrdered = Array.isArray(seenIds) ? seenIds : [];

        for (const oldId of oldestOrdered) {
          if (todayItems.length >= targetCount) break;
          if (!alreadyPickedIds.has(oldId)) {
            const oldTerm = byId.get(oldId);
            if (oldTerm) {
              todayItems.push(oldTerm);
              alreadyPickedIds.add(oldId);
            }
          }
        }

        // Extra safety if seenIds was shorter than targetCount
        if (todayItems.length < targetCount) {
          for (const t of dictionaryTerms) {
            if (todayItems.length >= targetCount) break;
            if (!alreadyPickedIds.has(t.id)) {
              todayItems.push(t);
              alreadyPickedIds.add(t.id);
            }
          }
        }
      }
    }

    const byId = new Map(dictionaryTerms.map(t => [t.id, t]));
    const yesterdayItems = (Array.isArray(yesterdayIds) ? yesterdayIds : [])
      .map(id => byId.get(id))
      .filter(Boolean);
    const learnedItems = (Array.isArray(learnedIds) ? learnedIds : [])
      .map(id => byId.get(id))
      .filter(Boolean);

    // Translate active sets if viewing in one of the 17 dynamically translated Indian languages
    await ensureDictionaryTranslations([...todayItems, ...yesterdayItems, ...learnedItems], l);

    const seenAfterToday = new Set([
      ...(Array.isArray(seenIds) ? seenIds : []),
      ...todayItems.map(t => t.id)
    ]);
    const unseenRemaining = dictionaryTerms.filter(t => !seenAfterToday.has(t.id)).length;

    const localizedToday = todayItems.map(t => localizeTerm(t, l));
    const localizedYesterday = yesterdayItems.map(t => localizeTerm(t, l));
    const localizedLearned = learnedItems.map(t => localizeTerm(t, l));

    res.status(200).json({
      success: true,
      todayWords: localizedToday,
      wordOfTheDay: localizedToday[0] || null,
      yesterdayWords: localizedYesterday,
      learnedWords: localizedLearned,
      allTerms: dictionaryTerms.map(t => localizeTerm(t, l)),
      totalBankCount: dictionaryTerms.length,
      unseenRemaining,
      generatedByGemini,
      fallbackUsed
    });
  } catch (err) {
    console.error('[DICT DAILY ERROR]', err);
    res.status(500).json({ success: false, message: 'Failed to prepare today words', error: err.message });
  }
}

// ─────────────────────────────────────────────────────────
//  POST /api/dictionary/localize (Translate & cache specific IDs or category slice)
// ─────────────────────────────────────────────────────────
async function localizeDictionaryTerms(req, res) {
  try {
    const { termIds = [], category = 'all', lang = 'en' } = req.body || {};
    const l = (lang || 'en').toLowerCase();

    let targets = dictionaryTerms;
    if (Array.isArray(termIds) && termIds.length > 0) {
      const idSet = new Set(termIds);
      targets = dictionaryTerms.filter(t => idSet.has(t.id));
    } else if (category && category !== 'all') {
      targets = dictionaryTerms.filter(t => t.category === category);
    }

    await ensureDictionaryTranslations(targets, l);

    res.status(200).json({
      success: true,
      terms: targets.map(t => localizeTerm(t, l))
    });
  } catch (err) {
    console.error('[DICT LOCALIZE ERROR]', err);
    res.status(500).json({ success: false, error: err.message, terms: [] });
  }
}

module.exports = {
  getAllTerms,
  getTermById,
  searchDictionaryTerm,
  getDailyWords,
  localizeDictionaryTerms
};
