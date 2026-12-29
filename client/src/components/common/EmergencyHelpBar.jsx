import React from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { PhoneCall, ShieldAlert, AlertTriangle } from 'lucide-react';

export default function EmergencyHelpBar({ navigateTo }) {
  const { t } = useLanguage();

  return (
    <aside className="emergency-fixed-bar" aria-label={t('emergencyBarAria')}>
      <div className="emergency-bar-inner">
        {/* Direct Link to Emergency Information */}
        <button
          onClick={() => navigateTo('emergency')}
          className="btn btn-danger"
          style={{
            flex: '1',
            minHeight: '54px',
            padding: '8px 12px',
            fontSize: '0.95rem',
            boxShadow: '0 2px 8px rgba(185, 28, 28, 0.4)'
          }}
          aria-label={t('openEmergencyCenterAria')}
        >
          <ShieldAlert size={24} />
          <span>{t('emergencyHelp')}</span>
        </button>

        {/* 1930 Cyber Fraud Quick Dial */}
        <a
          href="tel:1930"
          className="btn btn-secondary"
          style={{
            flex: '1',
            minHeight: '54px',
            padding: '8px 12px',
            fontSize: '0.9rem',
            border: '2px solid var(--color-danger)',
            color: 'var(--color-danger)'
          }}
          aria-label={t('call1930Aria')}
        >
          <PhoneCall size={20} />
          <span>{t('shortCall1930')}</span>
        </a>

        {/* 112 Emergency Police Quick Dial */}
        <a
          href="tel:112"
          className="btn btn-secondary"
          style={{
            minHeight: '54px',
            padding: '8px 12px',
            fontSize: '0.9rem',
            border: '2px solid var(--color-danger)',
            color: 'var(--color-danger)'
          }}
          aria-label={t('call112Aria')}
        >
          <AlertTriangle size={20} />
          <span>112</span>
        </a>
      </div>
    </aside>
  );
}
