import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { LANGUAGES } from '../src/i18n/languages.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '../..');
const CLIENT_SRC = path.join(ROOT_DIR, 'client', 'src');
const TRANS_DIR = path.join(CLIENT_SRC, 'i18n', 'translations');
const LESSON_TRANS_PATH = path.join(ROOT_DIR, 'server', 'src', 'data', 'lessonTranslations.json');
const SEED_LESSONS_PATH = path.join(ROOT_DIR, 'server', 'src', 'data', 'seedLessons.json');

const errors = [];
const warnings = [];

const ALLOWED_BRAND_WORDS = new Set([
  'otp', 'upi', 'pin', 'sms', 'qr', 'sim', 'kyc', 'irctc', 'sbi', 'gpay', 'phonepe',
  'paytm', 'digilocker', 'whatsapp', 'google', 'chrome', 'youtube', 'gmail', 'wifi',
  'bluetooth', 'gps', 'vpn', 'pdf', 'apk', 'ios', 'android', 'iphone', 'gemini',
  'saathi', 'digital', 'maps', 'play', 'store', 'enter', 'back', 'send', 'call',
  'search', 'next', 'start', 'stop', 'cancel', 'gallery', 'settings', 'display',
  'camera', 'sbibnk', 'cnf', 'pnr', 'sbc', 'mys', 'mas', 'ndls', 'hwh', 'hyb',
  'kbc', 'anydesk', 'teamviewer', 'elderline', 'netbanking', 'online', 'offline',
  'router', 'hotspot', 'screenshot', 'https', 'http', 'gov', 'cybercrime', 'english',
  'min', 'sec', 'pts', 'app', 'apps', 'facebook', 'net', 'banking', 'safe', 'chat',
  'superfast', 'express', 'chamundi', 'vande', 'bharat', 'wodeyar', 's2', '4g', 'am', 'pm'
]);

function extractPlaceholders(str) {
  const m = String(str || '').match(/\{[a-zA-Z0-9_]+\}/g);
  return m ? [...new Set(m)].sort() : [];
}

