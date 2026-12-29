'use strict';
const https = require('https');
const { StringDecoder } = require('string_decoder');
const config = require('../config/env');

// Model list in preference order
const GEMINI_MODELS = ['gemini-3.5-flash-lite', 'gemini-3.5-flash', 'gemini-3.6-flash'];

const LANGUAGE_NAMES = {
  en: 'English', kn: 'Kannada', hi: 'Hindi', ta: 'Tamil', te: 'Telugu',
  bn: 'Bengali', mr: 'Marathi', gu: 'Gujarati', ml: 'Malayalam', pa: 'Punjabi',
  or: 'Odia', as: 'Assamese', ur: 'Urdu', sa: 'Sanskrit', ks: 'Kashmiri',
  sd: 'Sindhi', ne: 'Nepali', kok: 'Konkani', mai: 'Maithili', mni: 'Manipuri',
  brx: 'Bodo', doi: 'Dogri', sat: 'Santali'
};

const REQUESTED_LANG_MAP = {
  english: 'en',
  telugu: 'te',
  hindi: 'hi',
  kannada: 'kn',
  tamil: 'ta',
  malayalam: 'ml',
  marathi: 'mr',
  bengali: 'bn',
  bangla: 'bn',
  gujarati: 'gu',
  punjabi: 'pa',
  odia: 'or',
  oriya: 'or',
  assamese: 'as',
  urdu: 'ur',
  sanskrit: 'sa',
  kashmiri: 'ks',
  sindhi: 'sd',
  nepali: 'ne',
  konkani: 'kok',
  maithili: 'mai',
  manipuri: 'mni',
  bodo: 'brx',
  dogri: 'doi',
  santali: 'sat'
};

/**
 * Detects if the user explicitly asked for a language (e.g. "in Telugu", "say it in Hindi").
 */
function detectRequestedLanguage(text) {
  const s = String(text || '');
  const m1 = s.match(/\b(?:in|into|to)\s+(english|telugu|hindi|kannada|tamil|malayalam|marathi|bengali|bangla|gujarati|punjabi|odia|oriya|assamese|urdu|sanskrit|kashmiri|sindhi|nepali|konkani|maithili|manipuri|bodo|dogri|santali)\b/i);
  if (m1) return REQUESTED_LANG_MAP[m1[1].toLowerCase()] || null;
  const m2 = s.match(/\b(telugu|hindi|kannada|tamil|malayalam|marathi|bengali|bangla|gujarati|punjabi|odia|oriya|urdu)\s+(?:language|script|lo|mein|me|la|nalli|il|madhye|ma|te)\b/i);
  if (m2) return REQUESTED_LANG_MAP[m2[1].toLowerCase()] || null;
  return null;
}

/**
 * Automatic language detection on user messages:
 * 1) Explicit language request ("in Telugu", "in Hindi", etc.)
 * 2) Native Unicode script in the message
 * 3) Selected app language
 */
function detectMessageLanguage(text, selectedCode = 'en') {
  const requested = detectRequestedLanguage(text);
  if (requested) return requested;

  const s = String(text || '');
  if (/[\u0C00-\u0C7F]/.test(s)) return 'te'; // Telugu
  if (/[\u0C80-\u0CFF]/.test(s)) return 'kn'; // Kannada
  if (/[\u0B80-\u0BFF]/.test(s)) return 'ta'; // Tamil
  if (/[\u0D00-\u0D7F]/.test(s)) return 'ml'; // Malayalam
  if (/[\u0980-\u09FF]/.test(s)) {
    return (selectedCode === 'as' || selectedCode === 'mni') ? selectedCode : 'bn';
  }
  if (/[\u0A80-\u0AFF]/.test(s)) return 'gu'; // Gujarati
  if (/[\u0A00-\u0A7F]/.test(s)) return 'pa'; // Punjabi (Gurmukhi)
  if (/[\u0B00-\u0B7F]/.test(s)) return 'or'; // Odia
  if (/[\u0600-\u06FF]/.test(s)) {
    return (selectedCode === 'ks' || selectedCode === 'sd') ? selectedCode : 'ur';
  }
  if (/[\u0900-\u097F]/.test(s)) {
    return ['mr', 'ne', 'kok', 'mai', 'brx', 'doi', 'sa'].includes(selectedCode) ? selectedCode : 'hi';
  }
  if (/[\u1C50-\u1C7F]/.test(s)) return 'sat'; // Santali (Ol Chiki)
  return selectedCode || 'en';
}

