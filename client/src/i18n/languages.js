/**
 * Central Language Configuration
 * Covers English + All 22 Eighth Schedule Indian Languages
 */
export const LANGUAGES = [
  { code: 'en', name: 'English', nativeName: 'English', dir: 'ltr', ttsLang: 'en-IN', speechRecognition: true, fullyTranslated: true },
  { code: 'kn', name: 'Kannada', nativeName: 'ಕನ್ನಡ', dir: 'ltr', ttsLang: 'kn-IN', speechRecognition: true, fullyTranslated: true },
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी', dir: 'ltr', ttsLang: 'hi-IN', speechRecognition: true, fullyTranslated: true },
  { code: 'ta', name: 'Tamil', nativeName: 'தமிழ்', dir: 'ltr', ttsLang: 'ta-IN', speechRecognition: true, fullyTranslated: true },
  { code: 'te', name: 'Telugu', nativeName: 'తెలుగు', dir: 'ltr', ttsLang: 'te-IN', speechRecognition: true, fullyTranslated: true },
  { code: 'bn', name: 'Bengali', nativeName: 'বাংলা', dir: 'ltr', ttsLang: 'bn-IN', speechRecognition: true, fullyTranslated: false },
  { code: 'mr', name: 'Marathi', nativeName: 'मराठी', dir: 'ltr', ttsLang: 'mr-IN', speechRecognition: true, fullyTranslated: false },
  { code: 'gu', name: 'Gujarati', nativeName: 'ગુજરાતી', dir: 'ltr', ttsLang: 'gu-IN', speechRecognition: true, fullyTranslated: false },
  { code: 'ml', name: 'Malayalam', nativeName: 'മലയാളം', dir: 'ltr', ttsLang: 'ml-IN', speechRecognition: true, fullyTranslated: true },
  { code: 'pa', name: 'Punjabi', nativeName: 'ਪੰਜਾਬੀ', dir: 'ltr', ttsLang: 'pa-IN', speechRecognition: true, fullyTranslated: false },
  { code: 'or', name: 'Odia', nativeName: 'ଓଡ଼ିଆ', dir: 'ltr', ttsLang: 'or-IN', speechRecognition: false, fullyTranslated: false },
  { code: 'as', name: 'Assamese', nativeName: 'অসমীয়া', dir: 'ltr', ttsLang: 'as-IN', speechRecognition: false, fullyTranslated: false },
  { code: 'ur', name: 'Urdu', nativeName: 'اردو', dir: 'rtl', ttsLang: 'ur-IN', speechRecognition: true, fullyTranslated: false },
  { code: 'sa', name: 'Sanskrit', nativeName: 'संस्कृतम्', dir: 'ltr', ttsLang: 'sa-IN', speechRecognition: false, fullyTranslated: false },
  { code: 'ks', name: 'Kashmiri', nativeName: 'کٲشُر', dir: 'rtl', ttsLang: 'ks-IN', speechRecognition: false, fullyTranslated: false },
  { code: 'sd', name: 'Sindhi', nativeName: 'سنڌي', dir: 'rtl', ttsLang: 'sd-IN', speechRecognition: false, fullyTranslated: false },
  { code: 'ne', name: 'Nepali', nativeName: 'नेपाली', dir: 'ltr', ttsLang: 'ne-NP', speechRecognition: false, fullyTranslated: false },
  { code: 'kok', name: 'Konkani', nativeName: 'कोंकणी', dir: 'ltr', ttsLang: 'kok-IN', speechRecognition: false, fullyTranslated: false },
  { code: 'mai', name: 'Maithili', nativeName: 'मैथिली', dir: 'ltr', ttsLang: 'mai-IN', speechRecognition: false, fullyTranslated: false },
  { code: 'mni', name: 'Manipuri', nativeName: 'মৈতৈলোন্', dir: 'ltr', ttsLang: 'mni-IN', speechRecognition: false, fullyTranslated: false },
  { code: 'brx', name: 'Bodo', nativeName: 'बड़ो', dir: 'ltr', ttsLang: 'brx-IN', speechRecognition: false, fullyTranslated: false },
  { code: 'doi', name: 'Dogri', nativeName: 'डोगरी', dir: 'ltr', ttsLang: 'doi-IN', speechRecognition: false, fullyTranslated: false },
  { code: 'sat', name: 'Santali', nativeName: 'ᱥᱟᱱᱛᱟᱲᱤ', dir: 'ltr', ttsLang: 'sat-IN', speechRecognition: false, fullyTranslated: false }
];

export const DEFAULT_LANGUAGE = 'en';

export function getLanguageConfig(code) {
  return LANGUAGES.find(l => l.code === code) || LANGUAGES[0];
}
