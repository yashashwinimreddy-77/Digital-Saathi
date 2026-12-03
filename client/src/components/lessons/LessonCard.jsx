import React from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import {
  Smartphone,
  MessageCircle,
  Video,
  ShieldCheck,
  MapPin,
  Train,
  Landmark,
  Mail,
  Globe,
  CreditCard,
  Clock,
  Bookmark,
  CheckCircle,
  ArrowRight
} from 'lucide-react';

const ICON_MAP = {
  Smartphone,
  MessageCircle,
  Video,
  ShieldCheck,
  MapPin,
  Train,
  Landmark,
  Mail,
  Globe,
  CreditCard,
};

export default function LessonCard({ lesson, onOpen }) {
  const { t } = useLanguage();
  const { isSaved, toggleSave, isCompleted } = useAuth();

  const IconComponent = ICON_MAP[lesson.icon] || Smartphone;
  const saved = isSaved(lesson.id);
  const completed = isCompleted(lesson.id);

  return (
    <article
      className="card"
      style={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        transition: 'transform 0.15s ease, border-color 0.15s ease',
        borderColor: completed ? 'var(--color-success)' : 'var(--color-border)',
        position: 'relative'
      }}
    >
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '14px' }}>
          <div style={{
            width: '56px',
            height: '56px',
            borderRadius: '16px',
            backgroundColor: completed ? 'var(--color-success-bg)' : 'var(--color-primary-light)',
            color: completed ? 'var(--color-success)' : 'var(--color-primary)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0
          }}>
            <IconComponent size={30} />
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            {completed && (
              <span className="badge badge-success">
                <CheckCircle size={16} />
                <span>{t('completed')}</span>
              </span>
            )}

            <button
              onClick={() => toggleSave(lesson.id)}
              className="btn btn-secondary btn-icon-square"
              style={{ minHeight: '44px', minWidth: '44px', padding: '6px' }}
              title={saved ? t('saved') : t('save')}
              aria-label={saved ? 'Remove from saved lessons' : 'Save lesson for offline'}
            >
              <Bookmark size={20} fill={saved ? 'var(--color-accent)' : 'none'} color={saved ? 'var(--color-accent)' : 'currentColor'} />
            </button>
          </div>
        </div>

        <h3 style={{ fontSize: '1.3rem', fontWeight: 800, marginBottom: '8px', lineHeight: 1.3 }}>
          {lesson.title}
        </h3>

        <p style={{ fontSize: '1rem', color: 'var(--color-text-muted)', marginBottom: '16px', lineHeight: 1.4 }}>
          {lesson.summary}
        </p>
      </div>

      <div>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          fontSize: '0.88rem',
          color: 'var(--color-text-muted)',
          marginBottom: '16px',
          flexWrap: 'wrap'
        }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
            <Clock size={16} />
            <span>{lesson.estimatedMinutes} {t('lessonDuration')}</span>
          </span>
          <span>•</span>
          <span style={{ textTransform: 'capitalize', fontWeight: 700 }}>
            {t(`level${lesson.level.charAt(0).toUpperCase() + lesson.level.slice(1)}`) || lesson.level}
          </span>
        </div>

        <button
          onClick={() => onOpen(lesson.id)}
          className="btn btn-primary"
          style={{ width: '100%', justifyContent: 'space-between' }}
        >
          <span>{t('startLesson')}</span>
          <ArrowRight size={22} />
        </button>
      </div>
    </article>
  );
}
