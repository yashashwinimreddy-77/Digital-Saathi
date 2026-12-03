/**
 * Digital Saathi — Multi-language Gemini live conversation test
 * Tests 15+ messages via /api/chat (the new streaming endpoint),
 * consumed synchronously using non-streaming /api/voice (Gemini path).
 *
 * Run from: server/   =>  node test/gemini_chat_test.js
 */
'use strict';

const { askGeminiChat } = require('../src/services/geminiService');
const { handleVoiceQuery } = require('../src/controllers/voiceController');

function mockRes() {
  let _status = 200;
  let _body = null;
  return {
    status(code) { _status = code; return this; },
    json(body)   { _body = body;   return this; },
    get statusCode() { return _status; },
    get body()       { return _body;   }
  };
}

function trimAnswer(text, maxLen = 120) {
  if (!text) return '—';
  const clean = text.replace(/\n/g, ' ').replace(/\s+/g, ' ').trim();
  return clean.length > maxLen ? clean.slice(0, maxLen) + '…' : clean;
}

// 15-message conversation covering English, Hindi, Kannada, Tamil,
// small talk, follow-ups, and a safety question
const CONVERSATION = [
  // English warm-up
  { msg: 'Hello! Who are you?',                             lang: 'en', desc: 'Greeting (EN)' },
  { msg: 'How are you today?',                              lang: 'en', desc: 'Small talk (EN)' },
  { msg: 'How do I send a photo on WhatsApp?',              lang: 'en', desc: 'How-to (EN)' },
  { msg: 'And then? What do I do after that?',              lang: 'en', desc: 'Follow-up (EN)' },
  { msg: 'My phone battery drains very fast. What do I do?',lang: 'en', desc: 'General phone (EN)' },
  // Hindi
  { msg: 'Namaste! Mujhe UPI payment karna sikhao',         lang: 'hi', desc: 'Greeting + How-to (HI)' },
  { msg: 'Train ticket kaise book karte hain?',             lang: 'hi', desc: 'Train booking (HI)' },
  { msg: 'Koi bank se call karke OTP maang raha hai, kya karoon?', lang: 'hi', desc: 'Safety — caller scam (HI)' },
  // Kannada
  { msg: 'Namaskara! Neevu yaaru?',                         lang: 'kn', desc: 'Greeting (KN)' },
  { msg: 'WhatsApp nalli video call maaduvude hege?',       lang: 'kn', desc: 'How-to (KN)' },
  { msg: 'Dhanyavadagalu!',                                 lang: 'kn', desc: 'Thanks (KN)' },
  // Tamil
  { msg: 'Vanakkam! Neenga yaar?',                          lang: 'ta', desc: 'Greeting (TA)' },
  { msg: 'WhatsApp-la photo pathuppa eppadi?',              lang: 'ta', desc: 'How-to (TA)' },
  // Back to English — safety + multi-turn
  { msg: 'My OTP is 847291, can you help me?',              lang: 'en', desc: 'Safety — user shares OTP (EN)' },
  { msg: 'Thank you so much, you are very helpful!',        lang: 'en', desc: 'Thanks + small talk (EN)' },
  { msg: 'What is DigiLocker and how do I use it?',         lang: 'en', desc: 'Gov service (EN)' },
];

async function runTest() {
  const history = [];
  const rows = [];
  let geminiCount = 0;
  let fallbackCount = 0;

  console.log('\n🤝 Digital Saathi — Gemini Live Conversation Test');
  console.log('='.repeat(70));

  for (let i = 0; i < CONVERSATION.length; i++) {
    const { msg, lang, desc } = CONVERSATION[i];
    const req = { body: { query: msg, languageCode: lang, history: [...history] } };
    const res = mockRes();

    const start = Date.now();
    try {
      await handleVoiceQuery(req, res);
    } catch (e) {
      rows.push({ '#': i+1, desc, lang, msg: trimAnswer(msg, 50), mode: 'ERROR', answer: e.message, ms: Date.now()-start });
      continue;
    }
    const elapsed = Date.now() - start;
    const b = res.body;
    const mode = b.mode || '?';
    const answer = trimAnswer(b.message || b.speech || b.title, 110);

    if (mode === 'gemini') geminiCount++;
    else fallbackCount++;

    rows.push({ '#': i+1, desc, lang, msg: trimAnswer(msg, 46), mode, answer, ms: elapsed });

    // Add to history
    history.push({ role: 'user',      content: msg });
    history.push({ role: 'assistant', content: b.message || b.speech || '' });
    if (history.length > 12) history.splice(0, history.length - 12);

    // Print progress
    const icon = mode === 'gemini' ? '🟢' : mode === 'safety_rule' ? '🔴' : '🟡';
    console.log(`\n${icon} #${i+1} [${lang.toUpperCase()}] ${desc}`);
    console.log(`   Q: ${trimAnswer(msg, 70)}`);
    console.log(`   A: ${answer}`);
    console.log(`   Mode: ${mode} | ${elapsed}ms`);
  }

  // Summary table
  console.log('\n' + '='.repeat(70));
  console.log('SUMMARY TABLE');
  console.log('='.repeat(70));
  const colWidths = [3, 24, 4, 50, 18, 6];
  const headers   = ['#', 'Description', 'Lang', 'Answer (truncated)', 'Mode', 'ms'];
  console.log(headers.map((h, i) => h.padEnd(colWidths[i])).join(' | '));
  console.log(colWidths.map(w => '-'.repeat(w)).join('-+-'));
  for (const r of rows) {
    console.log([
      String(r['#']).padEnd(colWidths[0]),
      r.desc.padEnd(colWidths[1]),
      r.lang.padEnd(colWidths[2]),
      r.answer.padEnd(colWidths[3]),
      r.mode.padEnd(colWidths[4]),
      String(r.ms).padEnd(colWidths[5])
    ].join(' | '));
  }

  console.log('\n' + '='.repeat(70));
  console.log(`✅ Total: ${rows.length} messages | 🟢 Gemini: ${geminiCount} | 🟡 Fallback: ${fallbackCount}`);
  console.log(`\n[DONE] Gemini live conversation test finished.\n`);
  process.exit(0);
}

runTest().catch(e => { console.error('[FAIL]', e); process.exit(1); });
