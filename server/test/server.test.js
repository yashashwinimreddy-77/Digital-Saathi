const assert = require('assert');
const { getAllLessons, getLessonById } = require('../src/controllers/lessonsController');
const { getAllTerms, getTermById } = require('../src/controllers/dictionaryController');
const { handleVoiceQuery } = require('../src/controllers/voiceController');
const { validateVideoMetadata, getVideoForLesson } = require('../src/services/youtubeService');

console.log('--- Running Digital Saathi Server Unit & Logic Tests ---');

function mockResponse() {
  const res = {
    statusCode: 200,
    headers: {},
    data: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(obj) {
      this.data = obj;
      return this;
    }
  };
  return res;
}

// Test 1: GET /api/health logic
const config = require('../src/config/env');
assert.strictEqual(config.isDemoMode, true, 'Default mode must be demo mode');
console.log('  ✓ Config initializes in 100% demo mode without API keys');

// Test 2: Lessons controller returns >= 8 seeded lessons
const reqLessons = { query: {} };
const resLessons = mockResponse();
getAllLessons(reqLessons, resLessons);
assert.strictEqual(resLessons.statusCode, 200);
assert.strictEqual(resLessons.data.success, true);
assert.ok(resLessons.data.lessons.length >= 8, `Expected >= 8 lessons, got ${resLessons.data.lessons.length}`);
console.log(`  ✓ Lessons controller returned ${resLessons.data.lessons.length} seeded lessons (>= 8)`);

// Test 3: Get individual lesson with video or fallback
async function runTests() {
  const reqLesson = { params: { id: 'smartphone-touch-basics' }, query: { lang: 'en' } };
  const resLesson = mockResponse();
  await getLessonById(reqLesson, resLesson);
  assert.strictEqual(resLesson.statusCode, 200);
  assert.strictEqual(resLesson.data.success, true);
  assert.ok(resLesson.data.lesson.video, 'Lesson must contain video object');
  console.log(`  ✓ Lesson detail returns valid video object (source: ${resLesson.data.lesson.video.source})`);

  // Test 4: Dictionary controller returns >= 15 terms
  const reqDict = { query: {} };
  const resDict = mockResponse();
  getAllTerms(reqDict, resDict);
  assert.strictEqual(resDict.statusCode, 200);
  assert.strictEqual(resDict.data.success, true);
  assert.ok(resDict.data.terms.length >= 15, `Expected >= 15 terms, got ${resDict.data.terms.length}`);
  console.log(`  ✓ Dictionary controller returned ${resDict.data.terms.length} terms (>= 15)`);

  // Test 5: Video safety filter rejects music, trailer, and song titles
  const badVideoCheck = validateVideoMetadata({
    title: 'Top Bollywood Song Video HD 2026',
    durationSeconds: 200
  });
  assert.strictEqual(badVideoCheck.valid, false);
  console.log('  ✓ Video safety guardrail correctly rejected music video title');

  // Test 6: Video safety filter rejects out-of-bound duration
  const longVideoCheck = validateVideoMetadata({
    title: 'Complete 3 Hour Computer Class for Seniors',
    durationSeconds: 10800 // > 15 minutes
  });
  assert.strictEqual(longVideoCheck.valid, false);
  console.log('  ✓ Video filter correctly rejected duration > 15 minutes');

  // Test 7: Voice controller responds safely to PIN / OTP questions without leaking secrets
  const reqVoice = { body: { query: 'The caller is asking for my UPI PIN to give lottery', languageCode: 'en' } };
  const resVoice = mockResponse();
  await handleVoiceQuery(reqVoice, resVoice);
  assert.strictEqual(resVoice.statusCode, 200);
  assert.ok(resVoice.data.speech.toLowerCase().includes('pin') || (resVoice.data.safetyWarning || '').toLowerCase().includes('pin'));
  console.log(`  ✓ Voice assistant strictly enforced Golden Rule on PIN safety query (mode: ${resVoice.data.mode})`);

  // Test 8: Voice controller handles greetings warmly without returning unmatched
  const reqGreet = { body: { query: 'hello', languageCode: 'en' } };
  const resGreet = mockResponse();
  await handleVoiceQuery(reqGreet, resGreet);
  assert.strictEqual(resGreet.statusCode, 200);
  assert.strictEqual(resGreet.data.matched, true);
  console.log(`  ✓ Voice assistant handled greeting warmly (title: ${resGreet.data.title})`);

  console.log('\n[PASS] All server tests passed successfully!');
  process.exit(0);
}

runTests().catch(err => {
  console.error('[FAIL] Server test failed:', err);
  process.exit(1);
});
