import React, { useState } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { useAccessibility } from '../../context/AccessibilityContext';
import { ttsService } from '../../services/ttsService';
import { Volume2, CheckCircle2, ChevronRight, ChevronLeft, Lightbulb, Smartphone } from 'lucide-react';

export default function StepTutorial({ steps = [] }) {
  const { currentLanguage, t } = useLanguage();
  const { voiceSpeed } = useAccessibility();
  const [activeStepIndex, setActiveStepIndex] = useState(0);

  if (!steps || steps.length === 0) return null;

  const currentStep = steps[activeStepIndex] || steps[0];

  const handleReadStep = () => {
    const text = `${t('step')} ${currentStep.stepNumber}: ${currentStep.title}. ${currentStep.instruction}. ${currentStep.tip ? `${t('tip')}: ${currentStep.tip}` : ''}`;
    ttsService.speak(text, currentLanguage, voiceSpeed);
  };

  return (
    <div className="card" style={{ padding: '24px' }}>
      {/* Steps Progress Tabs */}
      <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '12px', marginBottom: '18px' }}>
        {steps.map((s, idx) => {
          const isActive = idx === activeStepIndex;
          return (
            <button
              key={s.stepNumber}
              onClick={() => setActiveStepIndex(idx)}
              className="btn"
              style={{
                minHeight: '50px',
                padding: '8px 16px',
                backgroundColor: isActive ? 'var(--color-primary)' : 'var(--color-surface)',
                color: isActive ? '#ffffff' : 'var(--color-text)',
                border: isActive ? '3px solid var(--color-primary)' : '2px solid var(--color-border)',
                borderRadius: '12px',
                whiteSpace: 'nowrap'
              }}
            >
              <span>{t('step')} {s.stepNumber}</span>
            </button>
          );
        })}
      </div>

      {/* Step Content */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px', marginBottom: '16px' }}>
        <div>
          <span style={{ fontSize: '0.9rem', color: 'var(--color-primary)', fontWeight: 800 }}>
            {t('step')} {currentStep.stepNumber} {t('of')} {steps.length}
          </span>
          <h3 style={{ fontSize: '1.4rem', fontWeight: 800, marginTop: '4px' }}>
            {currentStep.title}
          </h3>
        </div>

        <button
          onClick={handleReadStep}
          className="btn btn-secondary btn-icon-square"
          title={t('stepListenTitle')}
          aria-label={t('stepListenAria')}
        >
          <Volume2 size={24} color="var(--color-primary)" />
        </button>
      </div>

      {/* Phone Screen Mockup Box */}
      <div style={{
        backgroundColor: 'var(--color-primary-light)',
        border: '2px dashed var(--color-primary)',
        borderRadius: '16px',
        padding: '20px',
        marginBottom: '20px',
        display: 'flex',
        alignItems: 'center',
        gap: '14px'
      }}>
        <div style={{
          width: '52px',
          height: '52px',
          borderRadius: '14px',
          backgroundColor: 'var(--color-surface)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0
        }}>
          <Smartphone size={28} color="var(--color-primary)" />
        </div>
        <div>
          <p style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--color-text)' }}>
            {currentStep.instruction}
          </p>
        </div>
      </div>

      {/* Tip Callout */}
      {currentStep.tip && (
        <div style={{
          backgroundColor: '#fef3c7',
          borderLeft: '5px solid #d97706',
          borderRadius: '12px',
          padding: '14px 18px',
          marginBottom: '20px',
          display: 'flex',
          gap: '12px',
          alignItems: 'flex-start'
        }}>
          <Lightbulb size={24} color="#d97706" style={{ flexShrink: 0, marginTop: '2px' }} />
          <div>
            <strong style={{ color: '#92400e', fontSize: '1rem' }}>{t('tip')}:</strong>
            <p style={{ color: '#78350f', fontSize: '1rem', marginTop: '2px' }}>
              {currentStep.tip}
            </p>
          </div>
        </div>
      )}

      {/* Navigation Buttons */}
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px', marginTop: '10px' }}>
        <button
          onClick={() => setActiveStepIndex(prev => Math.max(0, prev - 1))}
          disabled={activeStepIndex === 0}
          className="btn btn-secondary"
          style={{ flex: '1' }}
        >
          <ChevronLeft size={22} />
          <span>{t('previous')}</span>
        </button>

        <button
          onClick={() => setActiveStepIndex(prev => Math.min(steps.length - 1, prev + 1))}
          disabled={activeStepIndex === steps.length - 1}
          className="btn btn-primary"
          style={{ flex: '1' }}
        >
          <span>{t('next')}</span>
          <ChevronRight size={22} />
        </button>
      </div>
    </div>
  );
}
