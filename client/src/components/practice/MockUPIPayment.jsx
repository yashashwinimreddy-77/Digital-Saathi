import React, { useState } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import ReadAloudPlayer from '../common/ReadAloudPlayer';
import {
  IndianRupee,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Lightbulb,
  AlertTriangle,
  RotateCcw,
  Check,
  Delete
} from 'lucide-react';

const SAMPLE_RECIPIENTS = [
  { id: 'vendor', nameKey: 'upiRecipientVendor', upi: 'ramesh.veggies@upi', avatar: '🥦' },
  { id: 'family', nameKey: 'emergDefaultFamilyName', upi: 'priya.family@upi', avatar: '👩' },
  { id: 'milk', nameKey: 'upiRecipientMilk', upi: 'nandini.booth@upi', avatar: '🥛' }
];

export default function MockUPIPayment({ guided = true, onComplete, onBack }) {
  const { t } = useLanguage();

  const [step, setStep] = useState(1);
  const [selectedRecipient, setSelectedRecipient] = useState(SAMPLE_RECIPIENTS[0]);
  const [customUpi, setCustomUpi] = useState('');
  const [amount, setAmount] = useState('150');
  const [pinDigits, setPinDigits] = useState([]);
  const [pinErrorKey, setPinErrorKey] = useState('');

  const narrationText = guided ? t('upiNarrationGuided') : t('upiNarrationTest');

  const handleKeypadPress = (digit) => {
    setPinErrorKey('');
    if (pinDigits.length < 4) {
      setPinDigits(prev => [...prev, digit]);
    }
  };

  const handleBackspace = () => {
    setPinDigits(prev => prev.slice(0, -1));
  };

  const handleConfirmPin = () => {
    if (pinDigits.length < 4) {
      setPinErrorKey('upiPin4DigitsError');
      return;
    }
    setStep(4);
  };

  const handleReset = () => {
    setStep(1);
    setSelectedRecipient(SAMPLE_RECIPIENTS[0]);
    setCustomUpi('');
    setAmount('150');
    setPinDigits([]);
    setPinErrorKey('');
  };

  const recipientName = customUpi.trim() ? customUpi : t(selectedRecipient.nameKey);
  const stepNameKey = step === 1 ? 'upiStep1Name' : step === 2 ? 'upiStep2Name' : step === 3 ? 'upiStep3Name' : 'upiStep4Name';

  return (
    <div style={{ maxWidth: '520px', margin: '0 auto' }}>
      <ReadAloudPlayer contentToRead={narrationText} title={t('pracSimUpiTitle')} />

      {/* Top Navigation & Status */}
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

        <div style={{
          backgroundColor: guided ? 'var(--color-primary-light)' : '#fef3c7',
          border: `2px solid ${guided ? 'var(--color-primary)' : '#f59e0b'}`,
          borderRadius: '12px',
          padding: '6px 14px',
          fontSize: '0.9rem',
          fontWeight: 800,
          color: guided ? 'var(--color-primary)' : '#92400e'
        }}>
          {guided ? `🎯 ${t('pracGuidedBadgeShort')}` : `📝 ${t('pracTestBadgeShort')}`}
        </div>
      </div>

      {/* Main UPI Mockup Frame */}
      <div style={{
        backgroundColor: '#f8fafc',
        border: '3px solid #5f259f',
        borderRadius: '26px',
        overflow: 'hidden',
        boxShadow: 'var(--shadow)'
      }}>
        {/* UPI Header Banner */}
        <div style={{
          backgroundColor: '#5f259f',
          color: '#ffffff',
          padding: '16px 20px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '8px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ fontSize: '1.6rem' }}>💰</span>
            <div>
              <div style={{ fontWeight: 900, fontSize: '1.15rem' }}>{t('upiAppHeaderTitle')}</div>
              <div style={{ fontSize: '0.8rem', opacity: 0.9 }}>{t('upiAppHeaderSub')}</div>
            </div>
          </div>
          <span style={{
            fontSize: '0.75rem',
            backgroundColor: '#fbbf24',
            color: '#000',
            fontWeight: 900,
            padding: '4px 10px',
            borderRadius: '12px'
          }}>
            {t('pracBadgeWord')}
          </span>
        </div>

        {/* Step Progress Dots */}
        <div style={{
          backgroundColor: '#ffffff',
          padding: '12px 20px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          borderBottom: '2px solid #e2e8f0',
          gap: '10px',
          flexWrap: 'wrap'
        }}>
          <span style={{ fontSize: '0.9rem', fontWeight: 800, color: '#5f259f' }}>
            {t('step')} {step} {t('of')} 4: {t(stepNameKey)}
          </span>
          <div style={{ display: 'flex', gap: '6px' }}>
            {[1, 2, 3, 4].map(s => (
              <div
                key={s}
                style={{
                  width: '26px',
                  height: '8px',
                  borderRadius: '4px',
                  backgroundColor: s <= step ? '#5f259f' : '#e2e8f0'
                }}
              />
            ))}
          </div>
        </div>

        {/* Guided Tip Bar */}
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
            <span style={{ fontSize: '0.95rem', fontWeight: 700, color: '#854d0e' }}>
              {step === 1 && t('upiGuidedTip1')}
              {step === 2 && t('upiGuidedTip2')}
              {step === 3 && t('upiGuidedTip3')}
            </span>
          </div>
        )}

        {/* STEP 1: Select Recipient */}
        {step === 1 && (
          <div style={{ padding: '24px 20px', backgroundColor: '#ffffff' }}>
            <h4 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '6px', color: '#0f172a' }}>
              {t('upiWhoToPayTitle')}
            </h4>
            <p style={{ fontSize: '0.95rem', color: '#64748b', marginBottom: '16px' }}>
              {t('upiChooseContactSub')}
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '20px' }}>
              {SAMPLE_RECIPIENTS.map(r => (
                <div
                  key={r.id}
                  onClick={() => { setSelectedRecipient(r); setCustomUpi(''); }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '14px',
                    padding: '14px 16px',
                    borderRadius: '16px',
                    border: selectedRecipient.id === r.id && !customUpi ? '3px solid #5f259f' : '2px solid #e2e8f0',
                    backgroundColor: selectedRecipient.id === r.id && !customUpi ? '#f5f3ff' : '#ffffff',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease'
                  }}
                >
                  <span style={{ fontSize: '2rem' }}>{r.avatar}</span>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 800, fontSize: '1.05rem', color: '#0f172a' }}>{t(r.nameKey)}</div>
                    <div style={{ fontSize: '0.85rem', color: '#64748b' }}>{r.upi}</div>
                  </div>
                  {selectedRecipient.id === r.id && !customUpi && (
                    <CheckCircle2 size={24} color="#5f259f" />
                  )}
                </div>
              ))}
            </div>

            <div style={{ marginBottom: '20px' }}>
              <label style={{ display: 'block', fontSize: '0.9rem', fontWeight: 700, color: '#475569', marginBottom: '6px' }}>
                {t('upiOrEnterUpiLabel')}
              </label>
              <input
                type="text"
                value={customUpi}
                onChange={e => setCustomUpi(e.target.value)}
                placeholder={t('upiIdPlaceholder')}
                className="input-field"
                style={{ fontSize: '1rem', minHeight: '48px' }}
              />
            </div>

            <button
              onClick={() => setStep(2)}
              className="btn btn-primary"
              style={{
                width: '100%',
                minHeight: '56px',
                fontSize: '1.15rem',
                backgroundColor: '#5f259f',
                borderColor: '#5f259f',
                gap: '8px'
              }}
            >
              <span>{t('upiContinueAmountBtn')}</span>
              <ArrowRight size={22} />
            </button>
          </div>
        )}

        {/* STEP 2: Enter Amount */}
        {step === 2 && (
          <div style={{ padding: '24px 20px', backgroundColor: '#ffffff' }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              padding: '12px 16px',
              backgroundColor: '#f5f3ff',
              borderRadius: '16px',
              marginBottom: '20px'
            }}>
              <span style={{ fontSize: '1.8rem' }}>{selectedRecipient.avatar}</span>
              <div>
                <span style={{ fontSize: '0.85rem', color: '#64748b' }}>{t('upiPayingToLabel')}</span>
                <div style={{ fontWeight: 800, fontSize: '1.1rem', color: '#5f259f' }}>
                  {recipientName}
                </div>
              </div>
            </div>

            <h4 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '14px', textAlign: 'center' }}>
              {t('upiStep2Name')}
            </h4>

            {/* Big Amount Display Box */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              marginBottom: '16px'
            }}>
              <IndianRupee size={36} color="#5f259f" />
              <input
                type="number"
                value={amount}
                onChange={e => setAmount(e.target.value)}
                placeholder="0"
                style={{
                  fontSize: '2.5rem',
                  fontWeight: 900,
                  width: '180px',
                  textAlign: 'center',
                  border: 'none',
                  borderBottom: '3px solid #5f259f',
                  outline: 'none',
                  backgroundColor: 'transparent',
                  color: '#0f172a'
                }}
              />
            </div>

            {/* Quick Amount Suggestion Buttons */}
            <div style={{ display: 'flex', justifyContent: 'center', gap: '10px', marginBottom: '24px', flexWrap: 'wrap' }}>
              {['50', '150', '500', '1000'].map(val => (
                <button
                  key={val}
                  onClick={() => setAmount(val)}
                  style={{
                    backgroundColor: amount === val ? '#5f259f' : '#f1f5f9',
                    color: amount === val ? '#ffffff' : '#334155',
                    border: '1px solid #cbd5e1',
                    borderRadius: '12px',
                    padding: '8px 16px',
                    fontWeight: 800,
                    fontSize: '1rem',
                    cursor: 'pointer'
                  }}
                >
                  ₹{val}
                </button>
              ))}
            </div>

            <div style={{ display: 'flex', gap: '12px' }}>
              <button
                onClick={() => setStep(1)}
                className="btn btn-secondary"
                style={{ flex: 1, minHeight: '52px' }}
              >
                <ArrowLeft size={20} />
                <span>{t('back')}</span>
              </button>

              <button
                onClick={() => {
                  if (Number(amount) > 0) setStep(3);
                }}
                disabled={!amount || Number(amount) <= 0}
                className="btn btn-primary"
                style={{
                  flex: 2,
                  minHeight: '52px',
                  backgroundColor: '#5f259f',
                  borderColor: '#5f259f',
                  fontSize: '1.1rem'
                }}
              >
                <span>{t('upiProceedPinBtn')}</span>
                <ArrowRight size={20} />
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: FAKE PIN SCREEN */}
        {step === 3 && (
          <div style={{ padding: '24px 20px', backgroundColor: '#ffffff' }}>
            <div style={{
              backgroundColor: '#fef2f2',
              border: '3px solid #ef4444',
              borderRadius: '18px',
              padding: '16px 18px',
              marginBottom: '20px',
              display: 'flex',
              alignItems: 'flex-start',
              gap: '12px',
              boxShadow: '0 4px 12px rgba(239,68,68,0.15)'
            }}>
              <AlertTriangle size={32} color="#dc2626" style={{ flexShrink: 0, marginTop: '2px' }} />
              <div>
                <strong style={{ display: 'block', fontSize: '1.15rem', color: '#b91c1c', fontWeight: 900 }}>
                  ⚠️ {t('upiSafetyWarningTitle')}
                </strong>
                <p style={{ fontSize: '0.88rem', color: '#7f1d1d', margin: '6px 0 0', lineHeight: 1.45, fontWeight: 700 }}>
                  {t('upiSafetyGoldenRule')}
                </p>
              </div>
            </div>

            <div style={{ textAlign: 'center', marginBottom: '16px' }}>
              <span style={{ fontSize: '0.9rem', color: '#64748b' }}>
                {t('upiPayingToRecipient', { recipient: recipientName })}
              </span>
              <div style={{ fontSize: '1.7rem', fontWeight: 900, color: '#5f259f' }}>₹{amount}</div>
            </div>

            <div style={{
              display: 'flex',
              justifyContent: 'center',
              gap: '16px',
              marginBottom: '20px'
            }}>
              {[0, 1, 2, 3].map(i => {
                const filled = pinDigits.length > i;
                return (
                  <div
                    key={i}
                    style={{
                      width: '46px',
                      height: '46px',
                      borderRadius: '50%',
                      border: filled ? '3px solid #5f259f' : '2px solid #cbd5e1',
                      backgroundColor: filled ? '#5f259f' : '#ffffff',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#ffffff',
                      fontSize: '1.6rem',
                      fontWeight: 900,
                      boxShadow: filled ? '0 2px 8px rgba(95,37,159,0.3)' : 'none'
                    }}
                  >
                    {filled ? '●' : ''}
                  </div>
                );
              })}
            </div>

            {pinErrorKey && (
              <p style={{ color: '#dc2626', fontSize: '0.95rem', fontWeight: 700, textAlign: 'center', marginBottom: '14px' }}>
                {t(pinErrorKey)}
              </p>
            )}

            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: '12px',
              maxWidth: '320px',
              margin: '0 auto 20px'
            }}>
              {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(num => (
                <button
                  key={num}
                  onClick={() => handleKeypadPress(num.toString())}
                  style={{
                    height: '56px',
                    borderRadius: '16px',
                    backgroundColor: '#f8fafc',
                    border: '2px solid #cbd5e1',
                    fontSize: '1.5rem',
                    fontWeight: 900,
                    color: '#0f172a',
                    cursor: 'pointer',
                    boxShadow: '0 2px 4px rgba(0,0,0,0.06)'
                  }}
                >
                  {num}
                </button>
              ))}

              <button
                onClick={handleBackspace}
                style={{
                  height: '56px',
                  borderRadius: '16px',
                  backgroundColor: '#fee2e2',
                  border: '2px solid #fca5a5',
                  color: '#dc2626',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer'
                }}
                aria-label={t('upiDeleteDigitAria')}
              >
                <Delete size={24} />
              </button>

              <button
                onClick={() => handleKeypadPress('0')}
                style={{
                  height: '56px',
                  borderRadius: '16px',
                  backgroundColor: '#f8fafc',
                  border: '2px solid #cbd5e1',
                  fontSize: '1.5rem',
                  fontWeight: 900,
                  color: '#0f172a',
                  cursor: 'pointer'
                }}
              >
                0
              </button>

              <button
                onClick={handleConfirmPin}
                style={{
                  height: '56px',
                  borderRadius: '16px',
                  backgroundColor: '#22c55e',
                  border: 'none',
                  color: '#ffffff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  boxShadow: '0 2px 8px rgba(34,197,94,0.4)'
                }}
                aria-label={t('upiSubmitPinAria')}
              >
                <Check size={28} strokeWidth={3} />
              </button>
            </div>

            <div style={{ display: 'flex', gap: '12px' }}>
              <button
                onClick={() => setStep(2)}
                className="btn btn-secondary"
                style={{ width: '100%', minHeight: '48px' }}
              >
                <ArrowLeft size={18} />
                <span>{t('upiBackAmountBtn')}</span>
              </button>
            </div>
          </div>
        )}

        {/* STEP 4: PAYMENT SUCCESS & SCORECARD */}
        {step === 4 && (
          <div style={{ padding: '32px 20px', backgroundColor: '#ffffff', textAlign: 'center' }}>
            <div style={{
              width: '84px',
              height: '84px',
              borderRadius: '50%',
              backgroundColor: '#22c55e',
              color: '#ffffff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 16px',
              boxShadow: '0 4px 20px rgba(34,197,94,0.4)'
            }}>
              <CheckCircle2 size={54} strokeWidth={2.5} />
            </div>

            <h3 style={{ fontSize: '1.6rem', fontWeight: 900, color: '#15803d', marginBottom: '6px' }}>
              {t('upiSuccessTitle')}
            </h3>
            <p style={{ fontSize: '1.1rem', color: '#334155', fontWeight: 700, marginBottom: '20px' }}>
              {t('upiSentAmountTo', { amount, recipient: recipientName })}
            </p>

            {/* Mock Transaction Receipt */}
            <div style={{
              backgroundColor: '#f8fafc',
              border: '2px dashed #94a3b8',
              borderRadius: '18px',
              padding: '18px 20px',
              textAlign: 'left',
              maxWidth: '380px',
              margin: '0 auto 24px',
              fontSize: '0.95rem'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <span style={{ color: '#64748b' }}>{t('upiTxnIdLabel')}</span>
                <strong style={{ color: '#0f172a' }}>UPI/DEMO/49210842</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <span style={{ color: '#64748b' }}>{t('upiPaidToLabel')}</span>
                <strong style={{ color: '#0f172a' }}>{recipientName}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <span style={{ color: '#64748b' }}>{t('upiDateTimeLabel')}</span>
                <strong>{new Date().toLocaleDateString()} {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</strong>
              </div>
              <div style={{ borderTop: '1px solid #cbd5e1', paddingTop: '8px', display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#64748b' }}>{t('upiAmountPaidLabel')}</span>
                <strong style={{ fontSize: '1.2rem', color: '#15803d' }}>₹{amount}</strong>
              </div>
            </div>

            {/* Scorecard Box */}
            <div style={{
              backgroundColor: '#f0fdf4',
              border: '2px solid #22c55e',
              borderRadius: '18px',
              padding: '16px 20px',
              marginBottom: '24px'
            }}>
              <div style={{ fontSize: '1.25rem', fontWeight: 900, color: '#15803d', marginBottom: '6px' }}>
                🎉 {t('upiScorecardTitle')}
              </div>
              <p style={{ fontSize: '0.95rem', color: '#166534', margin: 0 }}>
                {t('upiScorecardDesc')}
              </p>
            </div>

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
                style={{ minHeight: '52px', padding: '10px 24px', backgroundColor: '#5f259f', borderColor: '#5f259f' }}
              >
                <span>{t('pracBackToMenuBtn')}</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