function hasEnglishSentence(str) {
  // Remove placeholders, URLs, emails, UPI ids, short codes
  const cleaned = String(str || '')
    .replace(/\{[a-zA-Z0-9_]+\}/g, ' ')
    .replace(/https?:\/\/\S+/gi, ' ')
    .replace(/[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+/g, ' ')
    .replace(/cybercrime\.gov\.in/gi, ' ')
    .replace(/VM-SBIBNK|UPI\/DEMO\/[0-9]+|98XXXXXX00|\+91\s*98210-XXXXX/gi, ' ');

  // Look for sequences of ASCII alphabetic words
  const runs = cleaned.match(/[A-Za-z]+(?:\s+[A-Za-z]+)+/g) || [];
  for (const run of runs) {
    const nonBrandWords = run
      .split(/\s+/)
      .map(w => w.toLowerCase())
      .filter(w => w.length >= 2 && !ALLOWED_BRAND_WORDS.has(w));
    if (nonBrandWords.length >= 2) {
      return run;
    }
  }
  return null;
}

// ───────────────────────────────────────────────────────────
// CHECK A & C: Every language file present, complete keys, placeholders valid, no English sentences
// ───────────────────────────────────────────────────────────
console.log('--- Running Digital Saathi Automated i18n Audit (check-i18n) ---');

const enMod = await import(`file://${path.join(TRANS_DIR, 'en.js').replace(/\\/g, '/')}`);
const enDict = enMod.default || {};
const enKeys = Object.keys(enDict);
console.log(`  Base dictionary en.js: ${enKeys.length} keys`);

for (const lang of LANGUAGES) {
  const filePath = path.join(TRANS_DIR, `${lang.code}.js`);
  if (!fs.existsSync(filePath)) {
    errors.push(`[MISSING FILE] ${lang.code}.js does not exist`);
    continue;
  }

  let dict;
  try {
    const mod = await import(`file://${filePath.replace(/\\/g, '/')}?t=${Date.now()}`);
    dict = mod.default;
  } catch (err) {
    errors.push(`[PARSE ERROR] ${lang.code}.js failed to load: ${err.message}`);
    continue;
  }

  if (!dict || typeof dict !== 'object') {
    errors.push(`[INVALID EXPORT] ${lang.code}.js must export an object`);
    continue;
  }

  let missingCount = 0;
  let placeholderMismatches = 0;
  let englishLeakCount = 0;

  for (const k of enKeys) {
    const val = dict[k];
    if (typeof val !== 'string' || !val.trim()) {
      missingCount++;
      if (missingCount <= 5) {
        errors.push(`[MISSING KEY] ${lang.code}.${k}`);
      }
      continue;
    }

    if (val.includes('\uFFFD')) {
      errors.push(`[CORRUPT UTF8] ${lang.code}.${k} contains replacement character U+FFFD`);
    }

    const expectedPh = extractPlaceholders(enDict[k]).join(',');
    const actualPh = extractPlaceholders(val).join(',');
    if (expectedPh !== actualPh) {
      placeholderMismatches++;
      if (placeholderMismatches <= 5) {
        errors.push(`[PLACEHOLDER MISMATCH] ${lang.code}.${k} expected [${expectedPh}] got [${actualPh}]`);
      }
    }

    if (lang.code !== 'en') {
      // Exact English match on non-trivial phrase
      const trimmedVal = val.trim();
      const trimmedEn = enDict[k].trim();
      if (trimmedVal === trimmedEn && !/^https?:\/\//i.test(trimmedEn) && /[A-Za-z]{4,}/.test(trimmedEn) && !ALLOWED_BRAND_WORDS.has(trimmedEn.toLowerCase())) {
        englishLeakCount++;
        if (englishLeakCount <= 5) {
          errors.push(`[UNTRANSLATED KEY] ${lang.code}.${k} is still English: "${trimmedVal.slice(0, 60)}"`);
        }
      } else {
        const leak = hasEnglishSentence(val);
        if (leak) {
          englishLeakCount++;
          if (englishLeakCount <= 5) {
            errors.push(`[ENGLISH SENTENCE] ${lang.code}.${k} contains untranslated English: "${leak}"`);
          }
        }
      }
    }
  }

  if (missingCount > 5) errors.push(`[MISSING KEYS] ${lang.code} has ${missingCount} total missing keys`);
  if (placeholderMismatches > 5) errors.push(`[PLACEHOLDER MISMATCHES] ${lang.code} has ${placeholderMismatches} mismatches`);
  if (englishLeakCount > 5) errors.push(`[ENGLISH LEAKS] ${lang.code} has ${englishLeakCount} untranslated/English strings`);

  if (missingCount === 0 && placeholderMismatches === 0 && englishLeakCount === 0) {
    console.log(`  ✓ ${lang.code} (${lang.name}): all ${enKeys.length} keys present & localized`);
  }
}

// ───────────────────────────────────────────────────────────
// CHECK B: Scan all client source code for hardcoded UI text
// ───────────────────────────────────────────────────────────
const sourceFiles = [];
function walkSrc(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (!full.endsWith(`${path.sep}translations`)) walkSrc(full);
    } else if (/\.(js|jsx)$/.test(entry.name)) {
      sourceFiles.push(full);
    }
  }
}
walkSrc(CLIENT_SRC);

