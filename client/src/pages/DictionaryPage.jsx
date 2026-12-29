import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useAccessibility } from '../context/AccessibilityContext';
import { useAuth } from '../context/AuthContext';
import ReadAloudPlayer from '../components/common/ReadAloudPlayer';
import {
  searchDictionaryApi,
  localizeDictionaryApi,
  sendVoiceAudio
} from '../services/api';
import { ttsService } from '../services/ttsService';
import {
  getDictionaryUserKey,
  syncDailyDictionaryState,
  toggleLearnedWordInStorage,
  resetWordHistoryInStorage
} from '../services/dictionaryStorage';
import {
  ArrowLeft,
  Search,
  Mic,
  MicOff,
  Volume2,
  RotateCcw,
  Bookmark,
  BookmarkCheck,
  Sparkles,
  BookOpen,
  ShieldAlert,
  Clock,
  Layers,
  Trash2,
  MessageSquare,
  HelpCircle,
  X
} from 'lucide-react';

const CATEGORIES = [
  { id: 'all', key: 'dictCatAll' },
  { id: 'security', key: 'dictCatSecurity' },
  { id: 'banking', key: 'dictCatBanking' },
  { id: 'internet', key: 'dictCatInternet' },
  { id: 'basics', key: 'dictCatBasics' },
  { id: 'apps', key: 'dictCatApps' }
];

const SPEECH_LANG_MAP = {
  en: 'en-IN', hi: 'hi-IN', te: 'te-IN', kn: 'kn-IN', ta: 'ta-IN', ml: 'ml-IN',
  mr: 'mr-IN', bn: 'bn-IN', gu: 'gu-IN', pa: 'pa-IN', or: 'or-IN', as: 'as-IN',
  ur: 'ur-IN', sa: 'sa-IN', ks: 'ks-IN', sd: 'sd-IN', ne: 'ne-NP', kok: 'kok-IN',
  mai: 'mai-IN', mni: 'mni-IN', brx: 'brx-IN', doi: 'doi-IN', sat: 'sat-IN'
};

function interpolate(str, vars = {}) {
  let out = String(str || '');
  for (const [k, v] of Object.entries(vars)) {
    out = out.replace(new RegExp(`\\{${k}\\}`, 'g'), String(v ?? ''));
  }
  return out;
}

