'use strict';

const fs = require('fs');
const path = require('path');
const https = require('https');
const crypto = require('crypto');
const config = require('../config/env');

const TTS_MODELS = ['gemini-3.8-flash-lite-tts', 'gemini-3.8-flash-tts'];
const CACHE_DIR = path.resolve(__dirname, '../data/ttsCache');
const MEMORY_CACHE = new Map();
const MAX_MEMORY_ITEMS = 60;

// Ensure disk cache directory exists
try {
  fs.mkdirSync(CACHE_DIR, { recursive: true });
} catch {
  // Safe catch
}

/**
 * Clean markdown & emojis for natural speech output
 */
function cleanTextForSpeech(text) {
  return String(text || '')
    .replace(/\*\*/g, '')
    .replace(/^#+\s*/gm, '')
    .replace(/[`*_~]/g, '')
    .replace(/⚠️|🤝|🎙️|🔒|📷|📹|🔑|💳|🚆|🗺️|📋|🔊|🔇|⚠/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function getCacheKey(cleanText, languageCode) {
  return crypto
    .createHash('sha256')
    .update(`${languageCode || 'en'}::${cleanText}`)
    .digest('hex');
}

function callGeminiTTS(modelName, apiKey, text, timeoutMs = 25000) {
  return new Promise((resolve, reject) => {
    const payload = JSON.stringify({
      contents: [{ role: 'user', parts: [{ text }] }],
      generationConfig: {
        responseModalities: ['AUDIO'],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Kore' }
          }
        }
      }
    });

    const options = {
      hostname: 'generativelanguage.googleapis.com',
      port: 443,
      path: `/v1beta/models/${modelName}:generateContent?key=${encodeURIComponent(apiKey)}`,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(payload)
      },
      timeout: timeoutMs
    };

    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', chunk => { data += chunk; });
      res.on('end', () => {
        try {
          const json = JSON.parse(data);
          if (res.statusCode < 200 || res.statusCode >= 300) {
            return reject(new Error(json.error?.message || `HTTP ${res.statusCode}`));
          }
          const inlineData = json?.candidates?.[0]?.content?.parts?.[0]?.inlineData;
          if (!inlineData || !inlineData.data) {
            return reject(new Error('No audio data returned by Gemini TTS'));
          }
          const buffer = Buffer.from(inlineData.data, 'base64');
          resolve({
            buffer,
            mimeType: inlineData.mimeType || 'audio/wav',
            modelUsed: modelName
          });
        } catch (e) {
          reject(e);
        }
      });
    });

    req.on('error', reject);
    req.on('timeout', () => {
      req.destroy();
      reject(new Error('Gemini TTS request timed out'));
    });

    req.write(payload);
    req.end();
  });
}

/**
 * Generate or return cached WAV audio for any language supported by Gemini TTS.
 */
async function synthesizeSpeech(text, languageCode = 'en') {
  const apiKey = config.geminiApiKey;
  if (!apiKey) {
    throw new Error('NO_API_KEY');
  }

  const clean = cleanTextForSpeech(text);
  if (!clean) {
    throw new Error('EMPTY_TEXT');
  }

  const key = getCacheKey(clean, languageCode);

  // 1. Memory cache check
  if (MEMORY_CACHE.has(key)) {
    return { ...MEMORY_CACHE.get(key), cached: true };
  }

  // 2. Disk cache check
  const diskPath = path.join(CACHE_DIR, `${key}.wav`);
  if (fs.existsSync(diskPath)) {
    const buffer = fs.readFileSync(diskPath);
    const item = { buffer, mimeType: 'audio/wav', modelUsed: 'cache' };
    MEMORY_CACHE.set(key, item);
    return { ...item, cached: true };
  }

  // 3. Call Gemini TTS
  let lastError = null;
  for (const model of TTS_MODELS) {
    try {
      const result = await callGeminiTTS(model, apiKey, clean);
      // Save to disk & memory cache
      try {
        fs.writeFileSync(diskPath, result.buffer);
      } catch {
        // Non-fatal if disk write fails
      }
      if (MEMORY_CACHE.size >= MAX_MEMORY_ITEMS) {
        const firstKey = MEMORY_CACHE.keys().next().value;
        MEMORY_CACHE.delete(firstKey);
      }
      MEMORY_CACHE.set(key, result);
      return { ...result, cached: false };
    } catch (err) {
      lastError = err;
      console.warn(`[TTS] Gemini TTS failed on ${model}: ${err.message}`);
      if (/api key not valid|permission denied|invalid argument/i.test(err.message)) break;
    }
  }

  throw lastError || new Error('All Gemini TTS models failed');
}

module.exports = { synthesizeSpeech, cleanTextForSpeech };