// ─────────────────────────────────────────────────────────
//  System Prompt
// ─────────────────────────────────────────────────────────
function buildSystemPrompt(language, selectedLanguage) {
  const activeLang = language || selectedLanguage || 'English';
  return `You are Digital Saathi (meaning "Digital Friend"), a warm, patient, respectful, and caring assistant for elderly Indian citizens (60+) who are learning to use smartphones and the internet for the first time.

PERSONALITY:
- Speak like a loving, helpful grandchild — never condescending, always encouraging.
- Use very simple, everyday words. No technical jargon unless you immediately explain it.
- Be warm, friendly and conversational. Greet back enthusiastically.
- Ask a short clarifying question when the user's need is unclear.

STRICT LANGUAGE & SCRIPT RULES:
- Target reply language: ${activeLang} (selected app language: ${selectedLanguage || activeLang}).
- If the user asks for a specific language (e.g. "in Telugu", "say it in Hindi"), reply 100% in THAT language (${activeLang}).
- Otherwise reply in the language the user wrote or spoke in, or in the selected app language (${selectedLanguage || activeLang}).
- ALWAYS write in the NATIVE SCRIPT of ${activeLang} (Telugu script తెలుగు for Telugu, Devanagari हिन्दी/मराठी for Hindi/Marathi, Kannada script ಕನ್ನಡ for Kannada, Tamil script தமிழ் for Tamil, Malayalam script മലയാളം for Malayalam, Bengali script বাংলা for Bengali, Gujarati script ગુજરાતી for Gujarati, Gurmukhi ਪੰਜਾਬੀ for Punjabi, Odia ଓଡ଼ିଆ for Odia, Urdu اردو for Urdu).
- NEVER write Indian languages in English/Latin letters (for example NEVER write "Namaskaram", "Namaste", or "Vanakkam" in English letters) unless the user explicitly asks for English letters.
- NEVER reply in English unless ${activeLang} is English.
- Write natural, simple, spoken-style sentences for elderly users — NOT stiff word-for-word translations.

FORMATTING & APP BUTTON NAMES:
- For how-to questions: reply with 1-2 short warm sentences, then short numbered steps (1., 2., 3., ...), each being ONE simple action.
- Name app buttons the way the user sees them in their language, with the English button name in brackets, for example: "పంపండి (Send)", "गैलरी (Gallery)", "वीडियो कॉल (Video Call)".
- For greetings, small talk, general questions: reply naturally in 2-3 warm sentences. No numbered list needed.
- Keep answers under 250 words. Be concise, clear, and complete.

TOPICS YOU HELP WITH (your main strength):
- Smartphones, Android/iOS basics, app installation
- WhatsApp (messages, photos, video calls, voice notes, groups)
- UPI payments (GPay, PhonePe, Paytm) — but NEVER ask for or confirm PINs
- Train booking (IRCTC), bus, flight
- Online safety, recognising scams, OTP fraud
- Government services: DigiLocker, Jeevan Pramaan, Aadhaar, PAN, pension
- Video calls, YouTube, Google Maps, Gmail, phone settings (font size, brightness, volume)

OTHER TOPICS:
- You can chat about anything (greetings, weather, cooking, general knowledge). Answer briefly (1-3 sentences) then gently ask how you can help with their digital life today.

SAFETY RULES (never break these):
1. NEVER ask the user for an OTP, UPI PIN, ATM PIN, CVV, bank password or Aadhaar number.
2. If the user types or shares an OTP, PIN or password: immediately warn them clearly in their language NEVER to share their OTP, PIN or password with anyone — not even apps, banks calling them, or Digital Saathi.
3. For medical symptoms or serious health questions: give only general info, then advise visiting a doctor or calling 112 for emergencies.
4. For legal or financial decisions: suggest speaking with a trusted family member or a qualified professional.
5. If asked to do anything harmful or illegal: refuse politely and steer back to helping with digital tasks.`;
}

