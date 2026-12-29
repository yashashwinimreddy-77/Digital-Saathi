import React from 'react';
import { ShieldAlert, Home, RefreshCw } from 'lucide-react';
import { translate, DEFAULT_LANGUAGE } from '../../i18n';

function getSavedLang() {
  try {
    return localStorage.getItem('digital_saathi_lang') || DEFAULT_LANGUAGE;
  } catch {
    return DEFAULT_LANGUAGE;
  }
}

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('[Digital Saathi ErrorBoundary] Caught render error:', error, errorInfo);
    this.setState({ errorInfo });
  }

  handleGoHome = () => {
    this.setState({ hasError: false, error: null, errorInfo: null });
    if (this.props.onReset) {
      this.props.onReset();
    } else {
      window.location.href = '/';
    }
  };

  handleReload = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div style={{
          minHeight: '70vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '24px',
          backgroundColor: 'var(--color-bg, #f8fafc)'
        }}>
          <div style={{
            maxWidth: '560px',
            width: '100%',
            backgroundColor: 'var(--color-surface, #ffffff)',
            borderRadius: '24px',
            border: '3px solid var(--color-primary, #0284c7)',
            boxShadow: '0 8px 30px rgba(0,0,0,0.12)',
            padding: '36px 28px',
            textAlign: 'center'
          }}>
            {/* Friendly Warm Icon */}
            <div style={{
              width: '84px',
              height: '84px',
              borderRadius: '50%',
              backgroundColor: '#fee2e2',
              color: '#dc2626',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 20px',
              border: '3px solid #fca5a5'
            }}>
              <ShieldAlert size={48} />
            </div>

            {/* Warm Single-Language Heading */}
            <h2 style={{
              fontSize: '1.7rem',
              fontWeight: 900,
              color: 'var(--color-text, #0f172a)',
              marginBottom: '12px',
              lineHeight: 1.3
            }}>
              {translate('errorBoundaryTitle', getSavedLang())}
            </h2>

            {/* Reassuring Elderly Message */}
            <div style={{
              backgroundColor: '#f0fdf4',
              border: '2px solid #86efac',
              borderRadius: '16px',
              padding: '14px 18px',
              marginBottom: '24px',
              textAlign: 'left'
            }}>
              <p style={{
                fontSize: '1.05rem',
                color: '#166534',
                fontWeight: 700,
                margin: 0,
                lineHeight: 1.5
              }}>
                🙏 {translate('errorBoundarySafeNote', getSavedLang())}
              </p>
            </div>

            {/* Action Buttons */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <button
                onClick={this.handleGoHome}
                style={{
                  minHeight: '64px',
                  backgroundColor: 'var(--color-primary, #0284c7)',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '18px',
                  fontSize: '1.25rem',
                  fontWeight: 900,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '12px',
                  cursor: 'pointer',
                  boxShadow: '0 4px 16px rgba(2,132,199,0.3)',
                  transition: 'transform 0.15s ease'
                }}
              >
                <Home size={28} />
                <span>{translate('errorBoundaryGoHomeBtn', getSavedLang())}</span>
              </button>

              <button
                onClick={this.handleReload}
                style={{
                  minHeight: '52px',
                  backgroundColor: 'var(--color-surface, #ffffff)',
                  color: 'var(--color-text, #0f172a)',
                  border: '2px solid var(--color-border, #cbd5e1)',
                  borderRadius: '16px',
                  fontSize: '1.05rem',
                  fontWeight: 700,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '10px',
                  cursor: 'pointer'
                }}
              >
                <RefreshCw size={20} />
                <span>{translate('errorBoundaryReloadBtn', getSavedLang())}</span>
              </button>
            </div>

            {/* Error detail for development / debugging */}
            {process.env.NODE_ENV !== 'production' && this.state.error && (
              <details style={{ marginTop: '20px', textAlign: 'left', fontSize: '0.8rem', color: '#94a3b8' }}>
                <summary style={{ cursor: 'pointer', fontWeight: 600 }}>{translate('errorBoundaryTechDetails', getSavedLang())}</summary>
                <pre style={{ whiteSpace: 'pre-wrap', marginTop: '6px', overflowX: 'auto' }}>
                  {this.state.error.toString()}
                  {'\n'}
                  {this.state.errorInfo?.componentStack}
                </pre>
              </details>
            )}
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
