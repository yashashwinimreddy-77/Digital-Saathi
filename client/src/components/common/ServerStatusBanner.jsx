import React from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { AlertCircle, RefreshCw } from 'lucide-react';

export default function ServerStatusBanner({ isOnline, onRetry }) {
  const { t } = useLanguage();

  if (isOnline) return null;

  return (
    <div
      style={{
        backgroundColor: '#fffbeb',
        border: '3px solid #f59e0b',
        borderRadius: '18px',
        padding: '16px 20px',
        marginBottom: '20px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '14px',
        flexWrap: 'wrap'
      }}
      role="alert"
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flex: '1', minWidth: '240px' }}>
        <AlertCircle size={32} color="#d97706" style={{ flexShrink: 0 }} />
        <div>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#92400e', marginBottom: '2px' }}>
            {t('serverOfflineTitle')}
          </h3>
          <p style={{ fontSize: '0.9rem', color: '#78350f', lineHeight: 1.3 }}>
            {t('serverOfflineDesc')}
          </p>
        </div>
      </div>

      <button
        onClick={onRetry}
        className="btn btn-secondary"
        style={{ minHeight: '48px', padding: '8px 16px', borderColor: '#f59e0b', color: '#92400e' }}
      >
        <RefreshCw size={18} />
        <span>{t('retryConnection')}</span>
      </button>
    </div>
  );
}
