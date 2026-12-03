const fs = require('fs');
const path = require('path');
const https = require('https');
const config = require('../config/env');

// In-memory + persistent 24-hour cache file
const CACHE_FILE = path.resolve(__dirname, '../data/videoCache.json');
const CACHE_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours

// Language code to human-readable language name for search queries
const LANGUAGE_NAMES = {
  en: 'English',
  kn: 'Kannada',
  hi: 'Hindi',
  ta: 'Tamil',
  te: 'Telugu',
  bn: 'Bengali',
  mr: 'Marathi',
  gu: 'Gujarati',
  ml: 'Malayalam',
  pa: 'Punjabi',
  or: 'Odia',
  as: 'Assamese',
  ur: 'Urdu',
  sa: 'Sanskrit',
  ks: 'Kashmiri',
  sd: 'Sindhi',
  ne: 'Nepali',
  kok: 'Konkani',
  mai: 'Maithili',
  mni: 'Manipuri',
  brx: 'Bodo',
  doi: 'Dogri',
  sat: 'Santali'
};

const DISALLOWED_KEYWORDS = [
  'song', 'songs', 'lyrics', 'music video', 'official video',
  'remix', 'prank', 'reaction', 'trailer', 'teaser', 'dance', 'movie',
  'shorts', '#shorts', 'gimbal', 'osmo', 'dji'
];

const LESSON_TOPIC_CONFIGS = {
  'smartphone-touch-basics': {
    topic: 'smartphone touch screen tap swipe gestures',
    requiredKeywords: ['touch', 'gesture', 'screen', 'swipe', 'tap', 'navigation', 'smartphone', 'phone', 'button']
  },
  'whatsapp-send-message-photo': {
    topic: 'how to send message and photo on WhatsApp',
    requiredKeywords: ['whatsapp']
  },
  'video-call-family': {
    topic: 'how to make a video call on WhatsApp phone',
    requiredKeywords: ['video call', 'video calling', 'whatsapp']
  },
  'upi-digital-payments-awareness': {
    topic: 'how to use UPI digital payment safely',
    requiredKeywords: ['upi', 'payment', 'gpay', 'phonepe', 'paytm']
  },
  'google-maps-finding-places': {
    topic: 'how to use Google Maps navigation',
    requiredKeywords: ['map', 'maps', 'navigation', 'direction']
  },
  'irctc-train-ticket-basics': {
    topic: 'how to check PNR status and book train ticket IRCTC',
    requiredKeywords: ['irctc', 'train', 'ticket', 'railway', 'pnr']
  },
  'govt-pension-services-digilocker': {
    topic: 'how to use Jeevan Pramaan digital life certificate',
    requiredKeywords: ['jeevan pramaan', 'pension', 'digilocker', 'life certificate']
  },
  'email-basics-reading-writing': {
    topic: 'how to send email on Gmail app',
    requiredKeywords: ['gmail', 'email', 'mail']
  },
  'internet-browsing-safely': {
    topic: 'safe internet browsing tips for seniors',
    requiredKeywords: ['safe', 'safety', 'security', 'internet', 'browsing', 'cyber', 'online']
  },
  'digital-banking-safety-fundamentals': {
    topic: 'safe digital banking and ATM tips',
    requiredKeywords: ['bank', 'banking', 'atm', 'card', 'fraud']
  }
};

// Load video cache from disk
let videoCache = {};
try {
  if (fs.existsSync(CACHE_FILE)) {
    videoCache = JSON.parse(fs.readFileSync(CACHE_FILE, 'utf8'));
  }
} catch (err) {
  console.warn('[YOUTUBE] Could not read videoCache.json, starting with fresh cache.');
  videoCache = {};
}

function saveCache() {
  try {
    fs.writeFileSync(CACHE_FILE, JSON.stringify(videoCache, null, 2), 'utf8');
  } catch (err) {
    console.warn('[YOUTUBE] Failed to write videoCache.json:', err.message);
  }
}

/**
 * Parses ISO 8601 duration strings like PT4M30S into seconds
 */
function parseIsoDuration(duration) {
  if (!duration) return 0;
  const match = duration.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!match) return 0;
  const hours = parseInt(match[1] || '0', 10);
  const minutes = parseInt(match[2] || '0', 10);
  const seconds = parseInt(match[3] || '0', 10);
  return hours * 3600 + minutes * 60 + seconds;
}

/**
 * Validates whether video metadata passes all senior education safety rules
 */
function validateVideoMetadata(video) {
  if (!video || !video.title) {
    return { valid: false, reason: 'Missing video title or metadata' };
  }

  const titleLower = video.title.toLowerCase();

  // Check disallowed keywords
  for (const keyword of DISALLOWED_KEYWORDS) {
    if (new RegExp(`\\b${keyword}\\b`, 'i').test(titleLower)) {
      return { valid: false, reason: `Disallowed content detected: '${keyword}'` };
    }
  }

  // Duration must be 1 to 15 minutes (60s to 900s) if known
  if (video.durationSeconds && (video.durationSeconds < 60 || video.durationSeconds > 900)) {
    return { valid: false, reason: `Duration out of bounds (must be 1-15 min, got ${video.durationSeconds}s)` };
  }

  return { valid: true };
}

/**
 * Helper to fetch JSON via HTTPS
 */
