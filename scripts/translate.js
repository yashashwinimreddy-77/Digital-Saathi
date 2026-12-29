'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const http = require('http');

// Root & workspace paths
const ROOT_DIR = path.resolve(__dirname, '..');
const TRANSLATIONS_DIR = path.join(ROOT_DIR, 'client', 'src', 'i18n', 'translations');
const HASH_MANIFEST_PATH = path.join(ROOT_DIR, 'client', 'src', 'i18n', 'translationHashes.json');
const CACHE_PATH = path.join(ROOT_DIR, 'server', 'src', 'data', 'i18nCache.json');

const TARGET_LANGS = [
  'hi', 'te', 'kn', 'ta', 'ml',
  'mr', 'bn', 'gu', 'pa', 'or', 'as', 'ur',
  'sa', 'ks', 'sd', 'ne', 'kok', 'mai', 'mni', 'brx', 'doi', 'sat'
];

function hashValue(val) {
  return crypto.createHash('sha1').update(String(val || ''), 'utf8').digest('hex').slice(0, 12);
}

function extractPlaceholders(str) {
  const m = String(str || '').match(/\{[a-zA-Z0-9_]+\}/g);
  return m ? [...new Set(m)].sort() : [];
}

function readHashManifest() {
  try {
    if (fs.existsSync(HASH_MANIFEST_PATH)) {
      return JSON.parse(fs.readFileSync(HASH_MANIFEST_PATH, 'utf8'));
    }
  } catch {
    // fresh manifest
  }
  return {};
}

function readServerCache() {
  try {
    if (fs.existsSync(CACHE_PATH)) {
      return JSON.parse(fs.readFileSync(CACHE_PATH, 'utf8'));
    }
  } catch {
    // ignore
  }
  return {};
}

function writeServerCache(cache) {
  try {
    fs.writeFileSync(CACHE_PATH, JSON.stringify(cache, null, 2), 'utf8');
  } catch {
    // ignore
  }
}

async function ensureServerBaseUrl() {
  const preferred = process.env.TRANSLATE_SERVER_URL || 'http://127.0.0.1:5000';
  try {
    const res = await fetch(`${preferred}/api/health`);
    if (res.ok) {
      const h = await res.json();
      if (h.geminiConfigured) {
        return { baseUrl: preferred, close: async () => {} };
      }
    }
  } catch {
    // Boot ephemeral in-process Express server (still strictly calling server HTTP API)
  }

  const app = require(path.join(ROOT_DIR, 'server', 'src', 'index.js'));
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;
  return {
    baseUrl,
    close: () => new Promise((resolve) => server.close(resolve))
  };
}

