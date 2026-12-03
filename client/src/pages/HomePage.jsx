import React, { useState, useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { useAccessibility } from '../context/AccessibilityContext';
import ReadAloudPlayer from '../components/common/ReadAloudPlayer';
import { getTodayTip } from '../data/dailyTips';
import { ttsService } from '../services/ttsService';
import { syncDailyDictionaryState, getDictionaryUserKey, getLocalDateString } from '../services/dictionaryStorage';
import {
  BookOpen,
  Mic,
  Gamepad2,
  ShieldCheck,
  Users,
  HelpCircle,
  Award,
  Sparkles,
  SlidersHorizontal,
  Flame,
  CheckCircle2,
  Lightbulb,
  Heart,
  Volume2,
  ArrowRight
} from 'lucide-react';

export default function HomePage({ navigateTo }) {
  const { t, currentLanguage } = useLanguage();
  const { user, completedLessons } = useAuth();
  const { voiceSpeed } = useAccessibility();

  const todayTip = getTodayTip();
  const todayKey = getLocalDateString();
  const userKey = getDictionaryUserKey(user);

  // Daily Challenge state
  const [challengeDone, setChallengeDone] = useState(false);
  const [streakCount, setStreakCount] = useState(3);
  const [showCelebration, setShowCelebration] = useState(false);
  const [wordOfTheDay, setWordOfTheDay] = useState(null);

  useEffect(() => {
    let active = true;
    syncDailyDictionaryState(userKey, currentLanguage).then((res) => {
      if (active && res && res.wordOfTheDay) {
        setWordOfTheDay(res.wordOfTheDay);
      }
    }).catch(() => {});
    return () => { active = false; };
  }, [userKey, currentLanguage]);

  useEffect(() => {
    try {
      const savedDate = localStorage.getItem('digital_saathi_challenge_date');
      const savedStreak = localStorage.getItem('digital_saathi_streak');
      if (savedDate === todayKey) {
        setChallengeDone(true);
      }
      if (savedStreak) {
        setStreakCount(parseInt(savedStreak, 10) || 3);
      }
    } catch {
      // Safe fallback
    }
  }, [todayKey]);

  const handleCompleteChallenge = () => {
    const newStreak = streakCount + 1;
    setChallengeDone(true);
    setStreakCount(newStreak);
    setShowCelebration(true);
    try {
      localStorage.setItem('digital_saathi_challenge_date', todayKey);
      localStorage.setItem('digital_saathi_streak', newStreak.toString());
    } catch {
      // Safe fallback
    }
    setTimeout(() => setShowCelebration(false), 3000);
  };

  const greetingName = user?.name ? user.name : 'Namaste';

  // Get localized tip text
  const tipTitle = currentLanguage === 'kn' ? (todayTip.titleKn || todayTip.title) :
                   currentLanguage === 'hi' ? (todayTip.titleHi || todayTip.title) :
                   currentLanguage === 'te' ? (todayTip.titleTe || todayTip.title) :
                   currentLanguage === 'ta' ? (todayTip.titleTa || todayTip.title) :
                   currentLanguage === 'ml' ? (todayTip.titleMl || todayTip.title) :
                   todayTip.title;

  const tipText = currentLanguage === 'kn' ? (todayTip.tipKn || todayTip.tip) :
                  currentLanguage === 'hi' ? (todayTip.tipHi || todayTip.tip) :
                  currentLanguage === 'te' ? (todayTip.tipTe || todayTip.tip) :
                  currentLanguage === 'ta' ? (todayTip.tipTa || todayTip.tip) :
                  currentLanguage === 'ml' ? (todayTip.tipMl || todayTip.tip) :
                  todayTip.tip;

  const challengeText = currentLanguage === 'kn' ? (todayTip.challengeKn || todayTip.challenge) :
                        todayTip.challenge;

  const pageNarration = `${t('welcomeBack')}! ${greetingName}. ${t('appTagline')}. Today's Digital Tip is: ${tipTitle}. ${tipText}. Today's tiny challenge is: ${challengeText}. Choose what you want to do today: Learn Digital Skills, Ask Saathi, Practice Zone, Stay Safe, Family and Volunteers, or Help and Dictionary.`;

  return (
    <div className="home-container">
      {/* Read Page Aloud Bar */}
      <ReadAloudPlayer contentToRead={pageNarration} title="Home Overview" />

      {/* Warm Elderly Greeting Card */}
      <div
        className="card"
        style={{
          background: 'linear-gradient(135deg, var(--color-surface) 0%, var(--color-primary-light) 100%)',
          borderColor: 'var(--color-primary)',
          padding: '24px',
          marginBottom: '20px'
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
          <div>
            <span style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--color-primary)' }}>
              🙏 {t('welcomeBack')}
            </span>
            <h2 style={{ fontSize: '1.7rem', fontWeight: 900, marginTop: '4px', lineHeight: 1.2 }}>
              {greetingName}
            </h2>
            <p style={{ fontSize: '1.05rem', color: 'var(--color-text-muted)', marginTop: '4px' }}>
              {t('appTagline')}
            </p>
          </div>

          <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
            {/* Daily Streak Badge */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              backgroundColor: '#fff7ed',
              border: '2px solid #f97316',
              padding: '10px 16px',
              borderRadius: '16px'
            }}>
              <Flame size={26} color="#f97316" />
              <div>
                <span style={{ fontSize: '0.8rem', color: '#c2410c', fontWeight: 800, display: 'block' }}>
                  DAY STREAK
                </span>
                <strong style={{ fontSize: '1.2rem', color: '#ea580c' }}>
                  🔥 {streakCount} Days
                </strong>
              </div>
            </div>

            {completedLessons.length > 0 && (
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                backgroundColor: 'var(--color-surface)',
                border: '2px solid var(--color-success)',
                padding: '10px 16px',
                borderRadius: '16px'
              }}>
                <Award size={26} color="var(--color-success)" />
                <div>
                  <span style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', display: 'block' }}>
                    {t('completedLessonsCount')}
                  </span>
                  <strong style={{ fontSize: '1.2rem', color: 'var(--color-success)' }}>
                    {completedLessons.length}
                  </strong>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ======================================================== */}
      {/* DAILY TIP OF THE DAY & TINY CHALLENGE */}
      {/* ======================================================== */}
      <div className="card" style={{
        padding: '24px',
        marginBottom: '24px',
        backgroundColor: '#ffffff',
        border: '3px solid #f59e0b',
        borderRadius: '20px',
        boxShadow: 'var(--shadow)'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '10px', marginBottom: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{
              fontSize: '0.8rem',
              fontWeight: 900,
              backgroundColor: '#fef3c7',
              color: '#b45309',
              padding: '4px 12px',
              borderRadius: '12px',
              textTransform: 'uppercase'
            }}>
              💡 {todayTip.categoryName} • Tip of the Day
            </span>
          </div>

          <span style={{ fontSize: '0.85rem', color: '#64748b', fontWeight: 700 }}>
            Daily Digital Habit
          </span>
        </div>

        <h3 style={{ fontSize: '1.35rem', fontWeight: 900, color: '#0f172a', marginBottom: '8px' }}>
          {tipTitle}
        </h3>

        <p style={{ fontSize: '1.05rem', color: '#334155', lineHeight: 1.55, marginBottom: '18px', fontWeight: 600 }}>
          {tipText}
        </p>

        {/* Tiny Challenge Box */}
        <div style={{
          backgroundColor: '#f8fafc',
          border: '2px dashed #f59e0b',
          borderRadius: '16px',
          padding: '16px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '12px'
        }}>
          <div>
            <span style={{ fontSize: '0.85rem', fontWeight: 900, color: '#b45309', display: 'block' }}>
              🎯 TODAY'S 1-MINUTE CHALLENGE (ಇಂದಿನ ಪುಟ್ಟ ಸವಾಲು)
            </span>
            <p style={{ fontSize: '1rem', color: '#0f172a', fontWeight: 700, margin: '4px 0 0' }}>
              {challengeText}
            </p>
          </div>

          {challengeDone ? (
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              backgroundColor: '#dcfce7',
              border: '2px solid #22c55e',
              padding: '8px 18px',
              borderRadius: '14px',
              color: '#15803d',
              fontWeight: 900,
              fontSize: '0.95rem'
            }}>
              <CheckCircle2 size={20} />
              <span>Challenge Complete! 🎉</span>
            </div>
          ) : (
            <button
              onClick={handleCompleteChallenge}
              className="btn btn-primary"
              style={{
                minHeight: '48px',
                fontSize: '1rem',
                fontWeight: 900,
                backgroundColor: '#f59e0b',
                borderColor: '#f59e0b',
                color: '#000000',
                gap: '8px'
              }}
            >
              <Sparkles size={18} />
              <span>Complete Challenge (+10 pts)</span>
            </button>
          )}
        </div>

        {showCelebration && (
          <div style={{
            marginTop: '12px',
            padding: '10px',
            backgroundColor: '#dcfce7',
            borderRadius: '12px',
            color: '#15803d',
            fontWeight: 800,
            textAlign: 'center',
            fontSize: '1rem'
          }}>
            🌟 Fantastic job! Streak increased to {streakCount} days! Keep shining!
          </div>
        )}
      </div>

      {/* ======================================================== */}
      {/* WORD OF THE DAY (SYNCED WITH DIGITAL DICTIONARY)         */}
      {/* ======================================================== */}
      {wordOfTheDay && (
        <div
          className="card"
          data-testid="home-word-of-the-day"
          style={{
            padding: '22px',
            marginBottom: '24px',
            backgroundColor: 'var(--color-surface)',
            border: '3px solid var(--color-primary)',
            borderRadius: '20px',
            boxShadow: 'var(--shadow)'
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '10px' }}>
            <span style={{
              fontSize: '0.85rem',
              fontWeight: 900,
              backgroundColor: 'var(--color-primary-light)',
              color: 'var(--color-primary)',
              border: '1px solid var(--color-border)',
              padding: '4px 12px',
              borderRadius: '12px',
              textTransform: 'uppercase'
            }}>
              📖 {t('dictWordOfTheDay')}
            </span>
            <span style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--color-text-muted)' }}>
              {t(`dictCat${(wordOfTheDay.category || 'basics').charAt(0).toUpperCase() + (wordOfTheDay.category || 'basics').slice(1)}`)}
            </span>
          </div>

          <h3 style={{ fontSize: '1.4rem', fontWeight: 900, color: 'var(--color-text)', marginBottom: '4px' }}>
            {wordOfTheDay.title}
          </h3>
          {currentLanguage !== 'en' && wordOfTheDay.englishTerm && wordOfTheDay.englishTerm !== wordOfTheDay.title && (
            <p style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--color-primary)', marginBottom: '8px' }}>
              {t('dictEnglishLabel')} {wordOfTheDay.englishTerm}
            </p>
          )}

          <p style={{ fontSize: '1.05rem', color: 'var(--color-text)', lineHeight: 1.55, marginBottom: '14px', fontWeight: 600 }}>
            {wordOfTheDay.simpleMeaning}
          </p>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
            <button
              type="button"
              onClick={() => {
                const text = `${wordOfTheDay.title}. ${wordOfTheDay.simpleMeaning}${wordOfTheDay.example ? ` ${t('dictExampleLabel')} ${wordOfTheDay.example}` : ''}`;
                ttsService.speak(text, currentLanguage, voiceSpeed);
              }}
              className="btn btn-secondary"
              style={{ minHeight: '48px', fontSize: '0.98rem', gap: '8px' }}
            >
              <Volume2 size={20} />
              <span>{t('dictListenWordBtn')}</span>
            </button>

            <button
              type="button"
              onClick={() => navigateTo('dictionary')}
              className="btn btn-primary"
              style={{ minHeight: '48px', fontSize: '0.98rem', gap: '8px' }}
            >
              <span>{t('dictViewInDict')}</span>
              <ArrowRight size={18} />
            </button>
          </div>
        </div>
      )}

      {/* 6 Big Elderly-Friendly Action Tiles */}
      <h3 style={{ fontSize: '1.3rem', fontWeight: 800, marginTop: '10px', marginBottom: '8px' }}>
        What would you like to do? (ಏನು ಕಲಿಯಬೇಕು? / क्या करना चाहेंगे?)
      </h3>

      <div className="home-tiles-grid" role="navigation" aria-label="Main Navigation Tiles">
        {/* Tile 1: Learn Digital Skills */}
        <button
          onClick={() => navigateTo('learn')}
          className="home-tile"
          aria-label={t('tileLearn')}
        >
          <div className="tile-icon-container">
            <BookOpen size={34} />
          </div>
          <h4 className="tile-title">{t('tileLearn')}</h4>
          <p className="tile-desc">{t('tileLearnDesc')}</p>
        </button>

        {/* Tile 2: Ask Saathi (Voice) */}
        <button
          onClick={() => navigateTo('voiceSaathi')}
          className="home-tile"
          aria-label={t('tileAsk')}
        >
          <div className="tile-icon-container" style={{ color: '#0284c7', backgroundColor: '#e0f2fe' }}>
            <Mic size={34} />
          </div>
          <h4 className="tile-title">{t('tileAsk')}</h4>
          <p className="tile-desc">{t('tileAskDesc')}</p>
        </button>

        {/* Tile 3: Practice Zone */}
        <button
          onClick={() => navigateTo('practice')}
          className="home-tile"
          aria-label={t('tilePractice')}
        >
          <div className="tile-icon-container" style={{ color: '#7c3aed', backgroundColor: '#f3e8ff' }}>
            <Gamepad2 size={34} />
          </div>
          <h4 className="tile-title">{t('tilePractice')}</h4>
          <p className="tile-desc">{t('tilePracticeDesc')}</p>
        </button>

        {/* Tile 4: Stay Safe (Cyber Shield) */}
        <button
          onClick={() => navigateTo('cyberShield')}
          className="home-tile"
          aria-label={t('tileSafety')}
        >
          <div className="tile-icon-container" style={{ color: '#b91c1c', backgroundColor: '#fef2f2' }}>
            <ShieldCheck size={34} />
          </div>
          <h4 className="tile-title">{t('tileSafety')}</h4>
          <p className="tile-desc">{t('tileSafetyDesc')}</p>
        </button>

        {/* Tile 5: Family & Volunteers */}
        <button
          onClick={() => navigateTo('community')}
          className="home-tile"
          aria-label={t('tileCommunity')}
        >
          <div className="tile-icon-container" style={{ color: '#059669', backgroundColor: '#d1fae5' }}>
            <Users size={34} />
          </div>
          <h4 className="tile-title">{t('tileCommunity')}</h4>
          <p className="tile-desc">{t('tileCommunityDesc')}</p>
        </button>

        {/* Tile 6: Help & Dictionary */}
        <button
          onClick={() => navigateTo('dictionary')}
          className="home-tile"
          aria-label={t('tileHelp')}
        >
          <div className="tile-icon-container" style={{ color: '#d97706', backgroundColor: '#fef3c7' }}>
            <HelpCircle size={34} />
          </div>
          <h4 className="tile-title">{t('tileHelp')}</h4>
          <p className="tile-desc">{t('tileHelpDesc')}</p>
        </button>
      </div>

      {/* Quick Accessibility Settings Button */}
      <div style={{ marginTop: '24px' }}>
        <button
          onClick={() => navigateTo('accessibility')}
          className="btn btn-secondary"
          style={{ width: '100%', justifyContent: 'center', gap: '10px' }}
        >
          <SlidersHorizontal size={22} />
          <span>{t('accessibilityCenter')}</span>
        </button>
      </div>
    </div>
  );
}
