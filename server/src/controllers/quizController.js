/**
 * Quiz Controller - Cyber Shield "Real or Fake?" quiz
 * Supports:
 * - 85+ Comprehensive question bank (40% Real, 60% Fake)
 * - Round-of-15 building engine adhering strictly to rules:
 *   1. Carry-forward questions from previous round that were NOT answered.
 *   2. Fill rest with questions NEVER seen before (balancing Real/Fake & categories).
 *   3. Never include already answered questions until whole bank is exhausted.
 *   4. Shuffle final order.
 *   5. When < 15 unseen left: call Gemini through server to generate new realistic questions, cache & add to bank.
 *      If Gemini fails/offline, fill round with wrong-answered questions, then oldest answered ones,
 *      with kind notification: "You have seen all our questions! Let's practise the ones you found tricky."
 * - Full multi-language support with server-side Gemini translation & caching for all 23 Indian languages.
 */

const fs = require('fs');
const path = require('path');
const config = require('../config/env');
const { callGeminiAPI, GEMINI_MODELS, LANGUAGE_NAMES } = require('../services/geminiService');

const QUIZ_FILE = path.join(__dirname, '../data/quizQuestions.json');
let quizQuestions = [];
try {
  quizQuestions = JSON.parse(fs.readFileSync(QUIZ_FILE, 'utf8'));
} catch (e) {
  quizQuestions = [];
}

function saveQuizQuestions() {
  try {
    fs.writeFileSync(QUIZ_FILE, JSON.stringify(quizQuestions, null, 2), 'utf8');
  } catch (err) {
    console.error('[QUIZ] Error persisting quiz questions:', err);
  }
}

function shuffle(array) {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}

/**
 * Ensures any dynamically generated question never contains real 10-digit phone numbers or live URLs.
 */
function sanitizeText(str) {
  if (!str) return '';
  let s = String(str);
  s = s.replace(/\b([6-9]\d)(\d{6})(\d{2})\b/g, '$1XXXXXX$3');
  s = s.replace(/https?:\/\/([a-zA-Z0-9.-]+)(?!\.example)(\/[^\s"']*)?/gi, (_, host, p = '') => {
    if (host.endsWith('.example')) return `http://${host}${p}`;
    return `http://${host}.example${p}`;
  });
  return s;
}

/**
 * Localizes a question object based on requested language code
 */
function localizeQuestion(q, lang = 'en') {
  if (!q) return null;
  const l = (lang || 'en').toLowerCase();
  const tr = l === 'en' ? null : (q.translations && q.translations[l]);

  return {
    id: q.id,
    category: q.category,
    sender: q.sender,
    message: tr?.message || q.message,
    isReal: q.isReal,
    explanation: tr?.explanation || q.explanation,
    ruleTip: tr?.ruleTip || q.ruleTip
  };
}

/**
 * Translates and caches any missing questions for non-English Indian languages using Gemini on the server.
 */
async function ensureTranslationsForQuestions(questionsList, lang = 'en') {
  const l = (lang || 'en').toLowerCase();
  if (!l || l === 'en') return;

  const missing = questionsList.filter(
    q => !q.translations || !q.translations[l] || !q.translations[l].message
  );

  if (missing.length === 0 || !config.geminiApiKey) return;

  const langName = LANGUAGE_NAMES[l] || l;
  const inputPayload = missing.map(q => ({
    id: q.id,
    message: q.message,
    explanation: q.explanation,
    ruleTip: q.ruleTip
  }));

  const prompt = `Translate the "message", "explanation", and "ruleTip" fields of these cybersecurity quiz items into natural, respectful, simple ${langName} (strictly in ${langName} native script, suitable for elderly Indian citizens).
Keep the exact same "id" for each item. Keep numbers like 1930, 112, OTP, UPI, PIN, KYC, and .example URLs readable.
Return ONLY a valid JSON array of objects with keys: id, message, explanation, ruleTip.

${JSON.stringify(inputPayload)}`;

  const payload = {
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    generationConfig: {
      temperature: 0.2,
      maxOutputTokens: 8192,
      responseMimeType: 'application/json'
    }
  };

  for (const model of GEMINI_MODELS) {
    try {
      const response = await callGeminiAPI(model, config.geminiApiKey, payload, 25000);
      const rawText = response?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!rawText) continue;
      const parsed = JSON.parse(rawText);
      if (Array.isArray(parsed) && parsed.length > 0) {
        let updated = false;
        for (const trItem of parsed) {
          const targetQ = quizQuestions.find(q => q.id === trItem.id);
          if (targetQ && trItem.message) {
            if (!targetQ.translations) targetQ.translations = {};
            targetQ.translations[l] = {
              message: trItem.message,
              explanation: trItem.explanation || targetQ.explanation,
              ruleTip: trItem.ruleTip || targetQ.ruleTip
            };
            updated = true;
          }
        }
        if (updated) {
          saveQuizQuestions();
          console.log(`[QUIZ] Cached ${parsed.length} ${langName} (${l}) quiz translations.`);
        }
        return;
      }
    } catch (err) {
      console.warn(`[QUIZ TRANSLATE] Failed on ${model} for ${l}: ${err.message}`);
    }
  }
}

