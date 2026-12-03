import assert from 'assert';
import { LANGUAGES, getLanguageConfig } from '../src/i18n/languages.js';
import en from '../src/i18n/translations/en.js';
import kn from '../src/i18n/translations/kn.js';
import hi from '../src/i18n/translations/hi.js';
import ta from '../src/i18n/translations/ta.js';
import te from '../src/i18n/translations/te.js';

console.log('--- Running Digital Saathi Client Tests ---');

// Test 1: All 22 Scheduled Indian Languages + English are defined
assert.strictEqual(LANGUAGES.length, 23, 'Must support English + 22 scheduled Indian languages');
console.log(`  ✓ All ${LANGUAGES.length} languages registered in central config`);

// Test 2: RTL direction configured for Urdu, Kashmiri, and Sindhi
const urdu = getLanguageConfig('ur');
const kashmiri = getLanguageConfig('ks');
const sindhi = getLanguageConfig('sd');
assert.strictEqual(urdu.dir, 'rtl', 'Urdu must be RTL');
assert.strictEqual(kashmiri.dir, 'rtl', 'Kashmiri must be RTL');
assert.strictEqual(sindhi.dir, 'rtl', 'Sindhi must be RTL');
console.log('  ✓ RTL direction correctly verified for Urdu, Kashmiri, and Sindhi');

// Test 3: Essential UI translation keys present in en, kn, hi, ta, te
const requiredKeys = [
  'appName', 'appTagline', 'back', 'home', 'save', 'completed',
  'tileLearn', 'tileAsk', 'tilePractice', 'tileSafety', 'tileCommunity', 'tileHelp',
  'emergencyHelp', 'call1930', 'call112', 'readPageAloud', 'fontSize', 'highContrast'
];

const dictionaries = { en, kn, hi, ta, te };
for (const [langCode, dict] of Object.entries(dictionaries)) {
  for (const key of requiredKeys) {
    assert.ok(dict[key], `Dictionary ${langCode} missing essential key: ${key}`);
  }
  console.log(`  ✓ Essential keys verified for ${langCode} (${Object.keys(dict).length} keys)`);
}

console.log('\n[PASS] All client tests passed successfully!');
process.exit(0);