function httpsGetJson(url) {
  return new Promise((resolve, reject) => {
    https.get(url, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          resolve(JSON.parse(data));
        } catch (e) {
          reject(e);
        }
      });
    }).on('error', reject);
  });
}

/**
 * Searches YouTube Data API v3 for a specific topic in a specific language
 */
async function searchYouTubeForTopic(lessonId, langName) {
  const apiKey = config.youtubeApiKey;
  if (!apiKey) return null;

  const topicConf = LESSON_TOPIC_CONFIGS[lessonId];
  if (!topicConf) return null;

  try {
    const query = encodeURIComponent(`${topicConf.topic} tutorial for beginners in ${langName}`);
    const searchUrl = `https://www.googleapis.com/youtube/v3/search?part=snippet&type=video&videoEmbeddable=true&safeSearch=strict&maxResults=10&q=${query}&key=${apiKey}`;

    const searchData = await httpsGetJson(searchUrl);
    if (!searchData.items || searchData.items.length === 0) {
      return null;
    }

    const videoIds = searchData.items.map(item => item.id?.videoId).filter(Boolean).join(',');
    if (!videoIds) return null;

    const detailsUrl = `https://www.googleapis.com/youtube/v3/videos?part=contentDetails,status,snippet&id=${videoIds}&key=${apiKey}`;
    const detailsData = await httpsGetJson(detailsUrl);
    if (!detailsData.items || detailsData.items.length === 0) {
      return null;
    }

    for (const item of detailsData.items) {
      const title = item.snippet?.title || '';
      const description = item.snippet?.description || '';
      const durSec = parseIsoDuration(item.contentDetails?.duration);
      const isEmbeddable = item.status?.embeddable === true;

      // 1. Must be embeddable
      if (!isEmbeddable) continue;

      // 2. Must be 1 to 15 minutes (60 to 900 seconds)
      if (durSec < 60 || durSec > 900) continue;

      // 3. Reject disallowed keywords (songs, trailers, pranks, reactions, shorts, etc.)
      const validation = validateVideoMetadata({ title, durationSeconds: durSec });
      if (!validation.valid) continue;

      // 4. Clearly teaches that topic: at least one required keyword in title or description
      const fullText = (title + ' ' + description).toLowerCase();
      const hasTopicKeyword = topicConf.requiredKeywords.some(k => fullText.includes(k.toLowerCase()));
      if (!hasTopicKeyword) continue;

      return {
        id: item.id,
        title,
        channelName: item.snippet?.channelTitle || 'Educational Channel',
        durationSeconds: durSec
      };
    }
  } catch (err) {
    console.warn(`[YOUTUBE] API search failed for lesson '${lessonId}' in ${langName}:`, err.message);
  }

  return null;
}

/**
 * Retrieves the video for a given lesson and language.
 * Follows language fallback: User Language -> Hindi -> English.
 * Results cached for 24 hours.
 */
async function getVideoForLesson(lessonId, userLangCode = 'en') {
  const normLang = (userLangCode || 'en').toLowerCase();
  const cacheKey = `${lessonId}_${normLang}`;
  const now = Date.now();

  // 1. Check Cache (24-hour TTL)
  const cached = videoCache[cacheKey];
  if (cached && (now - cached.timestamp < CACHE_TTL_MS)) {
    return cached.result;
  }

  // 2. Build Language Fallback Chain:
  // e.g. for Kannada ('kn'): ['kn', 'hi', 'en']
  // for Hindi ('hi'): ['hi', 'en']
  // for English ('en'): ['en', 'hi']
  const fallbackCodes = [];
  fallbackCodes.push(normLang);
  if (normLang !== 'hi') fallbackCodes.push('hi');
  if (normLang !== 'en') fallbackCodes.push('en');

  // Try each language in the fallback chain
  for (const langCode of fallbackCodes) {
    const langName = LANGUAGE_NAMES[langCode] || 'English';
    const match = await searchYouTubeForTopic(lessonId, langName);

    if (match) {
      const isFallback = langCode !== normLang;
      const result = {
        hasVerifiedVideo: true,
        source: 'youtube',
        youtubeVideoId: match.id,
        embedUrl: `https://www.youtube-nocookie.com/embed/${match.id}?rel=0&autoplay=0`,
        title: match.title,
        channelName: match.channelName,
        durationSeconds: match.durationSeconds,
        videoLanguage: langName,
        videoLanguageCode: langCode,
        isFallbackLanguage: isFallback,
        languageNote: isFallback
          ? `This video is in ${langName}. The step-by-step guide below is in your language.`
          : null,
        status: 'verified'
      };

      videoCache[cacheKey] = { timestamp: now, result };
      saveCache();
      return result;
    }
  }

  // 3. If no video found across all fallback languages, use slideshow fallback
  const fallbackResult = {
    hasVerifiedVideo: false,
    source: 'slideshow_fallback',
    reason: 'No suitable video found in your language or fallbacks. Interactive step-by-step slideshow is active.',
    status: 'fallback_active'
  };

  videoCache[cacheKey] = { timestamp: now, result: fallbackResult };
  saveCache();
  return fallbackResult;
}

module.exports = {
  getVideoForLesson,
  validateVideoMetadata,
  parseIsoDuration,
  DISALLOWED_KEYWORDS,
  LESSON_TOPIC_CONFIGS,
  LANGUAGE_NAMES
};
