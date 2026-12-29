import React, { useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import ReadAloudPlayer from '../components/common/ReadAloudPlayer';
import MockWhatsApp from '../components/practice/MockWhatsApp';
import MockVideoCall from '../components/practice/MockVideoCall';
import MockUPIPayment from '../components/practice/MockUPIPayment';
import MockTrainBooking from '../components/practice/MockTrainBooking';
import MockOTPExercise from '../components/practice/MockOTPExercise';
import {
  MessageSquare,
  Video,
  CreditCard,
  Train,
  KeyRound,
  ArrowLeft,
  ArrowRight,
  ToggleLeft,
  ToggleRight,
  ShieldCheck
} from 'lucide-react';

export default function PracticeZonePage() {
  const { t } = useLanguage();
  const [activeSimulation, setActiveSimulation] = useState(null);
  const [isGuidedMode, setIsGuidedMode] = useState(true);

  const pageNarration = t('pracPageNarration');

  const simulations = [
    {
      id: 'otp',
      title: t('practiceOTP'),
      desc: t('practiceOTPDesc'),
      icon: KeyRound,
      color: '#0284c7',
      bg: '#f0f9ff'
    },
    {
      id: 'whatsapp',
      title: t('pracSimWaTitle'),
      desc: t('pracSimWaDesc'),
      icon: MessageSquare,
      color: '#15803d',
      bg: '#f0fdf4'
    },
    {
      id: 'upi',
      title: t('pracSimUpiTitle'),
      desc: t('pracSimUpiDesc'),
      icon: CreditCard,
      color: '#7c3aed',
      bg: '#fbf7ff'
    },
    {
      id: 'train',
      title: t('pracSimTrainTitle'),
      desc: t('pracSimTrainDesc'),
      icon: Train,
      color: '#c2410c',
      bg: '#fff7ed'
    },
    {
      id: 'videoCall',
      title: t('pracSimVideoTitle'),
      desc: t('pracSimVideoDesc'),
      icon: Video,
      color: '#0284c7',
      bg: '#f0f9ff'
    }
  ];

  return (
    <div className="practice-zone-page">
      <ReadAloudPlayer contentToRead={pageNarration} title={t('tilePractice')} />

      {/* Header Banner */}
      <div className="card" style={{ padding: '24px', marginBottom: '20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '14px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '0.95rem', fontWeight: 800, color: 'var(--color-primary)' }}>
                🎯 {t('tilePractice')}
              </span>
              <span style={{
                fontSize: '0.8rem',
                backgroundColor: '#dcfce7',
                color: '#15803d',
                padding: '3px 10px',
                borderRadius: '12px',
                fontWeight: 800
              }}>
                {t('pracSafeBadge')}
              </span>
            </div>
            <h2 style={{ fontSize: '1.7rem', fontWeight: 900, marginTop: '4px' }}>
              {t('pracHeaderTitle')}
            </h2>
            <p style={{ fontSize: '1.05rem', color: 'var(--color-text-muted)', marginTop: '4px' }}>
              {t('pracHeaderSubtitle')}
            </p>
          </div>

          {/* Mode Switch: Guided Mode vs Test Assessment Mode */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            backgroundColor: isGuidedMode ? 'var(--color-primary-light)' : '#fef3c7',
            border: `2px solid ${isGuidedMode ? 'var(--color-primary)' : '#f59e0b'}`,
            padding: '10px 18px',
            borderRadius: '18px'
          }}>
            <button
              onClick={() => setIsGuidedMode(prev => !prev)}
              style={{
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                color: 'inherit',
                fontSize: '1rem',
                fontWeight: 800
              }}
              aria-label={t('pracModeToggleAria')}
            >
              {isGuidedMode ? (
                <ToggleRight size={34} color="var(--color-primary)" />
              ) : (
                <ToggleLeft size={34} color="#b45309" />
              )}
              <div style={{ textAlign: 'left' }}>
                <span style={{ display: 'block', fontSize: '0.95rem', fontWeight: 900 }}>
                  {isGuidedMode ? t('pracGuidedModeOn') : t('pracTestModeOn')}
                </span>
                <span style={{ fontSize: '0.8rem', opacity: 0.85 }}>
                  {isGuidedMode ? t('pracGuidedModeSub') : t('pracTestModeSub')}
                </span>
              </div>
            </button>
          </div>
        </div>

        {/* Golden Safety Disclaimer */}
        <div style={{
          marginTop: '16px',
          padding: '12px 18px',
          backgroundColor: '#f0fdf4',
          borderRadius: '14px',
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          border: '2px solid #86efac'
        }}>
          <ShieldCheck size={26} color="#15803d" style={{ flexShrink: 0 }} />
          <span style={{ fontSize: '0.95rem', color: '#166534', fontWeight: 800, lineHeight: 1.4 }}>
            {t('pracSafetyBanner')}
          </span>
        </div>
      </div>

      {/* Main Content Area */}
      {activeSimulation ? (
        <div>
          {activeSimulation === 'otp' && (
            <MockOTPExercise
              guided={isGuidedMode}
              onComplete={() => setActiveSimulation(null)}
              onBack={() => setActiveSimulation(null)}
            />
          )}

          {activeSimulation === 'whatsapp' && (
            <MockWhatsApp
              guided={isGuidedMode}
              onComplete={() => setActiveSimulation(null)}
              onBack={() => setActiveSimulation(null)}
            />
          )}

          {activeSimulation === 'upi' && (
            <MockUPIPayment
              guided={isGuidedMode}
              onComplete={() => setActiveSimulation(null)}
              onBack={() => setActiveSimulation(null)}
            />
          )}

          {activeSimulation === 'train' && (
            <MockTrainBooking
              guided={isGuidedMode}
              onComplete={() => setActiveSimulation(null)}
              onBack={() => setActiveSimulation(null)}
            />
          )}

          {activeSimulation === 'videoCall' && (
            <div>
              <div style={{ marginBottom: '14px' }}>
                <button
                  onClick={() => setActiveSimulation(null)}
                  className="btn btn-secondary"
                  style={{ minHeight: '46px', padding: '8px 16px', gap: '8px' }}
                >
                  <ArrowLeft size={20} />
                  <span>{t('pracBackToMenuBtn')}</span>
                </button>
              </div>
              <MockVideoCall
                guided={isGuidedMode}
                onComplete={() => setActiveSimulation(null)}
              />
            </div>
          )}
        </div>
      ) : (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: '20px'
        }}>
          {simulations.map(sim => {
            const IconComponent = sim.icon;
            return (
              <div
                key={sim.id}
                className="card"
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  padding: '24px',
                  border: '3px solid var(--color-border)',
                  borderRadius: '20px',
                  cursor: 'pointer',
                  transition: 'transform 0.15s ease, border-color 0.15s ease',
                  backgroundColor: 'var(--color-surface)'
                }}
                onClick={() => setActiveSimulation(sim.id)}
                onMouseEnter={e => {
                  e.currentTarget.style.borderColor = sim.color;
                  e.currentTarget.style.transform = 'translateY(-3px)';
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.borderColor = 'var(--color-border)';
                  e.currentTarget.style.transform = 'none';
                }}
              >
                <div>
                  <div style={{
                    width: '64px',
                    height: '64px',
                    borderRadius: '18px',
                    backgroundColor: sim.bg,
                    color: sim.color,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: '16px'
                  }}>
                    <IconComponent size={34} />
                  </div>

                  <h3 style={{ fontSize: '1.35rem', fontWeight: 900, marginBottom: '8px' }}>
                    {sim.title}
                  </h3>
                  <p style={{ fontSize: '1rem', color: 'var(--color-text-muted)', lineHeight: 1.5 }}>
                    {sim.desc}
                  </p>
                </div>

                <button
                  className="btn btn-primary"
                  style={{
                    width: '100%',
                    marginTop: '20px',
                    fontSize: '1.1rem',
                    fontWeight: 800,
                    backgroundColor: sim.color,
                    borderColor: sim.color,
                    minHeight: '52px',
                    gap: '10px'
                  }}
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveSimulation(sim.id);
                  }}
                >
                  <span>{t('pracStartBtn', { mode: isGuidedMode ? t('pracModeGuidedWord') : t('pracModeTestWord') })}</span>
                  <ArrowRight size={20} />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
