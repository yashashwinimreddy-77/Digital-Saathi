import React, { useState, useEffect, useRef } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { useAccessibility } from '../context/AccessibilityContext';
import ReadAloudPlayer from '../components/common/ReadAloudPlayer';
import { ttsService } from '../services/ttsService';
import {
  buildQuizRoundApi,
  localizeQuizQuestionsApi,
  checkSuspiciousMessage
} from '../services/api';
import {
  ShieldAlert,
  Search,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Phone,
  Lightbulb,
  FileQuestion,
  RotateCcw,
  Play,
  ArrowLeft,
  ArrowRight,
  Sparkles,
  Award,
  Volume2,
  VolumeX
} from 'lucide-react';

function getStorageKeys(user) {
  const userKey = user?.id || user?.phone || 'guest';
  return {
    historyKey: `digital_saathi_quiz_history_${userKey}`,
    roundKey: `digital_saathi_quiz_active_round_${userKey}`
  };
}

function readJsonStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function saveJsonStorage(key, value) {
  try {
    if (value === null || value === undefined) {
      localStorage.removeItem(key);
    } else {
      localStorage.setItem(key, JSON.stringify(value));
    }
  } catch (e) {
    console.warn('Storage write warning:', e);
  }
}

function toOneSentence(text) {
  if (!text) return '';
  const cleaned = String(text).trim();
  const first = cleaned.split(/(?<=[.!?।])\s+/)[0];
  return first || cleaned;
}