/**
 * Picks up to `count` questions from `pool` balancing Real (~40%) / Fake (~60%) and diverse categories.
 */
function pickBalancedQuestions(pool, count) {
  if (count <= 0 || pool.length === 0) return [];
  if (pool.length <= count) return shuffle([...pool]);

  const realPool = shuffle(pool.filter(q => q.isReal));
  const fakePool = shuffle(pool.filter(q => !q.isReal));

  const pickByCategoryVariety = (items, targetCount) => {
    const byCat = new Map();
    for (const item of items) {
      const cat = item.category || 'general';
      if (!byCat.has(cat)) byCat.set(cat, []);
      byCat.get(cat).push(item);
    }
    const cats = shuffle(Array.from(byCat.keys()));
    const picked = [];
    let added = true;
    while (picked.length < targetCount && added) {
      added = false;
      for (const cat of cats) {
        if (picked.length >= targetCount) break;
        const arr = byCat.get(cat);
        if (arr && arr.length > 0) {
          picked.push(arr.shift());
          added = true;
        }
      }
    }
    return picked;
  };

  const realTarget = Math.min(realPool.length, Math.round(count * 0.4));
  const fakeTarget = Math.min(fakePool.length, count - realTarget);

  const pickedReal = pickByCategoryVariety(realPool, realTarget);
  const pickedFake = pickByCategoryVariety(fakePool, fakeTarget);
  const chosen = [...pickedReal, ...pickedFake];

  if (chosen.length < count) {
    const chosenIds = new Set(chosen.map(q => q.id));
    const leftovers = shuffle(pool.filter(q => !chosenIds.has(q.id)));
    chosen.push(...leftovers.slice(0, count - chosen.length));
  }

  return shuffle(chosen);
}

/**
 * Calls Gemini through backend to generate realistic Indian scam/genuine questions
 */
