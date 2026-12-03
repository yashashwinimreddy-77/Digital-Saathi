/**
 * Central API Client for Digital Saathi
 * Uses Vite proxy (/api) so frontend never hardcodes localhost:5000.
 * Completely handles server disconnects gracefully.
 */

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

export async function fetchLessons({ category, level } = {}) {
  try {
    const params = new URLSearchParams();
    if (category) params.append('category', category);
    if (level) params.append('level', level);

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

export async function reportVideoIssue(lessonId, videoId, reason) {
  try {
    const res = await fetch(`/api/lessons/${lessonId}/report-video`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ videoId, reason })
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

export async function checkSuspiciousMessage(messageText) {
  try {
    const res = await fetch('/api/quiz/check-message', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messageText })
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
      if (res.status === 429) {
        return {
          success: false, matched: false, isError: true,
          title: errData?.title || 'Please take a short break',
          message: errData?.message || 'You have asked many questions very quickly.',
          steps: errData?.steps || ['1. Please wait a minute and relax.', '2. You can ask more questions soon.'],
          speech: errData?.speech || 'You have asked several questions quickly. Please wait a minute and try again.'
        };
      }
      throw new Error(errData?.message || `HTTP ${res.status}`);
    }
    return await res.json();
  } catch (err) {
    return {
      success: false, matched: false, isError: true, mode: 'offline_emergency',
      title: 'Voice Assistant Resting',
      message: 'Could not reach the Digital Saathi server right now.',
      steps: ['1. Check if the app server is running or try again in a moment.', '2. Never share your PIN or OTP with anyone.'],
      speech: 'The voice service is currently unavailable. Please remember to never share your PIN or OTP with anyone.'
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
          onDone({
            success: false, isError: true, isRateLimit: true,
            fullText: errData?.message || 'Too many questions. Please wait a moment.',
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
    return {
      success: false,
      errorCode: 'NO_INTERNET',
      message: 'No internet connection. Please check your Wi-Fi or mobile data and try again.'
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
      if (res.status === 429) {
        return {
          success: false,
          errorCode: 'RATE_LIMIT',
          message: data?.message || 'You have asked many questions quickly. Please wait a minute and try again.'
        };
      }
      return {
        success: false,
        errorCode: data?.errorCode || 'SERVER_ERROR',
        message: data?.message || 'The server could not process your voice right now. Please try again.'
      };
    }
    return data;
  } catch {
    return {
      success: false,
      errorCode: 'NETWORK_ERROR',
      message: 'Could not reach the Digital Saathi server. Please check your internet connection.'
    };
  }
}
