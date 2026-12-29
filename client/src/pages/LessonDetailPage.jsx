import React, { useState, useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { fetchLessonById } from '../services/api';
import VerifiedVideoPlayer from '../components/lessons/VerifiedVideoPlayer';
import NarratedSlideshowPlayer from '../components/lessons/NarratedSlideshowPlayer';
import StepTutorial from '../components/lessons/StepTutorial';
import ReadAloudPlayer from '../components/common/ReadAloudPlayer';
import { ArrowLeft, CheckCircle2, Bookmark, Video, BookOpen, Clock, ShieldCheck } from 'lucide-react';

const CATEGORY_LABEL_KEY = {
  smartphone_basics: 'catSmartphone',
  whatsapp: 'catWhatsApp',
  video_calls: 'catVideoCalls',
  upi_awareness: 'catUPI',
  google_maps: 'catMaps',
  booking_train_bus: 'catTrainBus',
  government_services: 'catGovt',
  email: 'catEmail',
  internet_browsing: 'catBrowsing',
  digital_banking_awareness: 'catBanking'
};

export default function LessonDetailPage({ lessonId, onBack }) {
  const { currentLanguage, t, languages } = useLanguage();
  const { isSaved, toggleSave, isCompleted, toggleComplete } = useAuth();

  const [lesson, setLesson] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('video'); // 'video' | 'steps'

  useEffect(() => {
    let isMounted = true;
    async function load() {
      setLoading(true);
      const res = await fetchLessonById(lessonId, currentLanguage);
      if (isMounted && res.success && res.lesson) {
        setLesson(res.lesson);
      }
      if (isMounted) setLoading(false);
    }
    load();
    return () => { isMounted = false; };
  }, [lessonId, currentLanguage]);

  if (loading) {
    return (
      <div className="card" style={{ textAlign: 'center', padding: '60px 20px' }}>
        <p style={{ fontSize: '1.25rem', fontWeight: 700 }}>
          {currentLanguage !== 'en' ? t('translatingLabel') : t('loading')}
        </p>
      </div>
    );
  }

  if (!lesson) {
    return (
      <div className="card" style={{ textAlign: 'center', padding: '40px' }}>
        <h3>{t('lessonNotFound')}</h3>
        <button onClick={onBack} className="btn btn-primary" style={{ marginTop: '16px' }}>
          {t('back')}
        </button>
      </div>
    );
  }

  const saved = isSaved(lesson.id);
  const completed = isCompleted(lesson.id);

  const fullLessonNarration = `${lesson.title}. ${lesson.summary}. ${t('lessonDetailStepCountNarration', { count: lesson.steps?.length || 0 })}`;

  return (
    <div className="lesson-detail-page">
      {/* Back button and Read Aloud */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '14px' }}>
        <button
          onClick={onBack}
          className="btn btn-secondary"
          style={{ minHeight: '48px', padding: '8px 16px' }}
        >
          <ArrowLeft size={20} />
          <span>{t('back')}</span>
        </button>
      </div>

      <ReadAloudPlayer contentToRead={fullLessonNarration} title={lesson.title} />

      {/* Lesson Header Card */}
      <div className="card" style={{ padding: '24px', marginBottom: '20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px', flexWrap: 'wrap' }}>
          <div style={{ flex: '1', minWidth: '240px' }}>
            <span style={{ fontSize: '0.9rem', color: 'var(--color-primary)', fontWeight: 800, textTransform: 'uppercase' }}>
              {t(CATEGORY_LABEL_KEY[lesson.category] || 'allCategories')}
            </span>
            <h2 style={{ fontSize: '1.7rem', fontWeight: 900, marginTop: '4px', lineHeight: 1.25 }}>
              {lesson.title}
            </h2>
            <p style={{ fontSize: '1.1rem', color: 'var(--color-text-muted)', marginTop: '8px' }}>
              {lesson.summary}
            </p>
          </div>

          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              onClick={() => toggleSave(lesson.id)}
              className="btn btn-secondary"
              style={{ minHeight: '50px', padding: '8px 16px' }}
              title={saved ? t('saved') : t('save')}
            >
              <Bookmark size={20} fill={saved ? 'var(--color-accent)' : 'none'} color={saved ? 'var(--color-accent)' : 'currentColor'} />
              <span>{saved ? t('saved') : t('save')}</span>
            </button>
          </div>
        </div>

        {/* Action Toggle Tabs: Video Lesson vs Step-by-Step Guide */}
        <div style={{ display: 'flex', gap: '10px', marginTop: '20px', borderTop: '2px solid var(--color-border)', paddingTop: '18px' }}>
          <button
            onClick={() => setActiveTab('video')}
            className={`btn ${activeTab === 'video' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ flex: '1', minHeight: '52px' }}
          >
            <Video size={22} />
            <span>{t('videoLesson')}</span>
          </button>

          <button
            onClick={() => setActiveTab('steps')}
            className={`btn ${activeTab === 'steps' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ flex: '1', minHeight: '52px' }}
          >
            <BookOpen size={22} />
            <span>{t('stepTutorial')}</span>
          </button>
        </div>
      </div>

      {/* Main Content View */}
      {activeTab === 'video' ? (
        <div>
          {/* Label: YouTube tutorial or Step-by-step slideshow */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '8px',
            marginBottom: '12px'
          }}>
            {lesson.video && lesson.video.hasVerifiedVideo ? (
              <span className="badge badge-success" style={{ fontSize: '0.95rem', padding: '6px 14px', gap: '8px' }}>
                <Video size={18} />
                <span>{t('videoLabelYoutube')}</span>
              </span>
            ) : (
              <span className="badge badge-warning" style={{ fontSize: '0.95rem', padding: '6px 14px', gap: '8px' }}>
                <BookOpen size={18} />
                <span>{t('videoLabelSlideshow')}</span>
              </span>
            )}
            {lesson.video?.videoLanguage && (
              <span style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', fontWeight: 600 }}>
                {t('videoAudioLabel')} {(languages.find(l => l.code === lesson.video.videoLanguageCode)?.nativeName) || lesson.video.videoLanguage}
              </span>
            )}
          </div>

          {/* Fallback Language Note */}
          {lesson.video && lesson.video.isFallbackLanguage && (lesson.video.languageNoteKey || lesson.video.languageNote) && (
            <div style={{
              backgroundColor: 'var(--color-primary-light)',
              border: '2px solid var(--color-primary)',
              borderRadius: '14px',
              padding: '12px 16px',
              marginBottom: '16px',
              display: 'flex',
              alignItems: 'center',
              gap: '12px'
            }}>
              <span style={{ fontSize: '1.4rem' }}>🌐</span>
              <p style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--color-primary)', margin: 0, lineHeight: 1.4 }}>
                {lesson.video.languageNoteKey
                  ? t(lesson.video.languageNoteKey, {
                      langName: (languages.find(l => l.code === lesson.video.videoLanguageCode)?.nativeName) || lesson.video.videoLanguage
                    })
                  : lesson.video.languageNote}
              </p>
            </div>
          )}

          {lesson.video && lesson.video.hasVerifiedVideo ? (
            <VerifiedVideoPlayer
              video={lesson.video}
              lessonId={lesson.id}
              onVideoReplaced={(nextVideo) => setLesson(prev => prev ? {
                ...prev,
                video: nextVideo || { hasVerifiedVideo: false, source: 'slideshow_fallback' }
              } : prev)}
            />
          ) : (
            <NarratedSlideshowPlayer steps={lesson.steps} lessonTitle={lesson.title} />
          )}
        </div>
      ) : (
        <StepTutorial steps={lesson.steps} />
      )}

      {/* Completion Action Bar */}
      <div className="card" style={{
        marginTop: '24px',
        backgroundColor: completed ? 'var(--color-success-bg)' : 'var(--color-surface)',
        borderColor: completed ? 'var(--color-success)' : 'var(--color-border)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '14px',
        padding: '20px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <CheckCircle2 size={32} color={completed ? 'var(--color-success)' : 'var(--color-text-muted)'} />
          <div>
            <h4 style={{ fontSize: '1.2rem', fontWeight: 800 }}>
              {completed ? t('completed') : t('lessonFinishedReading')}
            </h4>
            <p style={{ fontSize: '0.95rem', color: 'var(--color-text-muted)' }}>
              {completed ? t('lessonCompletedGreatJob') : t('lessonMarkPrompt')}
            </p>
          </div>
        </div>

        <button
          onClick={() => toggleComplete(lesson.id)}
          className={`btn ${completed ? 'btn-secondary' : 'btn-success'}`}
          style={{ minHeight: '54px', padding: '12px 24px', fontSize: '1.05rem' }}
        >
          <CheckCircle2 size={22} />
          <span>{completed ? t('markIncomplete') : t('markComplete')}</span>
        </button>
      </div>
    </div>
  );
}