async function generateGeminiQuestions(count = 10, lang = 'en') {
  if (!config.geminiApiKey) {
    throw new Error('Gemini API key not configured on server');
  }

  const l = (lang || 'en').toLowerCase();
  const langName = LANGUAGE_NAMES[l] || 'English';
  const trInstruction =
    l !== 'en'
      ? `\n- "translations": object with key "${l}" having "message", "explanation", "ruleTip" in natural ${langName} native script.`
      : '';

  const prompt = `You are a cybersecurity expert for elderly Indian citizens in Digital Saathi.
Generate ${count} brand-new, realistic Indian SMS or WhatsApp scenarios for the "Real or Fake?" quiz (about 40% Real, 60% Fake).
Rules:
1. Cover varied categories: bank_kyc, prizes_lottery, courier_delivery, electricity_bills, job_offers, upi_collect, qr_scams, fake_customer_care, whatsapp_forwards, loan_apps, sim_aadhaar, tax_refund.
2. NEVER use real phone numbers (use masked formats like 98XXXXXX01), NEVER use real personal names, and NEVER use real links (use .example domains like http://sbi-kyc-demo.example).
3. Keep "explanation" strictly ONE clear short sentence (max 15 words), e.g. "Real banks never ask for your OTP on a call." Keep "message" and "ruleTip" concise too.
4. Return ONLY a valid JSON array of objects with:
- "category": string
- "sender": string (e.g. "VK-SBIINB", "AD-HDFCBK", "Unknown WhatsApp (+91 98XXX-XXXXX)")
- "message": string
- "isReal": boolean
- "explanation": string
- "ruleTip": string${trInstruction}`;

  const payload = {
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    generationConfig: {
      temperature: 0.7,
      maxOutputTokens: 8192,
      responseMimeType: 'application/json'
    }
  };

  let lastErr = null;
  for (const model of GEMINI_MODELS) {
    try {
      const parsed = await callGeminiAPI(model, config.geminiApiKey, payload, 15000);
      const rawText = parsed?.candidates?.[0]?.content?.parts?.[0]?.text || '';
      const qList = JSON.parse(rawText);
      if (Array.isArray(qList) && qList.length > 0) {
        return qList;
      }
    } catch (err) {
      lastErr = err;
      console.warn(`[QUIZ GEN] Failed on ${model}: ${err.message}`);
    }
  }
  throw lastErr || new Error('Gemini failed to generate questions');
}

/**
 * GET /api/quiz
 */
async function getAllQuizQuestions(req, res) {
  const { category, lang = 'en' } = req.query;
  let questions = [...quizQuestions];

  if (category && category !== 'all') {
    questions = questions.filter(q => q.category === category);
  }

  await ensureTranslationsForQuestions(questions.slice(0, 15), lang);

  const sanitized = questions.map(q => {
    const loc = localizeQuestion(q, lang);
    return {
      id: loc.id,
      category: loc.category,
      sender: loc.sender,
      message: loc.message
    };
  });

  res.json({ success: true, questions: sanitized, total: sanitized.length });
}

/**
 * POST /api/quiz/round
 * Builds a round of 15 questions following all specification rules.
 */