export default function CyberShieldPage({ navigateTo }) {
  const { t, currentLanguage } = useLanguage();
  const { user } = useAuth();
  const { autoRead, toggleAutoRead, voiceSpeed } = useAccessibility();
  const { historyKey, roundKey } = getStorageKeys(user);

  const [activeTab, setActiveTab] = useState('quiz'); // 'quiz' | 'checker' | 'lessons' | 'reporting'

  // Format helper for translation strings with {key} placeholders
  const fmt = (key, vars = {}) => {
    let text = t(key);
    for (const [k, v] of Object.entries(vars)) {
      text = text.replace(new RegExp(`\\{${k}\\}`, 'g'), String(v));
    }
    return text;
  };

  // Quiz history & stats (persisted per user / guest)
  const [quizHistory, setQuizHistory] = useState(() =>
    readJsonStorage(historyKey, {
      shownIds: [],
      answeredIds: [],
      correctIds: [],
      wrongIds: [],
      roundsCompleted: 0
    })
  );

  // Active round state (persisted per user / guest)
  const [activeRound, setActiveRound] = useState(() => readJsonStorage(roundKey, null));

  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(() => {
    const saved = readJsonStorage(roundKey, null);
    if (!saved?.questions) return 0;
    const answeredCount = saved.answers ? Object.keys(saved.answers).length : 0;
    return Math.min(answeredCount, Math.max(0, saved.questions.length - 1));
  });

  // Show resume prompt ONLY when returning later to an unfinished round (never between questions)
  const [showResumePrompt, setShowResumePrompt] = useState(() => {
    const saved = readJsonStorage(roundKey, null);
    if (!saved?.questions) return false;
    const answeredCount = saved.answers ? Object.keys(saved.answers).length : 0;
    return answeredCount > 0 && answeredCount < saved.questions.length;
  });

  const [roundCompleted, setRoundCompleted] = useState(false);
  const [roundSummary, setRoundSummary] = useState(null);
  const [quizLoading, setQuizLoading] = useState(false);
  const [bankExhausted, setBankExhausted] = useState(false);
  const [totalBankCount, setTotalBankCount] = useState(85);
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  // Message Checker state
  const [messageInput, setMessageInput] = useState('');
  const [checkLoading, setCheckLoading] = useState(false);
  const [checkResult, setCheckResult] = useState(null);

  // Handle user switch (login / logout)
  const prevHistoryKeyRef = useRef(historyKey);
  useEffect(() => {
    if (prevHistoryKeyRef.current !== historyKey) {
      prevHistoryKeyRef.current = historyKey;
      const loadedHistory = readJsonStorage(historyKey, {
        shownIds: [],
        answeredIds: [],
        correctIds: [],
        wrongIds: [],
        roundsCompleted: 0
      });
      const loadedRound = readJsonStorage(roundKey, null);
      setQuizHistory(loadedHistory);
      setActiveRound(loadedRound);
      setRoundCompleted(false);
      setRoundSummary(null);
      if (loadedRound?.questions) {
        const answeredCount = loadedRound.answers ? Object.keys(loadedRound.answers).length : 0;
        setCurrentQuestionIndex(Math.min(answeredCount, Math.max(0, loadedRound.questions.length - 1)));
        setShowResumePrompt(answeredCount > 0 && answeredCount < loadedRound.questions.length);
      } else {
        setCurrentQuestionIndex(0);
        setShowResumePrompt(false);
      }
    }
  }, [historyKey, roundKey]);

  // Keep localStorage mirrored
  useEffect(() => {
    saveJsonStorage(historyKey, quizHistory);
    saveJsonStorage('digital_saathi_quiz_history', quizHistory);
  }, [quizHistory, historyKey]);

  useEffect(() => {
    saveJsonStorage(roundKey, activeRound);
  }, [activeRound, roundKey]);

  // On mount, if round was already 15/15 completed, open summary view cleanly
  useEffect(() => {
    if (activeRound?.questions?.length > 0) {
      const answeredCount = activeRound.answers ? Object.keys(activeRound.answers).length : 0;
      if (answeredCount >= activeRound.questions.length) {
        buildSummaryView(activeRound, quizHistory);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Re-localize active round questions & answers whenever app language changes (keeps answered IDs & marks!)
  useEffect(() => {
    let cancelled = false;
    async function syncLanguage() {
      if (!activeRound?.questions?.length) return;
      const ids = activeRound.questions.map(q => q.id);
      const res = await localizeQuizQuestionsApi(ids, currentLanguage);
      if (cancelled || !res?.success || !Array.isArray(res.questions)) return;

      if (res.totalBankCount) {
        setTotalBankCount(res.totalBankCount);
      }

      const locMap = new Map(res.questions.map(q => [q.id, q]));

      setActiveRound(prev => {
        if (!prev) return prev;
        const updatedQuestions = prev.questions.map(q => {
          const loc = locMap.get(q.id);
          return loc ? { ...q, ...loc } : q;
        });
        const updatedAnswers = {};
        if (prev.answers) {
          for (const [qId, ans] of Object.entries(prev.answers)) {
            const loc = locMap.get(qId);
            updatedAnswers[qId] = loc
              ? {
                  ...ans,
                  message: loc.message,
                  explanation: toOneSentence(loc.explanation),
                  ruleTip: loc.ruleTip
                }
              : ans;
          }
        }
        return {
          ...prev,
          questions: updatedQuestions,
          answers: updatedAnswers
        };
      });

      setRoundSummary(prev =>
        prev && prev.wrongItems?.length
          ? {
              ...prev,
              wrongItems: prev.wrongItems.map(item => {
                const loc = locMap.get(item.id);
                return loc
                  ? {
                      ...item,
                      message: loc.message,
                      explanation: toOneSentence(loc.explanation),
                      ruleTip: loc.ruleTip
                    }
                  : item;
              })
            }
          : prev
      );
    }

    syncLanguage();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentLanguage]);

  const buildSummaryView = (round, historyObj) => {
    const answers = round.answers || {};
    const totalQuestions = round.questions?.length || 15;
    const answeredKeys = Object.keys(answers);
    const correctCount = answeredKeys.filter(k => answers[k]?.isCorrect).length;
    const wrongItems = answeredKeys
      .filter(k => !answers[k]?.isCorrect)
      .map(k => ({
        id: k,
        ...answers[k],
        explanation: toOneSentence(answers[k]?.explanation || '')
      }));

    const bankSize = round.totalBankCount || totalBankCount || 85;
    const totalAnswered = historyObj?.answeredIds?.length || 0;
    const unseenRemaining = Math.max(0, bankSize - totalAnswered);

    setRoundSummary({
      totalQuestions,
      correctCount,
      scorePercent: Math.round((correctCount / totalQuestions) * 100),
      wrongItems,
      unseenRemaining
    });
    setRoundCompleted(true);
    setShowResumePrompt(false);
  };

  /**
   * Start a new round of 15 questions
   */
  const handleStartNewRound = async () => {
    ttsService.stop();
    setQuizLoading(true);
    setRoundCompleted(false);
    setRoundSummary(null);
    setShowResumePrompt(false);
    setBankExhausted(false);

    try {
      const previousRoundIds = activeRound?.questions ? activeRound.questions.map(q => q.id) : [];
      const previousAnsweredIds = activeRound?.answers ? Object.keys(activeRound.answers) : [];

      const res = await buildQuizRoundApi({
        answeredIds: quizHistory.answeredIds || [],
        wrongIds: quizHistory.wrongIds || [],
        previousRoundIds,
        previousAnsweredIds,
        lang: currentLanguage
      });

      if (res && res.success && res.questions?.length > 0) {
        if (res.totalBankCount) {
          setTotalBankCount(res.totalBankCount);
        }
        const newRound = {
          roundId: `round-${Date.now()}`,
          questions: res.questions,
          answers: {},
          unseenRemaining: res.unseenRemaining,
          totalBankCount: res.totalBankCount
        };
        const updatedHistory = {
          ...quizHistory,
          shownIds: Array.from(new Set([...(quizHistory.shownIds || []), ...res.questions.map(q => q.id)]))
        };

        saveJsonStorage(roundKey, newRound);
        saveJsonStorage(historyKey, updatedHistory);

        setActiveRound(newRound);
        setQuizHistory(updatedHistory);
        setCurrentQuestionIndex(0);
        setBankExhausted(Boolean(res.isBankExhausted || res.fallbackNotice));
      }
    } catch (err) {
      console.error('Error starting round:', err);
    } finally {
      setQuizLoading(false);
    }
  };

  /**
   * Resume unfinished round
   */
  const handleContinueRound = () => {
    ttsService.stop();
    if (!activeRound?.questions) return;
    const answeredCount = activeRound.answers ? Object.keys(activeRound.answers).length : 0;
    setCurrentQuestionIndex(Math.min(answeredCount, Math.max(0, activeRound.questions.length - 1)));
    setShowResumePrompt(false);
  };

  /**
   * Handle tapping Real or Fake — synchronous UI feedback, immediate save, optional auto-read TTS
   */
  const handleAnswer = (selectedIsReal) => {
    if (!activeRound?.questions) return;
    const q = activeRound.questions[currentQuestionIndex];
    if (!q || activeRound.answers?.[q.id]) return; // Already answered; buttons are disabled

    const isCorrect = q.isReal === selectedIsReal;
    const shortExplanation = toOneSentence(
      q.explanation || (q.isReal ? 'This is a genuine message.' : 'This is a scam message.')
    );

    const updatedAnswers = {
      ...(activeRound.answers || {}),
      [q.id]: {
        id: q.id,
        selectedIsReal,
        isCorrect,
        isReal: q.isReal,
        sender: q.sender,
        message: q.message,
        explanation: shortExplanation,
        ruleTip: q.ruleTip || ''
      }
    };

    const updatedRound = {
      ...activeRound,
      answers: updatedAnswers
    };

    const newAnswered = Array.from(new Set([...(quizHistory.answeredIds || []), q.id]));
    const newCorrect = isCorrect
      ? Array.from(new Set([...(quizHistory.correctIds || []), q.id]))
      : (quizHistory.correctIds || []).filter(id => id !== q.id);
    const newWrong = !isCorrect
      ? Array.from(new Set([...(quizHistory.wrongIds || []), q.id]))
      : (quizHistory.wrongIds || []).filter(id => id !== q.id);

    const updatedHistory = {
      ...quizHistory,
      answeredIds: newAnswered,
      correctIds: newCorrect,
      wrongIds: newWrong
    };

    // Save synchronously right away so leaving mid-round never loses the answer
    saveJsonStorage(roundKey, updatedRound);
    saveJsonStorage(historyKey, updatedHistory);
    saveJsonStorage('digital_saathi_quiz_history', updatedHistory);

    setActiveRound(updatedRound);
    setQuizHistory(updatedHistory);

    // Speak feedback if auto-read is ON
    if (autoRead) {
      const leadWord = isCorrect ? t('quizCorrectWord') : t('quizNotQuiteWord');
      const spokenText = `${leadWord} ${shortExplanation}`.trim();
      ttsService.speak(spokenText, currentLanguage, voiceSpeed);
    }
  };

  /**
   * Move to next question or view end-of-round score
   */
  const handleNextQuestion = () => {
    ttsService.stop();
    if (!activeRound?.questions) return;

    if (currentQuestionIndex < activeRound.questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    } else {
      const updatedHistory = {
        ...quizHistory,
        roundsCompleted: (quizHistory.roundsCompleted || 0) + 1
      };
      saveJsonStorage(historyKey, updatedHistory);
      saveJsonStorage('digital_saathi_quiz_history', updatedHistory);
      setQuizHistory(updatedHistory);
      buildSummaryView(activeRound, updatedHistory);
    }
  };

  /**
   * Reset quiz history after confirmation
   */
  const handleResetHistory = () => {
    ttsService.stop();
    saveJsonStorage(historyKey, null);
    saveJsonStorage(roundKey, null);
    saveJsonStorage('digital_saathi_quiz_history', null);
    setQuizHistory({
      shownIds: [],
      answeredIds: [],
      correctIds: [],
      wrongIds: [],
      roundsCompleted: 0
    });
    setActiveRound(null);
    setCurrentQuestionIndex(0);
    setShowResumePrompt(false);
    setRoundCompleted(false);
    setRoundSummary(null);
    setBankExhausted(false);
    setShowResetConfirm(false);
  };

  /**
   * Suspicious Message Checker
   */
  const handleCheckMessage = async () => {
    if (!messageInput.trim()) return;
    setCheckLoading(true);
    setCheckResult(null);

    let res = null;
    try {
      res = await checkSuspiciousMessage(messageInput);
    } catch {
      res = null;
    }

    if (!res || !res.success) {
      const lower = messageInput.toLowerCase();
      const redFlags = [];
      if (lower.includes('kyc') || lower.includes('block') || lower.includes('suspended')) {
        redFlags.push('Urgent account suspension/KYC threat');
      }
      if (lower.includes('otp') || lower.includes('pin') || lower.includes('password')) {
        redFlags.push('Request for confidential credential (OTP/PIN)');
      }
      if (lower.includes('bit.ly') || lower.includes('http') || lower.includes('.apk')) {
        redFlags.push('Suspicious or shortened external link');
      }
      if (lower.includes('lottery') || lower.includes('won') || lower.includes('lakh') || lower.includes('crore') || lower.includes('kbc')) {
        redFlags.push('Unrealistic lottery or prize reward claim');
      }
      if (lower.includes('electricity') || lower.includes('power disconnected') || lower.includes('tonight')) {
        redFlags.push('Overnight utility disconnection threat');
      }

      const riskLevel = redFlags.length >= 2 ? 'high' : redFlags.length === 1 ? 'medium' : 'low';
      res = {
        success: true,
        riskLevel,
        verdict:
          riskLevel === 'high'
            ? 'HIGH RISK: Highly likely to be a fraudulent scam message!'
            : riskLevel === 'medium'
            ? 'SUSPICIOUS: Proceed with extreme caution!'
            : 'Seems normal, but always stay vigilant.',
        redFlags: redFlags.length > 0 ? redFlags : ['No standard phishing keywords detected'],
        advice:
          riskLevel === 'high'
            ? 'Never click any links, do not call any numbers mentioned, and delete the message.'
            : 'Do not share any bank details or OTP with anyone.'
      };
    }

    if (res && res.success) {
      setCheckResult(res);
    }
    setCheckLoading(false);
  };

  const answeredInActiveRound = activeRound?.answers ? Object.keys(activeRound.answers).length : 0;
  const currentQ = activeRound?.questions ? activeRound.questions[currentQuestionIndex] : null;
  const currentAnswer = currentQ ? activeRound?.answers?.[currentQ.id] || null : null;
  const isLastQuestion = activeRound?.questions ? currentQuestionIndex >= activeRound.questions.length - 1 : false;

  // Determine exact visual CSS class for Real / Fake buttons per Requirements 2, 3, 4, 8
  const getButtonClassName = (buttonIsReal) => {
    if (!currentAnswer) return 'quiz-choice-btn';
    const userTappedThis = currentAnswer.selectedIsReal === buttonIsReal;
    if (userTappedThis) {
      return currentAnswer.isCorrect
        ? 'quiz-choice-btn quiz-choice-btn--correct'
        : 'quiz-choice-btn quiz-choice-btn--wrong';
    }
    // User didn't tap this button:
    if (!currentAnswer.isCorrect && buttonIsReal === currentAnswer.isReal) {
      // Wrong answer chosen: mark the right answer with a green outline + tick
      return 'quiz-choice-btn quiz-choice-btn--right-hint';
    }
    return 'quiz-choice-btn quiz-choice-btn--dimmed';
  };

  // Read Aloud content includes current question AND current feedback + one-sentence explanation
  const pageNarration = (() => {
    if (activeTab === 'quiz') {
      if (roundCompleted && roundSummary) {
        return `${fmt('quizSummaryScored', {
          score: roundSummary.correctCount,
          total: roundSummary.totalQuestions,
          percent: roundSummary.scorePercent
        })}. ${fmt('quizUnseenWaiting', { count: roundSummary.unseenRemaining })}`;
      }
      if (showResumePrompt && activeRound?.questions) {
        return `${t('quizResumeTitle')} ${fmt('quizResumeDesc', {
          done: answeredInActiveRound,
          total: activeRound.questions.length
        })}`;
      }
      if (currentQ && activeRound?.questions) {
        const base = `${fmt('quizQuestionProgress', {
          current: currentQuestionIndex + 1,
          total: activeRound.questions.length
        })}. ${t('quizFromSender')} ${currentQ.sender}. ${currentQ.message}.`;
        if (currentAnswer) {
          const word = currentAnswer.isCorrect ? t('quizCorrectWord') : t('quizNotQuiteWord');
          return `${base} ${word} ${toOneSentence(currentAnswer.explanation || currentQ.explanation)}`;
        }
        return `${base} ${t('quizIsRealOrFakePrompt')}`;
      }
      return `${t('quizIntroTitle')}. ${t('quizIntroDesc')}`;
    }
    if (activeTab === 'checker') return `${t('checkerTitle')}. ${t('checkerDesc')}`;
    if (activeTab === 'lessons') {
      return `${t('fraudLessons1Title')}. ${t('fraudLessons1Desc')} ${t('fraudLessons2Title')}. ${t('fraudLessons2Desc')} ${t('fraudLessons3Title')}. ${t('fraudLessons3Desc')}`;
    }
    return `${t('reportingTitle')} ${t('reportingDesc')}`;
  })();

  const progressPct = activeRound?.questions?.length
    ? Math.round(((currentQuestionIndex + (currentAnswer ? 1 : 0)) / activeRound.questions.length) * 100)
    : 0;

  return (
    <div className="cyber-shield-page">
      {/* Top Action Row: Back Button & Auto-Read Toggle */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '12px',
          marginBottom: '12px',
          flexWrap: 'wrap'
        }}
      >
        <button
          onClick={() => {
            ttsService.stop();
            if (navigateTo) navigateTo('home');
            else window.history.back();
          }}
          data-testid="back-home-btn"
          className="btn btn-secondary"
          style={{ minHeight: '48px', padding: '10px 18px', gap: '8px', fontWeight: 800 }}
        >
          <ArrowLeft size={20} />
          <span>{t('back')}</span>
        </button>

        <button
          onClick={toggleAutoRead}
          data-testid="auto-read-toggle-btn"
          className={`btn ${autoRead ? 'btn-primary' : 'btn-secondary'}`}
          style={{ minHeight: '48px', padding: '10px 16px', gap: '8px', fontSize: '0.95rem', fontWeight: 800 }}
          aria-pressed={autoRead}
        >
          {autoRead ? <Volume2 size={20} /> : <VolumeX size={20} />}
          <span>{autoRead ? t('voiceAutoReadOn') : t('voiceAutoReadOff')}</span>
        </button>
      </div>

      <ReadAloudPlayer contentToRead={pageNarration} title={t('cyberTitle')} />

      {/* Main Header Banner */}
      <div
        className="card"
        style={{
          background: 'linear-gradient(135deg, var(--color-surface) 0%, var(--color-danger-bg) 100%)',
          borderColor: 'var(--color-danger)',
          padding: '24px',
          marginBottom: '20px'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '8px' }}>
          <div
            style={{
              width: '56px',
              height: '56px',
              borderRadius: '16px',
              backgroundColor: 'var(--color-danger-bg)',
              color: 'var(--color-danger)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
              border: '2px solid var(--color-danger)'
            }}
          >
            <ShieldAlert size={34} />
          </div>
          <div>
            <span style={{ fontSize: '0.95rem', fontWeight: 800, color: 'var(--color-danger)' }}>
              🛡️ {t('tileSafety')}
            </span>
            <h2 style={{ fontSize: '1.65rem', fontWeight: 900, lineHeight: 1.2 }}>
              {t('cyberTitle')}
            </h2>
          </div>
        </div>
        <p style={{ fontSize: '1.05rem', color: 'var(--color-text-muted)' }}>
          {t('cyberSubtitle')}
        </p>

        {/* Navigation Tabs */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
            gap: '10px',
            marginTop: '20px'
          }}
        >
          <button
            onClick={() => setActiveTab('quiz')}
            className={`btn ${activeTab === 'quiz' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ minHeight: '52px', fontSize: '0.95rem', gap: '8px' }}
          >
            <FileQuestion size={20} />
            <span>{t('cyberTabQuiz')}</span>
          </button>

          <button
            onClick={() => setActiveTab('checker')}
            className={`btn ${activeTab === 'checker' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ minHeight: '52px', fontSize: '0.95rem', gap: '8px' }}
          >
            <Search size={20} />
            <span>{t('cyberTabChecker')}</span>
          </button>

          <button
            onClick={() => setActiveTab('lessons')}
            className={`btn ${activeTab === 'lessons' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ minHeight: '52px', fontSize: '0.95rem', gap: '8px' }}
          >
            <AlertTriangle size={20} />
            <span>{t('cyberTabLessons')}</span>
          </button>

          <button
            onClick={() => setActiveTab('reporting')}
            className={`btn ${activeTab === 'reporting' ? 'btn-danger' : 'btn-secondary'}`}
            style={{ minHeight: '52px', fontSize: '0.95rem', gap: '8px' }}
          >
            <Phone size={20} />
            <span>{t('cyberTabHelpline')}</span>
          </button>
        </div>
      </div>

      {/* ======================================================== */}
      {/* TAB 1: REAL OR FAKE? QUIZ */}
      {/* ======================================================== */}
      {activeTab === 'quiz' && (
        <div>
          {quizLoading ? (
            <div className="card" style={{ textAlign: 'center', padding: '50px' }}>
              <Sparkles
                size={48}
                color="var(--color-primary)"
                style={{ animation: 'spin 2s linear infinite', margin: '0 auto 16px' }}
              />
              <p style={{ fontSize: '1.25rem', fontWeight: 800 }}>{t('quizLoadingTitle')}</p>
              <span style={{ color: 'var(--color-text-muted)' }}>{t('quizLoadingSubtitle')}</span>
            </div>
          ) : !activeRound && !roundCompleted ? (
            /* Intro / Launch State */
            <div className="card" style={{ padding: '32px', textAlign: 'center' }}>
              <div
                style={{
                  width: '72px',
                  height: '72px',
                  borderRadius: '50%',
                  backgroundColor: 'var(--color-primary-light)',
                  color: 'var(--color-primary)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 16px'
                }}
              >
                <FileQuestion size={40} />
              </div>
              <h3 style={{ fontSize: '1.6rem', fontWeight: 900, marginBottom: '8px' }}>
                {t('quizIntroTitle')}
              </h3>
              <p style={{ fontSize: '1.1rem', color: 'var(--color-text-muted)', maxWidth: '520px', margin: '0 auto 24px' }}>
                {t('quizIntroDesc')}
              </p>

              <div
                style={{
                  display: 'inline-flex',
                  gap: '18px',
                  backgroundColor: 'var(--color-bg)',
                  padding: '14px 24px',
                  borderRadius: '16px',
                  border: '2px solid var(--color-border)',
                  marginBottom: '24px',
                  flexWrap: 'wrap',
                  justifyContent: 'center'
                }}
              >
                <div>
                  <span style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', display: 'block' }}>
                    {t('quizRoundsCompleted')}
                  </span>
                  <strong style={{ fontSize: '1.3rem', color: 'var(--color-primary)' }}>
                    {quizHistory.roundsCompleted || 0}
                  </strong>
                </div>
                <div style={{ borderLeft: '2px solid var(--color-border)', paddingLeft: '18px' }}>
                  <span style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', display: 'block' }}>
                    {t('quizMastered')}
                  </span>
                  <strong style={{ fontSize: '1.3rem', color: 'var(--color-success)' }}>
                    {quizHistory.correctIds?.length || 0}
                  </strong>
                </div>
                <div style={{ borderLeft: '2px solid var(--color-border)', paddingLeft: '18px' }}>
                  <span style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', display: 'block' }}>
                    {t('quizBankSize')}
                  </span>
                  <strong style={{ fontSize: '1.3rem', color: 'var(--color-text)' }}>
                    {fmt('quizScenariosCount', { count: totalBankCount })}
                  </strong>
                </div>
              </div>

              <div>
                <button
                  onClick={handleStartNewRound}
                  data-testid="start-round-btn"
                  className="btn btn-primary"
                  style={{ minHeight: '60px', fontSize: '1.25rem', fontWeight: 900, padding: '14px 32px', gap: '10px' }}
                >
                  <Play size={24} />
                  <span>{t('quizStartRoundBtn')}</span>
                </button>
              </div>

              {quizHistory.answeredIds?.length > 0 && (
                <div style={{ marginTop: '24px' }}>
                  <button
                    onClick={() => setShowResetConfirm(true)}
                    data-testid="reset-history-btn"
                    className="btn btn-secondary"
                    style={{ fontSize: '0.95rem', padding: '10px 18px' }}
                  >
                    {t('quizResetHistoryBtn')}
                  </button>
                </div>
              )}
            </div>
          ) : showResumePrompt && activeRound?.questions ? (
            /* Resume Mid-Round State — ONLY shown when returning to an unfinished round */
            <div className="card" style={{ padding: '30px', textAlign: 'center' }} data-testid="resume-prompt-card">
              <div
                style={{
                  width: '64px',
                  height: '64px',
                  borderRadius: '50%',
                  backgroundColor: 'var(--color-primary-light)',
                  color: 'var(--color-primary)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 14px'
                }}
              >
                <RotateCcw size={32} />
              </div>
              <h3 style={{ fontSize: '1.5rem', fontWeight: 900, marginBottom: '6px' }}>
                {t('quizResumeTitle')}
              </h3>
              <p style={{ fontSize: '1.1rem', color: 'var(--color-text-muted)', marginBottom: '22px' }}>
                {fmt('quizResumeDesc', {
                  done: answeredInActiveRound,
                  total: activeRound.questions.length
                })}
              </p>

              <div style={{ display: 'flex', justifyContent: 'center', gap: '14px', flexWrap: 'wrap' }}>
                <button
                  onClick={handleContinueRound}
                  data-testid="continue-round-btn"
                  className="btn btn-primary"
                  style={{ minHeight: '56px', fontSize: '1.15rem', padding: '12px 24px', gap: '8px' }}
                >
                  <ArrowRight size={22} />
                  <span>
                    {fmt('quizContinueBtn', {
                      done: answeredInActiveRound,
                      total: activeRound.questions.length
                    })}
                  </span>
                </button>

                <button
                  onClick={handleStartNewRound}
                  data-testid="start-new-round-btn"
                  className="btn btn-secondary"
                  style={{ minHeight: '56px', fontSize: '1.05rem', padding: '12px 20px' }}
                >
                  {t('quizStartNewRoundBtn')}
                </button>
              </div>

              <div style={{ marginTop: '20px' }}>
                <button
                  onClick={() => setShowResetConfirm(true)}
                  data-testid="reset-history-btn"
                  className="btn btn-secondary"
                  style={{ fontSize: '0.9rem', padding: '8px 16px' }}
                >
                  {t('quizResetHistoryBtn')}
                </button>
              </div>
            </div>
          ) : roundCompleted && roundSummary ? (
            /* Post-Round Summary Screen */
            <div className="card" style={{ padding: '32px' }} data-testid="round-summary-card">
              <div style={{ textAlign: 'center', marginBottom: '24px' }}>
                <div
                  style={{
                    width: '72px',
                    height: '72px',
                    borderRadius: '50%',
                    backgroundColor: roundSummary.scorePercent >= 70 ? 'var(--color-success-bg)' : 'var(--color-danger-bg)',
                    color: roundSummary.scorePercent >= 70 ? 'var(--color-success)' : 'var(--color-danger)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    margin: '0 auto 12px'
                  }}
                >
                  {roundSummary.scorePercent >= 70 ? <Award size={40} /> : <AlertTriangle size={40} />}
                </div>

                <h3 style={{ fontSize: '1.8rem', fontWeight: 900, margin: '4px 0' }}>
                  {roundSummary.scorePercent >= 80
                    ? `${t('quizSummaryTitleHigh')} 🌟`
                    : roundSummary.scorePercent >= 60
                    ? `${t('quizSummaryTitleMid')} 👍`
                    : `${t('quizSummaryTitleLow')} 💪`}
                </h3>
                <p style={{ fontSize: '1.15rem', color: 'var(--color-text-muted)' }}>
                  {fmt('quizSummaryScored', {
                    score: roundSummary.correctCount,
                    total: roundSummary.totalQuestions,
                    percent: roundSummary.scorePercent
                  })}
                </p>

                {/* Unseen Count Badge */}
                <div
                  data-testid="unseen-remaining-badge"
                  style={{
                    display: 'inline-block',
                    backgroundColor: 'var(--color-primary-light)',
                    border: '2px solid var(--color-primary)',
                    color: 'var(--color-primary)',
                    borderRadius: '20px',
                    padding: '8px 20px',
                    fontWeight: 800,
                    fontSize: '1rem',
                    marginTop: '6px'
                  }}
                >
                  ✨ {fmt('quizUnseenWaiting', { count: roundSummary.unseenRemaining })}
                </div>
              </div>

              {/* Wrong Questions Review (One-Sentence Explanation) */}
              {roundSummary.wrongItems?.length > 0 && (
                <div style={{ marginBottom: '28px' }}>
                  <h4
                    style={{
                      fontSize: '1.25rem',
                      fontWeight: 900,
                      color: 'var(--color-danger)',
                      marginBottom: '14px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px'
                    }}
                  >
                    <XCircle size={22} />
                    <span>{t('quizReviewTrickyTitle')}</span>
                  </h4>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                    {roundSummary.wrongItems.map((item, idx) => (
                      <div
                        key={item.id || idx}
                        style={{
                          backgroundColor: 'var(--color-surface)',
                          border: '2px solid var(--color-danger)',
                          borderRadius: '16px',
                          padding: '16px 20px'
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px', flexWrap: 'wrap' }}>
                          <span style={{ fontSize: '0.85rem', fontWeight: 800, color: 'var(--color-danger)' }}>
                            {t('quizFromSender')} {item.sender}
                          </span>
                          <span
                            style={{
                              fontSize: '0.8rem',
                              fontWeight: 900,
                              padding: '2px 10px',
                              borderRadius: '10px',
                              backgroundColor: item.isReal ? 'var(--color-success-bg)' : 'var(--color-danger-bg)',
                              color: item.isReal ? 'var(--color-success)' : 'var(--color-danger)',
                              border: `1px solid ${item.isReal ? 'var(--color-success)' : 'var(--color-danger)'}`
                            }}
                          >
                            {item.isReal ? t('quizActuallyReal') : t('quizActuallyFake')}
                          </span>
                        </div>
                        <p style={{ fontSize: '1.05rem', fontWeight: 600, margin: '4px 0 8px' }}>
                          "{item.message}"
                        </p>
                        <p style={{ fontSize: '0.98rem', color: 'var(--color-text-muted)', margin: 0 }}>
                          <strong>{t('quizWhyLabel')}</strong> {toOneSentence(item.explanation)}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div style={{ display: 'flex', justifyContent: 'center', gap: '14px', flexWrap: 'wrap' }}>
                <button
                  onClick={handleStartNewRound}
                  data-testid="next-round-btn"
                  className="btn btn-primary"
                  style={{ minHeight: '56px', fontSize: '1.15rem', fontWeight: 900, padding: '12px 28px', gap: '10px' }}
                >
                  <Play size={22} />
                  <span>{t('quizStartNextRoundBtn')}</span>
                </button>

                <button
                  onClick={() => setShowResetConfirm(true)}
                  data-testid="reset-history-btn"
                  className="btn btn-secondary"
                  style={{ minHeight: '56px', fontSize: '1rem', padding: '12px 20px' }}
                >
                  {t('quizResetHistoryBtn')}
                </button>
              </div>
            </div>
          ) : currentQ ? (
            /* Active Question Card — background and outer card ALWAYS stay normal */
            <div className="card" style={{ padding: '24px' }} data-testid="active-question-card">
              {/* Fallback notice if entire bank exhausted */}
              {bankExhausted && (
                <div
                  data-testid="bank-exhausted-banner"
                  style={{
                    backgroundColor: 'var(--color-bg)',
                    border: '2px solid var(--color-accent)',
                    borderRadius: '14px',
                    padding: '12px 18px',
                    marginBottom: '18px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px'
                  }}
                >
                  <Lightbulb size={24} color="var(--color-accent)" style={{ flexShrink: 0 }} />
                  <span style={{ fontSize: '0.95rem', fontWeight: 800 }}>
                    {t('quizBankExhaustedNotice')}
                  </span>
                </div>
              )}

              {/* Progress line & score header */}
              <div style={{ marginBottom: '18px' }}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '10px',
                    marginBottom: '10px'
                  }}
                >
                  <span
                    style={{ fontSize: '1.15rem', fontWeight: 900, color: 'var(--color-primary)' }}
                    data-testid="question-progress-label"
                  >
                    {fmt('quizQuestionProgress', {
                      current: currentQuestionIndex + 1,
                      total: activeRound.questions.length
                    })}
                  </span>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span style={{ fontSize: '0.95rem', color: 'var(--color-text-muted)' }}>
                        {t('quizScoreThisRound')}
                      </span>
                      <strong style={{ fontSize: '1.2rem', color: 'var(--color-success)' }}>
                        {Object.values(activeRound.answers || {}).filter(a => a.isCorrect).length} /{' '}
                        {Object.keys(activeRound.answers || {}).length}
                      </strong>
                    </div>

                    <button
                      onClick={() => setShowResetConfirm(true)}
                      data-testid="reset-history-btn"
                      className="btn btn-secondary"
                      style={{ fontSize: '0.85rem', minHeight: '40px', padding: '6px 12px' }}
                    >
                      {t('quizResetHistoryBtn')}
                    </button>
                  </div>
                </div>

                {/* Progress Line Bar */}
                <div
                  role="progressbar"
                  aria-valuenow={progressPct}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  style={{
                    width: '100%',
                    height: '8px',
                    backgroundColor: 'var(--color-bg)',
                    borderRadius: '8px',
                    overflow: 'hidden',
                    border: '1px solid var(--color-border)'
                  }}
                >
                  <div
                    style={{
                      width: `${progressPct}%`,
                      height: '100%',
                      backgroundColor: 'var(--color-primary)',
                      transition: 'width 0.25s ease'
                    }}
                  />
                </div>
              </div>

              {/* Message Simulator Box (stays neutral normal colour) */}
              <div
                style={{
                  backgroundColor: 'var(--color-bg)',
                  border: '2px solid var(--color-border)',
                  borderRadius: '16px',
                  padding: '20px',
                  marginBottom: '22px'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px', flexWrap: 'wrap' }}>
                  <span style={{ fontSize: '0.85rem', fontWeight: 800, color: 'var(--color-text-muted)', textTransform: 'uppercase' }}>
                    {t('quizFromSender')}
                  </span>
                  <strong style={{ fontSize: '1.1rem', color: 'var(--color-primary)' }}>
                    {currentQ.sender}
                  </strong>
                </div>

                <div
                  data-testid="question-message-text"
                  data-question-id={currentQ.id}
                  style={{
                    backgroundColor: 'var(--color-surface)',
                    border: '2px solid var(--color-border)',
                    borderRadius: '14px',
                    padding: '18px 22px',
                    fontSize: '1.2rem',
                    lineHeight: 1.55,
                    fontWeight: 600
                  }}
                >
                  "{currentQ.message}"
                </div>
              </div>

              {/* Prompt + Real / Fake Buttons (ALWAYS remain visible on same screen; disabled after answering) */}
              <div>
                <p style={{ fontSize: '1.15rem', fontWeight: 800, textAlign: 'center', marginBottom: '14px' }}>
                  {t('quizIsRealOrFakePrompt')}
                </p>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px' }}>
                  {/* REAL Button */}
                  <button
                    onClick={() => handleAnswer(true)}
                    disabled={Boolean(currentAnswer)}
                    data-testid="answer-real-btn"
                    className={getButtonClassName(true)}
                    aria-pressed={currentAnswer ? currentAnswer.selectedIsReal === true : undefined}
                  >
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '10px' }}>
                      {currentAnswer && currentAnswer.selectedIsReal === true && !currentAnswer.isCorrect ? (
                        <XCircle size={28} />
                      ) : currentAnswer &&
                        ((currentAnswer.selectedIsReal === true && currentAnswer.isCorrect) ||
                          (!currentAnswer.isCorrect && currentAnswer.isReal === true)) ? (
                        <CheckCircle size={28} color={currentAnswer.selectedIsReal === true ? 'currentColor' : 'var(--color-success)'} />
                      ) : null}
                      <span>{t('quizRealBtn')}</span>
                    </div>
                    {currentAnswer && !currentAnswer.isCorrect && currentAnswer.isReal === true && (
                      <span
                        data-testid="right-answer-tag"
                        style={{
                          fontSize: '0.85rem',
                          fontWeight: 800,
                          color: 'var(--color-success)'
                        }}
                      >
                        ✓ {t('quizRightAnswerLabel')}
                      </span>
                    )}
                  </button>

                  {/* FAKE Button */}
                  <button
                    onClick={() => handleAnswer(false)}
                    disabled={Boolean(currentAnswer)}
                    data-testid="answer-fake-btn"
                    className={getButtonClassName(false)}
                    aria-pressed={currentAnswer ? currentAnswer.selectedIsReal === false : undefined}
                  >
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '10px' }}>
                      {currentAnswer && currentAnswer.selectedIsReal === false && !currentAnswer.isCorrect ? (
                        <XCircle size={28} />
                      ) : currentAnswer &&
                        ((currentAnswer.selectedIsReal === false && currentAnswer.isCorrect) ||
                          (!currentAnswer.isCorrect && currentAnswer.isReal === false)) ? (
                        <CheckCircle size={28} color={currentAnswer.selectedIsReal === false ? 'currentColor' : 'var(--color-success)'} />
                      ) : null}
                      <span>{t('quizFakeBtn')}</span>
                    </div>
                    {currentAnswer && !currentAnswer.isCorrect && currentAnswer.isReal === false && (
                      <span
                        data-testid="right-answer-tag"
                        style={{
                          fontSize: '0.85rem',
                          fontWeight: 800,
                          color: 'var(--color-success)'
                        }}
                      >
                        ✓ {t('quizRightAnswerLabel')}
                      </span>
                    )}
                  </button>
                </div>
              </div>

              {/* Small Inline Feedback Message Box & Next Button (ONLY appears after tapping) */}
              {currentAnswer && (
                <div style={{ marginTop: '16px' }}>
                  {currentAnswer.isCorrect ? (
                    <div
                      data-testid="feedback-card"
                      className="quiz-feedback-pill quiz-feedback-pill--correct"
                      style={{ display: 'flex', alignItems: 'center', gap: '12px' }}
                    >
                      <CheckCircle size={28} color="var(--color-success)" style={{ flexShrink: 0 }} />
                      <strong style={{ fontSize: '1.2rem', fontWeight: 900, color: 'var(--color-success)' }}>
                        {t('quizCorrectWord')}
                      </strong>
                    </div>
                  ) : (
                    <div
                      data-testid="feedback-card"
                      className="quiz-feedback-pill quiz-feedback-pill--wrong"
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
                        <XCircle size={26} color="var(--color-danger)" style={{ flexShrink: 0 }} />
                        <strong style={{ fontSize: '1.2rem', fontWeight: 900, color: 'var(--color-danger)' }}>
                          {t('quizNotQuiteWord')}
                        </strong>
                      </div>
                      <p
                        data-testid="feedback-explanation"
                        style={{ fontSize: '1.05rem', lineHeight: 1.45, margin: 0, fontWeight: 600 }}
                      >
                        {toOneSentence(currentAnswer.explanation || currentQ.explanation)}
                      </p>
                    </div>
                  )}

                  <button
                    onClick={handleNextQuestion}
                    data-testid="next-question-btn"
                    className="btn btn-primary"
                    style={{ width: '100%', minHeight: '60px', fontSize: '1.2rem', fontWeight: 900, marginTop: '16px' }}
                  >
                    {isLastQuestion ? t('quizSeeScoreBtn') : `${t('quizNextQuestionBtn')} ➔`}
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="card" style={{ textAlign: 'center', padding: '30px' }}>
              <button onClick={handleStartNewRound} className="btn btn-primary" style={{ minHeight: '56px', fontSize: '1.15rem' }}>
                {t('quizStartRoundBtn')}
              </button>
            </div>
          )}

          {/* Reset Confirmation Modal */}
          {showResetConfirm && (
            <div data-testid="reset-confirm-modal" className="modal-overlay">
              <div className="modal-content" style={{ maxWidth: '440px', textAlign: 'center' }}>
                <AlertTriangle size={44} color="var(--color-danger)" style={{ margin: '0 auto 12px' }} />
                <h4 style={{ fontSize: '1.35rem', fontWeight: 900, marginBottom: '8px' }}>
                  {t('quizResetModalTitle')}
                </h4>
                <p style={{ fontSize: '1rem', color: 'var(--color-text-muted)', marginBottom: '20px' }}>
                  {t('quizResetModalDesc')}
                </p>
                <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
                  <button
                    onClick={handleResetHistory}
                    data-testid="reset-confirm-yes-btn"
                    className="btn btn-danger"
                    style={{ minHeight: '48px', padding: '10px 20px', fontWeight: 800 }}
                  >
                    {t('quizResetConfirmYes')}
                  </button>
                  <button
                    onClick={() => setShowResetConfirm(false)}
                    data-testid="reset-confirm-cancel-btn"
                    className="btn btn-secondary"
                    style={{ minHeight: '48px', padding: '10px 20px' }}
                  >
                    {t('quizResetConfirmCancel')}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ======================================================== */}
      {/* TAB 2: CHECK A SUSPICIOUS MESSAGE TOOL */}
      {/* ======================================================== */}
      {activeTab === 'checker' && (
        <div className="card" style={{ padding: '24px' }}>
          <h3 style={{ fontSize: '1.35rem', fontWeight: 900, marginBottom: '6px' }}>
            🔍 {t('checkerTitle')}
          </h3>
          <p style={{ fontSize: '1.05rem', color: 'var(--color-text-muted)', marginBottom: '16px' }}>
            {t('checkerDesc')}
          </p>

          <textarea
            value={messageInput}
            onChange={(e) => setMessageInput(e.target.value)}
            placeholder={t('checkerPlaceholder')}
            style={{
              width: '100%',
              minHeight: '120px',
              padding: '16px',
              fontSize: '1.1rem',
              borderRadius: '14px',
              border: '2px solid var(--color-border)',
              backgroundColor: 'var(--color-bg)',
              color: 'var(--color-text)',
              fontFamily: 'inherit',
              marginBottom: '16px'
            }}
          />

          <button
            onClick={handleCheckMessage}
            disabled={checkLoading || !messageInput.trim()}
            className="btn btn-primary"
            style={{ minHeight: '52px', fontSize: '1.1rem', fontWeight: 800, gap: '8px' }}
          >
            {checkLoading ? <Sparkles size={20} className="spin" /> : <Search size={20} />}
            <span>{checkLoading ? t('checkerLoading') : t('checkerBtn')}</span>
          </button>

          {checkResult && (
            <div
              style={{
                marginTop: '20px',
                padding: '20px',
                borderRadius: '16px',
                border: `3px solid ${
                  checkResult.riskLevel === 'high'
                    ? 'var(--color-danger)'
                    : checkResult.riskLevel === 'medium'
                    ? 'var(--color-accent)'
                    : 'var(--color-success)'
                }`,
                backgroundColor:
                  checkResult.riskLevel === 'high'
                    ? 'var(--color-danger-bg)'
                    : checkResult.riskLevel === 'medium'
                    ? 'var(--color-bg)'
                    : 'var(--color-success-bg)'
              }}
            >
              <h4
                style={{
                  fontSize: '1.25rem',
                  fontWeight: 900,
                  color:
                    checkResult.riskLevel === 'high'
                      ? 'var(--color-danger)'
                      : checkResult.riskLevel === 'medium'
                      ? 'var(--color-accent)'
                      : 'var(--color-success)',
                  marginBottom: '8px'
                }}
              >
                {checkResult.verdict}
              </h4>

              {checkResult.redFlags?.length > 0 && (
                <div style={{ marginBottom: '12px' }}>
                  <strong style={{ fontSize: '0.95rem', display: 'block', marginBottom: '4px' }}>
                    {t('checkerFlagsLabel')}
                  </strong>
                  <ul style={{ margin: 0, paddingLeft: '20px' }}>
                    {checkResult.redFlags.map((flag, i) => (
                      <li key={i} style={{ fontSize: '0.95rem', marginBottom: '2px' }}>
                        {flag}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <p style={{ fontSize: '0.95rem', fontWeight: 700, margin: 0 }}>
                💡 {t('checkerAdviceLabel')} {checkResult.advice}
              </p>
            </div>
          )}
        </div>
      )}

      {/* ======================================================== */}
      {/* TAB 3: FRAUD LESSONS */}
      {/* ======================================================== */}
      {activeTab === 'lessons' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div className="card" style={{ padding: '22px' }}>
            <h3 style={{ fontSize: '1.3rem', fontWeight: 900, color: 'var(--color-danger)', marginBottom: '6px' }}>
              {t('fraudLessons1Title')}
            </h3>
            <p style={{ fontSize: '1rem', lineHeight: 1.5 }}>{t('fraudLessons1Desc')}</p>
          </div>

          <div className="card" style={{ padding: '22px' }}>
            <h3 style={{ fontSize: '1.3rem', fontWeight: 900, color: 'var(--color-accent)', marginBottom: '6px' }}>
              {t('fraudLessons2Title')}
            </h3>
            <p style={{ fontSize: '1rem', lineHeight: 1.5 }}>{t('fraudLessons2Desc')}</p>
          </div>

          <div className="card" style={{ padding: '22px' }}>
            <h3 style={{ fontSize: '1.3rem', fontWeight: 900, color: 'var(--color-success)', marginBottom: '6px' }}>
              {t('fraudLessons3Title')}
            </h3>
            <p style={{ fontSize: '1rem', lineHeight: 1.5 }}>{t('fraudLessons3Desc')}</p>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* TAB 4: HELPLINE 1930 & REPORTING */}
      {/* ======================================================== */}
      {activeTab === 'reporting' && (
        <div className="card" style={{ padding: '28px' }}>
          <h3 style={{ fontSize: '1.5rem', fontWeight: 900, color: 'var(--color-danger)', marginBottom: '8px' }}>
            🚨 {t('reportingTitle')}
          </h3>
          <p style={{ fontSize: '1.05rem', color: 'var(--color-text-muted)', marginBottom: '20px' }}>
            {t('reportingDesc')}
          </p>

          <div
            style={{
              backgroundColor: 'var(--color-danger-bg)',
              border: '3px solid var(--color-danger)',
              borderRadius: '18px',
              padding: '24px',
              textAlign: 'center',
              marginBottom: '20px'
            }}
          >
            <h4 style={{ fontSize: '1.8rem', fontWeight: 900, color: 'var(--color-danger)', margin: '0 0 10px' }}>
              {t('reportingHelplineTitle')}
            </h4>
            <a
              href="tel:1930"
              className="btn btn-danger"
              style={{ minHeight: '56px', fontSize: '1.25rem', fontWeight: 900, padding: '12px 32px', gap: '10px' }}
            >
              <Phone size={24} />
              <span>{t('reportingCallBtn')}</span>
            </a>
          </div>

          <div style={{ fontSize: '1rem', lineHeight: 1.6 }}>
            <strong>{t('reportingStepsTitle')}</strong>
            <ol style={{ paddingLeft: '22px', marginTop: '6px' }}>
              <li>{t('reportingStep1')}</li>
              <li>{t('reportingStep2')}</li>
              <li>{t('reportingStep3')}</li>
            </ol>
          </div>
        </div>
      )}
    </div>
  );
}
