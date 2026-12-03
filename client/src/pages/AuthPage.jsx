import React, { useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import ReadAloudPlayer from '../components/common/ReadAloudPlayer';
import { UserCheck, Shield, Heart, Eye, EyeOff, Sparkles, LogIn, UserPlus } from 'lucide-react';

export default function AuthPage({ onLoginSuccess }) {
  const { t } = useLanguage();
  const { login, register, guestLogin } = useAuth();

  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('elderly');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    try {
      if (mode === 'login') {
        await login({ phone, password });
      } else {
        await register({ name, phone, password, role });
      }
      onLoginSuccess();
    } catch (err) {
      setError(err.message || 'Could not log in. Please check your details.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGuest = async () => {
    setIsSubmitting(true);
    await guestLogin();
    setIsSubmitting(false);
    onLoginSuccess();
  };

  const pageNarration = mode === 'login'
    ? 'Login to Digital Saathi. Enter your mobile phone number and secret PIN, or tap the button to continue as guest.'
    : 'Create a new free Digital Saathi account. Enter your name, mobile phone number, and choose your role.';

  return (
    <div className="auth-page">
      <ReadAloudPlayer contentToRead={pageNarration} title="Login / Register" />

      <div className="card" style={{ maxWidth: '520px', margin: '0 auto', padding: '30px 24px' }}>
        {/* Toggle Mode Tabs */}
        <div style={{ display: 'flex', gap: '8px', marginBottom: '22px' }}>
          <button
            onClick={() => { setMode('login'); setError(''); }}
            className={`btn ${mode === 'login' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ flex: '1', minHeight: '52px' }}
          >
            <LogIn size={20} />
            <span>{t('loginButton')}</span>
          </button>

          <button
            onClick={() => { setMode('register'); setError(''); }}
            className={`btn ${mode === 'register' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ flex: '1', minHeight: '52px' }}
          >
            <UserPlus size={20} />
            <span>{t('registerButton')}</span>
          </button>
        </div>

        {error && (
          <div style={{
            backgroundColor: 'var(--color-danger-bg)',
            border: '2px solid var(--color-danger)',
            color: 'var(--color-danger)',
            borderRadius: '12px',
            padding: '12px 16px',
            marginBottom: '18px',
            fontSize: '0.95rem',
            fontWeight: 700
          }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {mode === 'register' && (
            <div>
              <label htmlFor="reg-name" style={{ fontWeight: 800, fontSize: '1.05rem' }}>
                {t('enterName')}
              </label>
              <input
                id="reg-name"
                type="text"
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="e.g. Ramesh Kumar"
                required
                className="input-field"
              />

              <label style={{ fontWeight: 800, fontSize: '1.05rem', marginTop: '8px', display: 'block' }}>
                {t('selectRole')}
              </label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '8px', marginTop: '8px', marginBottom: '16px' }}>
                {[
                  { id: 'elderly', label: t('roleElderly') },
                  { id: 'volunteer', label: t('roleVolunteer') },
                  { id: 'admin', label: t('roleAdmin') }
                ].map(r => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setRole(r.id)}
                    className="btn"
                    style={{
                      minHeight: '50px',
                      padding: '8px',
                      fontSize: '0.85rem',
                      backgroundColor: role === r.id ? 'var(--color-primary)' : 'var(--color-surface)',
                      color: role === r.id ? '#ffffff' : 'var(--color-text)',
                      border: role === r.id ? '2px solid var(--color-primary)' : '1px solid var(--color-border)'
                    }}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div>
            <label htmlFor="phone-input" style={{ fontWeight: 800, fontSize: '1.05rem' }}>
              {t('enterPhone')}
            </label>
            <input
              id="phone-input"
              type="tel"
              value={phone}
              onChange={e => setPhone(e.target.value)}
              placeholder="e.g. 9845012345"
              required
              className="input-field"
            />
          </div>

          <div style={{ position: 'relative' }}>
            <label htmlFor="pass-input" style={{ fontWeight: 800, fontSize: '1.05rem' }}>
              {t('enterPassword')}
            </label>
            <input
              id="pass-input"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="••••"
              required
              className="input-field"
            />
            <button
              type="button"
              onClick={() => setShowPassword(p => !p)}
              className="btn btn-secondary btn-icon-square"
              style={{
                position: 'absolute',
                right: '6px',
                top: '36px',
                minHeight: '44px',
                minWidth: '44px',
                border: 'none'
              }}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="btn btn-primary"
            style={{ width: '100%', minHeight: '58px', marginTop: '10px' }}
          >
            <span>{mode === 'login' ? t('loginButton') : t('registerButton')}</span>
          </button>
        </form>

        {/* Guest Learner Fast Entry */}
        <div style={{ marginTop: '24px', textAlign: 'center', borderTop: '2px solid var(--color-border)', paddingTop: '20px' }}>
          <p style={{ fontSize: '0.95rem', color: 'var(--color-text-muted)', marginBottom: '12px' }}>
            Don't want to type a password right now?
          </p>
          <button
            type="button"
            onClick={handleGuest}
            disabled={isSubmitting}
            className="btn btn-secondary"
            style={{ width: '100%', minHeight: '54px', border: '2px dashed var(--color-primary)' }}
          >
            <Sparkles size={20} color="var(--color-primary)" />
            <span>{t('continueAsGuest')}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
