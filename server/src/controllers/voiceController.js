'use strict';

const voiceData = require('../data/voiceResponses.json');
const config = require('../config/env');
const {
  streamChatResponse,
  askGeminiChat,
  transcribeAndReplyAudio,
  detectMessageLanguage,
  LANGUAGE_NAMES
} = require('../services/geminiService');

// ─────────────────────────────────────────────────────────
//  Safety helpers
// ─────────────────────────────────────────────────────────
const SECRET_SHARE_RE = /\b(my|here\s+is|take|use)\s+(otp|pin|password|passcode|cvv)\b|\b(otp|pin)\s+is\s+\d+|\b\d{4,8}\b.*\b(pin|otp)\b/i;
const CALLER_SCAM_RE  = /\b(caller|someone|person|stranger|bank|lottery|prize)\b.*\b(pin|otp|password|cvv)\b/i;
const QR_SCAM_RE      = /need.*\bpin\b.*receive|\bpin\b.*to.*get.*money|scan.*qr.*\bpin\b/i;

function detectSafetyIssue(text) {
  const t = String(text || '').toLowerCase();
  if (SECRET_SHARE_RE.test(t)) return 'sharing_secret';
  if (CALLER_SCAM_RE.test(t))  return 'caller_scam';
  if (QR_SCAM_RE.test(t))      return 'qr_scam';
  return null;
}

const SAFETY_WARNING = '⚠️ PLEASE BE CAREFUL! Never share your OTP, PIN or password with anyone — not even apps, banks calling you, or Digital Saathi. This is very important for your safety!';
const STREAM_FALLBACK_NOTICE = 'I am answering from my basic list right now. (Gemini is unavailable.)';
const DISCLAIMER_EN = 'Digital Saathi will NEVER ask for your bank password, UPI PIN, or OTP.';

async function resolveLocalizedMeta(langCode) {
  if (!langCode || langCode === 'en') {
    return {
      safetyWarning: SAFETY_WARNING,
      notice: STREAM_FALLBACK_NOTICE,
      basicNotice: 'I am answering from my basic list right now.',
      disclaimer: DISCLAIMER_EN
    };
  }
  try {
    const { translateDynamicMap } = require('./i18nController');
    return await translateDynamicMap({
      safetyWarning: SAFETY_WARNING,
      notice: STREAM_FALLBACK_NOTICE,
      basicNotice: 'I am answering from my basic list right now.',
      disclaimer: DISCLAIMER_EN
    }, langCode);
  } catch {
    return {
      safetyWarning: SAFETY_WARNING,
      notice: STREAM_FALLBACK_NOTICE,
      basicNotice: 'I am answering from my basic list right now.',
      disclaimer: DISCLAIMER_EN
    };
  }
}

async function resolveLocalizedFallbackEntry(matchedKey, matchedObj, langCode) {
  if (!matchedObj || !langCode || langCode === 'en' || voiceData.fallbacks[langCode]?.[matchedKey]) {
    return matchedObj;
  }
  try {
    const { translateDynamicMap } = require('./i18nController');
    const flat = {};
    if (matchedObj.title) flat.title = matchedObj.title;
    if (matchedObj.message) flat.message = matchedObj.message;
    if (matchedObj.speech) flat.speech = matchedObj.speech;
    (matchedObj.steps || []).forEach((s, i) => { flat[`step_${i}`] = s; });
    const tr = await translateDynamicMap(flat, langCode);
    return {
      title: tr.title || matchedObj.title,
      message: tr.message || matchedObj.message || '',
      steps: (matchedObj.steps || []).map((s, i) => tr[`step_${i}`] || s),
      speech: tr.speech || matchedObj.speech
    };
  } catch {
    return matchedObj;
  }
}