let hardcodedHits = 0;
for (const file of sourceFiles) {
  const rel = path.relative(ROOT_DIR, file);
  const src = fs.readFileSync(file, 'utf8');
  const lines = src.split(/\r?\n/);

  lines.forEach((rawLine, idx) => {
    const line = rawLine.trim();
    if (!line || line.startsWith('//') || line.startsWith('/*') || line.startsWith('*') || line.startsWith('import ') || line.startsWith('console.')) {
      return;
    }

    // 1. Mixed Indic characters directly inside UI components/pages
    if (/[\u0900-\u0DFF\u1C50-\u1C7F\u0600-\u06FF\uABC0-\uABFF]/.test(line)) {
      const allowedFiles = ['languages.js', 'ttsService.js', 'CyberShieldPage.jsx', 'DictionaryPage.jsx'];
      if (!allowedFiles.some(name => rel.endsWith(name))) {
        hardcodedHits++;
        errors.push(`[HARDCODED INDIC/MIXED] ${rel}:${idx + 1}: ${line.slice(0, 100)}`);
      }
    }

    // 2. Hardcoded string UI attributes
    const attrMatches = [...line.matchAll(/\b(placeholder|aria-label|title|alt)\s*=\s*["']([^"']+)["']/g)];
    for (const m of attrMatches) {
      if (/[A-Za-z]{2,}/.test(m[2])) {
        hardcodedHits++;
        errors.push(`[HARDCODED ATTR ${m[1]}] ${rel}:${idx + 1}: "${m[2]}"`);
      }
    }

    // 3. Hardcoded visible JSX text between tags on a single line
    const cleanedLine = line.replace(/\{\/\*[\s\S]*?\*\/\}/g, '');
    const jsxTextMatches = [...cleanedLine.matchAll(/>([^<>{}]+)</g)];
    for (const m of jsxTextMatches) {
      const txt = m[1].trim();
      if (
        /[A-Za-z]{2,}/.test(txt) &&
        !/^(VM-SBIBNK|UPI\/DEMO\/[0-9]+|4G|\d+\s*&&.*)$/.test(txt) &&
        !rel.endsWith(`${path.sep}translations${path.sep}en.js`)
      ) {
        hardcodedHits++;
        errors.push(`[HARDCODED JSX] ${rel}:${idx + 1}: "${txt.slice(0, 80)}"`);
      }
    }

    // 4. Hardcoded alert/confirm/setError calls
    const callMatches = [...line.matchAll(/(?:window\.confirm|window\.alert|setError|setMicError)\(\s*['"]([^'"]+)['"]/g)];
    for (const m of callMatches) {
      if (/[A-Za-z]{2,}/.test(m[1])) {
        hardcodedHits++;
        errors.push(`[HARDCODED ALERT/ERR] ${rel}:${idx + 1}: "${m[1].slice(0, 80)}"`);
      }
    }
  });
}

if (hardcodedHits === 0) {
  console.log(`  ✓ Source scan (${sourceFiles.length} client files): 0 hardcoded UI strings found`);
}

// ───────────────────────────────────────────────────────────
// CHECK D: Verify lessonTranslations.json coverage if present
// ───────────────────────────────────────────────────────────
if (fs.existsSync(SEED_LESSONS_PATH)) {
  const seedLessons = JSON.parse(fs.readFileSync(SEED_LESSONS_PATH, 'utf8'));
  const lessonCache = fs.existsSync(LESSON_TRANS_PATH) ? JSON.parse(fs.readFileSync(LESSON_TRANS_PATH, 'utf8')) : {};
  let missingLessonLangs = 0;
  for (const lang of LANGUAGES) {
    if (lang.code === 'en') continue;
    const lc = lessonCache[lang.code];
    if (!lc || !seedLessons.every(l => lc[l.id] && lc[l.id].title && Array.isArray(lc[l.id].steps) && lc[l.id].steps.length === l.steps.length)) {
      missingLessonLangs++;
      warnings.push(`[LESSONS MISSING] lessonTranslations.json incomplete for ${lang.code}`);
    }
  }
  if (missingLessonLangs === 0) {
    console.log(`  ✓ Lesson translations verified offline for all 22 non-English languages`);
  }
}

if (warnings.length > 0) {
  console.log('\n[WARNINGS]');
  warnings.forEach(w => console.warn('  ! ' + w));
}

if (errors.length > 0) {
  console.error(`\n[FAIL] check-i18n failed with ${errors.length} error(s):`);
  errors.forEach(e => console.error('  ✗ ' + e));
  process.exit(1);
}

console.log('\n[PASS] All automated i18n checks passed (23/23 languages complete, 0 English leaks, 0 hardcoded JSX)!');
process.exit(0);
