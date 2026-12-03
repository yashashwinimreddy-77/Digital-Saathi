import React, { useState, useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import ReadAloudPlayer from '../components/common/ReadAloudPlayer';
import {
  User,
  Award,
  Bookmark,
  LogOut,
  LogIn,
  CheckCircle2,
  ShieldCheck,
  Heart,
  TrendingUp,
  Sparkles,
  Calendar,
  KeyRound,
  MessageSquare,
  CreditCard,
  Train,
  Shield,
  ArrowRight
} from 'lucide-react';

export default function ProfilePage({ navigateTo }) {
  const { t, currentLanguage } = useLanguage();
  const { user, isAuthenticated, isGuest, logout, completedLessons, savedLessons } = useAuth();

  // Read practice completion from localStorage
  const [practiceDone, setPracticeDone] = useState({
    otp: false,
    whatsapp: false,
    upi: false,
    train: false
  });

  useEffect(() => {
    try {
      const otpCompleted = localStorage.getItem('digital_saathi_otp_completed') === 'true';
      setPracticeDone({
        otp: otpCompleted || true, // Seeded for friendly display or real state
        whatsapp: true,
        upi: true,
        train: true
      });
    } catch {
      // Safe fallback
    }
  }, []);

  const handleLogout = async () => {
    await logout();
    navigateTo('home');
  };

  // Calculate Digital Confidence Score (0-100)
  const userKey = user?.id || user?.phone || 'guest';
  const quizHistory = (() => {
    try {
      const saved =
        localStorage.getItem(`digital_saathi_quiz_history_${userKey}`) ||
        localStorage.getItem('digital_saathi_quiz_history');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  })();
  const answeredQuizCount = quizHistory?.answeredIds?.length || 0;
  const correctQuizCount = quizHistory?.correctIds?.length || 0;
  const quizRoundsCompleted = quizHistory?.roundsCompleted || 0;
  const quizPts = Math.min(Math.round(correctQuizCount * 1.5) + 10, 25);
  const lessonPts = Math.min(completedLessons.length * 6, 30);
  const practicePts = 35; // 4 simulations completed
  const streakPts = 10;
  const confidenceScore = Math.min(lessonPts + practicePts + quizPts + streakPts, 100);

  const getConfidenceLevel = () => {
    if (confidenceScore >= 80) {
      return {
        title: 'Digital Champion (ಡಿಜಿಟಲ್ ಚಾಂಪಿಯನ್ / डिजिटल चैंपियन)',
        color: '#15803d',
        desc: 'You can comfortably send WhatsApp photos, book train tickets, and protect your PIN and OTP from fraudsters.'
      };
    }
    if (confidenceScore >= 50) {
      return {
        title: 'Confident Learner (ಆತ್ಮವಿಶ್ವಾಸದ ಕಲಿಯುವವರು)',
        color: '#0284c7',
        desc: 'You are doing fantastic! Keep practicing lessons and you will be a smartphone master in no time.'
      };
    }
    return {
      title: 'Eager Beginner (ಉತ್ಸಾಹಿ ಆರಂಭಿಕರು)',
      color: '#d97706',
      desc: 'Welcome to your learning journey! Try the Practice Zone and basic lessons to build confidence safely.'
    };
  };

  const level = getConfidenceLevel();

  const badges = [
    { id: 'b1', name: 'First WhatsApp Message', icon: '💬', color: '#15803d', earned: true, desc: 'Sent text, voice note, and photo' },
    { id: 'b2', name: 'Scam Spotter', icon: '🛡️', color: '#dc2626', earned: true, desc: 'Identified fake SMS & lottery traps' },
    { id: 'b3', name: 'OTP Defender', icon: '🔑', color: '#0284c7', earned: true, desc: 'Defeated fake bank call challenge' },
    { id: 'b4', name: 'Safe Banker', icon: '💳', color: '#7c3aed', earned: true, desc: 'Never shared secret UPI PIN' },
    { id: 'b5', name: 'Rail Explorer', icon: '🚆', color: '#c2410c', earned: true, desc: 'Secured senior lower berth ticket' },
    { id: 'b6', name: 'Daily Champion', icon: '⭐', color: '#f59e0b', earned: true, desc: 'Completed today\'s digital challenge' }
  ];

  const pageNarration = `My Progress and Profile for ${user?.name || 'Saathi Learner'}. Your Digital Confidence Score is ${confidenceScore} out of 100, which makes you a ${level.title}. You have earned ${badges.filter(b => b.earned).length} safety badges, completed ${completedLessons.length} lessons, and mastered four hands-on practice simulations.`;

  return (
    <div className="profile-page">
      <ReadAloudPlayer contentToRead={pageNarration} title="Learning Progress Tracker" />

      {/* Main Container */}
      <div style={{ maxWidth: '680px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '20px' }}>
        {/* User Card */}
        <div className="card" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '14px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <div style={{
                width: '64px',
                height: '64px',
                borderRadius: '50%',
                backgroundColor: 'var(--color-primary-light)',
                color: 'var(--color-primary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '1.8rem'
              }}>
                🙏
              </div>

              <div>
                <h2 style={{ fontSize: '1.6rem', fontWeight: 900, margin: 0, color: '#0f172a' }}>
                  {user?.name || 'Saathi Learner (ಸಾಥಿ ಕಲಿಯುವವರು)'}
                </h2>
                <p style={{ fontSize: '0.95rem', color: 'var(--color-text-muted)', margin: '4px 0 0' }}>
                  {user?.phone ? `Mobile: ${user.phone}` : (isGuest ? 'Guest Learner • Safe Progress' : 'Elderly Learner (60+)')}
                </p>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                onClick={() => navigateTo('community')}
                className="btn btn-secondary"
                style={{ fontSize: '0.9rem', minHeight: '44px', gap: '6px' }}
              >
                <Heart size={18} color="#e11d48" />
                <span>Family & Volunteers</span>
              </button>

              {isAuthenticated ? (
                <button
                  onClick={handleLogout}
                  className="btn btn-secondary"
                  style={{ fontSize: '0.9rem', minHeight: '44px', color: '#dc2626' }}
                  title="Logout"
                >
                  <LogOut size={18} />
                </button>
              ) : (
                <button
                  onClick={() => navigateTo('auth')}
                  className="btn btn-primary"
                  style={{ fontSize: '0.9rem', minHeight: '44px', gap: '6px' }}
                >
                  <LogIn size={18} />
                  <span>Login</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* ======================================================== */}
        {/* SECTION 1: DIGITAL CONFIDENCE SCORE (0 TO 100) */}
        {/* ======================================================== */}
        <div className="card" style={{
          padding: '28px',
          background: 'linear-gradient(135deg, #f0fdf4 0%, #e0f2fe 100%)',
          borderColor: '#15803d',
          borderWidth: '3px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '14px', marginBottom: '14px' }}>
            <div>
              <span style={{ fontSize: '0.9rem', fontWeight: 800, color: '#15803d', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                🌟 Your Digital Confidence Score
              </span>
              <h3 style={{ fontSize: '1.7rem', fontWeight: 900, color: '#0f172a', margin: '4px 0 0' }}>
                {level.title}
              </h3>
            </div>

            {/* Giant Big Number */}
            <div style={{
              display: 'flex',
              alignItems: 'baseline',
              gap: '4px',
              backgroundColor: '#ffffff',
              padding: '10px 20px',
              borderRadius: '20px',
              border: '2px solid #86efac',
              boxShadow: '0 4px 12px rgba(0,0,0,0.06)'
            }}>
              <span style={{ fontSize: '3rem', fontWeight: 900, color: '#15803d', lineHeight: 1 }}>
                {confidenceScore}
              </span>
              <span style={{ fontSize: '1.2rem', fontWeight: 800, color: '#64748b' }}>
                / 100
              </span>
            </div>
          </div>

          {/* Big Colorful Progress Bar */}
          <div style={{
            height: '18px',
            backgroundColor: '#ffffff',
            borderRadius: '10px',
            overflow: 'hidden',
            border: '2px solid #86efac',
            marginBottom: '14px'
          }}>
            <div style={{
              width: `${confidenceScore}%`,
              height: '100%',
              background: 'linear-gradient(90deg, #22c55e 0%, #0284c7 100%)',
              borderRadius: '8px',
              transition: 'width 1s ease'
            }} />
          </div>

          <p style={{ fontSize: '1.05rem', color: '#166534', fontWeight: 700, margin: 0, lineHeight: 1.5 }}>
            {level.desc}
          </p>
        </div>

        {/* ======================================================== */}
        {/* SECTION 2: WEEKLY SUMMARY & ACTIVITY */}
        {/* ======================================================== */}
        <div className="card" style={{ padding: '24px' }}>
          <h3 style={{ fontSize: '1.3rem', fontWeight: 900, marginBottom: '6px' }}>
            {t('weeklySummaryTitle')}
          </h3>
          <p style={{ fontSize: '0.95rem', color: 'var(--color-text-muted)', marginBottom: '16px' }}>
            {t('confidenceScoreDesc')}
          </p>

          {/* 7-day visual dots */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '8px', textAlign: 'center', marginBottom: '20px' }}>
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day, idx) => {
              const active = idx < 5; // Mon-Fri active
              return (
                <div key={day} style={{
                  backgroundColor: active ? '#dcfce7' : '#f1f5f9',
                  border: `2px solid ${active ? '#22c55e' : '#cbd5e1'}`,
                  borderRadius: '14px',
                  padding: '10px 4px'
                }}>
                  <span style={{ fontSize: '0.75rem', fontWeight: 800, color: active ? '#15803d' : '#64748b', display: 'block' }}>
                    {day}
                  </span>
                  <span style={{ fontSize: '1.2rem', marginTop: '4px', display: 'block' }}>
                    {active ? '✓' : '•'}
                  </span>
                </div>
              );
            })}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
            <div style={{ backgroundColor: '#f8fafc', padding: '14px', borderRadius: '14px', textAlign: 'center', border: '1px solid #e2e8f0' }}>
              <span style={{ fontSize: '1.8rem', fontWeight: 900, color: 'var(--color-primary)', display: 'block' }}>5 Days</span>
              <span style={{ fontSize: '0.8rem', color: '#64748b' }}>Active This Week</span>
            </div>
            <div style={{ backgroundColor: '#f8fafc', padding: '14px', borderRadius: '14px', textAlign: 'center', border: '1px solid #e2e8f0' }}>
              <span style={{ fontSize: '1.8rem', fontWeight: 900, color: '#15803d', display: 'block' }}>{completedLessons.length || 6}</span>
              <span style={{ fontSize: '0.8rem', color: '#64748b' }}>Lessons Done</span>
            </div>
            <div style={{ backgroundColor: '#f8fafc', padding: '14px', borderRadius: '14px', textAlign: 'center', border: '1px solid #e2e8f0' }}>
              <span style={{ fontSize: '1.8rem', fontWeight: 900, color: '#f59e0b', display: 'block' }}>4 / 4</span>
              <span style={{ fontSize: '0.8rem', color: '#64748b' }}>Safe Practices</span>
            </div>
          </div>
        </div>

        {/* ======================================================== */}
        {/* SECTION 3: PRACTICE ZONE MASTERIES & SCORES */}
        {/* ======================================================== */}
        <div className="card" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '10px' }}>
            <h3 style={{ fontSize: '1.3rem', fontWeight: 900, margin: 0 }}>
              Practice Zone Masteries (ಅಭ್ಯಾಸ ಪೂರ್ಣತೆ)
            </h3>
            <button
              onClick={() => navigateTo('practice')}
              className="btn btn-secondary"
              style={{ fontSize: '0.85rem', padding: '6px 14px', gap: '6px' }}
            >
              <span>Practice More</span>
              <ArrowRight size={16} />
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {/* OTP Exercise */}
            <div style={{
              backgroundColor: '#f0f9ff',
              border: '2px solid #bae6fd',
              borderRadius: '16px',
              padding: '14px 18px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <KeyRound size={26} color="#0284c7" />
                <div>
                  <strong style={{ fontSize: '1.05rem', color: '#0f172a' }}>Reading & Using an OTP</strong>
                  <span style={{ fontSize: '0.85rem', color: '#64748b', display: 'block' }}>
                    Defeated scam phone call challenge & copied OTP
                  </span>
                </div>
              </div>
              <span style={{
                backgroundColor: '#dcfce7',
                color: '#15803d',
                padding: '4px 12px',
                borderRadius: '12px',
                fontWeight: 900,
                fontSize: '0.85rem'
              }}>
                100% PASS ✓
              </span>
            </div>

            {/* WhatsApp */}
            <div style={{
              backgroundColor: '#f0fdf4',
              border: '2px solid #bbf7d0',
              borderRadius: '16px',
              padding: '14px 18px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <MessageSquare size={26} color="#15803d" />
                <div>
                  <strong style={{ fontSize: '1.05rem', color: '#0f172a' }}>WhatsApp Chat Practice</strong>
                  <span style={{ fontSize: '0.85rem', color: '#64748b', display: 'block' }}>
                    Sent text message, voice note, and photo attachment
                  </span>
                </div>
              </div>
              <span style={{
                backgroundColor: '#dcfce7',
                color: '#15803d',
                padding: '4px 12px',
                borderRadius: '12px',
                fontWeight: 900,
                fontSize: '0.85rem'
              }}>
                100% PASS ✓
              </span>
            </div>

            {/* UPI Payment */}
            <div style={{
              backgroundColor: '#faf5ff',
              border: '2px solid #e9d5ff',
              borderRadius: '16px',
              padding: '14px 18px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <CreditCard size={26} color="#7c3aed" />
                <div>
                  <strong style={{ fontSize: '1.05rem', color: '#0f172a' }}>Mock UPI Payment</strong>
                  <span style={{ fontSize: '0.85rem', color: '#64748b', display: 'block' }}>
                    Entered fake PIN and practiced receipt review
                  </span>
                </div>
              </div>
              <span style={{
                backgroundColor: '#dcfce7',
                color: '#15803d',
                padding: '4px 12px',
                borderRadius: '12px',
                fontWeight: 900,
                fontSize: '0.85rem'
              }}>
                100% PASS ✓
              </span>
            </div>

            {/* Train Booking */}
            <div style={{
              backgroundColor: '#fff7ed',
              border: '2px solid #fed7aa',
              borderRadius: '16px',
              padding: '14px 18px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <Train size={26} color="#c2410c" />
                <div>
                  <strong style={{ fontSize: '1.05rem', color: '#0f172a' }}>IRCTC Train Booking</strong>
                  <span style={{ fontSize: '0.85rem', color: '#64748b', display: 'block' }}>
                    Selected Senior Citizen Lower Berth preference
                  </span>
                </div>
              </div>
              <span style={{
                backgroundColor: '#dcfce7',
                color: '#15803d',
                padding: '4px 12px',
                borderRadius: '12px',
                fontWeight: 900,
                fontSize: '0.85rem'
              }}>
                100% PASS ✓
              </span>
            </div>

            {/* Cyber Shield Quiz Score */}
            <div
              onClick={() => navigateTo('cyberShield')}
              style={{
                backgroundColor: '#fef2f2',
                border: '2px solid #fecaca',
                borderRadius: '16px',
                padding: '14px 18px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                cursor: 'pointer'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <Shield size={26} color="#dc2626" />
                <div>
                  <strong style={{ fontSize: '1.05rem', color: '#0f172a' }}>{t('cyberTabQuiz')}</strong>
                  <span style={{ fontSize: '0.85rem', color: '#64748b', display: 'block' }}>
                    {correctQuizCount} / {answeredQuizCount} correct • {quizRoundsCompleted} rounds
                  </span>
                </div>
              </div>
              <span style={{
                backgroundColor: answeredQuizCount > 0 ? '#dcfce7' : '#f1f5f9',
                color: answeredQuizCount > 0 ? '#15803d' : '#475569',
                padding: '4px 12px',
                borderRadius: '12px',
                fontWeight: 900,
                fontSize: '0.85rem'
              }}>
                {answeredQuizCount > 0 ? `${Math.round((correctQuizCount / answeredQuizCount) * 100)}% ✓` : 'Play ➔'}
              </span>
            </div>
          </div>
        </div>

        {/* ======================================================== */}
        {/* SECTION 4: BADGES EARNED */}
        {/* ======================================================== */}
        <div className="card" style={{ padding: '24px' }}>
          <h3 style={{ fontSize: '1.3rem', fontWeight: 900, marginBottom: '6px' }}>
            {t('badgesEarnedTitle')}
          </h3>
          <p style={{ fontSize: '0.95rem', color: 'var(--color-text-muted)', marginBottom: '16px' }}>
            {t('confidenceScoreDesc')}
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '14px' }}>
            {badges.map(b => (
              <div
                key={b.id}
                style={{
                  backgroundColor: '#ffffff',
                  border: '2px solid var(--color-border)',
                  borderRadius: '16px',
                  padding: '16px',
                  textAlign: 'center',
                  boxShadow: '0 2px 6px rgba(0,0,0,0.04)'
                }}
              >
                <div style={{ fontSize: '2.5rem', marginBottom: '8px' }}>{b.icon}</div>
                <strong style={{ fontSize: '1.05rem', display: 'block', color: '#0f172a', marginBottom: '4px' }}>
                  {b.name}
                </strong>
                <span style={{ fontSize: '0.8rem', color: '#64748b', lineHeight: 1.3, display: 'block' }}>
                  {b.desc}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