function matchPreparedAnswerKey(qLower, history) {
  const isFollowUp = /^(and\s+then\??|what\s+next\??|then\s+what\??|next\??|after\s+that\??|continue\??|tell\s+me\s+more\??|more\??)$/i.test(qLower);
  if (isFollowUp && Array.isArray(history) && history.length > 0) {
    const ctx = history.slice(-4).map(h => h.content || '').join(' ').toLowerCase();
    if (/whatsapp|photo|picture|image/.test(ctx)) return 'whatsapp_photo_followup';
    if (/train|railway|irctc|ticket/.test(ctx))   return 'train_ticket_followup';
    if (/video\s*call|camera\s*call/.test(ctx))    return 'video_call_followup';
    return 'greeting';
  }

  if (/\b(hello|hi|hey|namaste|namaskara|pranam|vanakkam|good\s+morning|good\s+afternoon|good\s+evening)\b/i.test(qLower)) return 'greeting';
  if (/\b(how\s+are\s+you|how\s+r\s+u|who\s+are\s+you|what\s+is\s+your\s+name)\b/i.test(qLower)) return 'how_are_you';
  if (/\b(thank\s*you|thanks|thankyou|dhanyavaad|shukriya|nandri|dhanyavadagalu)\b/i.test(qLower)) return 'thank_you';
  if (/(what\s+is|explain|tell\s+me\s+about).*\botp\b|^otp$/i.test(qLower)) return 'what_is_otp';
  if (/(what\s+is|explain|how\s+to\s+use|how\s+does).*\bupi\b|^upi$/i.test(qLower)) return 'what_is_upi';
  if (/\b(photo|image|picture)\b.*\b(whatsapp|send|share)\b|\bwhatsapp\b.*\b(photo|picture|image)\b/i.test(qLower)) return 'whatsapp_photo';
  if (/\bwhatsapp\b/i.test(qLower) && !/video\s*call/i.test(qLower)) return 'whatsapp_message';
  if (/\b(video\s*call|camera\s*call|facetime)\b/i.test(qLower)) return 'video_call';
  if (/\b(train|railway|irctc|ticket|pnr)\b/i.test(qLower)) return 'train_ticket';
  if (/\b(font|text|larger|zoom|bigger\s+(font|text|letters?)|small\s+letters)\b/i.test(qLower)) return 'increase_font';
  if (/\b(map|maps|directions?|navigate|hospital|pharmacy|temple)\b/i.test(qLower)) return 'google_maps';
  if (/safe.*internet|browse.*safe|padlock|pop\s*up/i.test(qLower)) return 'safe_browsing';
  if (/\b(pension|jeevan\s*pramaan|life\s+certificate|digilocker|government)\b/i.test(qLower)) return 'digilocker_pension';
  if (/\b(scam|fraud|cheated|lost\s+money|1930|cybercrime|report\s+fraud|fake\s+sms)\b/i.test(qLower)) return 'cyber_fraud_1930';
  if (/\b(pin|otp)\b/i.test(qLower)) return 'upi_pin_rule';
  return null;
}

// ─────────────────────────────────────────────────────────
//  Prepared-answer fallback matching (keeps old logic)
// ─────────────────────────────────────────────────────────
function matchPreparedAnswer(qLower, langCode, history) {
  const key = matchPreparedAnswerKey(qLower, history);
  if (!key) return null;
  const langFallbacks = voiceData.fallbacks[langCode] || voiceData.fallbacks.en;
  if (key.endsWith('_followup')) {
    const baseKey = key.replace(/_followup$/, '');
    return langFallbacks[key] || langFallbacks[baseKey] || voiceData.fallbacks.en[key] || voiceData.fallbacks.en[baseKey];
  }
  return langFallbacks[key] || voiceData.fallbacks.en[key];
}

