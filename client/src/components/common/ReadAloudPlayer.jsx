import React, { useState, useEffect } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { useAccessibility } from '../../context/AccessibilityContext';
import { ttsService } from '../../services/ttsService';
import { Volume2, VolumeX, RotateCcw, FastForward, Turtle } from 'lucide-react';

export default function ReadAloudPlayer({ contentToRead, title = '' }) {
  const { currentLanguage, t } = useLanguage();
  const { voiceSpeed, toggleVoiceSpeed } = useAccessibility();
  const [isSpeaking, setIsSpeaking] = useState(false);

  const supported = ttsService.isSupported();

  useEffect(() => {
    // Stop speaking when leaving the page (unmount), without cancelling auto-read on same-page updates
    return () => {
      ttsService.stop();
    };
  }, []);

  if (!supported) return null;

  const handleToggleSpeak = () => {
    if (isSpeaking) {
      ttsService.stop();
      setIsSpeaking(false);
    } else {
      const text = contentToRead || title || '';
      if (!text) return;
      ttsService.speak(
        text,
        currentLanguage,
        voiceSpeed,
        () => setIsSpeaking(true),
        () => setIsSpeaking(false)
      );
    }
  };

  const handleRepeat = () => {
    ttsService.repeat(
      () => setIsSpeaking(true),
      () => setIsSpeaking(false)
    );
  };

  return (
    <div className="read-aloud-bar" role="region" aria-label={t('readAloudRegionAria')}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <button
          onClick={handleToggleSpeak}
          className={`btn ${isSpeaking ? 'btn-danger' : 'btn-primary'}`}
          style={{ minHeight: '52px', padding: '10px 18px' }}
          aria-label={isSpeaking ? t('pause') : t('readPageAloud')}
        >
          {isSpeaking ? <VolumeX size={24} /> : <Volume2 size={24} />}
          <span>{isSpeaking ? t('pause') : t('readPageAloud')}</span>
        </button>

        <button
          onClick={handleRepeat}
          className="btn btn-secondary"
          style={{ minHeight: '52px', padding: '10px 16px' }}
          disabled={!isSpeaking && !contentToRead}
          title={t('repeat')}
          aria-label={t('repeat')}
        >
          <RotateCcw size={22} />
          <span>{t('repeat')}</span>
        </button>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        {/* Slow / Normal Speed toggle */}
        <button
          onClick={toggleVoiceSpeed}
          className="btn btn-secondary"
          style={{ minHeight: '52px', padding: '10px 14px', fontSize: '0.9rem' }}
          title={voiceSpeed === 'slow' ? t('slowSpeed') : t('normalSpeed')}
          aria-label={voiceSpeed === 'slow' ? t('slowSpeed') : t('normalSpeed')}
        >
          {voiceSpeed === 'slow' ? <Turtle size={22} color="#15803d" /> : <FastForward size={22} />}
          <span style={{ fontWeight: 700 }}>
            {voiceSpeed === 'slow' ? t('slowSpeed') : t('normalSpeed')}
          </span>
        </button>
      </div>
    </div>
  );
}
