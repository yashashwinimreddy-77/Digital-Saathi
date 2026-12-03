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
  Sparkles,
  HelpCircle,
  ToggleLeft,
  ToggleRight,
  ShieldCheck,
  CheckCircle2
} from 'lucide-react';

export default function PracticeZonePage({ navigateTo }) {
  const { t, currentLanguage } = useLanguage();
  const [activeSimulation, setActiveSimulation] = useState(null); // 'whatsapp' | 'videoCall' | 'upi' | 'train' | null
  const [isGuidedMode, setIsGuidedMode] = useState(true);

  const pageNarration = "Welcome to the Practice Zone. Here you can safely practice WhatsApp chats, reading and using an OTP, making mock UPI payments, booking train tickets, and video calls with zero real money. Select an exercise below to start.";

  const simulations = [
    {
      id: 'otp',
      title: 'Reading & Using an OTP',
      titleKn: 'ಓಟಿಪಿ (OTP) ಓದುವುದು, ಕಾಪಿ ಮಾಡುವುದು ಮತ್ತು ರಕ್ಷಣೆ',
      titleHi: 'ओटीपी (OTP) पढ़ना, कॉपी करना और सुरक्षा',
      titleTe: 'ఓటీపీ (OTP) చదవడం, కాపీ చేయడం మరియు భద్రత',
      titleTa: 'OTP-யை படிப்பது, நகலெடுப்பது மற்றும் பாதுகாப்பு',
      titleMl: 'ഒടിപി (OTP) വായിക്കാനും പകർത്താനും സുരക്ഷിതമായി ഉപയോഗിക്കാനും',
      desc: 'Learn to find SMS alerts, copy or type your 6-digit OTP, paste it safely, and reject scam phone calls.',
      icon: KeyRound,
      color: '#0284c7',
      bg: '#f0f9ff'
    },
    {
      id: 'whatsapp',
      title: 'WhatsApp Chat Simulation',
      titleKn: 'ವಾಟ್ಸಾಪ್ ಸಂದೇಶ, ಆಡಿಯೋ ಮತ್ತು ಫೋಟೋ ಅಭ್ಯಾಸ',
      titleHi: 'व्हाट्सएप चैट, वॉयस नोट और फोटो अभ्यास',
      titleTe: 'వాట్సాప్ సందేశం, ఆడియో మరియు ఫోటో అభ్యాసం',
      titleTa: 'வாட்ஸ்அப் அரட்டை, குரல் குறிப்பு மற்றும் புகைப்பட பயிற்சி',
      titleMl: 'വാട്സാപ്പ് ചാറ്റ്, വോയ്‌സ് നോട്ട്, ഫോട്ടോ പരിശീലനം',
      desc: 'Practice typing greetings, recording & sending voice notes, and attaching photos safely.',
      icon: MessageSquare,
      color: '#15803d',
      bg: '#f0fdf4'
    },
    {
      id: 'upi',
      title: 'Mock UPI Payment',
      titleKn: 'ಯುಪಿಐ ಪಾವತಿ ಮತ್ತು ರಹಸ್ಯ ಪಿನ್ ಅಭ್ಯಾಸ',
      titleHi: 'सुरक्षित यूपीआई भुगतान और पिन अभ्यास',
      titleTe: 'సురక్షిత యుపిఐ చెల్లింపు మరియు పిన్ అభ్యాసం',
      titleTa: 'பாதுகாப்பான UPI கட்டணம் மற்றும் பின் பயிற்சி',
      titleMl: 'സുരക്ഷിതമായ യുപിഐ പേയ്‌മെന്റും പിൻ പരിശീലനവും',
      desc: 'Step through paying a shopkeeper or friend. Practice entering a fake PIN with the golden safety rule.',
      icon: CreditCard,
      color: '#7c3aed',
      bg: '#fbf7ff'
    },
    {
      id: 'train',
      title: 'IRCTC Train Booking',
      titleKn: 'ರೈಲು ಟಿಕೆಟ್ ಮತ್ತು ಹಿರಿಯ ನಾಗರಿಕರ ಸೀಟ್ ಬುಕಿಂಗ್',
      titleHi: 'ट्रेन टिकट और वरिष्ठ नागरिक सीट बुकिंग अभ्यास',
      titleTe: 'రైలు టికెట్ మరియు సీనియర్ సిటిజన్ సీట్ బుకింగ్ అభ్యాసం',
      titleTa: 'ரயில் டிக்கெட் மற்றும் மூத்த குடிமக்கள் இருக்கை முன்பதிவு பயிற்சி',
      titleMl: 'ട്രെയിൻ ടിക്കറ്റും മുതിർന്ന പൗരന്മാർക്കുള്ള സീറ്റ് ബുക്കിംഗും',
      desc: 'Search trains between cities, select senior citizen lower berth preference, and get a confirmed e-ticket.',
      icon: Train,
      color: '#c2410c',
      bg: '#fff7ed'
    },
    {
      id: 'videoCall',
      title: 'Video Call Practice',
      titleKn: 'ವಿಡಿಯೋ ಕರೆ ಅಭ್ಯಾಸ (ಮ್ಯೂಟ್, ಕ್ಯಾಮೆರಾ ಆನ್/ಆಫ್)',
      titleHi: 'वीडियो कॉल अभ्यास (म्यूट और कैमरा नियंत्रण)',
      titleTe: 'వీడియో కాల్ అభ్యాసం (మ్యూట్, కెమెరా ఆన్/ఆఫ్)',
      titleTa: 'வீடியோ அழைப்பு பயிற்சி (மைக் ஆஃப், கேமரா கட்டுப்பாடு)',
      titleMl: 'വീഡിയോ കോൾ പരിശീലനം (മ്യൂട്ട്, ക്യാമറ ഓൺ/ഓഫ്)',
      desc: 'Learn how to answer a call, mute your microphone, turn off your camera, and disconnect safely.',
      icon: Video,
      color: '#0284c7',
      bg: '#f0f9ff'
    }
  ];

  return (
    <div className="practice-zone-page">
      <ReadAloudPlayer contentToRead={pageNarration} title="Practice Zone Overview" />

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
                100% SAFE
              </span>
            </div>
            <h2 style={{ fontSize: '1.7rem', fontWeight: 900, marginTop: '4px' }}>
              Safe Hands-On Practice (ಸುರಕ್ಷಿತ ಅಭ್ಯಾಸ ಕೇಂದ್ರ)
            </h2>
            <p style={{ fontSize: '1.05rem', color: 'var(--color-text-muted)', marginTop: '4px' }}>
              Practice real smartphone tasks with 100% simulated data and zero danger to your savings.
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
              aria-label="Toggle between Guided Mode with hints and Test Mode"
            >
              {isGuidedMode ? (
                <ToggleRight size={34} color="var(--color-primary)" />
              ) : (
                <ToggleLeft size={34} color="#b45309" />
              )}
              <div style={{ textAlign: 'left' }}>
                <span style={{ display: 'block', fontSize: '0.95rem', fontWeight: 900 }}>
                  {isGuidedMode ? 'Guided Mode: ON (ಸಹಾಯ ಸಕ್ರಿಯ)' : 'Test Mode: ON (ಸ್ವಯಂ ಪರೀಕ್ಷೆ)'}
                </span>
                <span style={{ fontSize: '0.8rem', opacity: 0.85 }}>
                  {isGuidedMode ? 'Shows highlighted steps & tips' : 'No hints • Friendly score at end'}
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
            Zero Real Money • Zero Data Sent. Relax, try everything freely, and build your confidence!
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
                  <span>Back to Practice Menu</span>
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

                  {(() => {
                    const localizedTitle = sim.id === 'otp' && t('practiceOTP') ? t('practiceOTP') : sim.title;
                    const localizedSub = currentLanguage === 'hi' ? (sim.titleHi || sim.titleKn) :
                                         currentLanguage === 'te' ? (sim.titleTe || sim.titleKn) :
                                         currentLanguage === 'ta' ? (sim.titleTa || sim.titleKn) :
                                         currentLanguage === 'ml' ? (sim.titleMl || sim.titleKn) :
                                         sim.titleKn;
                    const localizedDesc = sim.id === 'otp' && t('practiceOTPDesc') ? t('practiceOTPDesc') : sim.desc;
                    return (
                      <>
                        <h3 style={{ fontSize: '1.35rem', fontWeight: 900, marginBottom: '6px' }}>
                          {localizedTitle}
                        </h3>
                        <p style={{ fontSize: '0.95rem', color: sim.color, fontWeight: 800, marginBottom: '10px' }}>
                          {localizedSub}
                        </p>
                        <p style={{ fontSize: '1rem', color: 'var(--color-text-muted)', lineHeight: 1.5 }}>
                          {localizedDesc}
                        </p>
                      </>
                    );
                  })()}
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
                  <span>Start Practice ({isGuidedMode ? 'Guided' : 'Test'})</span>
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