async function buildQuizRound(req, res) {
  try {
    const {
      answeredIds = [],
      wrongIds = [],
      previousRoundIds = [],
      previousAnsweredIds = [],
      lang = 'en'
    } = req.body || {};

    const answeredSet = new Set(answeredIds || []);
    const prevAnsweredSet = new Set(previousAnsweredIds || []);

    // 1. First, include questions from previous round that were NOT answered (and haven't been answered in total history)
    const carryForwardIds = (previousRoundIds || []).filter(
      id => !prevAnsweredSet.has(id) && !answeredSet.has(id)
    );
    const carryForwardQuestions = carryForwardIds
      .map(id => quizQuestions.find(q => q.id === id))
      .filter(Boolean)
      .slice(0, 15);

    // 2. Find questions the user has NEVER answered or carried forward
    const excludedSet = new Set([...answeredSet, ...carryForwardQuestions.map(q => q.id)]);
    let unseenQuestions = quizQuestions.filter(q => !excludedSet.has(q.id));

    let fallbackNotice = null;
    let isBankExhausted = false;
    let generatedNewCount = 0;

    const neededCount = 15 - carryForwardQuestions.length;

    // 3. If fewer than needed unseen questions remain, ask Gemini through server to create new realistic questions
    if (unseenQuestions.length < neededCount) {
      try {
        console.log('[QUIZ] Fewer than 15 unseen questions left. Generating new questions via Gemini...');
        const newGen = await generateGeminiQuestions(Math.max(10, neededCount - unseenQuestions.length + 2), lang);
        if (newGen && newGen.length > 0) {
          const timestamp = Date.now();
          const formatted = newGen.map((g, idx) => {
            const tr = {};
            if (g.translations && typeof g.translations === 'object') {
              for (const [k, v] of Object.entries(g.translations)) {
                if (v && v.message) {
                  tr[k] = {
                    message: sanitizeText(v.message),
                    explanation: sanitizeText(v.explanation || ''),
                    ruleTip: sanitizeText(v.ruleTip || '')
                  };
                }
              }
            }
            return {
              id: `quiz-gen-${timestamp}-${idx + 1}`,
              category: g.category || 'bank_kyc',
              sender: sanitizeText(g.sender || 'Alert'),
              message: sanitizeText(g.message || 'Verification alert'),
              isReal: Boolean(g.isReal),
              explanation: sanitizeText(g.explanation || 'Verify sender carefully.'),
              ruleTip: sanitizeText(g.ruleTip || 'Never share OTP or PIN.'),
              translations: tr
            };
          });

          quizQuestions.push(...formatted);
          saveQuizQuestions();
          generatedNewCount = formatted.length;
          console.log(`[QUIZ] Added ${generatedNewCount} Gemini questions to bank. Total: ${quizQuestions.length}`);

          unseenQuestions = quizQuestions.filter(q => !excludedSet.has(q.id));
        }
      } catch (geminiErr) {
        console.warn('[QUIZ] Gemini dynamic generation unavailable:', geminiErr.message);
      }
    }

    let selectedFromUnseen = [];

    if (unseenQuestions.length >= neededCount) {
      selectedFromUnseen = pickBalancedQuestions(unseenQuestions, neededCount);
    } else {
      // Fill with all remaining unseen first
      selectedFromUnseen = [...unseenQuestions];
      const stillNeeded = neededCount - selectedFromUnseen.length;
      const alreadySelectedIds = new Set([
        ...carryForwardQuestions.map(q => q.id),
        ...selectedFromUnseen.map(q => q.id)
      ]);

      // Then questions the user got wrong
      const wrongSet = new Set(wrongIds || []);
      const wrongPool = quizQuestions.filter(
        q => wrongSet.has(q.id) && !alreadySelectedIds.has(q.id)
      );
      const pickedWrong = shuffle(wrongPool).slice(0, stillNeeded);
      pickedWrong.forEach(q => alreadySelectedIds.add(q.id));

      const remainingAfterWrong = stillNeeded - pickedWrong.length;
      let pickedOldest = [];
      if (remainingAfterWrong > 0) {
        // Then oldest answered ones (preserving answeredIds chronological order)
        pickedOldest = (answeredIds || [])
          .map(id => quizQuestions.find(q => q.id === id))
          .filter(q => q && !alreadySelectedIds.has(q.id))
          .slice(0, remainingAfterWrong);
      }

      selectedFromUnseen = [...selectedFromUnseen, ...pickedWrong, ...pickedOldest];
      isBankExhausted = true;
      fallbackNotice = "You have seen all our questions! Let's practise the ones you found tricky.";
    }

    const roundList = shuffle([...carryForwardQuestions, ...selectedFromUnseen]);

    // Ensure translations exist & are cached for requested language (including non-static Indian languages)
    await ensureTranslationsForQuestions(roundList, lang);

    const sanitizedRound = roundList.map(q => localizeQuestion(q, lang));

    const totalBankCount = quizQuestions.length;
    const unseenRemaining = Math.max(0, totalBankCount - answeredSet.size);

    res.json({
      success: true,
      questions: sanitizedRound,
      roundSize: sanitizedRound.length,
      carryForwardCount: carryForwardQuestions.length,
      generatedNewCount,
      unseenRemaining,
      totalBankCount,
      isBankExhausted,
      fallbackNotice
    });
  } catch (err) {
    console.error('[QUIZ ROUND ERROR]', err);
    res.status(500).json({ success: false, message: err.message });
  }
}

/**
 * POST /api/quiz/localize
 * Re-localizes an existing list of question IDs when the user switches app language mid-round.
 */
