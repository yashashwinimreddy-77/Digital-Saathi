'use strict';

const fs = require('fs');
const path = require('path');
const https = require('https');
const config = require('../config/env');
const { callGeminiAPI, GEMINI_MODELS } = require('./geminiService');

const DATA_DIR = path.resolve(__dirname, '../data');
const CACHE_FILE = path.join(DATA_DIR, 'videoCache.json');
const SEARCH_TERMS_FILE = path.join(DATA_DIR, 'lessonSearchTerms.json');
const CURATED_FILE = path.join(DATA_DIR, 'curatedVideos.json');
const QUOTA_FILE = path.join(DATA_DIR, 'youtubeQuotaState.json');
const REPORTED_FILE = path.join(DATA_DIR, 'reportedVideos.json');
const COVERAGE_REPORT_FILE = path.join(DATA_DIR, 'videoCoverageReport.json');
const SEED_LESSONS_FILE = path.join(DATA_DIR, 'seedLessons.json');

const NONE_CACHE_TTL_MS = 60 * 60 * 1000; // Never cache a "none" result for more than 1 hour
const RECHECK_EMBED_MS = 7 * 24 * 60 * 60 * 1000; // Re-verify embeddability once a week
const MAX_DAILY_SEARCHES = 90;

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

// Languages where YouTube search is productive; ultra-rare/low-tutorial languages fall back cleanly to Hindi/English
const BATCH_LANGUAGE_ORDER = ['en', 'hi', 'kn', 'te', 'ta', 'ml', 'mr', 'bn', 'gu', 'pa', 'or', 'as', 'ur'];

const DISALLOWED_KEYWORDS = [
  'song', 'songs', 'lyrics', 'music video', 'official video',
  'remix', 'prank', 'reaction', 'trailer', 'teaser', 'dance', 'movie',
  'shorts', '#shorts', 'gimbal', 'osmo', 'dji', 'clickbait', 'gone wrong',
  'shocking', 'giveaway'
];

function isTestEnv() {
  return process.env.NODE_ENV === 'test' ||
    process.env.SKIP_YOUTUBE_FETCH === '1' ||
    /test/i.test(path.basename(process.argv[1] || ''));
}

function readJsonSafe(filePath, fallback) {
  try {
    if (fs.existsSync(filePath)) {
      return JSON.parse(fs.readFileSync(filePath, 'utf8'));
    }
  } catch (err) {
    console.warn(`[YOUTUBE] Could not read ${path.basename(filePath)}:`, err.message);
  }
  return fallback;
}

function writeJsonSafe(filePath, data) {
  try {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
  } catch (err) {
    console.warn(`[YOUTUBE] Failed to write ${path.basename(filePath)}:`, err.message);
  }
}

let LESSON_TOPIC_CONFIGS = readJsonSafe(SEARCH_TERMS_FILE, {});
let videoCache = readJsonSafe(CACHE_FILE, {});
let reportedVideoIds = new Set(readJsonSafe(REPORTED_FILE, []));

// Purge any legacy mis-keyed cache entries where cached videoLanguageCode mismatches key suffix
let cleanedLegacyCache = false;
for (const [k, v] of Object.entries(videoCache)) {
  const keyLang = k.split('_').pop();
  const vidLang = v?.result?.videoLanguageCode;
  if (v?.result?.hasVerifiedVideo && vidLang && keyLang && vidLang !== keyLang) {
    delete videoCache[k];
    cleanedLegacyCache = true;
  }
}
if (cleanedLegacyCache) {
  writeJsonSafe(CACHE_FILE, videoCache);
}

function reloadSearchTerms() {
  LESSON_TOPIC_CONFIGS = readJsonSafe(SEARCH_TERMS_FILE, {});
  return LESSON_TOPIC_CONFIGS;
}

function saveCache() {
  writeJsonSafe(CACHE_FILE, videoCache);
}

function saveReported() {
  writeJsonSafe(REPORTED_FILE, [...reportedVideoIds]);
}

