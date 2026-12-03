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
    const sample = currentLanguage === 'kn'
      ? 'ನಮಸ್ಕಾರ! ಇದು ನಿಮ್ಮ ಡಿಜಿಟಲ್ ಸಾಥಿ ಧ್ವನಿ ಪರೀಕ್ಷೆ. ಸ್ಪಷ್ಟವಾಗಿ ಕೇಳಿಸುತ್ತಿದೆಯೇ?'
      : currentLanguage === 'hi'
      ? 'नमस्ते! यह आपके डिजिटल साथी की आवाज की जांच है। क्या यह साफ सुनाई दे रहा है?'
      : 'Hello! This is a voice test for Digital Saathi. Can you hear me clearly and calmly?';
    ttsService.speak(sample, currentLanguage, voiceSpeed);
  };

  const pageNarration = `${t('accessibilityTitle')}. ${t('accessibilityDesc')}. You can change the letter size, high contrast mode, and voice reading speed.`;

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
          {t('fontSize')} (ಅಕ್ಷರದ ಗಾತ್ರ / अक्षरों का आकार)
        </h3>
        <p style={{ fontSize: '0.95rem', color: 'var(--color-text-muted)', marginBottom: '16px' }}>
          Select the text size that feels most comfortable for your eyes:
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
          {t('highContrast')} (ಹೆಚ್ಚಿನ ಸ್ಪಷ್ಟತೆ / हाई कंट्रास्ट)
        </h3>
        <p style={{ fontSize: '0.95rem', color: 'var(--color-text-muted)', marginBottom: '16px' }}>
          High contrast changes background to pure black with bright yellow text for maximum visibility:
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
          {t('voiceSpeedSetting')} (ಓದುವ ವೇಗ / आवाज की गति)
        </h3>
        <p style={{ fontSize: '0.95rem', color: 'var(--color-text-muted)', marginBottom: '16px' }}>
          Choose whether the speech reader should speak at a calm, slow pace or normal pace:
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
          <span>Test Voice Now (ಧ್ವನಿಯನ್ನು ಪರೀಕ್ಷಿಸಿ / आवाज सुनें)</span>
        </button>
      </div>
    </div>
  );
}