async function translateViaServer(baseUrl, langCode, sourceDict, forceKeys = []) {
  const res = await fetch(`${baseUrl}/api/i18n/translate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ langCode, sourceDict, forceKeys })
  });
  const data = await res.json().catch(() => null);
  if (!res.ok || !data?.success) {
    throw new Error(data?.error || `HTTP ${res.status} translating ${langCode}`);
  }
  return data;
}

async function prewarmLessonsViaServer(baseUrl, langCode) {
  const res = await fetch(`${baseUrl}/api/lessons?lang=${encodeURIComponent(langCode)}`);
  if (!res.ok) throw new Error(`HTTP ${res.status} warming lessons for ${langCode}`);
  return res.json();
}

async function processLanguage(langCode, { enDict, enKeys, forceAll, changedEnKeys, baseUrl }) {
  const langFile = path.join(TRANSLATIONS_DIR, `${langCode}.js`);
  let existingDict = {};
  if (fs.existsSync(langFile)) {
    try {
      const mod = await import(`file://${langFile.replace(/\\/g, '/')}?t=${Date.now()}`);
      existingDict = mod.default || {};
    } catch {
      existingDict = {};
    }
  }

  const missingOrChangedDict = {};
  const forceKeys = [];

  for (const k of enKeys) {
    const curVal = existingDict[k];
    const expectedPh = extractPlaceholders(enDict[k]).join(',');
    const actualPh = extractPlaceholders(curVal).join(',');
    const isChanged = forceAll || changedEnKeys.has(k);
    const isMissing = typeof curVal !== 'string' || !curVal.trim() || (expectedPh && expectedPh !== actualPh);

    if (isChanged || isMissing) {
      missingOrChangedDict[k] = enDict[k];
      if (isChanged) forceKeys.push(k);
    }
  }

  const missingOrStaleCount = Object.keys(missingOrChangedDict).length;

  if (missingOrStaleCount > 0) {
    console.log(`[translate] -> ${langCode}: translating ${missingOrStaleCount} missing/changed keys via server...`);
    let out;
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        out = await translateViaServer(baseUrl, langCode, missingOrChangedDict, forceKeys);
        break;
      } catch (err) {
        if (attempt === 2) throw err;
        await new Promise(r => setTimeout(r, 4000 * (attempt + 1)));
      }
    }
    const merged = {};
    for (const k of enKeys) {
      merged[k] = missingOrChangedDict[k]
        ? (out.translations?.[k] || existingDict[k] || '')
        : existingDict[k];
    }
    fs.writeFileSync(langFile, `export default ${JSON.stringify(merged, null, 2)};\n`, 'utf8');
    console.log(`[translate] ✓ ${langCode}.js saved (${Object.keys(merged).length} keys, translated this run: ${out.translatedCount || 0})`);
  } else {
    const normalized = {};
    for (const k of enKeys) normalized[k] = existingDict[k];
    fs.writeFileSync(langFile, `export default ${JSON.stringify(normalized, null, 2)};\n`, 'utf8');
    console.log(`[translate] ✓ ${langCode}.js up-to-date (${enKeys.length} keys)`);
  }

  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const lessonsRes = await prewarmLessonsViaServer(baseUrl, langCode);
      console.log(`[translate] ✓ ${langCode} lessons localized (${lessonsRes.lessons?.length || 0} lessons)`);
      break;
    } catch (err) {
      if (attempt === 2) throw err;
      await new Promise(r => setTimeout(r, 1500 * (attempt + 1)));
    }
  }
}

async function main() {
  const args = process.argv.slice(2);
  const onlyArg = args.find(a => a.startsWith('--lang='));
  const filterLangs = onlyArg
    ? onlyArg.split('=')[1].split(',').map(s => s.trim()).filter(Boolean)
    : TARGET_LANGS;
  const forceAll = args.includes('--force');

  const enMod = await import(`file://${path.join(TRANSLATIONS_DIR, 'en.js').replace(/\\/g, '/')}`);
  const enDict = enMod.default || {};
  const enKeys = Object.keys(enDict);

  const prevHashes = readHashManifest();
  const nextHashes = {};
  const changedEnKeys = new Set();

  for (const k of enKeys) {
    const h = hashValue(enDict[k]);
    nextHashes[k] = h;
    if (prevHashes[k] && prevHashes[k] !== h) {
      changedEnKeys.add(k);
    }
  }

  console.log(`[translate] Loaded en.js with ${enKeys.length} keys (${changedEnKeys.size} changed since last run).`);

  const { baseUrl, close } = await ensureServerBaseUrl();
  console.log(`[translate] Using backend translation server at ${baseUrl}`);

  try {
    const CONCURRENCY = 2;
    const queue = [...filterLangs];
    const workers = Array.from({ length: Math.min(CONCURRENCY, queue.length) }, async () => {
      while (queue.length > 0) {
        const langCode = queue.shift();
        await processLanguage(langCode, { enDict, enKeys, forceAll, changedEnKeys, baseUrl });
      }
    });
    await Promise.all(workers);

    fs.writeFileSync(HASH_MANIFEST_PATH, JSON.stringify(nextHashes, null, 2), 'utf8');
    console.log('\n[translate] All requested languages and lessons generated successfully!');
  } finally {
    await close();
  }
}

main().catch((err) => {
  console.error('[translate] FAILED:', err);
  process.exit(1);
});
