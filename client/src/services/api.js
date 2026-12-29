/**
 * Central API Client for Digital Saathi
 * Uses Vite proxy (/api) so frontend never hardcodes localhost:5000.
 * Completely handles server disconnects gracefully.
 */

import { translate, DEFAULT_LANGUAGE } from '../i18n';

function activeLang() {
  try {
    return (typeof localStorage !== 'undefined' && localStorage.getItem('digital_saathi_lang')) || DEFAULT_LANGUAGE;
  } catch {
    return DEFAULT_LANGUAGE;
  }
}

export async function checkServerHealth() {
  try {
    const res = await fetch('/api/health');
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    return { isOnline: true, data };
  } catch (err) {
    return { isOnline: false, error: err.message };
  }
}

export async function fetchLessons({ category, level, lang = 'en' } = {}) {
  try {
    const params = new URLSearchParams();
    if (category) params.append('category', category);
    if (level) params.append('level', level);
    if (lang) params.append('lang', lang);

    const res = await fetch(`/api/lessons?${params.toString()}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    return { success: true, lessons: data.lessons };
  } catch (err) {
    console.warn('API error fetching lessons, using offline fallback:', err);
    return { success: false, error: err.message, lessons: [] };
  }
}

export async function fetchLessonById(id, lang = 'en') {
  try {
    const res = await fetch(`/api/lessons/${id}?lang=${lang}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    return { success: true, lesson: data.lesson };
  } catch (err) {
    console.warn('API error fetching lesson detail:', err);
    return { success: false, error: err.message, lesson: null };
  }
}

export async function reportVideoIssue(lessonId, videoId, reason = 'Not relevant', lang = 'en') {
  try {
    const res = await fetch(`/api/lessons/${lessonId}/report-video`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ videoId, reason, lang })
    });
    return await res.json();
  } catch (err) {
    return { success: false, error: err.message };
  }
}

