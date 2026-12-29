import React from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useAccessibility } from '../context/AccessibilityContext';
import { ttsService } from '../services/ttsService';
import ReadAloudPlayer from '../components/common/ReadAloudPlayer';
import { SlidersHorizontal, Eye, Volume2, CheckCircle2, RotateCcw } from 'lucide-react';

export default function AccessibilityPage() {
  const { currentLanguage, t } = useLanguage();
  const {
    fontSize,
    setFontSize,
    highContrast,
    setHighContrast,
    voiceSpeed,
    setVoiceSpeed
  } = useAccessibility();

  const handleTestVoice = () => {
    ttsService.speak(t('accVoiceSampleText'), currentLanguage, voiceSpeed);
  };

  const pageNarration = `${t('accessibilityTitle')}. ${t('accessibilityDesc')} ${t('accNarrationExtra')}`;

  return (
    <div className="accessibility-page">
      <ReadAloudPlayer contentToRead={pageNarration} title={t('accessibilityTitle')} />

      <div style={{ marginBottom: '20px' }}>
        <h2 style={{ fontSize: '1.7rem', fontWeight: 900 }}>{t('accessibilityTitle')}</h2>
        <p style={{ fontSize: '1.05rem', color: 'var(--color-text-muted)', marginTop: '4px' }}>
          {t('accessibilityDesc')}
        </p>
      </div>

      {/* 1. Font Size Control */}
      <div className="card" style={{ padding: '24px' }}>
        <h3 style={{ fontSize: '1.3rem', fontWeight: 800, marginBottom: '6px' }}>
          {t('fontSize')}
        </h3>
        <p style={{ fontSize: '0.95rem', color: 'var(--color-text-muted)', marginBottom: '16px' }}>
          {t('accFontDesc')}
        </p>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px' }}>
          <button
            onClick={() => setFontSize('A')}
            className={`btn ${fontSize === 'A' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ minHeight: '68px', flexDirection: 'column', gap: '4px' }}
          >
            <span style={{ fontSize: '1.2rem', fontWeight: 900 }}>A</span>
            <span style={{ fontSize: '0.85rem' }}>{t('textSizeOptionA')}</span>
          </button>

          <button
            onClick={() => setFontSize('A+')}
            className={`btn ${fontSize === 'A+' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ minHeight: '68px', flexDirection: 'column', gap: '4px' }}
          >
            <span style={{ fontSize: '1.4rem', fontWeight: 900 }}>A+</span>
            <span style={{ fontSize: '0.85rem' }}>{t('textSizeOptionAPlus')}</span>
          </button>

          <button
            onClick={() => setFontSize('A++')}
            className={`btn ${fontSize === 'A++' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ minHeight: '68px', flexDirection: 'column', gap: '4px' }}
          >
            <span style={{ fontSize: '1.6rem', fontWeight: 900 }}>A++</span>
            <span style={{ fontSize: '0.85rem' }}>{t('textSizeOptionAPlusPlus')}</span>
          </button>
        </div>
      </div>

      {/* 2. High Contrast Control */}
      <div className="card" style={{ padding: '24px' }}>
        <h3 style={{ fontSize: '1.3rem', fontWeight: 800, marginBottom: '6px' }}>
          {t('highContrast')}
        </h3>
        <p style={{ fontSize: '0.95rem', color: 'var(--color-text-muted)', marginBottom: '16px' }}>
          {t('accContrastDesc')}
        </p>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px' }}>
          <button
            onClick={() => setHighContrast(false)}
            className={`btn ${!highContrast ? 'btn-primary' : 'btn-secondary'}`}
            style={{ minHeight: '64px' }}
          >
            <Eye size={24} />
            <span>{t('contrastNormal')}</span>
          </button>

          <button
            onClick={() => setHighContrast(true)}
            className={`btn ${highContrast ? 'btn-primary' : 'btn-secondary'}`}
            style={{ minHeight: '64px', backgroundColor: highContrast ? '#facc15' : undefined, color: highContrast ? '#000000' : undefined }}
          >
            <Eye size={24} />
            <span>{t('contrastHigh')}</span>
          </button>
        </div>
      </div>

      {/* 3. Voice Reading Speed */}
      <div className="card" style={{ padding: '24px' }}>
        <h3 style={{ fontSize: '1.3rem', fontWeight: 800, marginBottom: '6px' }}>
          {t('voiceSpeedSetting')}
        </h3>
        <p style={{ fontSize: '0.95rem', color: 'var(--color-text-muted)', marginBottom: '16px' }}>
          {t('accSpeedDesc')}
        </p>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px', marginBottom: '16px' }}>
          <button
            onClick={() => setVoiceSpeed('slow')}
            className={`btn ${voiceSpeed === 'slow' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ minHeight: '64px' }}
          >
            <span>🐢 {t('voiceSpeedSlow')}</span>
          </button>

          <button
            onClick={() => setVoiceSpeed('normal')}
            className={`btn ${voiceSpeed === 'normal' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ minHeight: '64px' }}
          >
            <span>⏩ {t('voiceSpeedNormal')}</span>
          </button>
        </div>

        <button
          onClick={handleTestVoice}
          className="btn btn-secondary"
          style={{ width: '100%', minHeight: '52px' }}
        >
          <Volume2 size={22} color="var(--color-primary)" />
          <span>{t('accTestVoiceBtn')}</span>
        </button>
      </div>
    </div>
  );
}