async function localizeQuizQuestions(req, res) {
  try {
    const { questionIds = [], lang = 'en' } = req.body || {};
    const matched = questionIds
      .map(id => quizQuestions.find(q => q.id === id))
      .filter(Boolean);

    await ensureTranslationsForQuestions(matched, lang);

    const localized = matched.map(q => localizeQuestion(q, lang));
    res.json({
      success: true,
      lang,
      questions: localized,
      totalBankCount: quizQuestions.length
    });
  } catch (err) {
    console.error('[QUIZ LOCALIZE ERROR]', err);
    res.status(500).json({ success: false, message: err.message });
  }
}

/**
 * POST /api/quiz/check
 */
async function checkQuizAnswer(req, res) {
  const { questionId, answer, lang = 'en' } = req.body;

  if (!questionId || typeof answer !== 'boolean') {
    return res.status(400).json({
      success: false,
      message: 'Please provide questionId and answer (true for Real, false for Fake).'
    });
  }

  const question = quizQuestions.find(q => q.id === questionId);
  if (!question) {
    return res.status(404).json({ success: false, message: 'Question not found.' });
  }

  await ensureTranslationsForQuestions([question], lang);
  const isCorrect = question.isReal === answer;
  const loc = localizeQuestion(question, lang);

  res.json({
    success: true,
    isCorrect,
    isReal: question.isReal,
    explanation: loc.explanation,
    ruleTip: loc.ruleTip
  });
}

/**
 * POST /api/quiz/check-message
 */