export async function fetchVideoCoverage(lang = 'en') {
  try {
    const res = await fetch(`/api/lessons/coverage?lang=${encodeURIComponent(lang)}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch (err) {
    return { success: false, error: err.message, lessons: [] };
  }
}

export async function saveCuratedVideoApi({ lessonId, languageCode = 'en', youtubeUrl }) {
  try {
    const res = await fetch('/api/lessons/curated', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ lessonId, languageCode, youtubeUrl })
    });
    return await res.json();
  } catch (err) {
    return { success: false, error: err.message };
  }
}

export async function triggerVideoBatchApi(langs = ['en']) {
  try {
    const res = await fetch('/api/lessons/batch-search', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ langs })
    });
    return await res.json();
  } catch (err) {
    return { success: false, error: err.message };
  }
}

export async function fetchDictionaryTerms({ query, category, lang = 'en' } = {}) {
  try {
    const params = new URLSearchParams();
    if (query) params.append('query', query);
    if (category) params.append('category', category);
    if (lang) params.append('lang', lang);

    const res = await fetch(`/api/dictionary?${params.toString()}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    return { success: true, terms: data.terms, totalCount: data.totalCount };
  } catch (err) {
    console.warn('API error fetching dictionary:', err);
    return { success: false, error: err.message, terms: [] };
  }
}

export async function searchDictionaryApi({ query, category = 'all', lang = 'en' } = {}) {
  try {
    const res = await fetch('/api/dictionary/search', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query, category, lang })
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch (err) {
    console.warn('API error searching dictionary:', err);
    return { success: false, matched: false, geminiUnavailable: true, error: err.message, results: [], didYouMean: [] };
  }
}

export async function fetchDailyDictionaryApi({ seenIds = [], existingTodayIds = [], yesterdayIds = [], learnedIds = [], lang = 'en', count = 8 } = {}) {
  try {
    const res = await fetch('/api/dictionary/daily', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ seenIds, existingTodayIds, yesterdayIds, learnedIds, lang, count })
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch (err) {
    console.warn('API error fetching daily dictionary:', err);
    return { success: false, error: err.message, todayWords: [] };
  }
}

export async function localizeDictionaryApi({ termIds = [], category = 'all', lang = 'en' } = {}) {
  try {
    const res = await fetch('/api/dictionary/localize', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ termIds, category, lang })
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch (err) {
    console.warn('API error localizing dictionary:', err);
    return { success: false, error: err.message, terms: [] };
  }
}

export async function fetchQuizQuestions(category = 'all', lang = 'en') {
  try {
    const params = new URLSearchParams();
    if (category && category !== 'all') params.append('category', category);
    if (lang) params.append('lang', lang);
    const res = await fetch(`/api/quiz?${params.toString()}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch (err) {
    console.warn('API error fetching quiz:', err);
    return { success: false, questions: [], error: err.message };
  }
}

export async function buildQuizRoundApi({ answeredIds = [], wrongIds = [], previousRoundIds = [], previousAnsweredIds = [], lang = 'en' } = {}) {
  try {
    const res = await fetch('/api/quiz/round', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ answeredIds, wrongIds, previousRoundIds, previousAnsweredIds, lang })
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch (err) {
    console.warn('API error building quiz round:', err);
    return { success: false, error: err.message };
  }
}

export async function localizeQuizQuestionsApi(questionIds = [], lang = 'en') {
  try {
    const res = await fetch('/api/quiz/localize', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ questionIds, lang })
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch (err) {
    console.warn('API error localizing quiz questions:', err);
    return { success: false, error: err.message };
  }
}

export async function checkQuizAnswer(questionId, answer, lang = 'en') {
  try {
    const res = await fetch('/api/quiz/check', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ questionId, answer, lang })
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch (err) {
    return { success: false, error: err.message };
  }
}

export async function checkSuspiciousMessage(messageText, lang = 'en') {
  try {
    const res = await fetch('/api/quiz/check-message', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messageText, lang })
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch (err) {
    return { success: false, error: err.message };
  }
}

export async function queryVoiceAssistant(query, languageCode = 'en', history = []) {
  try {
    const res = await fetch('/api/voice', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query, languageCode, history })
    });
    if (!res.ok) {
      let errData = null;
      try { errData = await res.json(); } catch {}
      const l = languageCode || activeLang();
      if (res.status === 429) {
        return {
          success: false, matched: false, isError: true,
          title: errData?.title || translate('apiRateLimitTitle', l),
          message: errData?.message || translate('apiRateLimitMsg', l),
          steps: errData?.steps || [translate('apiRateLimitStep1', l), translate('apiRateLimitStep2', l)],
          speech: errData?.speech || translate('apiRateLimitSpeech', l)
        };
      }
      throw new Error(errData?.message || `HTTP ${res.status}`);
    }
    return await res.json();
  } catch (err) {
    const l = languageCode || activeLang();
    return {
      success: false, matched: false, isError: true, mode: 'offline_emergency',
      title: translate('apiVoiceRestingTitle', l),
      message: translate('apiServerUnreachable', l),
      steps: [translate('apiOfflineStep1', l), translate('apiOfflineStep2', l)],
      speech: translate('apiOfflineSpeech', l)
    };
  }
}

/**
 * Streaming chat via Server-Sent Events.
 * onChunk(text) is called for each partial chunk.
 * onDone(meta) is called when stream ends with { mode, fullText, notice, safetyWarning, … }
 * onError(err) is called on failure.
 * Returns an AbortController so callers can cancel mid-stream.
 */
export function streamChat({ message, languageCode = 'en', history = [], onChunk, onDone, onError }) {
  const controller = new AbortController();

  (async () => {
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message, languageCode, history }),
        signal: controller.signal
      });

      if (!res.ok) {
        let errData = null;
        try { errData = await res.json(); } catch {}
        if (res.status === 429) {
          const l = languageCode || activeLang();
          onDone({
            success: false, isError: true, isRateLimit: true,
            fullText: errData?.message || translate('apiTooManyQuestions', l),
            notice: null, mode: 'rate_limited'
          });
          return;
        }
        throw new Error(errData?.message || `HTTP ${res.status}`);
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder('utf-8');
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop(); // last incomplete line

        for (const line of lines) {
          if (!line.startsWith('data: ')) continue;
          const jsonStr = line.slice(6).trim();
          if (!jsonStr) continue;
          try {
            const evt = JSON.parse(jsonStr);
            if (evt.type === 'chunk' && evt.text) {
              onChunk(evt.text);
            } else if (evt.type === 'done') {
              onDone(evt);
            } else if (evt.type === 'safety') {
              onChunk(''); // trigger safety signal separately via meta
            }
          } catch { /* skip bad lines */ }
        }
      }
    } catch (err) {
      if (err.name === 'AbortError') return;
      onError(err);
    }
  })();

  return controller;
}

export async function sendVoiceAudio({ audioBase64, mimeType, history = [] }) {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    const l = activeLang();
    return {
      success: false,
      errorCode: 'NO_INTERNET',
      message: translate('voiceNoInternet', l)
    };
  }
  try {
    const res = await fetch('/api/voice/audio', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ audioBase64, mimeType, history })
    });
    const data = await res.json().catch(() => null);
    if (!res.ok) {
      const l = activeLang();
      if (res.status === 429) {
        return {
          success: false,
          errorCode: 'RATE_LIMIT',
          message: data?.message || translate('apiAudioRateLimit', l)
        };
      }
      return {
        success: false,
        errorCode: data?.errorCode || 'SERVER_ERROR',
        message: data?.message || translate('apiAudioServerError', l)
      };
    }
    return data;
  } catch {
    const l = activeLang();
    return {
      success: false,
      errorCode: 'NETWORK_ERROR',
      message: translate('apiNetworkError', l)
    };
  }
}
