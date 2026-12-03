const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');

// Load .env from both server directory (priority) and project root without letting empty values mask real keys
const envPaths = [
  path.resolve(__dirname, '../../.env'),    // server/.env (highest priority for server config)
  path.resolve(__dirname, '../../../.env')  // root .env
];

for (const envPath of envPaths) {
  if (fs.existsSync(envPath)) {
    const parsed = dotenv.parse(fs.readFileSync(envPath));
    for (const [key, value] of Object.entries(parsed)) {
      const trimmed = typeof value === 'string' ? value.trim() : '';
      // Only set if not already set to a non-empty value in process.env
      if ((!process.env[key] || process.env[key].trim() === '') && trimmed !== '') {
        process.env[key] = trimmed;
      }
    }
  }
}

const config = {
  port: parseInt(process.env.PORT || '5000', 10),
  nodeEnv: process.env.NODE_ENV || 'development',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  geminiApiKey: process.env.GEMINI_API_KEY ? process.env.GEMINI_API_KEY.trim() : null,
  youtubeApiKey: process.env.YOUTUBE_API_KEY ? process.env.YOUTUBE_API_KEY.trim() : null,
  firebase: {
    projectId: process.env.FIREBASE_PROJECT_ID ? process.env.FIREBASE_PROJECT_ID.trim() : null,
    clientEmail: process.env.FIREBASE_CLIENT_EMAIL ? process.env.FIREBASE_CLIENT_EMAIL.trim() : null,
    privateKey: process.env.FIREBASE_PRIVATE_KEY ? process.env.FIREBASE_PRIVATE_KEY.trim() : null,
  },
  isDemoMode: true,
};

// Check demo mode conditions
if (config.firebase.projectId && config.firebase.clientEmail && config.firebase.privateKey) {
  config.isDemoMode = false;
  console.log('[CONFIG] Running with Firebase adapter');
} else {
  console.log('[CONFIG] Running in 100% DEMO MODE (Local Storage & Seed JSON adapter)');
}

if (!config.geminiApiKey) {
  console.log('[CONFIG] GEMINI_API_KEY not set. Using prepared fallback responses for Voice Saathi.');
} else {
  console.log('[CONFIG] GEMINI_API_KEY detected. Live Gemini Voice Saathi enabled.');
}

if (!config.youtubeApiKey) {
  console.log('[CONFIG] YOUTUBE_API_KEY not set. Using curated educational videos and narrated slideshow guides.');
}

module.exports = config;