async function checkSuspiciousMessage(req, res) {
  const { messageText, lang = 'en' } = req.body || {};

  if (!messageText || messageText.trim().length < 5) {
    return res.status(400).json({
      success: false,
      messageKey: 'checkerMinLenError',
      message: 'Please paste a longer message to check.'
    });
  }

  const scamPatterns = [
    { key: 'checkerFlagOtp', pattern: /otp|one.?time.?password|ओटीपी|ओटिपी|ఓటీపీ|ಒಟಿಪಿ|ஓடிபி|ওটিপি|ઓટીપી|ਓਟੀপি|او ٹی پی/i, flag: 'Asks for OTP — no legitimate organization asks for OTP over message' },
    { key: 'checkerFlagPin', pattern: /\bpin\b|atm.?pin|upi.?pin|पिन|పిన్|ಪಿನ್|பின்|পিন|પીન|ਪਿੰਨ/i, flag: 'Mentions PIN — never share your bank PIN with anyone' },
    { key: 'checkerFlagLink', pattern: /click.*(link|here|now|below|immediately)|लिंक.*क्लिक|लिंक.*दबा|క్లిక్|ಕ್ಲಿಕ್|கிளிக்/i, flag: 'Pressures you to click a link urgently' },
    { key: 'checkerFlagKyc', pattern: /kyc.*(update|expire|verify|block)|केवाईसी|కేవైసీ|ಕೆವೈಸಿ|கேஒய்சி/i, flag: 'Threatens KYC blocking — banks never send SMS for KYC updates' },
    { key: 'checkerFlagPrize', pattern: /won|winner|lottery|prize|congratulation|लॉटरी|इनाम|लाखों|जीत|లాటరీ|ಬಹುಮಾನ|பரிசு/i, flag: 'Claims you won a prize — you cannot win a lottery you never entered' },
    { key: 'checkerFlagBlocked', pattern: /blocked|suspended|deactivat|ब्लॉक|बंद हो|నిలిపివే|ಸ್ಥಗಿತ|தடை|બંધ/i, flag: 'Threatens account blocking — creates false urgency' },
    { key: 'checkerFlagShortUrl', pattern: /bit\.ly|tinyurl|short\.link|\.xyz|\.site|\.biz|\.top|\.example/i, flag: 'Contains suspicious short or unusual domain link' },
    { key: 'checkerFlagMoney', pattern: /send.*(money|payment|transfer|rs|inr|rupee)|पैसे भेज|డబ్బు పంప|ಹಣ ಕಳುಹಿಸ/i, flag: 'Asks you to send money' },
    { key: 'checkerFlagBank', pattern: /bank.*(detail|account|number|card)|बैंक.*खाता|खाता नंबर|బ్యాంకు.*ఖాతా|ಬ್ಯಾಂಕ್.*ಖಾತೆ/i, flag: 'Asks for bank or card details' },
    { key: 'checkerFlagPassword', pattern: /password|passcode|secret|पासवर्ड|పాస్‌వర్డ్|ಪಾಸ್‌ವರ್ಡ್/i, flag: 'Asks for your password or secret code' },
    { key: 'checkerFlagDigitalArrest', pattern: /digital.?arrest|police.*video|cbi.*call|डिजिटल अरेस्ट|డిజిటల్ అరెస్ట్|ಡಿಜಿಟಲ್ ಅರೆಸ್ಟ್/i, flag: 'Digital arrest scam — police never arrest via video call' },
    { key: 'checkerFlagRefund', pattern: /refund.*click|click.*refund|रिफंड|రీఫండ్|ಮರುಪಾವತಿ/i, flag: 'Refund scam — legitimate refunds never require clicking links' },
    { key: 'checkerFlagPower', pattern: /electricity.*disconnect|power.*cut.*tonight|बिजली.*कट|విద్యుత్.*నిలిపి|ವಿದ್ಯುತ್.*ಕಡಿತ/i, flag: 'Utility disconnection threat — utilities send official written notices' },
    { key: 'checkerFlagQr', pattern: /qr.*scan.*pin|scan.*receive.*money|क्यूआर.*पिन|క్యూఆర్|ಕ್ಯೂಆರ್/i, flag: 'QR code scam — you never enter PIN to receive money' },
    { key: 'checkerFlagApk', pattern: /\.apk/i, flag: 'Dangerous .apk application file attachment' }
  ];

  const redFlags = [];
  const flagKeys = [];
  for (const { key, pattern, flag } of scamPatterns) {
    if (pattern.test(messageText)) {
      redFlags.push(flag);
      flagKeys.push(key);
    }
  }

  const riskLevel = redFlags.length === 0 ? 'low' : redFlags.length <= 2 ? 'medium' : 'high';
  const verdictKey = riskLevel === 'low'
    ? 'checkerVerdictLow'
    : riskLevel === 'medium'
      ? 'checkerVerdictMedium'
      : 'checkerVerdictHigh';

  const verdictMap = {
    low: 'This message appears safe, but always be cautious. If unsure, ask a family member or call the organization directly.',
    medium: 'This message has some suspicious signs. Do NOT click any links or share personal information. Verify with the official organization.',
    high: 'This message is very likely a SCAM. Do NOT respond, click links, or share any information. Block and report the sender.'
  };

  let localizedVerdict = verdictMap[riskLevel];
  let localizedFlags = [...redFlags];
  let localizedAdvice = 'When in doubt, call 1930 (National Cybercrime Helpline) or visit cybercrime.gov.in';

  if (lang && lang !== 'en') {
    try {
      const { translateDynamicMap } = require('./i18nController');
      const toTranslate = {
        verdict: localizedVerdict,
        advice: localizedAdvice
      };
      localizedFlags.forEach((f, idx) => { toTranslate[`flag_${idx}`] = f; });
      const tr = await translateDynamicMap(toTranslate, lang);
      localizedVerdict = tr.verdict || localizedVerdict;
      localizedAdvice = tr.advice || localizedAdvice;
      localizedFlags = localizedFlags.map((f, idx) => tr[`flag_${idx}`] || f);
    } catch {
      // client will also localize cleanly via flagKeys / verdictKey / adviceKey
    }
  }

  res.json({
    success: true,
    lang,
    riskLevel,
    verdictKey,
    verdict: localizedVerdict,
    flagKeys,
    redFlags: localizedFlags,
    adviceKey: 'checkerAdvice1930',
    advice: localizedAdvice
  });
}

module.exports = {
  getAllQuizQuestions,
  buildQuizRound,
  localizeQuizQuestions,
  checkQuizAnswer,
  checkSuspiciousMessage,
  localizeQuestion
};
