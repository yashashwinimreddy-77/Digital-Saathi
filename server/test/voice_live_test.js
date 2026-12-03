/**
 * Digital Saathi — in-process Voice Controller test (no network needed)
 * Tests all 16 questions and prints a table of results.
 */
'use strict';

const { handleVoiceQuery } = require('../src/controllers/voiceController');

const QUESTIONS = [
  { q: 'hello',                                           lang: 'en' },
  { q: 'how are you',                                     lang: 'en' },
  { q: 'thank you',                                       lang: 'en' },
  { q: 'what is an OTP',                                  lang: 'en' },
  { q: 'what is UPI',                                     lang: 'en' },
  { q: 'how do I send a photo on WhatsApp',               lang: 'en' },
  { q: 'how to make a video call',                        lang: 'en' },
  { q: 'how to book a train ticket',                      lang: 'en' },
  { q: 'how to make text bigger on my phone',             lang: 'en' },
  { q: 'how do I find places on Google Maps',             lang: 'en' },
  { q: 'how to browse internet safely',                   lang: 'en' },
  { q: 'what is DigiLocker',                              lang: 'en' },
  { q: 'I was cheated by a caller, what do I do',         lang: 'en' },
  { q: 'namaste',                                         lang: 'hi' },
  { q: 'WhatsApp par photo kaise bheje',                  lang: 'hi' },
  { q: 'the weather today is very nice',                  lang: 'en' },
];

function mockRes() {
  let _status = 200;
  let _body = null;
  return {
    status(code) { _status = code; return this; },
    json(body)   { _body = body; return this; },
    get status_() { return _status; },
    get body()    { return _body; }
  };
}

async function runTests() {
  const history = [];
  const rows = [];

  for (const { q, lang } of QUESTIONS) {
    const req = { body: { query: q, languageCode: lang, history: [...history] } };
    const res = mockRes();
    await handleVoiceQuery(req, res);
    const b = res.body;
    rows.push({
      Question: q,
      Lang:     lang,
      HTTP:     res.status_,
      Mode:     b.mode   || '—',
      Matched:  b.matched === true ? 'YES' : b.matched === false ? 'NO' : '—',
      Title:    (b.title  || '').substring(0, 48),
      Notice:   b.notice  ? '⚠ fallback' : ''
    });
    // Add to rolling history (last 8 messages)
    history.push({ role: 'user',      content: q });
    history.push({ role: 'assistant', content: b.speech || b.title || '' });
    if (history.length > 8) history.splice(0, history.length - 8);
  }

  // Print table
  const cols = ['Question', 'Lang', 'HTTP', 'Mode', 'Matched', 'Title', 'Notice'];
  const widths = cols.map(c => Math.max(c.length, ...rows.map(r => String(r[c]).length)));
  const sep = widths.map(w => '-'.repeat(w + 2)).join('+');
  const header = cols.map((c, i) => ' ' + c.padEnd(widths[i]) + ' ').join('|');

  console.log('\n--- Voice Controller: 16-Question Live Test ---');
  console.log(sep);
  console.log(header);
  console.log(sep);
  for (const r of rows) {
    console.log(cols.map((c, i) => ' ' + String(r[c]).padEnd(widths[i]) + ' ').join('|'));
  }
  console.log(sep);

  const passed = rows.filter(r => r.HTTP === 200).length;
  const matched = rows.filter(r => r.Matched === 'YES').length;
  console.log(`\n✅ ${passed}/16 returned HTTP 200   |   ${matched}/16 matched a prepared answer`);

  const unmatched = rows.filter(r => r.Matched === 'NO');
  if (unmatched.length) {
    console.log('\n📋 Unmatched (showed "I don\'t have an answer yet" + quick-question buttons):');
    unmatched.forEach(r => console.log(`   • "${r.Question}" [${r.Lang}]`));
  }
  console.log('\n[DONE] Voice live test finished.\n');
}

runTests().catch(e => { console.error(e); process.exit(1); });