function getTodayDateStr() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function loadQuotaState() {
  const today = getTodayDateStr();
  const raw = readJsonSafe(QUOTA_FILE, null);
  if (raw && raw.date === today) {
    return {
      date: today,
      searchesUsed: Number(raw.searchesUsed || 0),
      quotaExceeded: Boolean(raw.quotaExceeded),
      attemptedToday: raw.attemptedToday || {},
      lastError: raw.lastError || null
    };
  }
  const fresh = {
    date: today,
    searchesUsed: 0,
    quotaExceeded: false,
    attemptedToday: {},
    lastError: null
  };
  writeJsonSafe(QUOTA_FILE, fresh);
  return fresh;
}

function saveQuotaState(state) {
  writeJsonSafe(QUOTA_FILE, state);
}

function getQuotaStatus() {
  const st = loadQuotaState();
  const limitReached = st.quotaExceeded || st.searchesUsed >= MAX_DAILY_SEARCHES;
  return {
    date: st.date,
    searchesUsed: st.searchesUsed,
    maxDailySearches: MAX_DAILY_SEARCHES,
    searchesRemaining: st.quotaExceeded ? 0 : Math.max(0, MAX_DAILY_SEARCHES - st.searchesUsed),
    quotaExceeded: limitReached,
    lastError: st.lastError,
    quotaMessage: limitReached
      ? 'YouTube daily limit reached. Videos already found still work. Try again tomorrow.'
      : null
  };
}

function parseIsoDuration(duration) {
  if (!duration) return 0;
  const match = String(duration).match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!match) return 0;
  const hours = parseInt(match[1] || '0', 10);
  const minutes = parseInt(match[2] || '0', 10);
  const seconds = parseInt(match[3] || '0', 10);
  return hours * 3600 + minutes * 60 + seconds;
}

function validateVideoMetadata(video) {
  if (!video || !video.title) {
    return { valid: false, reason: 'Missing video title or metadata' };
  }
  const titleLower = video.title.toLowerCase();
  for (const keyword of DISALLOWED_KEYWORDS) {
    if (new RegExp(`\\b${keyword.replace('#', '')}\\b`, 'i').test(titleLower) || titleLower.includes('#shorts')) {
      return { valid: false, reason: `Disallowed content detected: '${keyword}'` };
    }
  }
  if (video.durationSeconds && (video.durationSeconds < 60 || video.durationSeconds > 1200)) {
    return { valid: false, reason: `Duration out of bounds (must be 1-20 min, got ${video.durationSeconds}s)` };
  }
  return { valid: true };
}