// ─────────────────────────────────────────────────────────
//  POST /api/chat  — Streaming SSE endpoint
// ─────────────────────────────────────────────────────────
async function handleChatStream(req, res) {
  const { message = '', languageCode = 'en', history = [] } = req.body || {};
  const text = String(message).trim();
  const selectedLangName = LANGUAGE_NAMES[languageCode] || 'English';
  const effectiveLangCode = detectMessageLanguage(text, languageCode);
  const effectiveLangName = LANGUAGE_NAMES[effectiveLangCode] || selectedLangName;

  // Empty message
  if (!text) {
    return res.status(400).json({ success: false, error: 'No message provided' });
  }

  // Safety check — always fires regardless of Gemini
  const safetyIssue = detectSafetyIssue(text);

  // Set up SSE headers
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no'); // disable nginx buffering
  res.flushHeaders();

  function sse(obj) {
    if (!res.writableEnded) {
      res.write(`data: ${JSON.stringify(obj)}\n\n`);
    }
  }

  const meta = await resolveLocalizedMeta(effectiveLangCode);

  // If safety issue detected, emit warning first as a chunk, then continue through Gemini
  // (Gemini will also reinforce the warning per system prompt)
  if (safetyIssue) {
    sse({ type: 'safety', text: meta.safetyWarning, safetyWarningKey: 'voiceSafetyWarningBanner' });
  }

  // ── Try Gemini streaming ──────────────────────────────
  if (config.geminiApiKey) {
    try {
      let fullText = '';
      const result = await streamChatResponse(text, effectiveLangName, history, (evt) => {
        if (evt.type === 'chunk') {
          fullText += evt.text;
          sse({ type: 'chunk', text: evt.text });
        }
      }, selectedLangName);

      // Detect actual language of reply for accurate TTS voice selection
      const replyLangCode = detectMessageLanguage(result.fullText, effectiveLangCode);

      sse({
        type: 'done',
        success: true,
        mode: 'gemini',
        modelUsed: result.modelUsed,
        replyLanguageCode: replyLangCode,
        replyLanguage: LANGUAGE_NAMES[replyLangCode] || effectiveLangName,
        safetyWarning: safetyIssue ? meta.safetyWarning : null,
        safetyWarningKey: safetyIssue ? 'voiceSafetyWarningBanner' : null,
        fullText: result.fullText,
        disclaimer: meta.disclaimer,
        disclaimerKey: 'voiceSafetyDisclaimer'
      });
      res.end();
      return;
    } catch (err) {
      console.warn(`[CHAT] Gemini unavailable: ${err.message}. Falling back to prepared list.`);
      // Fall through to prepared answers
    }
  }

  // ── Prepared-answer fallback ──────────────────────────
  const notice = meta.notice;
  const qLower = text.toLowerCase();
  const matchedKey = matchPreparedAnswerKey(qLower, history);
  const rawMatched = matchPreparedAnswer(qLower, effectiveLangCode, history);
  const matched = matchedKey ? await resolveLocalizedFallbackEntry(matchedKey, rawMatched, effectiveLangCode) : null;
  const fallbacks = voiceData.fallbacks[effectiveLangCode] || voiceData.fallbacks.en;

  if (!matched) {
    const rawUnmatched = fallbacks.unmatched || voiceData.fallbacks.en.unmatched;
    const unmatched = await resolveLocalizedFallbackEntry('unmatched', rawUnmatched, effectiveLangCode);
    const fallbackText = unmatched?.speech || unmatched?.steps?.join(' ') || '';
    sse({ type: 'chunk', text: fallbackText });
    sse({
      type: 'done',
      success: true,
      mode: 'prepared_fallback',
      notice,
      noticeKey: 'voiceBasicListNotice',
      matched: false,
      replyLanguageCode: effectiveLangCode,
      replyLanguage: effectiveLangName,
      fullText: fallbackText
    });
    res.end();
    return;
  }

  const fullFallbackText = [matched.message, ...(matched.steps || [])].filter(Boolean).join('\n') || matched.speech || '';
  // Stream it sentence by sentence for a nicer experience
  const sentences = fullFallbackText.split(/(?<=[.!?।])\s+/).filter(Boolean);
  for (const sentence of sentences) {
    sse({ type: 'chunk', text: sentence + ' ' });
  }
  sse({
    type: 'done',
    success: true,
    mode: 'prepared_fallback',
    notice,
    noticeKey: 'voiceBasicListNotice',
    matched: true,
    replyLanguageCode: effectiveLangCode,
    replyLanguage: effectiveLangName,
    safetyWarning: safetyIssue ? meta.safetyWarning : null,
    safetyWarningKey: safetyIssue ? 'voiceSafetyWarningBanner' : null,
    fullText: fullFallbackText,
    title: matched.title
  });
  res.end();
}

// ─────────────────────────────────────────────────────────
//  POST /api/voice  — Legacy non-streaming (kept for tests)
// ─────────────────────────────────────────────────────────
const BASIC_LIST_NOTICE = 'I am answering from my basic list right now.';

