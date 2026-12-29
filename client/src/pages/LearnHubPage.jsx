import React, { useState, useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { fetchLessons } from '../services/api';
import LessonCard from '../components/lessons/LessonCard';
import ReadAloudPlayer from '../components/common/ReadAloudPlayer';
import { Bookmark, Sparkles, Filter, RefreshCw, BookOpen } from 'lucide-react';

const CATEGORIES = [
  { id: 'all', key: 'allCategories' },
  { id: 'smartphone_basics', key: 'catSmartphone' },
  { id: 'whatsapp', key: 'catWhatsApp' },
  { id: 'video_calls', key: 'catVideoCalls' },
  { id: 'upi_awareness', key: 'catUPI' },
  { id: 'google_maps', key: 'catMaps' },
  { id: 'booking_train_bus', key: 'catTrainBus' },
  { id: 'government_services', key: 'catGovt' },
  { id: 'email', key: 'catEmail' },
  { id: 'internet_browsing', key: 'catBrowsing' },
  { id: 'digital_banking_awareness', key: 'catBanking' }
];

export default function LearnHubPage({ onSelectLesson, onOpenVideoAdmin }) {
  const { t, currentLanguage } = useLanguage();
  const { savedLessons, completedLessons } = useAuth();

  const [lessons, setLessons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedLevel, setSelectedLevel] = useState('all');
  const [showSavedOnly, setShowSavedOnly] = useState(false);

  const loadLessons = async () => {
    setLoading(true);
    const res = await fetchLessons({
      category: selectedCategory === 'all' ? undefined : selectedCategory,
      level: selectedLevel === 'all' ? undefined : selectedLevel,
      lang: currentLanguage
    });
    if (res.success && res.lessons) {
      setLessons(res.lessons);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadLessons();
  }, [selectedCategory, selectedLevel, currentLanguage]);

  // Filter saved lessons if active
  const displayedLessons = showSavedOnly
    ? lessons.filter(l => savedLessons.includes(l.id))
    : lessons;

  const pageSummary = `${t('tileLearn')}. ${t('learnHubSummaryNarration', { count: displayedLessons.length })}`;

  return (
    <div className="learn-hub">
      <ReadAloudPlayer contentToRead={pageSummary} title={t('tileLearn')} />

      {/* Header Info */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '10px' }}>
        <div>
          <h2 style={{ fontSize: '1.6rem', fontWeight: 900 }}>{t('tileLearn')}</h2>
          <p style={{ fontSize: '1rem', color: 'var(--color-text-muted)' }}>
            {completedLessons.length} {t('of')} {lessons.length} {t('completed')}
          </p>
        </div>

        {/* Saved Lessons & Video Admin */}
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {onOpenVideoAdmin && (
            <button
              onClick={onOpenVideoAdmin}
              className="btn btn-secondary"
              style={{ minHeight: '48px', padding: '8px 14px', fontSize: '0.9rem' }}
            >
              <span>{t('videoAdminNavBtn')}</span>
            </button>
          )}
          <button
            onClick={() => setShowSavedOnly(prev => !prev)}
            className={`btn ${showSavedOnly ? 'btn-primary' : 'btn-secondary'}`}
            style={{ minHeight: '48px', padding: '8px 16px', fontSize: '0.95rem' }}
          >
            <Bookmark size={20} fill={showSavedOnly ? 'currentColor' : 'none'} />
            <span>{t('savedLessons')} ({savedLessons.length})</span>
          </button>
        </div>
      </div>

      {/* Category Horizontal Filter Pills */}
      <div style={{ marginBottom: '16px' }}>
        <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '8px' }}>
          {CATEGORIES.map(cat => {
            const isSelected = selectedCategory === cat.id && !showSavedOnly;
            return (
              <button
                key={cat.id}
                onClick={() => {
                  setSelectedCategory(cat.id);
                  setShowSavedOnly(false);
                }}
                className="btn"
                style={{
                  minHeight: '46px',
                  padding: '8px 16px',
                  fontSize: '0.9rem',
                  whiteSpace: 'nowrap',
                  borderRadius: '9999px',
                  backgroundColor: isSelected ? 'var(--color-primary)' : 'var(--color-surface)',
                  color: isSelected ? '#ffffff' : 'var(--color-text)',
                  border: isSelected ? '2px solid var(--color-primary)' : '2px solid var(--color-border)',
                  fontWeight: isSelected ? 800 : 600
                }}
              >
                {t(cat.key)}
              </button>
            );
          })}
        </div>
      </div>

      {/* Level Filters */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '20px', flexWrap: 'wrap' }}>
        {['all', 'beginner', 'intermediate', 'advanced'].map(lvl => {
          const isLvlSelected = selectedLevel === lvl && !showSavedOnly;
          const labelKey = lvl === 'all' ? 'levelAll' : `level${lvl.charAt(0).toUpperCase() + lvl.slice(1)}`;
          return (
            <button
              key={lvl}
              onClick={() => {
                setSelectedLevel(lvl);
                setShowSavedOnly(false);
              }}
              className="btn"
              style={{
                minHeight: '42px',
                padding: '6px 14px',
                fontSize: '0.85rem',
                borderRadius: '8px',
                backgroundColor: isLvlSelected ? 'var(--color-text)' : 'transparent',
                color: isLvlSelected ? 'var(--color-surface)' : 'var(--color-text-muted)',
                border: '1px solid var(--color-border)',
                fontWeight: 700
              }}
            >
              {t(labelKey)}
            </button>
          );
        })}
      </div>

      {/* Lesson Cards Grid */}
      {loading ? (
        <div className="card" style={{ textAlign: 'center', padding: '40px' }}>
          <p style={{ fontSize: '1.2rem', fontWeight: 700 }}>
            {currentLanguage !== 'en' ? t('translatingLabel') : t('loading')}
          </p>
        </div>
      ) : displayedLessons.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '40px' }}>
          <BookOpen size={48} color="var(--color-primary)" style={{ margin: '0 auto 12px' }} />
          <h3 style={{ fontSize: '1.25rem', fontWeight: 800 }}>
            {showSavedOnly ? t('noSavedLessons') : t('learnNoLessonsFilter')}
          </h3>
          <button
            onClick={() => {
              setSelectedCategory('all');
              setSelectedLevel('all');
              setShowSavedOnly(false);
            }}
            className="btn btn-primary"
            style={{ marginTop: '16px' }}
          >
            {t('learnShowAllBtn')}
          </button>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px' }}>
          {displayedLessons.map(lesson => (
            <LessonCard
              key={lesson.id}
              lesson={lesson}
              onOpen={onSelectLesson}
            />
          ))}
        </div>
      )}
    </div>
  );
}
