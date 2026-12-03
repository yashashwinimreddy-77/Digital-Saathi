import React from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { X, Check } from 'lucide-react';

export default function LanguagePickerModal() {
  const { isPickerOpen, closePicker, currentLanguage, setLanguage, languages, t } = useLanguage();

  if (!isPickerOpen) return null;

  return (
    <div className="modal-overlay" onClick={closePicker} role="dialog" aria-modal="true" aria-labelledby="lang-modal-title">
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
          <h2 id="lang-modal-title" style={{ fontSize: '1.4rem', fontWeight: 800 }}>
            {t('chooseLanguage')} (ಭಾಷೆ / भाषा)
          </h2>
          <button
            onClick={closePicker}
            className="btn btn-secondary btn-icon-square"
            aria-label={t('close')}
          >
            <X size={26} />
          </button>
        </div>

        <p style={{ fontSize: '0.95rem', color: 'var(--color-text-muted)', marginBottom: '16px' }}>
          Select your mother tongue. All 22 scheduled Indian languages are supported.
        </p>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(170px, 1fr))',
          gap: '12px'
        }}>
          {languages.map((lang) => {
            const isSelected = lang.code === currentLanguage;
            return (
              <button
                key={lang.code}
                onClick={() => setLanguage(lang.code)}
                className="btn"
                style={{
                  minHeight: '70px',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: '10px 14px',
                  backgroundColor: isSelected ? 'var(--color-primary)' : 'var(--color-surface)',
                  color: isSelected ? '#ffffff' : 'var(--color-text)',
                  border: isSelected ? '3px solid var(--color-primary)' : '2px solid var(--color-border)',
                  position: 'relative'
                }}
              >
                <span style={{ fontSize: '1.25rem', fontWeight: 800 }}>
                  {lang.nativeName}
                </span>
                <span style={{ fontSize: '0.8rem', opacity: 0.85 }}>
                  {lang.name}
                </span>
                {isSelected && (
                  <span style={{ position: 'absolute', top: 6, right: 6 }}>
                    <Check size={18} />
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div style={{ marginTop: '20px', textAlign: 'center' }}>
          <button onClick={closePicker} className="btn btn-primary" style={{ width: '100%' }}>
            {t('close')}
          </button>
        </div>
      </div>
    </div>
  );
}
