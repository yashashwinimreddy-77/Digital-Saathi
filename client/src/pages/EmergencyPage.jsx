import React, { useState, useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext';
import ReadAloudPlayer from '../components/common/ReadAloudPlayer';
import {
  ShieldAlert,
  PhoneCall,
  Globe,
  AlertTriangle,
  HeartHandshake,
  Truck,
  Phone,
  Volume2,
  Wifi,
  Sun,
  BatteryCharging,
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  HelpCircle,
  Sparkles,
  UserCheck
} from 'lucide-react';

export default function EmergencyPage({ navigateTo }) {
  const { t } = useLanguage();

  // Read trusted family member for one-tap calling
  const [customFamily, setCustomFamily] = useState(null);
  const [openProblemIndex, setOpenProblemIndex] = useState(0);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('digital_saathi_family');
      if (saved) {
        const list = JSON.parse(saved);
        if (list && list.length > 0) {
          setCustomFamily(list[0]);
        }
      }
    } catch {
      // Safe fallback
    }
  }, []);

  const trustedFamily = customFamily || { name: t('emergDefaultFamilyName'), phone: '9876543210' };
  const emergencyNarration = t('emergPageNarration');

  const commonProblems = [
    {
      id: 'sound',
      icon: Volume2,
      color: '#0284c7',
      title: t('emergProbSoundTitle'),
      fix: t('emergProbSoundFix')
    },
    {
      id: 'internet',
      icon: Wifi,
      color: '#15803d',
      title: t('emergProbNetTitle'),
      fix: t('emergProbNetFix')
    },
    {
      id: 'screen',
      icon: Sun,
      color: '#d97706',
      title: t('emergProbScreenTitle'),
      fix: t('emergProbScreenFix')
    },
    {
      id: 'battery',
      icon: BatteryCharging,
      color: '#dc2626',
      title: t('emergProbBatteryTitle'),
      fix: t('emergProbBatteryFix')
    },
    {
      id: 'tap',
      icon: ArrowLeft,
      color: '#7c3aed',
      title: t('emergProbTapTitle'),
      fix: t('emergProbTapFix')
    }
  ];

  return (
    <div className="emergency-page">
      <ReadAloudPlayer contentToRead={emergencyNarration} title={t('emergencyHelpTitle')} />

      {/* Main Heading */}
      <div style={{ marginBottom: '22px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <ShieldAlert size={40} color="var(--color-danger)" />
          <div>
            <h2 style={{ fontSize: '1.8rem', fontWeight: 900, color: 'var(--color-danger)', margin: 0 }}>
              {t('emergencyHelpTitle')}
            </h2>
            <p style={{ fontSize: '1.05rem', color: 'var(--color-text-muted)', marginTop: '4px' }}>
              {t('emergencyHelpNotice')}
            </p>
          </div>
        </div>
      </div>

      {/* ======================================================== */}
      {/* 4 BIG ONE-TAP EMERGENCY & ASSISTANCE BUTTONS */}
      {/* ======================================================== */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '16px', marginBottom: '28px' }}>
        {/* 1. CALL TRUSTED FAMILY MEMBER */}
        <div className="card" style={{
          padding: '20px',
          borderColor: '#e11d48',
          borderWidth: '3px',
          backgroundColor: '#fff1f2',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          gap: '12px'
        }}>
          <div>
            <span style={{ fontSize: '0.8rem', fontWeight: 900, color: '#e11d48', textTransform: 'uppercase' }}>
              ❤️ {t('emergTrustedFamilyTag')}
            </span>
            <h3 style={{ fontSize: '1.35rem', fontWeight: 900, color: '#9f1239', margin: '4px 0 2px' }}>
              {t('emergCallPerson', { name: trustedFamily.name })}
            </h3>
            <span style={{ fontSize: '0.9rem', color: '#881337' }}>
              {trustedFamily.phone}
            </span>
          </div>

          <a
            href={`tel:${trustedFamily.phone}`}
            className="btn btn-danger"
            style={{
              minHeight: '56px',
              backgroundColor: '#e11d48',
              borderColor: '#e11d48',
              fontSize: '1.15rem',
              fontWeight: 900,
              textDecoration: 'none',
              gap: '10px'
            }}
          >
            <Phone size={24} />
            <span>{t('emergCallFamilyNowBtn')}</span>
          </a>
        </div>

        {/* 2. CALL 1930 CYBER FRAUD */}
        <div className="card" style={{
          padding: '20px',
          borderColor: '#dc2626',
          borderWidth: '3px',
          backgroundColor: '#fef2f2',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          gap: '12px'
        }}>
          <div>
            <span style={{ fontSize: '0.8rem', fontWeight: 900, color: '#dc2626', textTransform: 'uppercase' }}>
              🛡️ {t('emergCyberGoldenHourTag')}
            </span>
            <h3 style={{ fontSize: '1.35rem', fontWeight: 900, color: '#991b1b', margin: '4px 0 2px' }}>
              {t('emergHelpline1930Heading')}
            </h3>
            <span style={{ fontSize: '0.9rem', color: '#7f1d1d' }}>
              {t('emergFreezeDebitDesc')}
            </span>
          </div>

          <a
            href="tel:1930"
            className="btn btn-danger"
            style={{ minHeight: '56px', fontSize: '1.15rem', fontWeight: 900, textDecoration: 'none', gap: '10px' }}
          >
            <PhoneCall size={24} />
            <span>{t('emergCall1930FreeBtn')}</span>
          </a>
        </div>

        {/* 3. CALL 112 ALL-INDIA EMERGENCY */}
        <div className="card" style={{
          padding: '20px',
          borderColor: '#0284c7',
          borderWidth: '3px',
          backgroundColor: '#f0f9ff',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          gap: '12px'
        }}>
          <div>
            <span style={{ fontSize: '0.8rem', fontWeight: 900, color: '#0284c7', textTransform: 'uppercase' }}>
              🚨 {t('emergPoliceMedicalTag')}
            </span>
            <h3 style={{ fontSize: '1.35rem', fontWeight: 900, color: '#075985', margin: '4px 0 2px' }}>
              {t('emergDial112Heading')}
            </h3>
            <span style={{ fontSize: '0.9rem', color: '#0369a1' }}>
              {t('emergAllIndiaSingleDesc')}
            </span>
          </div>

          <a
            href="tel:112"
            className="btn btn-primary"
            style={{ minHeight: '56px', fontSize: '1.15rem', fontWeight: 900, textDecoration: 'none', gap: '10px' }}
          >
            <AlertTriangle size={24} />
            <span>{t('emergDial112PoliceBtn')}</span>
          </a>
        </div>

        {/* 4. REQUEST A VOLUNTEER HELPER */}
        <div className="card" style={{
          padding: '20px',
          borderColor: '#15803d',
          borderWidth: '3px',
          backgroundColor: '#f0fdf4',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          gap: '12px'
        }}>
          <div>
            <span style={{ fontSize: '0.8rem', fontWeight: 900, color: '#15803d', textTransform: 'uppercase' }}>
              🤝 {t('emergCommunitySupportTag')}
            </span>
            <h3 style={{ fontSize: '1.35rem', fontWeight: 900, color: '#166534', margin: '4px 0 2px' }}>
              {t('emergReqVolunteerHeading')}
            </h3>
            <span style={{ fontSize: '0.9rem', color: '#14532d' }}>
              {t('emergGentleGuidanceDesc')}
            </span>
          </div>

          <button
            onClick={() => navigateTo('community')}
            className="btn btn-primary"
            style={{
              minHeight: '56px',
              backgroundColor: '#15803d',
              borderColor: '#15803d',
              fontSize: '1.15rem',
              fontWeight: 900,
              gap: '10px'
            }}
          >
            <UserCheck size={24} />
            <span>{t('requestVolunteerBtn')}</span>
          </button>
        </div>
      </div>

      {/* ======================================================== */}
      {/* SECTION: COMMON PHONE PROBLEMS & SIMPLE FIXES */}
      {/* ======================================================== */}
      <div className="card" style={{ padding: '28px' }}>
        <div style={{ marginBottom: '18px' }}>
          <h3 style={{ fontSize: '1.45rem', fontWeight: 900, color: '#0f172a', margin: 0 }}>
            {t('commonPhoneProblemsTitle')}
          </h3>
          <p style={{ fontSize: '1rem', color: 'var(--color-text-muted)', marginTop: '4px' }}>
            {t('tapToReadFix')}
          </p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {commonProblems.map((p, idx) => {
            const Icon = p.icon;
            const isOpen = openProblemIndex === idx;
            return (
              <div
                key={p.id}
                style={{
                  border: `2px solid ${isOpen ? p.color : 'var(--color-border)'}`,
                  borderRadius: '16px',
                  overflow: 'hidden',
                  backgroundColor: '#ffffff'
                }}
              >
                <button
                  onClick={() => setOpenProblemIndex(isOpen ? -1 : idx)}
                  style={{
                    width: '100%',
                    padding: '16px 20px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    textAlign: 'left'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                    <div style={{
                      width: '44px',
                      height: '44px',
                      borderRadius: '12px',
                      backgroundColor: `${p.color}15`,
                      color: p.color,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}>
                      <Icon size={24} />
                    </div>
                    <div>
                      <strong style={{ fontSize: '1.15rem', color: '#0f172a', display: 'block' }}>
                        {p.title}
                      </strong>
                    </div>
                  </div>

                  {isOpen ? <ChevronUp size={24} color="#64748b" /> : <ChevronDown size={24} color="#64748b" />}
                </button>

                {isOpen && (
                  <div style={{
                    padding: '0 20px 20px 20px',
                    backgroundColor: '#f8fafc',
                    borderTop: '1px solid #e2e8f0'
                  }}>
                    <div style={{
                      backgroundColor: '#ffffff',
                      border: `2px solid ${p.color}`,
                      borderRadius: '14px',
                      padding: '16px',
                      marginTop: '14px'
                    }}>
                      <strong style={{ display: 'block', fontSize: '1rem', color: p.color, marginBottom: '6px' }}>
                        💡 {t('emergSimpleFixLabel')}
                      </strong>
                      <p style={{ fontSize: '1.05rem', lineHeight: 1.5, color: '#1e293b', margin: 0, fontWeight: 600 }}>
                        {p.fix}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
