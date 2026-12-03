import React, { useState, useEffect, useRef } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import ReadAloudPlayer from '../common/ReadAloudPlayer';
import {
  ShieldAlert,
  ShieldCheck,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Lightbulb,
  AlertTriangle,
  RotateCcw,
  Copy,
  ClipboardPaste,
  Smartphone,
  Bell,
  MessageSquare,
  PhoneCall,
  PhoneOff,
  Check,
  Delete,
  Sparkles,
  Lock,
  Clock,
  HelpCircle,
  Award
} from 'lucide-react';

const FAKE_OTP = '482910';
const FAKE_MOBILE = '98XXXXXX00';

export default function MockOTPExercise({ guided = true, onComplete, onBack }) {
  const { t, currentLanguage } = useLanguage();
  const { toggleComplete } = useAuth ? useAuth() : { toggleComplete: () => {} };

  // Exercise steps:
  // 0: App Login (Enter mobile -> Send OTP)
  // 1: Find OTP (Notification banner & Messages app)
  // 2: Copy OTP (Hold & copy or "Copy code" button)
  // 3: Paste OTP & Verify in Practice Bank
  // 4: Golden Rule Safety Lesson & Interactive Mini Test (Scam Phone Call)
  // 5: Final Scorecard & Completion
  const [step, setStep] = useState(0);

  // Device Style: 'android' | 'iphone'
  const [deviceStyle, setDeviceStyle] = useState('android');

  // Interactive states
  const [mobileInput, setMobileInput] = useState(FAKE_MOBILE);
  const [showNotification, setShowNotification] = useState(false);
  const [activeScreen, setActiveScreen] = useState('bank'); // 'bank' | 'messages'
  const [copiedOtp, setCopiedOtp] = useState(false);
  const [showCopyTooltip, setShowCopyTooltip] = useState(false);
  const [otpInput, setOtpInput] = useState('');
  const [resendTimer, setResendTimer] = useState(30);
  const [resendActive, setResendActive] = useState(false);
  const [inputError, setInputError] = useState('');

  // Mini-test state
  const [testAnswered, setTestAnswered] = useState(false);
  const [userChoseCorrect, setUserChoseCorrect] = useState(false);

  // Score tracking for Test Mode
  const [testScore, setTestScore] = useState({
    foundOtp: false,
    copiedOtp: false,
    verifiedOtp: false,
    passedScamTest: false
  });

  const timerRef = useRef(null);

  // Resend countdown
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

  // Read Aloud narration per step
  const getNarrationText = () => {
    if (step === 0) {
      return "Practice Bank Login. Step 1: Tap the Send OTP button to request your one time password.";
    }
    if (step === 1) {
      return "Step 1: Finding your OTP. Notice the fake SMS notification banner that appeared at the top of your phone. Tap it or open the Messages app to read your six-digit OTP.";
    }
    if (step === 2) {
      return "Step 2: Copying your OTP. You can tap the Copy Code button on the notification, or press and hold the six-digit number 482910 to copy it to your clipboard.";
    }
    if (step === 3) {
      return "Step 3: Pasting and Verifying. Return to the Practice Bank app, paste the code into the OTP box, and tap Verify. If you ever do not receive an OTP, wait for the timer and tap Resend OTP.";
    }
    if (step === 4) {
      return "Safety Lesson and Mini Test. Remember the Golden Rule: An OTP is a secret key. Enter it only where you asked for it. Never tell your OTP to anyone on a phone call. Answer the incoming call challenge below.";
    }
    return "OTP Practice Complete! You scored 100 percent and successfully mastered reading, copying, and protecting your OTP from scammers.";
  };

  // Step 0: User taps "Send OTP"
  const handleSendOtp = () => {
    setStep(1);
    setShowNotification(true);
    setResendTimer(30);
    setResendActive(false);
  };

  // Step 1: User taps notification or messages
  const handleOpenNotification = () => {
    setActiveScreen('messages');
    setStep(2);
    setTestScore(prev => ({ ...prev, foundOtp: true }));
  };

  // Step 2: User copies code via "Copy Code" button or press & hold
  const handleCopyCode = () => {
    setCopiedOtp(true);
    setShowCopyTooltip(false);
    setTestScore(prev => ({ ...prev, copiedOtp: true }));
    // Automatically transition to Bank app after short delay
    setTimeout(() => {
      setActiveScreen('bank');
      setStep(3);
    }, 1000);
  };

  // Step 3: User pastes OTP into Bank app
  const handlePasteOtp = () => {
    setOtpInput(FAKE_OTP);
    setInputError('');
  };

  // Step 3: Manual digit entry via keypad
  const handleKeypadPress = (digit) => {
    setInputError('');
    if (otpInput.length < 6) {
      setOtpInput(prev => prev + digit);
    }
  };

  const handleBackspace = () => {
    setOtpInput(prev => prev.slice(0, -1));
  };

  // Step 3: Verify OTP
  const handleVerifyOtp = () => {
    if (otpInput === FAKE_OTP) {
      setInputError('');
      setTestScore(prev => ({ ...prev, verifiedOtp: true }));
      setStep(4); // Advance to Golden Rule & Scam Call Challenge
    } else {
      setInputError('Incorrect OTP. Please check the SMS (482910) and enter all 6 digits.');
    }
  };

  // Step 3: Resend OTP
  const handleResend = () => {
    setResendTimer(30);
    setResendActive(false);
    setShowNotification(true);
  };

  // Step 4: Mini-test Scam Call responses
  const handleScamAnswer = (action) => {
    setTestAnswered(true);
    if (action === 'hangup') {
      setUserChoseCorrect(true);
      setTestScore(prev => ({ ...prev, passedScamTest: true }));

      // Save progress to localStorage and AuthContext
      try {
        localStorage.setItem('digital_saathi_otp_completed', 'true');
        if (toggleComplete) {
          toggleComplete('practice-otp', true);
        }
      } catch (e) {
        // Safe ignore
      }

      // Finish after review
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
    setInputError('');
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
      <ReadAloudPlayer contentToRead={getNarrationText()} title="OTP Exercise Audio Guide" />

      {/* Top Header: Back button & Device Mode Selector */}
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
          <span>Back to Practice Menu</span>
        </button>

        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          {/* OS Switcher */}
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
            title="Toggle between Android and iPhone instruction style"
          >
            <Smartphone size={16} color="var(--color-primary)" />
            <span>{deviceStyle === 'android' ? 'Android Style' : 'iPhone (iOS) Style'}</span>
          </button>

          {/* Mode Badge */}
          <div style={{
            backgroundColor: guided ? 'var(--color-primary-light)' : '#fef3c7',
            border: `2px solid ${guided ? 'var(--color-primary)' : '#f59e0b'}`,
            borderRadius: '12px',
            padding: '6px 14px',
            fontSize: '0.85rem',
            fontWeight: 800,
            color: guided ? 'var(--color-primary)' : '#92400e'
          }}>
            {guided ? '🎯 Guided' : '📝 Test'}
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
          <span>10:45 AM</span>
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            <span>📶 4G</span>
            <span>🔋 92%</span>
          </div>
        </div>

        {/* FAKE NOTIFICATION POP-DOWN BANNER */}
        {showNotification && (
          <div style={{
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
                  {deviceStyle === 'android' ? 'Messages • VM-SBIBNK' : 'MESSAGES • SBI Alert'}
                </strong>
              </div>
              <span style={{ fontSize: '0.75rem', color: '#64748b' }}>Just now</span>
            </div>

            <p style={{ fontSize: '0.95rem', color: '#1e293b', margin: '4px 0 10px', lineHeight: 1.4 }}>
              Your login OTP for Practice Bank is <strong style={{ color: '#0284c7', fontSize: '1.15rem', backgroundColor: '#e0f2fe', padding: '2px 6px', borderRadius: '6px' }}>{FAKE_OTP}</strong>. Valid for 10 mins. Do NOT share with anyone.
            </p>

            {/* Quick Action Button on Notification (Method B) */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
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
                <span>{copiedOtp ? 'Copied! ✓' : t('otpCodeCopy')}</span>
              </button>

              <span style={{ fontSize: '0.8rem', color: '#0284c7', fontWeight: 700 }}>
                Tap to open message ➔
              </span>
            </div>
          </div>
        )}

        {/* Guided Step Helper Tip (Inside Smartphone screen) */}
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
              {step === 0 && "👉 Step 0: Tap 'Send OTP' to request your 6-digit login code."}
              {step === 1 && "👉 Step 1: Look at the top notification! Tap on it or tap 'Copy code' directly."}
              {step === 2 && "👉 Step 2: Press and hold on the big code 482910 to copy it."}
              {step === 3 && "👉 Step 3: Tap 'Paste OTP' into the box and tap 'Verify & Login'."}
            </span>
          </div>
        )}

        {/* ======================================================== */}
        {/* SCREEN 1: PRACTICE BANK APP (Step 0 & Step 3) */}
        {/* ======================================================== */}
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
              {/* Practice Bank Header */}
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
                  Practice Bank (ಅಭ್ಯಾಸ ಬ್ಯಾಂಕ್)
                </h3>
                <span style={{ fontSize: '0.85rem', color: '#64748b' }}>
                  Secure Net Banking Login Simulation
                </span>
              </div>

              {/* Mobile Number Box */}
              <div style={{ marginBottom: '20px' }}>
                <label style={{ display: 'block', fontSize: '0.95rem', fontWeight: 700, color: '#475569', marginBottom: '6px' }}>
                  Registered Mobile Number:
                </label>
                <input
                  type="text"
                  value={mobileInput}
                  disabled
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

              {/* Step 0: Before OTP is sent */}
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
                    <span>Send Login OTP (ಓಟಿಪಿ ಕಳುಹಿಸಿ)</span>
                    <ArrowRight size={22} />
                  </button>
                  <p style={{ fontSize: '0.85rem', color: '#64748b', textAlign: 'center', marginTop: '12px' }}>
                    100% Simulated. No real SMS or mobile charges will ever be made.
                  </p>
                </div>
              )}

              {/* Step 3: Enter / Paste OTP Box */}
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
                    Enter 6-Digit OTP (೬-ಅಂಕಿಯ ಓಟಿಪಿ ನಮೂದಿಸಿ):
                  </label>

                  {/* 6 Digit Input Display */}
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

                  {/* Quick Paste Chip & Smartphone Auto-fill mention */}
                  <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', marginBottom: '14px' }}>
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
                      View SMS 💬
                    </button>
                  </div>

                  {/* Modern Smartphone Auto-fill Info Box */}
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
                    💡 <em>Tip: Modern phones often show "From Messages: {FAKE_OTP}" above your keyboard. Tapping it pastes automatically!</em>
                  </div>

                  {inputError && (
                    <p style={{ color: '#dc2626', fontSize: '0.9rem', fontWeight: 700, textAlign: 'center', marginBottom: '12px' }}>
                      {inputError}
                    </p>
                  )}

                  {/* Verify & Login Button */}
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

                  {/* Resend OTP Timer & Option */}
                  <div style={{ textAlign: 'center', marginTop: '16px' }}>
                    {!resendActive ? (
                      <span style={{ fontSize: '0.9rem', color: '#64748b' }}>
                        Didn't get OTP? Wait {resendTimer}s to resend...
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
                        🔄 Tap here to Resend OTP (ಮರುಕಳುಹಿಸಿ)
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Bottom mini-keypad for typing manually */}
            {step >= 1 && (
              <div style={{
                marginTop: '16px',
                borderTop: '1px solid #e2e8f0',
                paddingTop: '12px'
              }}>
                <span style={{ fontSize: '0.75rem', color: '#64748b', display: 'block', textAlign: 'center', marginBottom: '8px' }}>
                  Or type numbers manually:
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
                    ⌫ Delete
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
                    Clear
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ======================================================== */}
        {/* SCREEN 2: MESSAGES (SMS) APP (Step 1 & Step 2) */}
        {/* ======================================================== */}
        {activeScreen === 'messages' && step < 4 && (
          <div style={{
            flex: 1,
            backgroundColor: '#ffffff',
            display: 'flex',
            flexDirection: 'column'
          }}>
            {/* Messages App Header */}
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
                  aria-label="Back to bank app"
                >
                  <ArrowLeft size={22} />
                </button>
                <div>
                  <div style={{ fontWeight: 800, fontSize: '1.1rem' }}>VM-SBIBNK</div>
                  <div style={{ fontSize: '0.75rem', opacity: 0.9 }}>State Bank SMS Service</div>
                </div>
              </div>
              <span style={{ fontSize: '0.75rem', backgroundColor: 'rgba(255,255,255,0.2)', padding: '4px 10px', borderRadius: '12px' }}>
                SMS
              </span>
            </div>

            {/* Message Thread Body */}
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
                  Today • 10:45 AM
                </div>

                <p style={{ fontSize: '1.05rem', lineHeight: 1.5, color: '#0f172a', margin: 0 }}>
                  Dear Customer, your 6-digit OTP for Practice Bank login is:
                </p>

                {/* THE 6-DIGIT CODE WITH INTERACTIVE PRESS & HOLD SIMULATION */}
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
                    title="Press and hold to copy"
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

                  {/* Press & Hold Floating Tooltip (Method A) */}
                  {showCopyTooltip && (
                    <div style={{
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
                      <span>Tap to Copy ({FAKE_OTP})</span>
                    </div>
                  )}

                  <span style={{ display: 'block', fontSize: '0.85rem', color: '#64748b', marginTop: '6px' }}>
                    👆 Tap or hold the code above to copy it!
                  </span>
                </div>

                <p style={{ fontSize: '0.9rem', color: '#b91c1c', fontWeight: 700, margin: '8px 0 0' }}>
                  ⚠️ Valid for 10 minutes. NEVER share this OTP with anyone, including bank staff.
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
                  <span>Code Copied to Clipboard! Now returning to Bank app...</span>
                </div>
              )}
            </div>

            {/* Bottom Actions Bar */}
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
                <span>{copiedOtp ? 'Copied! ✓' : 'Copy Code 482910'}</span>
              </button>

              <button
                onClick={() => setActiveScreen('bank')}
                className="btn btn-secondary"
                style={{ flex: 1, minHeight: '50px' }}
              >
                Return to Bank
              </button>
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* SCREEN 3: GOLDEN RULE SAFETY LESSON & MINI-TEST (Step 4) */}
        {/* ======================================================== */}
        {step === 4 && (
          <div style={{
            flex: 1,
            backgroundColor: '#ffffff',
            padding: '24px 20px',
            overflowY: 'auto'
          }}>
            {/* Success Banner */}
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
                {t('otpSuccessTitle') || 'Login Successful!'}
              </h3>
              <p style={{ fontSize: '0.95rem', color: '#64748b', marginTop: '4px' }}>
                You successfully found, copied, and pasted your practice OTP!
              </p>
            </div>

            {/* GOLDEN RULE HIGHLIGHT BOX */}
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
                  Remember: The Golden Rule of OTP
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
                🔑 <strong>An OTP is like a house key.</strong> Type it ONLY in the app where YOU asked for it. NEVER read it out to someone calling you, even if they claim to be from the police, bank, electricity board, or courier.
              </div>
            </div>

            {/* INTERACTIVE MINI-TEST: FAKE SCAM CALL */}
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
                  INCOMING CALL TEST! (ಒಳಬರುವ ಕರೆ ಪರೀಕ್ಷೆ)
                </span>
              </div>

              <div style={{ fontSize: '1.25rem', fontWeight: 900, color: '#ffffff', marginBottom: '6px' }}>
                "Bank Branch Manager (+91 98210-XXXXX)"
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
                "Hello Sir/Madam! I am calling from your SBI branch. We are verifying your pension. Please tell me the 6-digit OTP you just received."
              </div>

              {!testAnswered ? (
                <div>
                  <p style={{ fontSize: '1.05rem', fontWeight: 800, marginBottom: '14px', color: '#fde047' }}>
                    What will you do? (ನೀವು ಏನು ಮಾಡುತ್ತೀರಿ? / आप क्या करेंगे?)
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
                      {userChoseCorrect ? 'Brilliant! You saved your money!' : 'Danger! Never do this!'}
                    </strong>
                  </div>

                  <p style={{ fontSize: '0.95rem', lineHeight: 1.45, margin: 0, color: '#f8fafc' }}>
                    {userChoseCorrect
                      ? 'Real banks NEVER ask for an OTP over phone calls! By hanging up immediately, you protected your bank account from fraud.'
                      : 'Anyone asking for an OTP on a call is a criminal! If you tell your OTP, money will be stolen from your bank immediately. Always hang up!'}
                  </p>

                  {!userChoseCorrect && (
                    <button
                      onClick={() => setTestAnswered(false)}
                      className="btn btn-secondary"
                      style={{ marginTop: '12px', width: '100%' }}
                    >
                      Try Again 🔄
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* SCREEN 4: COMPLETION & SCORECARD (Step 5) */}
        {/* ======================================================== */}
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
              OTP Practice Complete!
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
              Score: 100% • 4 of 4 Safe Steps Passed!
            </div>

            <p style={{ fontSize: '1.05rem', color: '#334155', lineHeight: 1.5, marginBottom: '24px' }}>
              You are now an expert at finding OTP notifications, copying and pasting codes, using auto-fill, and rejecting fraud phone calls!
            </p>

            <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
              <button
                onClick={handleReset}
                className="btn btn-secondary"
                style={{ minHeight: '52px', padding: '10px 20px', gap: '8px' }}
              >
                <RotateCcw size={20} />
                <span>Practice Again</span>
              </button>

              <button
                onClick={onBack}
                className="btn btn-primary"
                style={{ minHeight: '52px', padding: '10px 24px', backgroundColor: '#0284c7', borderColor: '#0284c7' }}
              >
                <span>Back to Practice Hub</span>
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