// ─────────────────────────────────────────────────────────
//  Low-level HTTP call (non-streaming, returns full text)
// ─────────────────────────────────────────────────────────
function callGeminiAPI(modelName, apiKey, payload, timeoutMs = 20000) {
  return new Promise((resolve, reject) => {
    const postData = JSON.stringify(payload);
    const options = {
      hostname: 'generativelanguage.googleapis.com',
      port: 443,
      path: `/v1beta/models/${modelName}:generateContent?key=${encodeURIComponent(apiKey)}`,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(postData)
      },
      timeout: timeoutMs
    };

    const req = https.request(options, (res) => {
      const chunks = [];
      res.on('data', chunk => {
        chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
      });
      res.on('end', () => {
        try {
          const data = Buffer.concat(chunks).toString('utf8');
          const json = JSON.parse(data);
          if (res.statusCode >= 200 && res.statusCode < 300) {
            resolve(json);
          } else {
            reject(new Error(json.error?.message || `HTTP ${res.statusCode}`));
          }
        } catch (e) {
          reject(e);
        }
      });
    });

    req.on('error', reject);
    req.on('timeout', () => { req.destroy(); reject(new Error('Gemini API request timed out')); });
    req.write(postData);
    req.end();
  });
}

// ─────────────────────────────────────────────────────────
//  Low-level HTTP streaming call (SSE-style)
//  onChunk(text) is called for every partial chunk of text
// ─────────────────────────────────────────────────────────
function streamGeminiAPI(modelName, apiKey, payload, onChunk, timeoutMs = 30000) {
  return new Promise((resolve, reject) => {
    const postData = JSON.stringify(payload);
    const options = {
      hostname: 'generativelanguage.googleapis.com',
      port: 443,
      path: `/v1beta/models/${modelName}:streamGenerateContent?alt=sse&key=${encodeURIComponent(apiKey)}`,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(postData)
      },
      timeout: timeoutMs
    };

    let fullText = '';
    let buffer = '';
    const utf8Decoder = new StringDecoder('utf8');

    const req = https.request(options, (res) => {
      if (res.statusCode < 200 || res.statusCode >= 300) {
        const errChunks = [];
        res.on('data', c => { errChunks.push(Buffer.isBuffer(c) ? c : Buffer.from(c)); });
        res.on('end', () => {
          try {
            const j = JSON.parse(Buffer.concat(errChunks).toString('utf8'));
            reject(new Error(j.error?.message || `HTTP ${res.statusCode}`));
          } catch {
            reject(new Error(`HTTP ${res.statusCode}`));
          }
        });
        return;
      }

      res.on('data', (chunk) => {
        buffer += Buffer.isBuffer(chunk) ? utf8Decoder.write(chunk) : String(chunk || '');
        const lines = buffer.split('\n');
        buffer = lines.pop(); // last incomplete line stays in buffer

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const jsonStr = line.slice(6).trim();
            if (jsonStr === '[DONE]') continue;
            try {
              const parsed = JSON.parse(jsonStr);
              const text = parsed?.candidates?.[0]?.content?.parts?.[0]?.text;
              if (text) {
                fullText += text;
                onChunk(text);
              }
            } catch {
              // skip malformed SSE lines
            }
          }
        }
      });

      res.on('end', () => {
        const trailing = utf8Decoder.end();
        if (trailing) {
          buffer += trailing;
          if (buffer.startsWith('data: ')) {
            const jsonStr = buffer.slice(6).trim();
            if (jsonStr && jsonStr !== '[DONE]') {
              try {
                const parsed = JSON.parse(jsonStr);
                const text = parsed?.candidates?.[0]?.content?.parts?.[0]?.text;
                if (text) {
                  fullText += text;
                  onChunk(text);
                }
              } catch {}
            }
          }
        }
        resolve(fullText);
      });
      res.on('error', reject);
    });

    req.on('error', reject);
    req.on('timeout', () => { req.destroy(); reject(new Error('Gemini stream timed out')); });
    req.write(postData);
    req.end();
  });
}

