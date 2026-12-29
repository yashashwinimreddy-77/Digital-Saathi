import React, { useState, useEffect, useRef } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { useAccessibility } from '../../context/AccessibilityContext';
import { ttsService } from '../../services/ttsService';
import { Play, Pause, SkipForward, SkipBack, Turtle, Volume2, Sparkles, Smartphone } from 'lucide-react';

export default function NarratedSlideshowPlayer({ steps = [], lessonTitle = '' }) {
  const { currentLanguage, t } = useLanguage();
  const { voiceSpeed, toggleVoiceSpeed } = useAccessibility();

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const autoPlayTimerRef = useRef(null);

  const currentStep = steps[currentIndex] || {};
  const totalSteps = steps.length;

  // Speak current slide text
  const speakCurrentSlide = (stepObj, onFinish = null) => {
    if (!stepObj) return;
    const narrationText = `${t('step')} ${stepObj.stepNumber}. ${stepObj.title}. ${stepObj.narration || stepObj.instruction}`;
    ttsService.speak(narrationText, currentLanguage, voiceSpeed, null, onFinish);
  };

  // When step changes while playing
  useEffect(() => {
    if (isPlaying && currentStep) {
      speakCurrentSlide(currentStep, () => {
        // When step narration ends, pause briefly and go to next step
        if (currentIndex < totalSteps - 1) {
          autoPlayTimerRef.current = setTimeout(() => {
            setCurrentIndex(prev => prev + 1);
          }, 1800);
        } else {
          setIsPlaying(false);
        }
      });
    }

    return () => {
      if (autoPlayTimerRef.current) clearTimeout(autoPlayTimerRef.current);
    };
  }, [currentIndex, isPlaying]);

  // Clean up audio on unmount
  useEffect(() => {
    return () => {
      ttsService.stop();
      if (autoPlayTimerRef.current) clearTimeout(autoPlayTimerRef.current);
    };
  }, []);

  const handleTogglePlay = () => {
    if (isPlaying) {
      setIsPlaying(false);
      ttsService.stop();
      if (autoPlayTimerRef.current) clearTimeout(autoPlayTimerRef.current);
    } else {
      setIsPlaying(true);
      speakCurrentSlide(currentStep);
    }
  };

  const handleNext = () => {
    ttsService.stop();
    if (currentIndex < totalSteps - 1) {
      setCurrentIndex(prev => prev + 1);
    }
  };

  const handlePrev = () => {
    ttsService.stop();
    if (currentIndex > 0) {
      setCurrentIndex(prev => prev - 1);
    }
  };

  return (
    <div className="card" style={{ padding: '20px', border: '3px solid var(--color-primary)' }}>
      {/* Top Banner */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: '14px',
        flexWrap: 'wrap',
        gap: '8px'
      }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
          <span className="badge badge-warning" style={{ fontSize: '0.9rem', padding: '6px 14px', alignSelf: 'flex-start' }}>
            <Sparkles size={18} />
            <span>{t('slideshowBadge')}</span>
          </span>
          <span style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)', fontWeight: 600 }}>
            {t('videoComingSoonNote')}
          </span>
        </div>

        <span style={{ fontWeight: 800, color: 'var(--color-primary)' }}>
          {t('step')} {currentIndex + 1} {t('of')} {totalSteps}
        </span>
      </div>

      {/* Slide Display Screen (Video-like experience) */}
      <div style={{
        backgroundColor: '#0f172a',
        color: '#ffffff',
        borderRadius: '20px',
        padding: '24px 20px',
        minHeight: '280px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        boxShadow: 'inset 0 2px 10px rgba(0,0,0,0.5)',
        position: 'relative'
      }}>
        {/* Phone Mockup Graphic Header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', opacity: 0.9 }}>
          <Smartphone size={24} color="#38bdf8" />
          <span style={{ fontSize: '0.9rem', color: '#38bdf8', fontWeight: 700, letterSpacing: '0.5px' }}>
            {t('slideshowPhoneScreenLabel')}
          </span>
        </div>

        {/* Big Caption / Step Instruction */}
        <div style={{ margin: '20px 0' }}>
          <h3 style={{ fontSize: '1.4rem', fontWeight: 800, color: '#facc15', marginBottom: '10px' }}>
            {currentStep.stepNumber}. {currentStep.title}
          </h3>
          <p style={{ fontSize: '1.15rem', lineHeight: 1.5, color: '#f8fafc' }}>
            {currentStep.instruction}
          </p>
        </div>

        {/* Tip Box */}
        {currentStep.tip && (
          <div style={{
            backgroundColor: 'rgba(255, 255, 255, 0.1)',
            borderLeft: '4px solid #38bdf8',
            padding: '10px 14px',
            borderRadius: '8px',
            fontSize: '0.95rem'
          }}>
            <strong style={{ color: '#38bdf8' }}>💡 {t('tip')}:</strong> {currentStep.tip}
          </div>
        )}
      </div>

      {/* Video-style Controls Bar */}
      <div style={{
        marginTop: '16px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '12px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <button
            onClick={handleTogglePlay}
            className={`btn ${isPlaying ? 'btn-danger' : 'btn-primary'}`}
            style={{ minHeight: '52px', padding: '10px 20px' }}
            aria-label={isPlaying ? t('pause') : t('play')}
          >
            {isPlaying ? <Pause size={24} /> : <Play size={24} />}
            <span>{isPlaying ? t('pause') : t('play')}</span>
          </button>

          <button
            onClick={() => speakCurrentSlide(currentStep)}
            className="btn btn-secondary"
            style={{ minHeight: '52px', padding: '10px 14px' }}
            title={t('repeat')}
            aria-label={t('repeat')}
          >
            <Volume2 size={22} />
          </button>
        </div>

        {/* Previous / Next Navigation */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <button
            onClick={handlePrev}
            disabled={currentIndex === 0}
            className="btn btn-secondary"
            style={{ minHeight: '52px', padding: '10px 16px' }}
            aria-label={t('previous')}
          >
            <SkipBack size={22} />
            <span>{t('previous')}</span>
          </button>

          <button
            onClick={handleNext}
            disabled={currentIndex === totalSteps - 1}
            className="btn btn-secondary"
            style={{ minHeight: '52px', padding: '10px 16px' }}
            aria-label={t('next')}
          >
            <span>{t('next')}</span>
            <SkipForward size={22} />
          </button>
        </div>

        {/* Slow voice toggle */}
        <button
          onClick={toggleVoiceSpeed}
          className="btn btn-secondary"
          style={{ minHeight: '52px', padding: '10px 14px', fontSize: '0.9rem' }}
          aria-label={t('toggleVoiceSpeedAria')}
        >
          <Turtle size={20} color={voiceSpeed === 'slow' ? '#15803d' : 'currentColor'} />
          <span>{voiceSpeed === 'slow' ? t('slowSpeed') : t('normalSpeed')}</span>
        </button>
      </div>
    </div>
  );
}