async function handleVoiceQuery(req, res) {
  const { query = '', languageCode = 'en', history = [] } = req.body || {};
  const qLower = String(query || '').toLowerCase().trim();
  const selectedLangName = LANGUAGE_NAMES[languageCode] || 'English';
  const effectiveLangCode = detectMessageLanguage(query, languageCode);
  const effectiveLangName = LANGUAGE_NAMES[effectiveLangCode] || selectedLangName;

  if (!qLower) {
    return res.status(400).json({
      success: false, matched: false,
      title: 'No Question Received',
      message: 'I could not hear you. Please try again or type your question.',
      steps: [], speech: 'I could not hear you. Please try again or type your question.',
      disclaimer: voiceData.safetyDisclaimer
    });
  }

  const safetyIssue = detectSafetyIssue(qLower);

  // Try Gemini (non-streaming)
  if (config.geminiApiKey) {
    try {
      const result = await askGeminiChat(query, effectiveLangName, history, selectedLangName);
      const replyLangCode = detectMessageLanguage(result.text, effectiveLangCode);
      return res.json({
        success: true, matched: true, mode: 'gemini',
        modelUsed: result.modelUsed,
        replyLanguageCode: replyLangCode,
        replyLanguage: LANGUAGE_NAMES[replyLangCode] || effectiveLangName,
        title: 'Saathi Says',
        message: result.text,
        steps: [],
        speech: result.text,
        safetyWarning: safetyIssue ? SAFETY_WARNING : null,
        disclaimer: 'Digital Saathi will NEVER ask for your bank password, UPI PIN, or OTP.'
      });
    } catch (err) {
      console.warn(`[VOICE] Gemini unavailable (${err.message}). Falling back to prepared list.`);
    }
  }

  // Safety override in fallback
  const langFallbacks = voiceData.fallbacks[effectiveLangCode] || voiceData.fallbacks.en;
  if (safetyIssue) {
    const safetyAnswer = langFallbacks.upi_pin_rule || voiceData.fallbacks.en.upi_pin_rule;
    return res.json({
      success: true, matched: true, mode: 'safety_rule', isDemoMode: true,
      notice: BASIC_LIST_NOTICE,
      title: safetyAnswer?.title || 'Safety Warning',
      message: 'Please protect your private banking PIN and OTP!',
      steps: safetyAnswer?.steps || [],
      speech: `${BASIC_LIST_NOTICE} ${safetyAnswer?.speech || SAFETY_WARNING}`,
      disclaimer: voiceData.safetyDisclaimer,
      safetyWarning: SAFETY_WARNING
    });
  }

  const matched = matchPreparedAnswer(qLower, effectiveLangCode, history);
  if (!matched) {
    const u = langFallbacks.unmatched || voiceData.fallbacks.en.unmatched;
    return res.json({
      success: true, matched: false, mode: 'prepared_fallback', isDemoMode: true,
      notice: BASIC_LIST_NOTICE,
      title: u.title, message: u.message || '', steps: u.steps,
      speech: `${BASIC_LIST_NOTICE} ${u.speech}`,
      disclaimer: voiceData.safetyDisclaimer
    });
  }

  return res.json({
    success: true, matched: true, mode: 'prepared_fallback', isDemoMode: true,
    notice: BASIC_LIST_NOTICE,
    title: matched.title, message: matched.message || '', steps: matched.steps,
    speech: `${BASIC_LIST_NOTICE} ${matched.speech}`,
    disclaimer: voiceData.safetyDisclaimer
  });
}

// ─────────────────────────────────────────────────────────
//  POST /api/voice/audio — Gemini multimodal audio input
// ─────────────────────────────────────────────────────────
async function handleVoiceAudio(req, res) {
  const { audioBase64 = '', mimeType = 'audio/webm', history = [] } = req.body || {};

  if (!audioBase64 || String(audioBase64).length < 400) {
    return res.status(400).json({
      success: false,
      errorCode: 'AUDIO_TOO_SHORT',
      message: 'Audio was too short. Please hold or speak a little longer.'
    });
  }

  if (!config.geminiApiKey) {
    return res.status(503).json({
      success: false,
      errorCode: 'NO_GEMINI_KEY',
      message: 'Voice understanding needs the Gemini key on the server. Please type your question below.'
    });
  }

  try {
    const result = await transcribeAndReplyAudio(audioBase64, mimeType, history);
    if (result.nothingHeard || !result.transcript) {
      return res.json({
        success: true,
        nothingHeard: true,
        transcript: '',
        detectedLanguage: result.detectedLanguage || 'English',
        detectedLanguageCode: result.detectedLanguageCode || 'en',
        reply: '',
        mode: 'gemini_audio'
      });
    }

    const safetyIssue = detectSafetyIssue(result.transcript);
    const replyLangCode = detectMessageLanguage(result.reply || result.transcript, result.detectedLanguageCode);
    const meta = safetyIssue ? await resolveLocalizedMeta(replyLangCode) : null;

    return res.json({
      success: true,
      nothingHeard: false,
      transcript: result.transcript,
      detectedLanguage: LANGUAGE_NAMES[replyLangCode] || result.detectedLanguage,
      detectedLanguageCode: replyLangCode,
      reply: result.reply,
      safetyWarning: safetyIssue ? meta.safetyWarning : null,
      safetyWarningKey: safetyIssue ? 'voiceSafetyWarningBanner' : null,
      mode: 'gemini_audio',
      modelUsed: result.modelUsed
    });
  } catch (err) {
    console.warn(`[VOICE AUDIO] Error: ${err.message}`);
    return res.status(502).json({
      success: false,
      errorCode: 'GEMINI_AUDIO_ERROR',
      message: 'Could not understand the recording right now. Please try again or type your question.'
    });
  }
}

module.exports = { handleVoiceQuery, handleChatStream, handleVoiceAudio, BASIC_LIST_NOTICE };