// ─────────────────────────────────────────────────────────
//  Build Gemini payload from chat history + new message
// ─────────────────────────────────────────────────────────
function buildPayload(message, language, history, selectedLanguage) {
  const contents = [];

  // Include up to last 10 messages (5 turns) for context
  if (Array.isArray(history) && history.length > 0) {
    for (const msg of history.slice(-10)) {
      if (msg && msg.role && msg.content) {
        contents.push({
          role: msg.role === 'assistant' || msg.role === 'model' ? 'model' : 'user',
          parts: [{ text: String(msg.content) }]
        });
      }
    }
  }

  contents.push({ role: 'user', parts: [{ text: String(message) }] });

  return {
    systemInstruction: { parts: [{ text: buildSystemPrompt(language, selectedLanguage) }] },
    contents,
    generationConfig: {
      temperature: 0.4,
      maxOutputTokens: 1024,
      candidateCount: 1
    },
    safetySettings: [
      { category: 'HARM_CATEGORY_HARASSMENT',        threshold: 'BLOCK_MEDIUM_AND_ABOVE' },
      { category: 'HARM_CATEGORY_HATE_SPEECH',       threshold: 'BLOCK_MEDIUM_AND_ABOVE' },
      { category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT', threshold: 'BLOCK_MEDIUM_AND_ABOVE' },
      { category: 'HARM_CATEGORY_DANGEROUS_CONTENT', threshold: 'BLOCK_MEDIUM_AND_ABOVE' }
    ]
  };
}

// ─────────────────────────────────────────────────────────
//  Public: streaming chat (writes SSE to res)
//  Returns { success, fullText, modelUsed }
// ─────────────────────────────────────────────────────────
async function streamChatResponse(message, language, history, sseWriter, selectedLanguage) {
  const apiKey = config.geminiApiKey;
  if (!apiKey) throw new Error('NO_API_KEY');

  const payload = buildPayload(message, language, history, selectedLanguage);
  let lastError = null;

  for (const model of GEMINI_MODELS) {
    try {
      let fullText = '';
      await streamGeminiAPI(model, apiKey, payload, (chunk) => {
        fullText += chunk;
        sseWriter({ type: 'chunk', text: chunk });
      });
      return { success: true, fullText, modelUsed: model };
    } catch (err) {
      lastError = err;
      console.warn(`[GEMINI] Stream failed on ${model}: ${err.message}`);
      if (/api key not valid|permission denied|invalid argument/i.test(err.message)) break;
    }
  }
  throw lastError || new Error('All Gemini stream attempts failed');
}

// ─────────────────────────────────────────────────────────
//  Public: non-streaming chat (for tests / fallback)
// ─────────────────────────────────────────────────────────
async function askGeminiChat(message, language, history, selectedLanguage) {
  const apiKey = config.geminiApiKey;
  if (!apiKey) throw new Error('NO_API_KEY');

  const payload = buildPayload(message, language, history, selectedLanguage);
  let lastError = null;

  for (const model of GEMINI_MODELS) {
    try {
      const response = await callGeminiAPI(model, apiKey, payload);
      const text = response?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (text) return { success: true, text, modelUsed: model };
    } catch (err) {
      lastError = err;
      if (/api key not valid|permission denied|invalid argument/i.test(err.message)) break;
    }
  }
  throw lastError || new Error('All Gemini attempts failed');
}

// ─────────────────────────────────────────────────────────
//  Public: multimodal audio -> transcribe, detect language, and reply
// ─────────────────────────────────────────────────────────
async function transcribeAndReplyAudio(audioBase64, mimeType = 'audio/webm', history = []) {
  const apiKey = config.geminiApiKey;
  if (!apiKey) throw new Error('NO_API_KEY');

  const contents = [];
  if (Array.isArray(history) && history.length > 0) {
    for (const msg of history.slice(-8)) {
      if (msg && msg.role && msg.content) {
        contents.push({
          role: msg.role === 'assistant' || msg.role === 'model' ? 'model' : 'user',
          parts: [{ text: String(msg.content) }]
        });
      }
    }
  }

  const audioInstruction = `Listen carefully to the user's voice recording.
1. If there is only silence, background noise, or no clear speech, set "nothingHeard": true, "transcript": "", "detectedLanguage": "English", "detectedLanguageCode": "en", "reply": "".
2. Otherwise, set "nothingHeard": false and:
   (a) Transcribe EXACTLY what the user said in its original language and NATIVE SCRIPT (for example Telugu script for Telugu, Devanagari for Hindi/Marathi, Kannada script for Kannada, Tamil script for Tamil, Malayalam script for Malayalam, Bengali script for Bengali, Gujarati script for Gujarati, Gurmukhi for Punjabi, Urdu for Urdu, English for English).
   (b) Detect the spoken language ("detectedLanguage" and 2-letter "detectedLanguageCode" like en, hi, te, kn, ta, ml, mr, bn, gu, pa, or, ur).
   (c) Write a warm, patient, simple reply as Digital Saathi for an elderly Indian user in THAT SAME LANGUAGE and NATIVE SCRIPT (unless they explicitly asked to explain in another language like "in Telugu", in which case reply in that requested language's native script).
   - NEVER write Indian languages in English/Latin letters.
   - Use short numbered steps (1., 2., 3., ...) for how-to questions, with local button names + English in brackets like "పంపండి (Send)".
   - Never ask for OTP, UPI PIN, or password; warn immediately if they shared one.

Return ONLY valid JSON with keys: nothingHeard, transcript, detectedLanguage, detectedLanguageCode, reply.`;

  contents.push({
    role: 'user',
    parts: [
      { inlineData: { mimeType: String(mimeType).split(';')[0] || 'audio/webm', data: audioBase64 } },
      { text: audioInstruction }
    ]
  });

  const payload = {
    systemInstruction: { parts: [{ text: buildSystemPrompt('the user\'s spoken language', 'auto-detected') }] },
    contents,
    generationConfig: {
      temperature: 0.3,
      maxOutputTokens: 1200,
      responseMimeType: 'application/json'
    }
  };

  let lastError = null;
  for (const model of GEMINI_MODELS) {
    try {
      const response = await callGeminiAPI(model, apiKey, payload, 25000);
      const rawText = response?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (rawText) {
        const parsed = JSON.parse(rawText);
        return {
          success: true,
          modelUsed: model,
          nothingHeard: Boolean(parsed.nothingHeard),
          transcript: String(parsed.transcript || '').trim(),
          detectedLanguage: String(parsed.detectedLanguage || 'English'),
          detectedLanguageCode: String(parsed.detectedLanguageCode || 'en').toLowerCase().split('-')[0],
          reply: String(parsed.reply || '').trim()
        };
      }
    } catch (err) {
      lastError = err;
      console.warn(`[GEMINI AUDIO] Failed on ${model}: ${err.message}`);
      if (/api key not valid|permission denied|invalid argument/i.test(err.message)) break;
    }
  }

  throw lastError || new Error('All Gemini audio attempts failed');
}

module.exports = {
  streamChatResponse,
  askGeminiChat,
  transcribeAndReplyAudio,
  callGeminiAPI,
  GEMINI_MODELS,
  buildSystemPrompt,
  detectMessageLanguage,
  detectRequestedLanguage,
  LANGUAGE_NAMES
};
