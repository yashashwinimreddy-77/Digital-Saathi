import React from 'react';
import { useAccessibility } from '../../context/AccessibilityContext';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { Languages, Eye, ArrowLeft, Home, User, Volume2 } from 'lucide-react';

export default function Header({ currentRoute, navigateTo }) {
  const { fontSize, cycleFontSize, highContrast, toggleHighContrast } = useAccessibility();
  const { languageConfig, openPicker, t, isUnderReview, isTranslatingUI } = useLanguage();
  const { user } = useAuth();

  const isHome = currentRoute === 'home';

  return (
    <>
      <header className="header-bar" role="banner">
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {!isHome && (
            <button
              onClick={() => navigateTo('home')}
              className="btn btn-secondary btn-icon-square"
              title={t('back')}
              aria-label={t('back')}
            >
              <ArrowLeft size={24} />
            </button>
          )}

          <button
            onClick={() => navigateTo('home')}
            className="header-brand"
            aria-label={t('headerHomeAria')}
          >
            <img src="/icons/saathi-icon.svg" alt={t('headerLogoAlt')} className="header-logo" />
            <div>
              <h1 className="header-title">{t('appName')}</h1>
              <p style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>
                {t('appTagline')}
              </p>
            </div>
          </button>
        </div>

        <div className="header-actions">
          {/* Language Selector Button */}
          <button
            onClick={openPicker}
            className="btn btn-secondary"
            style={{ padding: '8px 12px', minHeight: '48px', fontSize: '0.9rem' }}
            title={t('chooseLanguage')}
            aria-label={t('chooseLanguage')}
          >
            <Languages size={20} />
            <span style={{ fontWeight: 800 }}>{languageConfig.nativeName}</span>
          </button>

          {/* Font Sizing Button (A / A+ / A++) */}
          <button
            onClick={cycleFontSize}
            className="btn btn-secondary"
            style={{ padding: '8px 14px', minHeight: '48px', fontWeight: 900 }}
            title={t('fontSize')}
            aria-label={t('headerTextSizeAria', { size: fontSize })}
          >
            <span>{fontSize}</span>
          </button>

          {/* High Contrast Toggle */}
          <button
            onClick={toggleHighContrast}
            className="btn btn-secondary btn-icon-square"
            style={{ minHeight: '48px', minWidth: '48px' }}
            title={t('highContrast')}
            aria-label={t('highContrast')}
          >
            <Eye size={22} color={highContrast ? '#facc15' : 'currentColor'} />
          </button>

          {/* User Profile */}
          <button
            onClick={() => navigateTo('profile')}
            className="btn btn-secondary btn-icon-square"
            style={{ minHeight: '48px', minWidth: '48px' }}
            title={t('profile')}
            aria-label={t('profile')}
          >
            <User size={22} />
          </button>
        </div>
      </header>

      {isTranslatingUI && (
        <div
          role="status"
          aria-live="polite"
          style={{
            backgroundColor: 'var(--color-primary-light)',
            color: 'var(--color-primary)',
            padding: '8px 16px',
            fontSize: '0.9rem',
            fontWeight: 700,
            textAlign: 'center',
            borderBottom: '1px solid var(--color-border)'
          }}
        >
          ⏳ {t('translatingLabel')}
        </div>
      )}

      {/* Language Under Review Notification */}
      {isUnderReview && (
        <div style={{
          backgroundColor: '#fef3c7',
          color: '#92400e',
          padding: '8px 16px',
          fontSize: '0.85rem',
          textAlign: 'center',
          borderBottom: '1px solid #f59e0b'
        }}>
          ⓘ {t('translationUnderReview')}
        </div>
      )}
    </>
  );
}
