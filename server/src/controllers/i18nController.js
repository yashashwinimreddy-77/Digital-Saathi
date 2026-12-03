'use strict';

const fs = require('fs');
const path = require('path');
const https = require('https');
const config = require('../config/env');
const { LANGUAGE_NAMES } = require('../services/geminiService');

const CACHE_PATH = path.resolve(__dirname, '../data/i18nCache.json');
const MODELS = ['gemini-3.5-flash-lite', 'gemini-3.5-flash'];

function readCache() {
  try {
    if (fs.existsSync(CACHE_PATH)) {
      return JSON.parse(fs.readFileSync(CACHE_PATH, 'utf8'));
    }
  } catch {
    // ignore corrupt cache
  }
  return {};
}

function writeCache(cache) {
  try {
    fs.writeFileSync(CACHE_PATH, JSON.stringify(cache, null, 2), 'utf8');
  } catch {
    // non-fatal
  }
}

function callGeminiJSON(model, apiKey, prompt, timeoutMs = 30000) {
  return new Promise((resolve, reject) => {
    const payload = JSON.stringify({
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.2,
        maxOutputTokens: 4096,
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
      let data = '';
      res.on('data', c => { data += c; });
      res.on('end', () => {
        try {
          const json = JSON.parse(data);
          if (res.statusCode < 200 || res.statusCode >= 300) {
            return reject(new Error(json.error?.message || `HTTP ${res.statusCode}`));
          }
          const text = json?.candidates?.[0]?.content?.parts?.[0]?.text;
          if (!text) return reject(new Error('Empty translation response'));
          resolve(JSON.parse(text));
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

async function translateDictionary(req, res) {
  const { langCode, sourceDict } = req.body || {};
  if (!langCode || !sourceDict || typeof sourceDict !== 'object') {
    return res.status(400).json({ success: false, error: 'langCode and sourceDict are required' });
  }

  if (langCode === 'en') {
    return res.json({ success: true, cached: true, translations: sourceDict });
  }

  const cache = readCache();
  if (cache[langCode] && Object.keys(cache[langCode]).length >= Object.keys(sourceDict).length * 0.8) {
    return res.json({ success: true, cached: true, translations: cache[langCode] });
  }

  if (!config.geminiApiKey) {
    return res.status(503).json({ success: false, error: 'GEMINI_API_KEY not configured' });
  }

  const langName = LANGUAGE_NAMES[langCode] || langCode;
  const prompt = `Translate all values in this JSON object into natural, simple, respectful ${langName} (written strictly in ${langName} native script, suitable for elderly Indian users 60+). Keep the exact same JSON keys. Keep numbers like 1930, 112, 14567, 108, OTP, UPI, PIN, WhatsApp, IRCTC, DigiLocker clear. Return ONLY valid JSON.\n\n${JSON.stringify(sourceDict)}`;

  let lastErr = null;
  for (const model of MODELS) {
    try {
      const translated = await callGeminiJSON(model, config.geminiApiKey, prompt);
      if (translated && typeof translated === 'object') {
        cache[langCode] = translated;
        writeCache(cache);
        return res.json({ success: true, cached: false, modelUsed: model, translations: translated });
      }
    } catch (err) {
      lastErr = err;
    }
  }

  return res.status(502).json({ success: false, error: lastErr?.message || 'Translation failed' });
}

module.exports = { translateDictionary };