function httpsGetJson(url) {
  return new Promise((resolve, reject) => {
    https.get(url, (res) => {
      let data = '';
      res.on('data', chunk => { data += chunk; });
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

function extractYouTubeId(urlOrId) {
  const s = String(urlOrId || '').trim();
  if (/^[a-zA-Z0-9_-]{11}$/.test(s)) return s;
  const m = s.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/shorts\/)([a-zA-Z0-9_-]{11})/);
  return m ? m[1] : null;
}

function findCuratedVideo(lessonId, fallbackCodes) {
  const curated = readJsonSafe(CURATED_FILE, []);
  if (!Array.isArray(curated)) return null;
  for (const langCode of fallbackCodes) {
    const hit = curated.find(
      c => c.lessonId === lessonId &&
        (c.languageCode || 'en').toLowerCase() === langCode &&
        c.youtubeVideoId &&
        !reportedVideoIds.has(c.youtubeVideoId)
    );
    if (hit) {
      return { entry: hit, langCode };
    }
  }
  return null;
}

function formatVerifiedResult(videoObj, langCode, userLangCode, isCurated = false) {
  const langName = LANGUAGE_NAMES[langCode] || 'English';
  const isFallback = langCode !== userLangCode;
  return {
    hasVerifiedVideo: true,
    source: isCurated ? 'curated' : 'youtube',
    youtubeVideoId: videoObj.id || videoObj.youtubeVideoId,
    embedUrl: `https://www.youtube-nocookie.com/embed/${videoObj.id || videoObj.youtubeVideoId}?rel=0&autoplay=0`,
    title: videoObj.title,
    channelName: videoObj.channelName || 'Educational Channel',
    durationSeconds: videoObj.durationSeconds || 0,
    videoLanguage: langName,
    videoLanguageCode: langCode,
    isFallbackLanguage: isFallback,
    languageNoteKey: isFallback ? 'videoFallbackLanguageNote' : null,
    languageNote: isFallback
      ? `This video is in ${langName}. The step-by-step guide below is in your language.`
      : null,
    status: isCurated ? 'curated_verified' : 'verified',
    alternatives: videoObj.alternatives || []
  };
}

/**
 * Uses Gemini (server-side) as a relevance judge to select the best beginner tutorial for older adults
 */
async function pickBestWithGemini(lessonId, topic, langName, candidates) {
  if (!config.geminiApiKey || isTestEnv() || candidates.length === 0) {
    return candidates[0] || null;
  }
  try {
    const listText = candidates.slice(0, 6).map((c, idx) =>
      `${idx}: "${c.title}" by ${c.channelName} (${Math.round(c.durationSeconds / 60)} min)`
    ).join('\n');
    const prompt = [
      `You are selecting the best YouTube tutorial video for an elderly Indian beginner (60+) learning: "${topic}" strictly in ${langName}.`,
      `Prefer slow, clear, step-by-step beginner explanations in ${langName}. Reject wrong languages, clickbait, breaking news clips, ads/promos, or niche app customizations (e.g. minimalist launchers).`,
      `Candidates:\n${listText}`,
      `Reply with ONLY a JSON object: {"bestIndex": <number 0..${Math.min(candidates.length, 6) - 1} or -1 if none are suitable>, "reason": "<short reason>"}`
    ].join('\n\n');

    for (const model of GEMINI_MODELS) {
      try {
        const raw = await callGeminiAPI(model, config.geminiApiKey, prompt);
        const cleaned = String(raw || '').trim().replace(/^```(?:json)?\s*/i, '').replace(/```$/, '').trim();
        const parsed = JSON.parse(cleaned);
        if (typeof parsed.bestIndex === 'number') {
          if (parsed.bestIndex === -1) return null;
          if (candidates[parsed.bestIndex]) {
            return candidates[parsed.bestIndex];
          }
        }
      } catch {
        // try next model
      }
    }
  } catch {
    // non-fatal fallback to first valid candidate
  }
  return candidates[0];
}

/**
 * Checks whether a saved video ID is still embeddable (for weekly re-check or manual curated additions)
 */
async function checkVideoEmbeddable(videoId) {
  const apiKey = config.youtubeApiKey;
  if (apiKey && !isTestEnv()) {
    try {
      const url = `https://www.googleapis.com/youtube/v3/videos?part=contentDetails,status,snippet&id=${encodeURIComponent(videoId)}&key=${apiKey}`;
      const data = await httpsGetJson(url);
      if (data.error) {
        return { ok: false, reason: data.error.message || 'YouTube API error' };
      }
      const item = data.items?.[0];
      if (!item) {
        return { ok: false, reason: 'Video not found or private/removed' };
      }
      if (item.status?.embeddable !== true) {
        return { ok: false, reason: 'Video owner disabled embedding on external sites' };
      }
      return {
        ok: true,
        id: item.id,
        title: item.snippet?.title || 'Curated Tutorial',
        channelName: item.snippet?.channelTitle || 'Curated Channel',
        durationSeconds: parseIsoDuration(item.contentDetails?.duration)
      };
    } catch (err) {
      return { ok: false, reason: err.message };
    }
  }

  // Fallback to YouTube oEmbed if API key missing
  try {
    const oembedUrl = `https://www.youtube.com/oembed?url=${encodeURIComponent(`https://www.youtube.com/watch?v=${videoId}`)}&format=json`;
    const data = await httpsGetJson(oembedUrl);
    if (data && data.title) {
      return {
        ok: true,
        id: videoId,
        title: data.title,
        channelName: data.author_name || 'YouTube Channel',
        durationSeconds: 300
      };
    }
  } catch {
    // ignore
  }
  return { ok: false, reason: 'Could not verify embeddability (API key missing or network unavailable)' };
}

/**
 * Searches YouTube Data API v3 across up to 3 beginner search phrases for a lesson & language
 */
async function searchYouTubeForTopic(lessonId, langCode) {
  if (isTestEnv()) {
    return { video: null, reasonCode: 'test_mode', reason: 'Skipped YouTube search during automated tests.' };
  }

  const apiKey = config.youtubeApiKey;
  if (!apiKey) {
    return { video: null, reasonCode: 'key_missing', reason: 'YOUTUBE_API_KEY is missing in server/.env.' };
  }

  const quota = loadQuotaState();
  if (quota.quotaExceeded || quota.searchesUsed >= MAX_DAILY_SEARCHES) {
    console.warn('[YOUTUBE] YouTube daily limit reached. Videos already found still work. Try again tomorrow.');
    return {
      video: null,
      reasonCode: 'quota_used',
      reason: 'YouTube daily limit reached. Videos already found still work. Try again tomorrow.'
    };
  }

  const attemptKey = `${lessonId}_${langCode}`;
  if (quota.attemptedToday[attemptKey]) {
    return {
      video: null,
      reasonCode: 'attempted_today',
      reason: 'Already searched once today for this lesson and language.'
    };
  }

  reloadSearchTerms();
  const topicConf = LESSON_TOPIC_CONFIGS[lessonId];
  if (!topicConf) {
    return { video: null, reasonCode: 'unknown_lesson', reason: 'Lesson search phrases not configured.' };
  }

  const langName = LANGUAGE_NAMES[langCode] || 'English';
  const phrases = Array.isArray(topicConf.searchPhrases) && topicConf.searchPhrases.length > 0
    ? topicConf.searchPhrases
    : [`${topicConf.topic} tutorial for beginners`];

  let sawAnySearchItems = false;
  let lastRejectReason = 'nothing_suitable_found';

  quota.attemptedToday[attemptKey] = true;
  saveQuotaState(quota);

  for (const rawPhrase of phrases) {
    const qState = loadQuotaState();
    if (qState.quotaExceeded || qState.searchesUsed >= MAX_DAILY_SEARCHES) {
      return {
        video: null,
        reasonCode: 'quota_used',
        reason: 'YouTube daily limit reached. Videos already found still work. Try again tomorrow.'
      };
    }

    const queryText = langCode === 'en' ? rawPhrase : `${rawPhrase} in ${langName}`;
    try {
      qState.searchesUsed += 1;
      saveQuotaState(qState);

      const searchUrl = `https://www.googleapis.com/youtube/v3/search?part=snippet&type=video&videoEmbeddable=true&safeSearch=strict&maxResults=10&relevanceLanguage=${encodeURIComponent(langCode)}&q=${encodeURIComponent(queryText)}&key=${apiKey}`;
      const searchData = await httpsGetJson(searchUrl);

      if (searchData.error) {
        const errReason = searchData.error.errors?.[0]?.reason || '';
        const errMsg = searchData.error.message || 'YouTube API error';
        if (errReason === 'quotaExceeded' || errReason === 'dailyLimitExceeded' || searchData.error.code === 403) {
          qState.quotaExceeded = true;
          qState.lastError = errMsg;
          saveQuotaState(qState);
          console.warn('[YOUTUBE] YouTube daily limit reached. Videos already found still work. Try again tomorrow.');
          return { video: null, reasonCode: 'quota_used', reason: errMsg };
        }
        return { video: null, reasonCode: 'api_error', reason: errMsg };
      }

      if (!searchData.items || searchData.items.length === 0) {
        continue;
      }
      sawAnySearchItems = true;

      const videoIds = searchData.items.map(item => item.id?.videoId).filter(Boolean).join(',');
      if (!videoIds) continue;

      const detailsUrl = `https://www.googleapis.com/youtube/v3/videos?part=contentDetails,status,snippet&id=${videoIds}&key=${apiKey}`;
      const detailsData = await httpsGetJson(detailsUrl);
      if (!detailsData.items || detailsData.items.length === 0) continue;

      const OTHER_LANG_REGEX = /\b(hindi|tamil|telugu|kannada|malayalam|marathi|bengali|gujarati|punjabi|urdu|odia|assamese)\b/i;
      const POSITIVE_HINTS = ['senior', 'seniors', 'beginner', 'beginners', 'basics', 'step by step', 'simple', 'how to', 'tutorial', 'guide'];

      const candidates = [];
      for (const item of detailsData.items) {
        if (reportedVideoIds.has(item.id)) continue;
        const title = item.snippet?.title || '';
        const channelName = item.snippet?.channelTitle || 'Educational Channel';
        const description = item.snippet?.description || '';
        const durSec = parseIsoDuration(item.contentDetails?.duration);
        const isEmbeddable = item.status?.embeddable === true;

        if (!isEmbeddable) {
          lastRejectReason = 'all_rejected_not_embeddable';
          continue;
        }
        if (durSec < 60 || durSec > 1200) {
          lastRejectReason = 'all_rejected_duration';
          continue;
        }
        const validation = validateVideoMetadata({ title, durationSeconds: durSec });
        if (!validation.valid) {
          lastRejectReason = 'all_rejected_keywords';
          continue;
        }

        // Prevent Hindi/regional language channels from polluting English search results
        if (langCode === 'en' && OTHER_LANG_REGEX.test(`${title} ${channelName}`)) {
          lastRejectReason = 'all_rejected_wrong_language';
          continue;
        }

        const fullText = `${title} ${description}`.toLowerCase();
        const reqs = topicConf.requiredKeywords || [];
        if (reqs.length > 0 && !reqs.some(k => fullText.includes(k.toLowerCase()))) {
          lastRejectReason = 'all_rejected_topic_mismatch';
          continue;
        }

        const titleLower = title.toLowerCase();
        let score = 0;
        for (const hint of POSITIVE_HINTS) {
          if (titleLower.includes(hint)) score += 2;
          else if (fullText.includes(hint)) score += 1;
        }
        if (durSec >= 180 && durSec <= 900) score += 2;

        candidates.push({
          id: item.id,
          title,
          channelName,
          durationSeconds: durSec,
          _score: score
        });
      }

      candidates.sort((a, b) => b._score - a._score);

      if (candidates.length > 0) {
        const chosen = await pickBestWithGemini(lessonId, topicConf.topic, langName, candidates);
        if (chosen) {
          const alternatives = candidates
            .filter(c => c.id !== chosen.id)
            .map(({ _score, ...rest }) => rest)
            .slice(0, 4);
          const { _score, ...cleanChosen } = chosen;
          return {
            video: { ...cleanChosen, alternatives },
            reasonCode: 'verified',
            reason: 'Found verified beginner tutorial'
          };
        }
        lastRejectReason = 'rejected_by_gemini_judge';
      }
    } catch (err) {
      console.warn(`[YOUTUBE] API search failed for lesson '${lessonId}' in ${langName}:`, err.message);
      return { video: null, reasonCode: 'network_error', reason: err.message };
    }
  }

  return {
    video: null,
    reasonCode: sawAnySearchItems ? lastRejectReason : 'no_result_found',
    reason: sawAnySearchItems
      ? 'No candidate passed beginner tutorial filters.'
      : `No YouTube tutorials found in ${langName}.`
  };
}

/**
 * Retrieves the best video for a lesson and language:
 * 1. Curated hand-picked video (always wins)
 * 2. Permanently cached verified video on disk (with weekly embed re-check)
 * 3. Live search across fallback chain [userLang, 'hi', 'en'] (with daily quota limit)
 * 4. Slideshow fallback (cached at most 1 hour, never overwriting a valid cached video)
 */
async function getVideoForLesson(lessonId, userLangCode = 'en') {
  const normLang = (userLangCode || 'en').toLowerCase();
  const fallbackCodes = [normLang];
  if (normLang !== 'hi') fallbackCodes.push('hi');
  if (normLang !== 'en') fallbackCodes.push('en');

  // 1. Hand-picked curated video ALWAYS wins
  const curatedHit = findCuratedVideo(lessonId, fallbackCodes);
  if (curatedHit) {
    return formatVerifiedResult(curatedHit.entry, curatedHit.langCode, normLang, true);
  }

  const now = Date.now();

  // 2. Check permanently saved verified videos across fallback chain before searching
  for (const langCode of fallbackCodes) {
    const key = `${lessonId}_${langCode}`;
    const entry = videoCache[key];
    const cachedLang = entry?.result?.videoLanguageCode || langCode;
    if (entry?.result?.hasVerifiedVideo && cachedLang === langCode && !reportedVideoIds.has(entry.result.youtubeVideoId)) {
      // Weekly embeddability re-check (only when >7 days old and not during tests)
      const lastChecked = entry.lastCheckedAt || entry.timestamp || 0;
      if (!isTestEnv() && (now - lastChecked > RECHECK_EMBED_MS)) {
        const embedCheck = await checkVideoEmbeddable(entry.result.youtubeVideoId);
        if (embedCheck.ok) {
          entry.lastCheckedAt = now;
          saveCache();
        } else if (embedCheck.reason && !/quota|network/i.test(embedCheck.reason)) {
          // Video became unembeddable/deleted -> promote alternative if available
          const alts = (entry.result.alternatives || []).filter(a => !reportedVideoIds.has(a.id));
          if (alts.length > 0) {
            const next = alts[0];
            entry.result = formatVerifiedResult({ ...next, alternatives: alts.slice(1) }, langCode, langCode, false);
            entry.lastCheckedAt = now;
            saveCache();
          }
        }
      }
      return formatVerifiedResult(entry.result, langCode, normLang, false);
    }
  }

  // 3. Check short-lived "none" cache for this exact user language (max 1 hour)
  const userKey = `${lessonId}_${normLang}`;
  const cachedNone = videoCache[userKey];
  if (cachedNone && !cachedNone.result?.hasVerifiedVideo && (now - (cachedNone.timestamp || 0) < NONE_CACHE_TTL_MS)) {
    return cachedNone.result;
  }

  // 4. Search YouTube across fallback chain (skipped automatically during tests)
  let lastFailure = { reasonCode: 'no_result_found', reason: 'A video for this lesson is coming soon.' };
  for (const langCode of fallbackCodes) {
    // Only search languages likely to have YouTube tutorials, plus always allow user's own language if in BATCH_LANGUAGE_ORDER
    if (langCode !== 'en' && langCode !== 'hi' && !BATCH_LANGUAGE_ORDER.includes(langCode)) {
      continue;
    }
    const searchRes = await searchYouTubeForTopic(lessonId, langCode);
    if (searchRes.video) {
      const langKey = `${lessonId}_${langCode}`;
      const storedObj = formatVerifiedResult(searchRes.video, langCode, langCode, false);
      videoCache[langKey] = {
        timestamp: now,
        lastCheckedAt: now,
        result: storedObj
      };
      saveCache();
      return formatVerifiedResult(storedObj, langCode, normLang, false);
    }
    lastFailure = searchRes;
  }

  // 5. Fallback slideshow (never overwrite an existing verified cache entry; never persist during tests)
  const fallbackResult = {
    hasVerifiedVideo: false,
    source: 'slideshow_fallback',
    reasonKey: lastFailure.reasonCode === 'quota_used' ? 'videoQuotaFallbackReason' : 'videoSlideshowFallbackReason',
    reasonCode: lastFailure.reasonCode,
    reason: lastFailure.reason || 'A video for this lesson is coming soon.',
    status: 'fallback_active'
  };

  if (!isTestEnv() && !(videoCache[userKey]?.result?.hasVerifiedVideo)) {
    videoCache[userKey] = { timestamp: now, result: fallbackResult };
    saveCache();
  }

  return fallbackResult;
}

/**
 * Reports a bad video, hides it permanently, and promotes the next best alternative if available
 */
function reportBadVideo(lessonId, youtubeVideoId) {
  if (!youtubeVideoId) return;
  reportedVideoIds.add(youtubeVideoId);
  saveReported();

  let changed = false;
  for (const [key, entry] of Object.entries(videoCache)) {
    if (!key.startsWith(`${lessonId}_`)) continue;
    if (entry?.result?.youtubeVideoId === youtubeVideoId) {
      const alts = (entry.result.alternatives || []).filter(a => !reportedVideoIds.has(a.id));
      if (alts.length > 0) {
        const langCode = entry.result.videoLanguageCode || key.split('_').pop() || 'en';
        const next = alts[0];
        entry.result = formatVerifiedResult({ ...next, alternatives: alts.slice(1) }, langCode, langCode, false);
        entry.lastCheckedAt = Date.now();
      } else {
        delete videoCache[key];
      }
      changed = true;
    }
  }
  if (changed) saveCache();
}

/**
 * Adds a hand-picked YouTube URL/ID to curatedVideos.json after verifying embeddability
 */
async function addCuratedVideo(lessonId, languageCode = 'en', youtubeUrlOrId) {
  const videoId = extractYouTubeId(youtubeUrlOrId);
  if (!videoId) {
    return { success: false, error: 'Invalid YouTube link or video ID.' };
  }

  const embedCheck = await checkVideoEmbeddable(videoId);
  if (!embedCheck.ok) {
    return { success: false, error: embedCheck.reason || 'Video is not embeddable.' };
  }

  const normLang = (languageCode || 'en').toLowerCase();
  const curated = readJsonSafe(CURATED_FILE, []);
  const filtered = Array.isArray(curated)
    ? curated.filter(c => !(c.lessonId === lessonId && (c.languageCode || 'en').toLowerCase() === normLang))
    : [];

  const newEntry = {
    lessonId,
    languageCode: normLang,
    source: 'youtube',
    youtubeVideoId: videoId,
    title: embedCheck.title,
    channelName: embedCheck.channelName,
    durationSeconds: embedCheck.durationSeconds,
    status: 'curated_verified',
    addedAt: new Date().toISOString()
  };

  filtered.push(newEntry);
  writeJsonSafe(CURATED_FILE, filtered);
  reportedVideoIds.delete(videoId);
  saveReported();

  const cacheKey = `${lessonId}_${normLang}`;
  videoCache[cacheKey] = {
    timestamp: Date.now(),
    lastCheckedAt: Date.now(),
    result: formatVerifiedResult(newEntry, normLang, normLang, true)
  };
  saveCache();
  buildCoverageReport(normLang);

  return { success: true, entry: newEntry };
}

/**
 * Builds and persists the full coverage report across all lessons
 */
function buildCoverageReport(preferredLang = 'en') {
  const lessons = readJsonSafe(SEED_LESSONS_FILE, []);
  const curated = readJsonSafe(CURATED_FILE, []);
  const quota = getQuotaStatus();
  const normLang = (preferredLang || 'en').toLowerCase();

  const rows = lessons.map(lesson => {
    const fallbackChain = [normLang];
    if (normLang !== 'hi') fallbackChain.push('hi');
    if (normLang !== 'en') fallbackChain.push('en');

    // Also inspect all cached languages for this lesson
    const allLangsForLesson = Object.entries(videoCache)
      .filter(([k, v]) => k.startsWith(`${lesson.id}_`) && v?.result?.hasVerifiedVideo && !reportedVideoIds.has(v.result.youtubeVideoId))
      .map(([k, v]) => ({
        languageCode: v.result.videoLanguageCode || k.split('_').pop(),
        languageName: v.result.videoLanguage || LANGUAGE_NAMES[k.split('_').pop()] || 'English',
        title: v.result.title,
        channelName: v.result.channelName,
        youtubeVideoId: v.result.youtubeVideoId,
        source: v.result.source
      }));
    const availableLangCodes = [...new Set(allLangsForLesson.map(a => a.languageCode))];

    // Check curated first
    const curatedMatch = findCuratedVideo(lesson.id, fallbackChain);
    if (curatedMatch) {
      return {
        lessonId: lesson.id,
        lessonTitle: lesson.title,
        category: lesson.category,
        hasVideo: true,
        videoLanguageCode: curatedMatch.langCode,
        videoLanguage: LANGUAGE_NAMES[curatedMatch.langCode] || 'English',
        title: curatedMatch.entry.title,
        channelName: curatedMatch.entry.channelName,
        youtubeVideoId: curatedMatch.entry.youtubeVideoId,
        source: 'curated',
        reason: 'Hand-picked curated video',
        availableLanguages: [...new Set([curatedMatch.langCode, ...availableLangCodes])]
      };
    }

    // Check fallback chain in cache
    for (const lc of fallbackChain) {
      const c = videoCache[`${lesson.id}_${lc}`];
      const cachedLang = c?.result?.videoLanguageCode || lc;
      if (c?.result?.hasVerifiedVideo && cachedLang === lc && !reportedVideoIds.has(c.result.youtubeVideoId)) {
        return {
          lessonId: lesson.id,
          lessonTitle: lesson.title,
          category: lesson.category,
          hasVideo: true,
          videoLanguageCode: lc,
          videoLanguage: LANGUAGE_NAMES[lc] || 'English',
          title: c.result.title,
          channelName: c.result.channelName,
          youtubeVideoId: c.result.youtubeVideoId,
          source: 'youtube',
          reason: lc === normLang ? 'Verified YouTube tutorial' : `Fallback video (${LANGUAGE_NAMES[lc]})`,
          availableLanguages: availableLangCodes
        };
      }
    }

    // Any language cached?
    if (allLangsForLesson.length > 0) {
      const any = allLangsForLesson[0];
      return {
        lessonId: lesson.id,
        lessonTitle: lesson.title,
        category: lesson.category,
        hasVideo: true,
        videoLanguageCode: any.languageCode,
        videoLanguage: any.languageName,
        title: any.title,
        channelName: any.channelName,
        youtubeVideoId: any.youtubeVideoId,
        source: any.source,
        reason: `Available in ${any.languageName}`,
        availableLanguages: availableLangCodes
      };
    }

    const noneEntry = videoCache[`${lesson.id}_${normLang}`] || videoCache[`${lesson.id}_en`];
    let reason = 'No video yet (not searched)';
    if (!config.youtubeApiKey) {
      reason = 'YOUTUBE_API_KEY missing in server/.env';
    } else if (quota.quotaExceeded) {
      reason = 'YouTube daily limit reached (quota used)';
    } else if (noneEntry?.result?.reason) {
      reason = noneEntry.result.reason;
    }

    return {
      lessonId: lesson.id,
      lessonTitle: lesson.title,
      category: lesson.category,
      hasVideo: false,
      videoLanguageCode: null,
      videoLanguage: null,
      title: null,
      channelName: null,
      youtubeVideoId: null,
      source: 'slideshow_fallback',
      reason,
      availableLanguages: []
    };
  });

  const withVideo = rows.filter(r => r.hasVideo).length;
  const report = {
    generatedAt: new Date().toISOString(),
    totalLessons: rows.length,
    lessonsWithVideo: withVideo,
    summaryText: `${withVideo} of ${rows.length} lessons have a video`,
    quota,
    lessons: rows
  };

  writeJsonSafe(COVERAGE_REPORT_FILE, report);
  return report;
}

/**
 * Quota-smart batch runner: English first, then Hindi, Kannada, Telugu, Tamil, Malayalam, etc.
 */
async function runQuotaSmartBatch(langs = BATCH_LANGUAGE_ORDER) {
  if (isTestEnv() || !config.youtubeApiKey) return null;
  const lessons = readJsonSafe(SEED_LESSONS_FILE, []);
  let searchesPerformed = 0;

  for (const langCode of langs) {
    for (const lesson of lessons) {
      const q = getQuotaStatus();
      if (q.quotaExceeded) {
        buildCoverageReport('en');
        return { stoppedForQuota: true, searchesPerformed, quota: q };
      }

      const key = `${lesson.id}_${langCode}`;
      const existing = videoCache[key];
      if (existing?.result?.hasVerifiedVideo && !reportedVideoIds.has(existing.result.youtubeVideoId)) {
        continue; // Already have a permanent verified video
      }

      const res = await searchYouTubeForTopic(lesson.id, langCode);
      searchesPerformed++;
      if (res.video) {
        videoCache[key] = {
          timestamp: Date.now(),
          lastCheckedAt: Date.now(),
          result: formatVerifiedResult(res.video, langCode, langCode, false)
        };
        saveCache();
      }
    }
  }

  const report = buildCoverageReport('en');
  return { stoppedForQuota: false, searchesPerformed, quota: getQuotaStatus(), report };
}

// Schedule automatic background batch check (at server boot + every 4 hours, never during tests)
let batchTimer = null;
function startVideoBatchScheduler() {
  if (isTestEnv() || batchTimer) return;
  setTimeout(() => {
    runQuotaSmartBatch(['en', 'hi']).catch(() => {});
  }, 5000);
  batchTimer = setInterval(() => {
    runQuotaSmartBatch(BATCH_LANGUAGE_ORDER).catch(() => {});
  }, 4 * 60 * 60 * 1000);
  if (batchTimer.unref) batchTimer.unref();
}

module.exports = {
  getVideoForLesson,
  reportBadVideo,
  addCuratedVideo,
  buildCoverageReport,
  getQuotaStatus,
  runQuotaSmartBatch,
  startVideoBatchScheduler,
  validateVideoMetadata,
  parseIsoDuration,
  DISALLOWED_KEYWORDS,
  LESSON_TOPIC_CONFIGS,
  LANGUAGE_NAMES
};
