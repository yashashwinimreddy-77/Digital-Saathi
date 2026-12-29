import React, { useState, useEffect, useRef } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import ReadAloudPlayer from '../common/ReadAloudPlayer';
import {
  ShieldAlert,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Lightbulb,
  AlertTriangle,
  RotateCcw,
  Copy,
  ClipboardPaste,
  Smartphone,
  PhoneCall,
  PhoneOff,
  Lock
} from 'lucide-react';

const FAKE_OTP = '482910';
const FAKE_MOBILE = '98XXXXXX00';

export default function MockOTPExercise({ guided = true, onBack }) {
  const { t } = useLanguage();
  const { toggleComplete } = useAuth ? useAuth() : { toggleComplete: () => {} };

  const [step, setStep] = useState(0);
  const [deviceStyle, setDeviceStyle] = useState('android');
  const [mobileInput] = useState(FAKE_MOBILE);
  const [showNotification, setShowNotification] = useState(false);
  const [activeScreen, setActiveScreen] = useState('bank');
  const [copiedOtp, setCopiedOtp] = useState(false);
  const [showCopyTooltip, setShowCopyTooltip] = useState(false);
  const [otpInput, setOtpInput] = useState('');
  const [resendTimer, setResendTimer] = useState(30);
  const [resendActive, setResendActive] = useState(false);
  const [inputErrorKey, setInputErrorKey] = useState('');

  const [testAnswered, setTestAnswered] = useState(false);
  const [userChoseCorrect, setUserChoseCorrect] = useState(false);

  const [testScore, setTestScore] = useState({
    foundOtp: false,
    copiedOtp: false,
    verifiedOtp: false,
    passedScamTest: false
  });

  const timerRef = useRef(null);

  useEffect(() => {
    if (step >= 1 && resendTimer > 0) {
      timerRef.current = setInterval(() => {
        setResendTimer(prev => {
          if (prev <= 1) {
            setResendActive(true);
            clearInterval(timerRef.current);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timerRef.current);
  }, [step, resendTimer]);

  const getNarrationText = () => {
    if (step === 0) return t('otpNarrStep0');
    if (step === 1) return t('otpNarrStep1');
    if (step === 2) return t('otpNarrStep2');
    if (step === 3) return t('otpNarrStep3');
    if (step === 4) return t('otpNarrStep4');
    return t('otpNarrStep5');
  };

  const handleSendOtp = () => {
    setStep(1);
    setShowNotification(true);
    setResendTimer(30);
    setResendActive(false);
  };

  const handleOpenNotification = () => {
    setActiveScreen('messages');
    setStep(2);
    setTestScore(prev => ({ ...prev, foundOtp: true }));
  };

  const handleCopyCode = () => {
    setCopiedOtp(true);
    setShowCopyTooltip(false);
    setTestScore(prev => ({ ...prev, copiedOtp: true }));
    setTimeout(() => {
      setActiveScreen('bank');
      setStep(3);
    }, 1000);
  };

  const handlePasteOtp = () => {
    setOtpInput(FAKE_OTP);
    setInputErrorKey('');
  };

  const handleKeypadPress = (digit) => {
    setInputErrorKey('');
    if (otpInput.length < 6) {
      setOtpInput(prev => prev + digit);
    }
  };

  const handleBackspace = () => {
    setOtpInput(prev => prev.slice(0, -1));
  };

  const handleVerifyOtp = () => {
    if (otpInput === FAKE_OTP) {
      setInputErrorKey('');
      setTestScore(prev => ({ ...prev, verifiedOtp: true }));
      setStep(4);
    } else {
      setInputErrorKey('otpIncorrectError');
    }
  };

  const handleResend = () => {
    setResendTimer(30);
    setResendActive(false);
    setShowNotification(true);
  };

  const handleScamAnswer = (action) => {
    setTestAnswered(true);
    if (action === 'hangup') {
      setUserChoseCorrect(true);
      setTestScore(prev => ({ ...prev, passedScamTest: true }));
      try {
        localStorage.setItem('digital_saathi_otp_completed', 'true');
        if (toggleComplete) {
          toggleComplete('practice-otp', true);
        }
      } catch {
        // Safe ignore
      }
      setTimeout(() => {
        setStep(5);
      }, 2500);
    } else {
      setUserChoseCorrect(false);
    }
  };

  const handleReset = () => {
    setStep(0);
    setShowNotification(false);
    setActiveScreen('bank');
    setCopiedOtp(false);
    setShowCopyTooltip(false);
    setOtpInput('');
    setResendTimer(30);
    setResendActive(false);
    setInputErrorKey('');
    setTestAnswered(false);
    setUserChoseCorrect(false);
    setTestScore({
      foundOtp: false,
      copiedOtp: false,
      verifiedOtp: false,
      passedScamTest: false
    });
  };

  const completedStepsCount = Object.values(testScore).filter(Boolean).length;
  const scorePercent = Math.round((completedStepsCount / 4) * 100);

  return (
    <div style={{ maxWidth: '560px', margin: '0 auto' }}>
      <ReadAloudPlayer contentToRead={getNarrationText()} title={t('practiceOTP')} />

      {/* Top Header */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: '14px',
        flexWrap: 'wrap',
        gap: '10px'
      }}>
        <button
          onClick={onBack}
          className="btn btn-secondary"
          style={{ minHeight: '46px', padding: '8px 16px', gap: '8px' }}
        >
          <ArrowLeft size={20} />
          <span>{t('pracBackToMenuBtn')}</span>
        </button>

        <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
          <button
            onClick={() => setDeviceStyle(prev => prev === 'android' ? 'iphone' : 'android')}
            style={{
              backgroundColor: '#f1f5f9',
              border: '2px solid #cbd5e1',
              borderRadius: '12px',
              padding: '6px 12px',
              fontSize: '0.85rem',
              fontWeight: 800,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
            title={t('otpDeviceToggleTitle')}
          >
            <Smartphone size={16} color="var(--color-primary)" />
            <span>{deviceStyle === 'android' ? t('otpAndroidStyle') : t('otpIphoneStyle')}</span>
          </button>

          <div style={{
            backgroundColor: guided ? 'var(--color-primary-light)' : '#fef3c7',
            border: `2px solid ${guided ? 'var(--color-primary)' : '#f59e0b'}`,
            borderRadius: '12px',
            padding: '6px 14px',
            fontSize: '0.85rem',
            fontWeight: 800,
            color: guided ? 'var(--color-primary)' : '#92400e'
          }}>
            {guided ? `🎯 ${t('pracModeGuidedWord')}` : `📝 ${t('pracModeTestWord')}`}
          </div>
        </div>
      </div>

      {/* Main Simulated Smartphone Frame */}
      <div style={{
        backgroundColor: '#0f172a',
        border: '4px solid #1e293b',
        borderRadius: '32px',
        overflow: 'hidden',
        boxShadow: '0 12px 36px rgba(0,0,0,0.25)',
        position: 'relative',
        minHeight: '620px',
        display: 'flex',
        flexDirection: 'column'
      }}>
        {/* Smartphone Status Bar */}
        <div style={{
          backgroundColor: '#0f172a',
          color: '#ffffff',
          padding: '8px 20px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          fontSize: '0.8rem',
          fontWeight: 700,
          borderBottom: '1px solid #1e293b'
        }}>
          <span>10:45</span>
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            <span>📶 4G</span>
            <span>🔋 92%</span>
          </div>
        </div>

        {/* FAKE NOTIFICATION POP-DOWN BANNER */}
        {showNotification && (
          <div
            style={{
              margin: '10px 12px',
              backgroundColor: deviceStyle === 'android' ? '#ffffff' : 'rgba(255, 255, 255, 0.95)',
              backdropFilter: 'blur(10px)',
              borderRadius: '18px',
              border: guided && step === 1 ? '3px solid #0284c7' : '1px solid #cbd5e1',
              boxShadow: '0 8px 24px rgba(0,0,0,0.3)',
              padding: '14px 16px',
              cursor: 'pointer',
              animation: 'slideDown 0.3s ease-out, pulse 1.8s infinite',
              zIndex: 10
            }}
            onClick={handleOpenNotification}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span style={{ fontSize: '1.2rem' }}>💬</span>
                <strong style={{ fontSize: '0.85rem', color: '#0f172a' }}>
                  {deviceStyle === 'android' ? t('otpNotifHeaderAndroid') : t('otpNotifHeaderIos')}
                </strong>
              </div>
              <span style={{ fontSize: '0.75rem', color: '#64748b' }}>{t('otpJustNow')}</span>
            </div>

            <p style={{ fontSize: '0.95rem', color: '#1e293b', margin: '4px 0 10px', lineHeight: 1.4 }}>
              {t('otpNotifSmsBody', { code: FAKE_OTP })}
            </p>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleCopyCode();
                }}
                style={{
                  backgroundColor: '#0284c7',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '12px',
                  padding: '6px 14px',
                  fontSize: '0.85rem',
                  fontWeight: 800,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  cursor: 'pointer',
                  boxShadow: '0 2px 6px rgba(2,132,199,0.3)'
                }}
              >
                <Copy size={14} />
                <span>{copiedOtp ? t('otpCopiedShort') : t('otpCodeCopy')}</span>
              </button>

              <span style={{ fontSize: '0.8rem', color: '#0284c7', fontWeight: 700 }}>
                {t('otpTapOpenMsg')} ➔
              </span>
            </div>
          </div>
        )}

        {/* Guided Step Helper Tip */}
        {guided && step < 4 && (
          <div style={{
            backgroundColor: '#fef9c3',
            borderBottom: '2px solid #facc15',
            padding: '10px 16px',
            display: 'flex',
            alignItems: 'center',
            gap: '10px'
          }}>
            <Lightbulb size={22} color="#ca8a04" style={{ flexShrink: 0 }} />
            <span style={{ fontSize: '0.9rem', fontWeight: 700, color: '#854d0e', lineHeight: 1.4 }}>
              {step === 0 && `👉 ${t('otpGuided0')}`}
              {step === 1 && `👉 ${t('otpGuided1')}`}
              {step === 2 && `👉 ${t('otpGuided2', { code: FAKE_OTP })}`}
              {step === 3 && `👉 ${t('otpGuided3')}`}
            </span>
          </div>
        )}

        {/* SCREEN 1: PRACTICE BANK APP */}
        {activeScreen === 'bank' && step < 4 && (
          <div style={{
            flex: 1,
            backgroundColor: '#ffffff',
            padding: '24px 20px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between'
          }}>
            <div>
              <div style={{
                textAlign: 'center',
                paddingBottom: '16px',
                borderBottom: '2px solid #e2e8f0',
                marginBottom: '20px'
              }}>
                <div style={{
                  width: '60px',
                  height: '60px',
                  borderRadius: '16px',
                  backgroundColor: '#f0f9ff',
                  color: 'var(--color-primary)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 10px',
                  border: '2px solid var(--color-primary)'
                }}>
                  <Lock size={32} />
                </div>
                <h3 style={{ fontSize: '1.4rem', fontWeight: 900, color: '#0f172a', margin: 0 }}>
                  {t('otpBankTitle')}
                </h3>
                <span style={{ fontSize: '0.85rem', color: '#64748b' }}>
                  {t('otpBankSub')}
                </span>
              </div>

              <div style={{ marginBottom: '20px' }}>
                <label style={{ display: 'block', fontSize: '0.95rem', fontWeight: 700, color: '#475569', marginBottom: '6px' }}>
                  {t('otpMobileNumLabel')}
                </label>
                <input
                  type="text"
                  value={mobileInput}
                  disabled
                  aria-label={t('otpMobileNumLabel')}
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    fontSize: '1.15rem',
                    fontWeight: 800,
                    borderRadius: '14px',
                    border: '2px solid #cbd5e1',
                    backgroundColor: '#f8fafc',
                    color: '#0f172a'
                  }}
                />
              </div>

              {step === 0 && (
                <div>
                  <button
                    onClick={handleSendOtp}
                    className="btn btn-primary"
                    style={{
                      width: '100%',
                      minHeight: '56px',
                      fontSize: '1.2rem',
                      fontWeight: 900,
                      gap: '10px'
                    }}
                  >
                    <span>{t('otpSendLoginBtn')}</span>
                    <ArrowRight size={22} />
                  </button>
                  <p style={{ fontSize: '0.85rem', color: '#64748b', textAlign: 'center', marginTop: '12px' }}>
                    {t('otpSimNote')}
                  </p>
                </div>
              )}

              {step >= 1 && (
                <div>
                  <div style={{
                    backgroundColor: '#f0fdf4',
                    border: '1px solid #86efac',
                    borderRadius: '14px',
                    padding: '12px 14px',
                    marginBottom: '18px',
                    fontSize: '0.95rem',
                    color: '#166534',
                    fontWeight: 700
                  }}>
                    ✓ {t('otpSentMsg')}
                  </div>

                  <label style={{ display: 'block', fontSize: '0.95rem', fontWeight: 700, color: '#475569', marginBottom: '8px' }}>
                    {t('otpEnter6DigitsLabel')}
                  </label>

                  <div style={{
                    display: 'flex',
                    justifyContent: 'center',
                    gap: '8px',
                    marginBottom: '14px'
                  }}>
                    {[0, 1, 2, 3, 4, 5].map(i => (
                      <div
                        key={i}
                        style={{
                          width: '44px',
                          height: '52px',
                          borderRadius: '12px',
                          border: otpInput[i] ? '3px solid var(--color-primary)' : '2px solid #cbd5e1',
                          backgroundColor: otpInput[i] ? '#f0f9ff' : '#ffffff',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '1.5rem',
                          fontWeight: 900,
                          color: '#0f172a'
                        }}
                      >
                        {otpInput[i] || ''}
                      </div>
                    ))}
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', marginBottom: '14px', flexWrap: 'wrap' }}>
                    <button
                      onClick={handlePasteOtp}
                      style={{
                        backgroundColor: '#e0f2fe',
                        border: '2px solid #0284c7',
                        borderRadius: '14px',
                        padding: '8px 16px',
                        fontSize: '0.95rem',
                        fontWeight: 800,
                        color: '#0284c7',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px'
                      }}
                    >
                      <ClipboardPaste size={18} />
                      <span>{t('otpPasteCode')} ({FAKE_OTP})</span>
                    </button>

                    <button
                      onClick={() => setActiveScreen('messages')}
                      style={{
                        backgroundColor: '#f1f5f9',
                        border: '1px solid #cbd5e1',
                        borderRadius: '14px',
                        padding: '8px 14px',
                        fontSize: '0.9rem',
                        fontWeight: 700,
                        cursor: 'pointer'
                      }}
                    >
                      {t('otpViewSmsBtn')} 💬
                    </button>
                  </div>

                  <div style={{
                    backgroundColor: '#f8fafc',
                    borderRadius: '12px',
                    padding: '8px 12px',
                    border: '1px dashed #cbd5e1',
                    fontSize: '0.8rem',
                    color: '#64748b',
                    marginBottom: '16px',
                    textAlign: 'center'
                  }}>
                    💡 <em>{t('otpAutofillTip', { code: FAKE_OTP })}</em>
                  </div>

                  {inputErrorKey && (
                    <p style={{ color: '#dc2626', fontSize: '0.9rem', fontWeight: 700, textAlign: 'center', marginBottom: '12px' }}>
                      {t(inputErrorKey, { code: FAKE_OTP })}
                    </p>
                  )}

                  <button
                    onClick={handleVerifyOtp}
                    className="btn btn-primary"
                    style={{
                      width: '100%',
                      minHeight: '54px',
                      fontSize: '1.15rem',
                      fontWeight: 900,
                      gap: '10px'
                    }}
                  >
                    <span>{t('otpVerify')}</span>
                    <CheckCircle2 size={22} />
                  </button>

                  <div style={{ textAlign: 'center', marginTop: '16px' }}>
                    {!resendActive ? (
                      <span style={{ fontSize: '0.9rem', color: '#64748b' }}>
                        {t('otpResendWait', { seconds: resendTimer })}
                      </span>
                    ) : (
                      <button
                        onClick={handleResend}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: 'var(--color-primary)',
                          fontWeight: 800,
                          fontSize: '0.95rem',
                          cursor: 'pointer',
                          textDecoration: 'underline'
                        }}
                      >
                        🔄 {t('otpResendBtn')}
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>

            {step >= 1 && (
              <div style={{
                marginTop: '16px',
                borderTop: '1px solid #e2e8f0',
                paddingTop: '12px'
              }}>
                <span style={{ fontSize: '0.75rem', color: '#64748b', display: 'block', textAlign: 'center', marginBottom: '8px' }}>
                  {t('otpManualTypeHint')}
                </span>
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(5, 1fr)',
                  gap: '6px',
                  maxWidth: '320px',
                  margin: '0 auto'
                }}>
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map(n => (
                    <button
                      key={n}
                      onClick={() => handleKeypadPress(n.toString())}
                      style={{
                        height: '38px',
                        borderRadius: '8px',
                        border: '1px solid #cbd5e1',
                        backgroundColor: '#f8fafc',
                        fontSize: '1.1rem',
                        fontWeight: 800,
                        cursor: 'pointer'
                      }}
                    >
                      {n}
                    </button>
                  ))}
                  <button
                    onClick={handleBackspace}
                    style={{
                      height: '38px',
                      gridColumn: 'span 2',
                      borderRadius: '8px',
                      border: '1px solid #fca5a5',
                      backgroundColor: '#fee2e2',
                      color: '#dc2626',
                      fontWeight: 800,
                      cursor: 'pointer'
                    }}
                  >
                    ⌫ {t('otpDeleteBtn')}
                  </button>
                  <button
                    onClick={() => setOtpInput('')}
                    style={{
                      height: '38px',
                      gridColumn: 'span 3',
                      borderRadius: '8px',
                      border: '1px solid #cbd5e1',
                      backgroundColor: '#f1f5f9',
                      fontWeight: 700,
                      cursor: 'pointer'
                    }}
                  >
                    {t('dictClearSearch')}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* SCREEN 2: MESSAGES APP */}
        {activeScreen === 'messages' && step < 4 && (
          <div style={{
            flex: 1,
            backgroundColor: '#ffffff',
            display: 'flex',
            flexDirection: 'column'
          }}>
            <div style={{
              backgroundColor: '#0284c7',
              color: '#ffffff',
              padding: '14px 18px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <button
                  onClick={() => setActiveScreen('bank')}
                  style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer' }}
                  aria-label={t('otpBackBankAria')}
                >
                  <ArrowLeft size={22} />
                </button>
                <div>
                  <div style={{ fontWeight: 800, fontSize: '1.1rem' }}>VM-SBIBNK</div>
                  <div style={{ fontSize: '0.75rem', opacity: 0.9 }}>{t('otpSmsServiceSub')}</div>
                </div>
              </div>
              <span style={{ fontSize: '0.75rem', backgroundColor: 'rgba(255,255,255,0.2)', padding: '4px 10px', borderRadius: '12px' }}>
                {t('otpSmsBadge')}
              </span>
            </div>

            <div style={{
              flex: 1,
              backgroundColor: '#f1f5f9',
              padding: '20px 16px',
              display: 'flex',
              flexDirection: 'column',
              gap: '14px'
            }}>
              <div style={{
                alignSelf: 'flex-start',
                maxWidth: '92%',
                backgroundColor: '#ffffff',
                border: '2px solid #cbd5e1',
                borderRadius: '18px 18px 18px 4px',
                padding: '16px',
                boxShadow: '0 2px 8px rgba(0,0,0,0.06)'
              }}>
                <div style={{ fontSize: '0.8rem', color: '#64748b', marginBottom: '6px' }}>
                  {t('otpSmsTodayTime')}
                </div>

                <p style={{ fontSize: '1.05rem', lineHeight: 1.5, color: '#0f172a', margin: 0 }}>
                  {t('otpSmsBodyHeader')}
                </p>

                <div style={{ margin: '14px 0', textAlign: 'center', position: 'relative' }}>
                  <div
                    onClick={() => setShowCopyTooltip(true)}
                    onMouseDown={() => setShowCopyTooltip(true)}
                    style={{
                      display: 'inline-block',
                      backgroundColor: '#e0f2fe',
                      border: '3px dashed #0284c7',
                      borderRadius: '16px',
                      padding: '12px 24px',
                      cursor: 'pointer',
                      animation: guided ? 'pulse 1.4s infinite' : 'none'
                    }}
                    title={t('otpPressHoldCopyTitle')}
                  >
                    <span style={{
                      fontSize: '2.2rem',
                      fontWeight: 900,
                      color: '#0284c7',
                      letterSpacing: '6px'
                    }}>
                      {FAKE_OTP}
                    </span>
                  </div>

                  {showCopyTooltip && (
                    <div
                      style={{
                        position: 'absolute',
                        top: '-46px',
                        left: '50%',
                        transform: 'translateX(-50%)',
                        backgroundColor: '#0f172a',
                        color: '#ffffff',
                        padding: '6px 16px',
                        borderRadius: '12px',
                        fontSize: '0.95rem',
                        fontWeight: 800,
                        boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        cursor: 'pointer'
                      }}
                      onClick={handleCopyCode}
                    >
                      <Copy size={16} />
                      <span>{t('otpTapToCopyCode', { code: FAKE_OTP })}</span>
                    </div>
                  )}

                  <span style={{ display: 'block', fontSize: '0.85rem', color: '#64748b', marginTop: '6px' }}>
                    👆 {t('otpTapHoldHint')}
                  </span>
                </div>

                <p style={{ fontSize: '0.9rem', color: '#b91c1c', fontWeight: 700, margin: '8px 0 0' }}>
                  ⚠️ {t('otpSmsSafetyFooter')}
                </p>
              </div>

              {copiedOtp && (
                <div style={{
                  backgroundColor: '#dcfce7',
                  border: '2px solid #22c55e',
                  color: '#15803d',
                  borderRadius: '14px',
                  padding: '12px 16px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  fontWeight: 800
                }}>
                  <CheckCircle2 size={24} />
                  <span>{t('otpCopiedReturningBanner')}</span>
                </div>
              )}
            </div>

            <div style={{
              backgroundColor: '#ffffff',
              borderTop: '2px solid #e2e8f0',
              padding: '14px 16px',
              display: 'flex',
              gap: '10px'
            }}>
              <button
                onClick={handleCopyCode}
                className="btn btn-primary"
                style={{ flex: 1, minHeight: '50px', gap: '8px' }}
              >
                <Copy size={20} />
                <span>{copiedOtp ? t('otpCopiedShort') : t('otpCopyCodeBtn', { code: FAKE_OTP })}</span>
              </button>

              <button
                onClick={() => setActiveScreen('bank')}
                className="btn btn-secondary"
                style={{ flex: 1, minHeight: '50px' }}
              >
                {t('otpReturnBankBtn')}
              </button>
            </div>
          </div>
        )}

        {/* SCREEN 3: GOLDEN RULE & SCAM CALL TEST */}
        {step === 4 && (
          <div style={{
            flex: 1,
            backgroundColor: '#ffffff',
            padding: '24px 20px',
            overflowY: 'auto'
          }}>
            <div style={{ textAlign: 'center', marginBottom: '20px' }}>
              <div style={{
                width: '68px',
                height: '68px',
                borderRadius: '50%',
                backgroundColor: '#22c55e',
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 10px'
              }}>
                <CheckCircle2 size={44} strokeWidth={2.5} />
              </div>
              <h3 style={{ fontSize: '1.45rem', fontWeight: 900, color: '#15803d', margin: 0 }}>
                {t('otpSuccessTitle')}
              </h3>
              <p style={{ fontSize: '0.95rem', color: '#64748b', marginTop: '4px' }}>
                {t('otpSuccessSub')}
              </p>
            </div>

            <div style={{
              backgroundColor: '#fffbeb',
              border: '3px solid #f59e0b',
              borderRadius: '20px',
              padding: '18px 20px',
              marginBottom: '24px',
              boxShadow: '0 4px 14px rgba(245,158,11,0.15)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                <ShieldAlert size={30} color="#d97706" style={{ flexShrink: 0 }} />
                <h4 style={{ fontSize: '1.2rem', fontWeight: 900, color: '#b45309', margin: 0 }}>
                  {t('otpGoldenBoxTitle')}
                </h4>
              </div>

              <p style={{ fontSize: '1.05rem', lineHeight: 1.5, color: '#78350f', fontWeight: 700, margin: '6px 0 10px' }}>
                {t('otpGoldenRule')}
              </p>

              <div style={{
                backgroundColor: '#ffffff',
                border: '1px solid #fde68a',
                borderRadius: '12px',
                padding: '10px 14px',
                fontSize: '0.9rem',
                color: '#92400e',
                lineHeight: 1.45
              }}>
                🔑 {t('otpHouseKeyAnalogy')}
              </div>
            </div>

            <div style={{
              backgroundColor: '#0f172a',
              borderRadius: '22px',
              padding: '20px',
              color: '#ffffff',
              textAlign: 'center',
              border: '3px solid #ef4444',
              animation: !testAnswered ? 'pulse 2s infinite' : 'none'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', marginBottom: '8px' }}>
                <PhoneCall size={26} color="#ef4444" />
                <span style={{ fontSize: '1rem', fontWeight: 900, color: '#f87171' }}>
                  {t('otpIncomingTestBadge')}
                </span>
              </div>

              <div style={{ fontSize: '1.25rem', fontWeight: 900, color: '#ffffff', marginBottom: '6px' }}>
                {t('otpScamCallerName')}
              </div>

              <div style={{
                backgroundColor: 'rgba(255,255,255,0.1)',
                borderRadius: '14px',
                padding: '12px 14px',
                fontSize: '1rem',
                lineHeight: 1.45,
                color: '#e2e8f0',
                marginBottom: '18px',
                fontStyle: 'italic'
              }}>
                "{t('otpScamCallerQuote')}"
              </div>

              {!testAnswered ? (
                <div>
                  <p style={{ fontSize: '1.05rem', fontWeight: 800, marginBottom: '14px', color: '#fde047' }}>
                    {t('otpWhatWillYouDo')}
                  </p>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    <button
                      onClick={() => handleScamAnswer('tell')}
                      className="btn btn-secondary"
                      style={{
                        minHeight: '60px',
                        backgroundColor: '#334155',
                        color: '#ffffff',
                        borderColor: '#64748b',
                        fontSize: '1rem',
                        fontWeight: 800
                      }}
                    >
                      ❌ {t('otpTestTell')}
                    </button>

                    <button
                      onClick={() => handleScamAnswer('hangup')}
                      className="btn btn-danger"
                      style={{
                        minHeight: '60px',
                        backgroundColor: '#dc2626',
                        borderColor: '#dc2626',
                        fontSize: '1.05rem',
                        fontWeight: 900,
                        gap: '8px'
                      }}
                    >
                      <PhoneOff size={22} />
                      <span>{t('otpTestHangUp')}</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div style={{
                  padding: '16px',
                  borderRadius: '16px',
                  backgroundColor: userChoseCorrect ? '#14532d' : '#7f1d1d',
                  border: `2px solid ${userChoseCorrect ? '#22c55e' : '#ef4444'}`,
                  textAlign: 'left'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                    {userChoseCorrect ? (
                      <CheckCircle2 size={30} color="#4ade80" />
                    ) : (
                      <AlertTriangle size={30} color="#f87171" />
                    )}
                    <strong style={{ fontSize: '1.2rem', color: userChoseCorrect ? '#4ade80' : '#f87171' }}>
                      {userChoseCorrect ? t('otpScamCorrectTitle') : t('otpScamWrongTitle')}
                    </strong>
                  </div>

                  <p style={{ fontSize: '0.95rem', lineHeight: 1.45, margin: 0, color: '#f8fafc' }}>
                    {userChoseCorrect ? t('otpScamCorrectDesc') : t('otpScamWrongDesc')}
                  </p>

                  {!userChoseCorrect && (
                    <button
                      onClick={() => setTestAnswered(false)}
                      className="btn btn-secondary"
                      style={{ marginTop: '12px', width: '100%' }}
                    >
                      {t('otpTryAgainBtn')} 🔄
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* SCREEN 4: COMPLETION & SCORECARD */}
        {step === 5 && (
          <div style={{
            flex: 1,
            backgroundColor: '#ffffff',
            padding: '32px 20px',
            textAlign: 'center',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center'
          }}>
            <div style={{ fontSize: '3.5rem', marginBottom: '10px' }}>
              🎉 ⭐ ⭐ ⭐ ⭐
            </div>

            <h3 style={{ fontSize: '1.6rem', fontWeight: 900, color: '#15803d', marginBottom: '8px' }}>
              {t('otpCompleteTitle')}
            </h3>

            <div style={{
              display: 'inline-block',
              backgroundColor: '#f0fdf4',
              border: '2px solid #22c55e',
              borderRadius: '16px',
              padding: '12px 24px',
              fontSize: '1.3rem',
              fontWeight: 900,
              color: '#15803d',
              marginBottom: '16px'
            }}>
              {t('otpCompleteScoreBadge', { percent: scorePercent })}
            </div>

            <p style={{ fontSize: '1.05rem', color: '#334155', lineHeight: 1.5, marginBottom: '24px' }}>
              {t('otpCompleteDesc')}
            </p>

            <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
              <button
                onClick={handleReset}
                className="btn btn-secondary"
                style={{ minHeight: '52px', padding: '10px 20px', gap: '8px' }}
              >
                <RotateCcw size={20} />
                <span>{t('pracAgainBtn')}</span>
              </button>

              <button
                onClick={onBack}
                className="btn btn-primary"
                style={{ minHeight: '52px', padding: '10px 24px', backgroundColor: '#0284c7', borderColor: '#0284c7' }}
              >
                <span>{t('pracBackToMenuBtn')}</span>
              </button>
            </div>
          </div>
        )}
      </div>

      <style>{`
        @keyframes slideDown {
          from { transform: translateY(-30px); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
      `}</style>
    </div>
  );
}