export default function DictionaryPage({ navigateTo }) {
  const { t, currentLanguage, languages } = useLanguage();
  const { voiceSpeed } = useAccessibility();
  const { user } = useAuth();
  const userKey = getDictionaryUserKey(user);

  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [activeView, setActiveView] = useState('today'); // 'today' | 'yesterday' | 'learned' | 'all' | 'search'

  // Daily + bank data
  const [loadingDaily, setLoadingDaily] = useState(true);
  const [todayWords, setTodayWords] = useState([]);
  const [yesterdayWords, setYesterdayWords] = useState([]);
  const [learnedWords, setLearnedWords] = useState([]);
  const [learnedIds, setLearnedIds] = useState([]);
  const [allTerms, setAllTerms] = useState([]);
  const [wordOfTheDay, setWordOfTheDay] = useState(null);
  const [totalBankCount, setTotalBankCount] = useState(0);
  const [seenCount, setSeenCount] = useState(0);
  const [unseenRemaining, setUnseenRemaining] = useState(0);
  const [generatedByGemini, setGeneratedByGemini] = useState(false);
  const [fallbackUsed, setFallbackUsed] = useState(false);
  const [visibleBankLimit, setVisibleBankLimit] = useState(24);
  const [isTranslatingBank, setIsTranslatingBank] = useState(false);

  // Search state
  const [isSearching, setIsSearching] = useState(false);
  const [searchResults, setSearchResults] = useState([]);
  const [searchSource, setSearchSource] = useState('');
  const [didYouMean, setDidYouMean] = useState([]);
  const [geminiUnavailable, setGeminiUnavailable] = useState(false);
  const [lastSearchedQuery, setLastSearchedQuery] = useState('');

  // Spoken search & TTS repeat state
  const [isListening, setIsListening] = useState(false);
  const [micNotice, setMicNotice] = useState('');
  const [lastSpokenText, setLastSpokenText] = useState('');
  const [showResetModal, setShowResetModal] = useState(false);

  const mediaRecorderRef = useRef(null);
  const mediaStreamRef = useRef(null);
  const recognitionRef = useRef(null);

  const currentLangLabel = useMemo(() => {
    const found = Array.isArray(languages) ? languages.find(l => l.code === currentLanguage) : null;
    return found ? (found.nativeName || found.name) : currentLanguage;
  }, [languages, currentLanguage]);

  const catLabel = useCallback((catId) => {
    const found = CATEGORIES.find(c => c.id === catId);
    return found ? t(found.key) : catId;
  }, [t]);

  const loadDailyAndBank = useCallback(async () => {
    setLoadingDaily(true);
    try {
      const data = await syncDailyDictionaryState(userKey, currentLanguage);
      if (data.success) {
        setTodayWords(data.todayWords || []);
        setYesterdayWords(data.yesterdayWords || []);
        setLearnedWords(data.learnedWords || []);
        setLearnedIds(data.record?.learnedIds || []);
        setAllTerms(data.allTerms || []);
        setWordOfTheDay(data.wordOfTheDay || null);
        setTotalBankCount(data.totalBankCount || 0);
        setSeenCount((data.record?.seenIds || []).length);
        setUnseenRemaining(data.unseenRemaining ?? 0);
        setGeneratedByGemini(Boolean(data.generatedByGemini));
        setFallbackUsed(Boolean(data.fallbackUsed));
      }
    } finally {
      setLoadingDaily(false);
    }
  }, [userKey, currentLanguage]);

  useEffect(() => {
    loadDailyAndBank();
  }, [loadDailyAndBank]);

  // Re-run active search cleanly in new language if language changes while viewing a search answer
  useEffect(() => {
    if (activeView === 'search' && lastSearchedQuery.trim()) {
      performSearch(lastSearchedQuery, selectedCategory);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentLanguage]);

  // Localize visible slice when browsing "All Words" in non-static Indian languages (Marathi, Bengali, etc.)
  useEffect(() => {
    const staticLangs = new Set(['en', 'hi', 'te', 'kn', 'ta', 'ml']);
    if (activeView !== 'all' || staticLangs.has(currentLanguage) || allTerms.length === 0) return;

    const slice = (selectedCategory === 'all'
      ? allTerms
      : allTerms.filter(item => item.category === selectedCategory)
    ).slice(0, visibleBankLimit);

    const sliceIds = slice.map(item => item.id);
    if (sliceIds.length === 0) return;

    let cancelled = false;
    setIsTranslatingBank(true);
    localizeDictionaryApi({ termIds: sliceIds, lang: currentLanguage })
      .then((res) => {
        if (cancelled || !res.success || !Array.isArray(res.terms)) return;
        const mapById = new Map(res.terms.map(item => [item.id, item]));
        setAllTerms(prev => prev.map(item => mapById.get(item.id) || item));
      })
      .finally(() => {
        if (!cancelled) setIsTranslatingBank(false);
      });

    return () => { cancelled = true; };
  }, [activeView, currentLanguage, selectedCategory, visibleBankLimit]);

  useEffect(() => {
    return () => {
      if (recognitionRef.current) try { recognitionRef.current.abort(); } catch {}
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        try { mediaRecorderRef.current.stop(); } catch {}
      }
      if (mediaStreamRef.current) {
        mediaStreamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const performSearch = async (rawText, categoryOverride = selectedCategory) => {
    const trimmed = String(rawText || '').trim();
    if (!trimmed) {
      setActiveView('today');
      setSearchResults([]);
      setDidYouMean([]);
      setGeminiUnavailable(false);
      setLastSearchedQuery('');
      return;
    }

    setLastSearchedQuery(trimmed);
    setActiveView('search');
    setIsSearching(true);
    setGeminiUnavailable(false);
    setDidYouMean([]);

    const res = await searchDictionaryApi({
      query: trimmed,
      category: categoryOverride,
      lang: currentLanguage
    });

    setIsSearching(false);

    if (res && res.matched && Array.isArray(res.results) && res.results.length > 0) {
      setSearchResults(res.results);
      setSearchSource(res.source || 'bank');
      setDidYouMean(res.didYouMean || []);
      setGeminiUnavailable(false);

      // Keep local bank list updated if Gemini taught & cached a new word
      if (res.source === 'gemini') {
        setAllTerms(prev => {
          const existingIds = new Set(prev.map(x => x.id));
          const added = res.results.filter(x => !existingIds.has(x.id));
          if (added.length === 0) return prev;
          setTotalBankCount(c => c + added.length);
          return [...prev, ...added];
        });
      }
    } else {
      setSearchResults([]);
      setSearchSource('unavailable');
      setDidYouMean(res?.didYouMean || []);
      setGeminiUnavailable(true);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    performSearch(query);
  };

  const handleClearSearch = () => {
    setQuery('');
    setLastSearchedQuery('');
    setSearchResults([]);
    setDidYouMean([]);
    setGeminiUnavailable(false);
    setActiveView('today');
  };

  const handleToggleLearned = (term) => {
    const { learnedIds: updatedIds, added } = toggleLearnedWordInStorage(userKey, term.id);
    setLearnedIds(updatedIds);
    setLearnedWords(prev => {
      if (added) {
        if (prev.some(w => w.id === term.id)) return prev;
        return [term, ...prev];
      }
      return prev.filter(w => w.id !== term.id);
    });
  };

  const handleConfirmReset = async () => {
    setShowResetModal(false);
    resetWordHistoryInStorage(userKey);
    handleClearSearch();
    await loadDailyAndBank();
  };

  const buildWordSpeech = (item) => {
    if (!item) return '';
    const titlePart = currentLanguage !== 'en' && item.englishTerm && item.englishTerm !== item.title
      ? `${item.title}, ${item.englishTerm}`
      : item.title;
    return [
      titlePart,
      item.simpleMeaning,
      item.example ? `${t('dictExampleLabel')} ${item.example}` : '',
      item.rule ? `${t('dictSafetyTipLabel')} ${item.rule}` : ''
    ].filter(Boolean).join('. ');
  };

  const speakWord = (item) => {
    const speech = buildWordSpeech(item);
    if (!speech) return;
    setLastSpokenText(speech);
    ttsService.speak(speech, currentLanguage, voiceSpeed);
  };

  const handleRepeatLast = () => {
    const fallbackText = searchResults[0]
      ? buildWordSpeech(searchResults[0])
      : (todayWords[0] ? buildWordSpeech(todayWords[0]) : pageReadAloudText);
    const toSpeak = lastSpokenText || fallbackText;
    if (!toSpeak) return;
    setLastSpokenText(toSpeak);
    ttsService.repeat(toSpeak, currentLanguage, voiceSpeed);
  };

  // Spoken word search: uses Gemini server voice transcription first, falls back to Web Speech API
  const handleStartVoiceSearch = async () => {
    setMicNotice('');

    if (isListening) {
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        try { mediaRecorderRef.current.stop(); } catch {}
      }
      if (recognitionRef.current) {
        try { recognitionRef.current.stop(); } catch {}
      }
      setIsListening(false);
      return;
    }

    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia && typeof MediaRecorder !== 'undefined') {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        mediaStreamRef.current = stream;
        const mimeType = MediaRecorder.isTypeSupported('audio/webm') ? 'audio/webm' : '';
        const recorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
        mediaRecorderRef.current = recorder;
        const chunks = [];

        recorder.ondataavailable = (e) => {
          if (e.data && e.data.size > 0) chunks.push(e.data);
        };

        recorder.onstop = async () => {
          stream.getTracks().forEach(tr => tr.stop());
          setIsListening(false);
          if (chunks.length === 0) return;

          setIsSearching(true);
          try {
            const blob = new Blob(chunks, { type: recorder.mimeType || 'audio/webm' });
            const reader = new FileReader();
            const base64 = await new Promise((resolve) => {
              reader.onloadend = () => resolve(String(reader.result || '').split(',')[1] || '');
              reader.readAsDataURL(blob);
            });

            if (base64) {
              const voiceRes = await sendVoiceAudio({ audioBase64: base64, mimeType: recorder.mimeType || 'audio/webm', history: [] });
              if (voiceRes && voiceRes.transcript) {
                const cleanTranscript = String(voiceRes.transcript).trim().replace(/[.?!।]+$/, '');
                setQuery(cleanTranscript);
                await performSearch(cleanTranscript);
                return;
              }
            }
          } catch {
            setMicNotice(t('dictNotFoundDesc'));
          } finally {
            setIsSearching(false);
          }
        };

        setIsListening(true);
        recorder.start();
        setTimeout(() => {
          if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
            try { mediaRecorderRef.current.stop(); } catch {}
          }
        }, 4500);
        return;
      } catch {
        // Fall through cleanly to SpeechRecognition if MediaRecorder fails
      }
    }

    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRec) {
      try {
        const recognition = new SpeechRec();
        recognitionRef.current = recognition;
        recognition.lang = SPEECH_LANG_MAP[currentLanguage] || 'en-IN';
        recognition.interimResults = false;
        recognition.maxAlternatives = 1;

        recognition.onresult = (event) => {
          const spoken = event?.results?.[0]?.[0]?.transcript || '';
          setIsListening(false);
          if (spoken.trim()) {
            const clean = spoken.trim();
            setQuery(clean);
            performSearch(clean);
          }
        };
        recognition.onerror = () => {
          setIsListening(false);
          setMicNotice(t('dictNotFoundDesc'));
        };
        recognition.onend = () => setIsListening(false);

        setIsListening(true);
        recognition.start();
        return;
      } catch {
        setIsListening(false);
      }
    }

    setMicNotice(t('dictNotFoundDesc'));
  };

  // Compute cards shown in current tab & category
  const activeList = useMemo(() => {
    let base = [];
    if (activeView === 'search') base = searchResults;
    else if (activeView === 'today') base = todayWords;
    else if (activeView === 'yesterday') base = yesterdayWords;
    else if (activeView === 'learned') base = learnedWords;
    else base = allTerms;

    if (activeView !== 'search' && selectedCategory !== 'all') {
      return base.filter(item => item.category === selectedCategory);
    }
    return base;
  }, [activeView, searchResults, todayWords, yesterdayWords, learnedWords, allTerms, selectedCategory]);

  const displayedList = activeView === 'all' ? activeList.slice(0, visibleBankLimit) : activeList;

  const pageReadAloudText = useMemo(() => {
    if (activeView === 'search' && searchResults.length > 0) {
      return searchResults.map(buildWordSpeech).join('. ');
    }
    if (displayedList.length > 0) {
      const intro = `${t('dictTitle')}. ${wordOfTheDay ? `${t('dictWordOfTheDay')}: ${wordOfTheDay.title}. ${wordOfTheDay.simpleMeaning}. ` : ''}`;
      return intro + displayedList.slice(0, 8).map(w => `${w.title}: ${w.simpleMeaning}`).join('. ');
    }
    return `${t('dictTitle')}. ${t('dictSubtitle')}`;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeView, searchResults, displayedList, wordOfTheDay, currentLanguage]);

  const renderWordCard = (item, isHighlight = false) => {
    const isLearned = learnedIds.includes(item.id);
    const showEnglishBeside = item.englishTerm && item.englishTerm.toLowerCase() !== (item.title || '').toLowerCase();

    return (
      <article
        key={isHighlight ? `highlight-${item.id}` : item.id}
        className="card"
        data-testid={isHighlight ? 'word-of-the-day-card' : `dict-card-${item.id}`}
        style={{
          padding: '22px',
          backgroundColor: 'var(--color-surface)',
          border: isHighlight ? '3px solid var(--color-primary)' : '2px solid var(--color-border)',
          borderRadius: '20px',
          display: 'flex',
          flexDirection: 'column',
          gap: '12px'
        }}
      >
        {/* Top Row: Category + AI badge + Pronunciation */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            {isHighlight && (
              <span
                className="badge-primary-hc"
                style={{
                  backgroundColor: 'var(--color-primary)',
                  color: 'var(--color-bg)',
                  padding: '4px 12px',
                  borderRadius: '10px',
                  fontSize: '0.82rem',
                  fontWeight: 900,
                  textTransform: 'uppercase'
                }}
              >
                ⭐ {t('dictWordOfTheDay')}
              </span>
            )}
            <span style={{
              backgroundColor: 'var(--color-primary-light)',
              color: 'var(--color-primary)',
              border: '1px solid var(--color-border)',
              padding: '4px 10px',
              borderRadius: '10px',
              fontSize: '0.82rem',
              fontWeight: 800,
              textTransform: 'uppercase'
            }}>
              {catLabel(item.category)}
            </span>
            {(item.source === 'gemini' || item.source === 'gemini-daily') && (
              <span style={{
                backgroundColor: 'var(--color-success-bg)',
                color: 'var(--color-success)',
                border: '1px solid var(--color-success)',
                padding: '3px 10px',
                borderRadius: '10px',
                fontSize: '0.78rem',
                fontWeight: 800
              }}>
                <Sparkles size={13} style={{ marginRight: 4, verticalAlign: 'middle' }} />
                {t('dictAiLearnedBadge')}
              </span>
            )}
          </div>

          {item.pronunciation && (
            <span style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--color-text-muted)' }}>
              🗣️ {t('dictHowToSay')} <strong>"{item.pronunciation}"</strong>
            </span>
          )}
        </div>

        {/* Title in Native Script + English word beside it */}
        <div>
          <h3 style={{ fontSize: '1.45rem', fontWeight: 900, color: 'var(--color-text)', lineHeight: 1.3 }}>
            {item.title}
            {showEnglishBeside && (
              <span style={{
                display: 'inline-block',
                marginLeft: '10px',
                fontSize: '1rem',
                fontWeight: 700,
                color: 'var(--color-primary)',
                backgroundColor: 'var(--color-primary-light)',
                padding: '2px 10px',
                borderRadius: '8px',
                verticalAlign: 'middle'
              }}>
                {item.englishTerm}
              </span>
            )}
          </h3>
        </div>

        {/* Simple Meaning */}
        <p style={{ fontSize: '1.12rem', fontWeight: 600, color: 'var(--color-text)', lineHeight: 1.55 }}>
          {item.simpleMeaning}
        </p>

        {/* Real-life example */}
        {item.example && (
          <div style={{
            padding: '12px 14px',
            backgroundColor: 'var(--color-primary-light)',
            borderLeft: '4px solid var(--color-primary)',
            borderRadius: '12px',
            fontSize: '1rem',
            lineHeight: 1.5,
            color: 'var(--color-text)'
          }}>
            <strong style={{ color: 'var(--color-primary)' }}>{t('dictExampleLabel')} </strong>
            {item.example}
          </div>
        )}

        {/* Safety / Helpful Tip */}
        {item.rule && (
          <div style={{
            padding: '12px 14px',
            backgroundColor: 'var(--color-danger-bg)',
            borderLeft: '4px solid var(--color-danger)',
            borderRadius: '12px',
            fontSize: '1rem',
            lineHeight: 1.5,
            color: 'var(--color-text)'
          }}>
            <strong style={{ color: 'var(--color-danger)' }}>🛡️ {t('dictSafetyTipLabel')} </strong>
            {item.rule}
          </div>
        )}

        {/* Large Card Controls: Read Aloud, Repeat, Save */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginTop: '4px' }}>
          <button
            type="button"
            onClick={() => speakWord(item)}
            className="btn btn-primary"
            style={{ minHeight: '48px', fontSize: '0.96rem', padding: '10px 18px', gap: '8px' }}
          >
            <Volume2 size={20} />
            <span>{t('dictListenWordBtn')}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              const speech = buildWordSpeech(item);
              setLastSpokenText(speech);
              ttsService.repeat(speech, currentLanguage, voiceSpeed);
            }}
            className="btn btn-secondary"
            style={{ minHeight: '48px', fontSize: '0.96rem', padding: '10px 16px', gap: '6px' }}
          >
            <RotateCcw size={18} />
            <span>{t('dictRepeatWordBtn')}</span>
          </button>

          <button
            type="button"
            onClick={() => handleToggleLearned(item)}
            className="btn btn-secondary"
            style={{
              minHeight: '48px',
              fontSize: '0.96rem',
              padding: '10px 16px',
              gap: '6px',
              backgroundColor: isLearned ? 'var(--color-success-bg)' : undefined,
              borderColor: isLearned ? 'var(--color-success)' : undefined,
              color: isLearned ? 'var(--color-success)' : undefined
            }}
          >
            {isLearned ? <BookmarkCheck size={20} /> : <Bookmark size={20} />}
            <span>{isLearned ? t('dictSavedLearnedBtn') : t('dictSaveLearnedBtn')}</span>
          </button>
        </div>
      </article>
    );
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', paddingBottom: '48px' }}>
      {/* Top Accessible Navigation & Voice Bar */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
          {navigateTo && (
            <button
              type="button"
              onClick={() => navigateTo('home')}
              className="btn btn-secondary"
              style={{ minHeight: '52px', padding: '10px 18px', fontSize: '1rem', fontWeight: 800, gap: '8px' }}
            >
              <ArrowLeft size={22} />
              <span>{t('dictBackHome')}</span>
            </button>
          )}
          <span style={{
            padding: '8px 14px',
            borderRadius: '12px',
            backgroundColor: 'var(--color-primary-light)',
            border: '2px solid var(--color-border)',
            color: 'var(--color-primary)',
            fontWeight: 800,
            fontSize: '0.95rem'
          }}>
            🌐 {currentLangLabel}
          </span>
        </div>

        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
          <button
            type="button"
            onClick={handleRepeatLast}
            className="btn btn-secondary"
            style={{ minHeight: '52px', padding: '10px 18px', fontSize: '1rem', fontWeight: 800, gap: '8px' }}
          >
            <RotateCcw size={20} />
            <span>{t('dictRepeatWordBtn')}</span>
          </button>
        </div>
      </div>

      {/* Global Page Read Aloud Player */}
      <ReadAloudPlayer contentToRead={pageReadAloudText} title={t('dictTitle')} />

      {/* Page Header */}
      <section>
        <h2 style={{ fontSize: '1.85rem', fontWeight: 900, color: 'var(--color-primary)', marginBottom: '6px' }}>
          📖 {t('dictTitle')}
        </h2>
        <p style={{ fontSize: '1.1rem', color: 'var(--color-text-muted)', lineHeight: 1.5, fontWeight: 600 }}>
          {t('dictSubtitle')}
        </p>
      </section>

      {/* Big Search Any Word Box */}
      <section
        className="card"
        style={{
          padding: '20px',
          backgroundColor: 'var(--color-surface)',
          border: '3px solid var(--color-primary)',
          borderRadius: '20px'
        }}
      >
        <form onSubmit={handleSearchSubmit} style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'center' }}>
          <div style={{ position: 'relative', flex: '1 1 280px' }}>
            <Search
              size={22}
              style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-primary)' }}
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t('dictSearchPlaceholder')}
              aria-label={t('dictSearchPlaceholder')}
              data-testid="dict-search-input"
              style={{
                width: '100%',
                minHeight: '58px',
                padding: '14px 48px 14px 48px',
                fontSize: '1.15rem',
                fontWeight: 700,
                borderRadius: '16px',
                border: '2px solid var(--color-border)',
                backgroundColor: 'var(--color-bg)',
                color: 'var(--color-text)'
              }}
            />
            {query && (
              <button
                type="button"
                onClick={handleClearSearch}
                aria-label={t('dictClearSearch')}
                style={{
                  position: 'absolute',
                  right: '12px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'transparent',
                  border: 'none',
                  color: 'var(--color-text-muted)',
                  cursor: 'pointer',
                  padding: '6px'
                }}
              >
                <X size={22} />
              </button>
            )}
          </div>

          <button
            type="submit"
            disabled={isSearching}
            className="btn btn-primary"
            data-testid="dict-search-submit"
            style={{ minHeight: '58px', padding: '12px 24px', fontSize: '1.08rem', gap: '8px' }}
          >
            <Search size={20} />
            <span>{isSearching ? t('dictSearching') : t('dictSearchBtn')}</span>
          </button>

          <button
            type="button"
            onClick={handleStartVoiceSearch}
            className="btn btn-secondary"
            data-testid="dict-voice-search-btn"
            style={{
              minHeight: '58px',
              padding: '12px 20px',
              fontSize: '1.05rem',
              gap: '8px',
              backgroundColor: isListening ? 'var(--color-danger-bg)' : undefined,
              borderColor: isListening ? 'var(--color-danger)' : undefined,
              color: isListening ? 'var(--color-danger)' : undefined
            }}
          >
            {isListening ? <MicOff size={22} /> : <Mic size={22} />}
            <span>{isListening ? t('dictListening') : t('dictSpeakBtn')}</span>
          </button>
        </form>

        {micNotice && (
          <p style={{ marginTop: '10px', fontSize: '0.98rem', fontWeight: 700, color: 'var(--color-danger)' }}>
            {micNotice}
          </p>
        )}

        {/* Quick example suggestion pills */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '14px', alignItems: 'center' }}>
          {['OTP', 'UPI', 'router', 'hotspot', 'screenshot', 'phishing'].map(sample => (
            <button
              key={sample}
              type="button"
              onClick={() => {
                setQuery(sample);
                performSearch(sample);
              }}
              style={{
                padding: '6px 14px',
                borderRadius: '999px',
                border: '2px solid var(--color-border)',
                backgroundColor: 'var(--color-primary-light)',
                color: 'var(--color-primary)',
                fontWeight: 800,
                fontSize: '0.92rem',
                cursor: 'pointer'
              }}
            >
              {sample}
            </button>
          ))}
        </div>
      </section>

      {/* Searching Indicator */}
      {isSearching && (
        <div
          className="card"
          data-testid="dict-searching-indicator"
          style={{
            padding: '24px',
            textAlign: 'center',
            backgroundColor: 'var(--color-primary-light)',
            border: '2px solid var(--color-primary)',
            borderRadius: '18px'
          }}
        >
          <p style={{ fontSize: '1.25rem', fontWeight: 900, color: 'var(--color-primary)' }}>
            ⏳ {t('dictSearching')}
          </p>
        </div>
      )}

      {/* Search Mode Feedback: "Did you mean...?", Results, or Offline Voice Saathi Fallback */}
      {activeView === 'search' && !isSearching && (
        <section style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
            <h3 style={{ fontSize: '1.35rem', fontWeight: 900, color: 'var(--color-text)' }}>
              {t('dictSearchResultsTitle')} "{lastSearchedQuery}"
            </h3>
            <button
              type="button"
              onClick={handleClearSearch}
              className="btn btn-secondary"
              style={{ minHeight: '44px', padding: '8px 16px', fontSize: '0.95rem' }}
            >
              <ArrowLeft size={18} />
              <span>{t('dictTodaysWordsTab')}</span>
            </button>
          </div>

          {didYouMean.length > 0 && (
            <div
              className="card"
              data-testid="dict-did-you-mean"
              style={{
                padding: '16px',
                backgroundColor: 'var(--color-primary-light)',
                border: '2px solid var(--color-primary)',
                borderRadius: '16px',
                display: 'flex',
                flexWrap: 'wrap',
                gap: '10px',
                alignItems: 'center'
              }}
            >
              <strong style={{ fontSize: '1.05rem', color: 'var(--color-primary)' }}>
                <HelpCircle size={18} style={{ verticalAlign: 'middle', marginRight: 6 }} />
                {t('dictDidYouMean')}
              </strong>
              {didYouMean.map(sug => (
                <button
                  key={sug.id}
                  type="button"
                  onClick={() => {
                    setQuery(sug.englishTerm || sug.title);
                    performSearch(sug.englishTerm || sug.title);
                  }}
                  className="btn btn-secondary"
                  style={{ minHeight: '42px', padding: '6px 14px', fontSize: '0.95rem', fontWeight: 800 }}
                >
                  {sug.title}
                </button>
              ))}
            </div>
          )}

          {searchResults.length > 0 && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(310px, 1fr))', gap: '16px' }}>
              {searchResults.map(item => renderWordCard(item, false))}
            </div>
          )}

          {geminiUnavailable && searchResults.length === 0 && (
            <div
              className="card"
              data-testid="dict-gemini-fallback"
              style={{
                padding: '26px',
                backgroundColor: 'var(--color-surface)',
                border: '3px solid var(--color-accent)',
                borderRadius: '20px',
                display: 'flex',
                flexDirection: 'column',
                gap: '14px'
              }}
            >
              <h4 style={{ fontSize: '1.3rem', fontWeight: 900, color: 'var(--color-text)' }}>
                🤝 {t('dictNotFoundTitle')}
              </h4>
              <p style={{ fontSize: '1.1rem', color: 'var(--color-text)', lineHeight: 1.55, fontWeight: 600 }}>
                {t('dictNotFoundDesc')}
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
                {navigateTo && (
                  <button
                    type="button"
                    data-testid="dict-ask-voice-saathi-btn"
                    onClick={() => navigateTo('voiceSaathi', lastSearchedQuery)}
                    className="btn btn-primary"
                    style={{ minHeight: '56px', padding: '12px 24px', fontSize: '1.08rem', gap: '10px' }}
                  >
                    <MessageSquare size={22} />
                    <span>{interpolate(t('dictAskVoiceSaathi'), { word: lastSearchedQuery })}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    ttsService.speak(t('dictNotFoundDesc'), currentLanguage, voiceSpeed);
                  }}
                  className="btn btn-secondary"
                  style={{ minHeight: '56px', padding: '12px 18px', fontSize: '1rem', gap: '8px' }}
                >
                  <Volume2 size={20} />
                  <span>{t('dictListenWordBtn')}</span>
                </button>
              </div>
            </div>
          )}
        </section>
      )}

      {/* Daily Words / Word of the Day / Views (visible outside active search, or accessible smoothly) */}
      {activeView !== 'search' && (
        <>
          {/* Word of the Day Highlight */}
          {wordOfTheDay && !loadingDaily && (
            <section>
              {renderWordCard(wordOfTheDay, true)}
            </section>
          )}

          {/* Seen Progress & Low-bank notices */}
          {!loadingDaily && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div style={{
                padding: '12px 18px',
                borderRadius: '14px',
                backgroundColor: 'var(--color-primary-light)',
                border: '2px solid var(--color-border)',
                color: 'var(--color-primary)',
                fontWeight: 800,
                fontSize: '1rem',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '10px'
              }}>
                <span>
                  📚 {interpolate(t('dictUnseenProgress'), {
                    seen: seenCount,
                    total: totalBankCount || 200,
                    remaining: unseenRemaining
                  })}
                </span>
                <button
                  type="button"
                  data-testid="dict-reset-history-btn"
                  onClick={() => setShowResetModal(true)}
                  className="btn btn-secondary"
                  style={{ minHeight: '42px', padding: '6px 14px', fontSize: '0.9rem', fontWeight: 800, gap: '6px' }}
                >
                  <Trash2 size={16} />
                  <span>{t('dictResetHistoryBtn')}</span>
                </button>
              </div>

              {generatedByGemini && (
                <div style={{
                  padding: '12px 16px',
                  borderRadius: '14px',
                  backgroundColor: 'var(--color-success-bg)',
                  border: '2px solid var(--color-success)',
                  color: 'var(--color-success)',
                  fontWeight: 800,
                  fontSize: '1rem'
                }}>
                  ✨ {t('dictGeminiTopupNotice')}
                </div>
              )}

              {fallbackUsed && (
                <div
                  data-testid="dict-low-bank-fallback"
                  style={{
                    padding: '14px 18px',
                    borderRadius: '14px',
                    backgroundColor: 'var(--color-primary-light)',
                    border: '2px solid var(--color-accent)',
                    color: 'var(--color-text)',
                    fontWeight: 800,
                    fontSize: '1.05rem'
                  }}
                >
                  🌼 {t('dictBankLowFallbackNotice')}
                </div>
              )}
            </div>
          )}

          {/* View Tabs: Today's Words (8), Show Yesterday's Words, My Learned Words, All Bank */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', alignItems: 'center' }}>
            <button
              type="button"
              data-testid="tab-today"
              onClick={() => setActiveView('today')}
              className={activeView === 'today' ? 'btn btn-primary' : 'btn btn-secondary'}
              style={{ minHeight: '50px', fontSize: '1rem', gap: '8px' }}
            >
              <Sparkles size={18} />
              <span>{t('dictTodaysWordsTab')}</span>
            </button>

            <button
              type="button"
              data-testid="tab-yesterday"
              onClick={() => setActiveView('yesterday')}
              className={activeView === 'yesterday' ? 'btn btn-primary' : 'btn btn-secondary'}
              style={{ minHeight: '50px', fontSize: '1rem', gap: '8px' }}
            >
              <Clock size={18} />
              <span>{t('dictYesterdaysWordsLink')}</span>
            </button>

            <button
              type="button"
              data-testid="tab-learned"
              onClick={() => setActiveView('learned')}
              className={activeView === 'learned' ? 'btn btn-primary' : 'btn btn-secondary'}
              style={{ minHeight: '50px', fontSize: '1rem', gap: '8px' }}
            >
              <BookmarkCheck size={18} />
              <span>{interpolate(t('dictLearnedWordsTab'), { count: learnedWords.length })}</span>
            </button>

            <button
              type="button"
              data-testid="tab-all"
              onClick={() => {
                setActiveView('all');
                setVisibleBankLimit(24);
              }}
              className={activeView === 'all' ? 'btn btn-primary' : 'btn btn-secondary'}
              style={{ minHeight: '50px', fontSize: '1rem', gap: '8px' }}
            >
              <Layers size={18} />
              <span>{interpolate(t('dictAllBankTab'), { count: totalBankCount || allTerms.length })}</span>
            </button>
          </div>

          {/* Category Pills working smoothly on Today's Words AND Whole Bank */}
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            {CATEGORIES.map(cat => (
              <button
                key={cat.id}
                type="button"
                data-testid={`cat-pill-${cat.id}`}
                onClick={() => {
                  setSelectedCategory(cat.id);
                  setVisibleBankLimit(24);
                }}
                className={selectedCategory === cat.id ? 'btn btn-primary' : 'btn btn-secondary'}
                style={{
                  padding: '10px 18px',
                  borderRadius: '14px',
                  fontSize: '0.98rem',
                  fontWeight: 800,
                  minHeight: '46px'
                }}
              >
                {t(cat.key) || cat.label}
              </button>
            ))}
          </div>

          {isTranslatingBank && (
            <div style={{ padding: '12px', borderRadius: '12px', backgroundColor: 'var(--color-primary-light)', fontWeight: 700, color: 'var(--color-primary)' }}>
              ⏳ {t('dictTranslatingNote')}
            </div>
          )}

          {/* Word Cards Grid */}
          {loadingDaily ? (
            <div style={{ textAlign: 'center', padding: '40px', fontSize: '1.15rem', fontWeight: 700 }}>
              {t('loading')}
            </div>
          ) : displayedList.length === 0 ? (
            <div className="card" style={{ padding: '28px', textAlign: 'center', backgroundColor: 'var(--color-surface)', borderRadius: '18px' }}>
              <BookOpen size={42} style={{ color: 'var(--color-primary)', margin: '0 auto 10px' }} />
              <p style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--color-text)' }}>
                {activeView === 'yesterday'
                  ? t('dictNoYesterdayWords')
                  : activeView === 'learned'
                    ? t('dictNoLearnedWords')
                    : t('dictNoCategoryItems')}
              </p>
            </div>
          ) : (
            <>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(310px, 1fr))', gap: '16px' }}>
                {displayedList.map(item => renderWordCard(item, false))}
              </div>

              {activeView === 'all' && activeList.length > visibleBankLimit && (
                <div style={{ textAlign: 'center', marginTop: '8px' }}>
                  <button
                    type="button"
                    onClick={() => setVisibleBankLimit(v => v + 24)}
                    className="btn btn-primary"
                    style={{ minHeight: '54px', padding: '12px 28px', fontSize: '1.08rem' }}
                  >
                    + {t('next')} ({activeList.length - visibleBankLimit})
                  </button>
                </div>
              )}
            </>
          )}
        </>
      )}

      {/* Confirmation Modal for Resetting Word History */}
      {showResetModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="reset-dict-title"
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0,0,0,0.65)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px',
            zIndex: 999
          }}
        >
          <div
            className="card"
            style={{
              maxWidth: '460px',
              width: '100%',
              padding: '28px',
              backgroundColor: 'var(--color-surface)',
              border: '3px solid var(--color-danger)',
              borderRadius: '22px'
            }}
          >
            <h3 id="reset-dict-title" style={{ fontSize: '1.4rem', fontWeight: 900, color: 'var(--color-danger)', marginBottom: '10px' }}>
              <ShieldAlert size={24} style={{ verticalAlign: 'middle', marginRight: 8 }} />
              {t('dictResetModalTitle')}
            </h3>
            <p style={{ fontSize: '1.08rem', lineHeight: 1.55, color: 'var(--color-text)', marginBottom: '22px', fontWeight: 600 }}>
              {t('dictResetModalDesc')}
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', justifyContent: 'flex-end' }}>
              <button
                type="button"
                onClick={() => setShowResetModal(false)}
                className="btn btn-secondary"
                style={{ minHeight: '50px', padding: '10px 20px', fontSize: '1rem' }}
              >
                {t('dictResetConfirmCancel')}
              </button>
              <button
                type="button"
                data-testid="dict-reset-confirm-btn"
                onClick={handleConfirmReset}
                className="btn btn-primary"
                style={{
                  minHeight: '50px',
                  padding: '10px 22px',
                  fontSize: '1rem',
                  backgroundColor: 'var(--color-danger)',
                  borderColor: 'var(--color-danger)',
                  color: '#ffffff'
                }}
              >
                {t('dictResetConfirmYes')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
