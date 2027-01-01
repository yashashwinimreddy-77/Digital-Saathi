import React, { useState, useEffect } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { useAccessibility } from '../../context/AccessibilityContext';
import { ttsService } from '../../services/ttsService';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Delete,
  AlertTriangle,
  Lightbulb,
  RotateCcw,
  Home
} from 'lucide-react';

export const OPERATORS = [
  { id: 'jio', name: 'Jio', color: '#1d4ed8' },
  { id: 'airtel', name: 'Airtel', color: '#dc2626' },
  { id: 'vi', name: 'Vi', color: '#b91c1c' },
  { id: 'bsnl', name: 'BSNL', color: '#0f766e' }
];

const PRACTICE_NUMBERS = [
  { id: 'my-num', labelKey: 'rechargeMyNumberLabel', number: '90000 00000', statusKey: 'rechargeStatusExpired', statusColor: '#dc2626', statusBg: '#fef2f2', operatorId: 'jio' },
  { id: 'ravi', labelKey: 'upiRecipientRavi', number: '90000 00004', statusKey: 'rechargeStatusActive', statusColor: '#15803d', statusBg: '#f0fdf4', operatorId: 'bsnl' },
  { id: 'meera', labelKey: 'upiRecipientMeera', number: '90000 00005', statusKey: 'rechargeStatusExpiringSoon', statusColor: '#b45309', statusBg: '#fffbeb', operatorId: 'airtel' }
];

export const RECHARGE_PLANS = {
  jio: [
    { id: 'jio-149', price: '149', data: '1 GB/day', days: 28, calls: true, sms: true, streaming: false, tabs: ['popular', 'unlimited'] },
    { id: 'jio-299', price: '299', data: '2 GB/day', days: 28, calls: true, sms: true, streaming: false, tabs: ['popular', 'unlimited'] },
    { id: 'jio-349', price: '349', data: '2 GB/day', days: 28, calls: true, sms: true, streaming: true, tabs: ['unlimited'] },
    { id: 'jio-599', price: '599', data: '2.5 GB/day', days: 56, calls: true, sms: true, streaming: true, tabs: ['popular', 'unlimited', 'data'] },
    { id: 'jio-3599', price: '3,599', data: '2.5 GB/day', days: 365, calls: true, sms: true, streaming: true, tabs: ['unlimited', 'talktime'] }
  ],
  airtel: [
    { id: 'airtel-155', price: '155', data: '1 GB/day', days: 24, calls: true, sms: true, streaming: false, tabs: ['popular', 'talktime'] },
    { id: 'airtel-299', price: '299', data: '1.5 GB/day', days: 28, calls: true, sms: true, streaming: false, tabs: ['popular', 'unlimited'] },
    { id: 'airtel-359', price: '359', data: '2 GB/day', days: 28, calls: true, sms: true, streaming: true, tabs: ['unlimited'] },
    { id: 'airtel-629', price: '629', data: '2 GB/day', days: 56, calls: true, sms: true, streaming: true, tabs: ['popular', 'unlimited', 'data'] },
    { id: 'airtel-3359', price: '3,359', data: '2.5 GB/day', days: 365, calls: true, sms: true, streaming: true, tabs: ['unlimited', 'talktime'] }
  ],
  vi: [
    { id: 'vi-179', price: '179', data: '1 GB/day', days: 28, calls: true, sms: false, streaming: false, tabs: ['popular', 'unlimited', 'talktime'] },
    { id: 'vi-399', price: '399', data: '1.5 GB/day', days: 28, calls: true, sms: false, streaming: false, tabs: ['popular', 'unlimited', 'data'] }
  ],
  bsnl: [
    { id: 'bsnl-199', price: '199', data: '2 GB/day', days: 30, calls: true, sms: false, streaming: false, practiceNote: true, tabs: ['popular', 'unlimited', 'data', 'talktime'] }
  ]
};

const PLAN_TABS = [
  { id: 'popular', labelKey: 'rechargeTabPopular' },
  { id: 'unlimited', labelKey: 'rechargeTabUnlimited' },
  { id: 'data', labelKey: 'rechargeTabData' },
  { id: 'talktime', labelKey: 'rechargeTabTalktime' }
];

export default function MockMobileRecharge({ appName, accent = '#1a73e8', darkTheme = false, guided = true, onBackHome, onComplete }) {
  const { t, currentLanguage } = useLanguage();
  const { voiceSpeed } = useAccessibility();

  const [step, setStep] = useState('numbers'); // 'numbers' | 'plans' | 'review' | 'pin' | 'success'
  const [selectedNumber, setSelectedNumber] = useState(PRACTICE_NUMBERS[0]);
  const [selectedOperator, setSelectedOperator] = useState(OPERATORS[0]);
  const [activeTab, setActiveTab] = useState('popular');
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [pinDigits, setPinDigits] = useState([]);
  const [pinErrorKey, setPinErrorKey] = useState('');
  const [testMistakes, setTestMistakes] = useState(0);
  const [lastScore, setLastScore] = useState(100);

  const guidedHighlight = guided ? { boxShadow: '0 0 0 4px #facc15', outline: '2px solid #facc15' } : {};
  const bg = darkTheme ? '#111827' : '#ffffff';
  const cardBg = darkTheme ? '#1f2937' : '#f8fafc';
  const textPrimary = darkTheme ? '#f8fafc' : '#0f172a';
  const textMuted = darkTheme ? '#cbd5e1' : '#475569';
  const borderCol = darkTheme ? '#334155' : '#cbd5e1';

  const getGuidedHint = () => {
    if (step === 'numbers') return t('rechargeGuidedHintNumber');
    if (step === 'plans') return t('rechargeGuidedHintPlan');
    if (step === 'review') return t('rechargeGuidedHintReview');
    if (step === 'pin') return t('upiGuidedHintPin');
    return '';
  };

  useEffect(() => {
    if (!guided || step === 'success') return;
    const msg = getGuidedHint();
    if (msg) ttsService.speak(msg, currentLanguage, voiceSpeed);
    return () => { ttsService.stop(); };
  }, [step, guided, currentLanguage]);

  const operatorPlans = (RECHARGE_PLANS[selectedOperator.id] || []).filter(p => p.tabs.includes(activeTab));

  const handleSelectNumber = (numObj) => {
    setSelectedNumber(numObj);
    const op = OPERATORS.find(o => o.id === numObj.operatorId) || OPERATORS[0];
    setSelectedOperator(op);
    setActiveTab('popular');
    setStep('plans');
  };

  const handleSelectOperator = (op) => {
    setSelectedOperator(op);
    setActiveTab('popular');
    setStep('plans');
  };

  const handleSelectPlan = (plan) => {
    setSelectedPlan(plan);
    setStep('review');
  };

  const handleConfirmPin = () => {
    if (pinDigits.length < 4) {
      setPinErrorKey('upiPin4DigitsError');
      if (!guided) setTestMistakes(prev => prev + 1);
      return;
    }
    setPinDigits([]);
    const score = guided ? 100 : Math.max(70, 100 - testMistakes * 10);
    setLastScore(score);
    if (onComplete) {
      onComplete({ score, guided, operatorId: selectedOperator.id, planPrice: selectedPlan?.price });
    }
    setStep('success');
  };

  const handleRechargeAgain = () => {
    setSelectedPlan(null);
    setPinDigits([]);
    setPinErrorKey('');
    setActiveTab('popular');
    setTestMistakes(0);
    setStep('numbers');
  };

  return (
    <div style={{ backgroundColor: bg, color: textPrimary, borderRadius: '24px', overflow: 'hidden', border: `2px solid ${darkTheme ? '#334155' : accent}`, boxShadow: 'var(--shadow)' }}>
      {/* Header */}
      <div style={{ backgroundColor: accent, color: '#ffffff', padding: '14px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <button
            type="button"
            onClick={() => {
              if (step === 'numbers' || step === 'success') onBackHome();
              else if (step === 'plans') setStep('numbers');
              else if (step === 'review') setStep('plans');
              else if (step === 'pin') setStep('review');
            }}
            aria-label={t('back')}
            style={{ background: 'none', border: 'none', color: '#ffffff', cursor: 'pointer', display: 'flex', padding: '4px' }}
          >
            <ArrowLeft size={22} />
          </button>
          <div>
            <div style={{ fontWeight: 900, fontSize: '1.12rem' }}>{t('rechargeTitle')}</div>
            <div style={{ fontSize: '0.78rem', opacity: 0.92 }}>{appName} • {t('upiPracticeOnlyNote')}</div>
          </div>
        </div>
        <span style={{ fontSize: '0.72rem', fontWeight: 900, backgroundColor: '#fbbf24', color: '#000', padding: '3px 8px', borderRadius: '999px' }}>
          {t('pracBadgeWord')}
        </span>
      </div>

      {/* Guided Yellow Hint Box */}
      {guided && step !== 'success' && (
        <div data-guided-hint="true" style={{ backgroundColor: '#fef9c3', borderBottom: '2px solid #facc15', padding: '10px 14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Lightbulb size={20} color="#ca8a04" style={{ flexShrink: 0 }} />
          <span style={{ fontSize: '0.92rem', fontWeight: 700, color: '#713f12' }}>{getGuidedHint()}</span>
        </div>
      )}

      {/* STEP A: Choose Practice Number OR Operator (NO typing field!) */}
      {step === 'numbers' && (
        <div style={{ padding: '16px' }}>
          <div style={{ fontSize: '1.05rem', fontWeight: 900, marginBottom: '10px' }}>{t('rechargeChooseNumber')}</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '20px' }}>
            {PRACTICE_NUMBERS.map((num, idx) => (
              <button
                key={num.id}
                type="button"
                data-recharge-number={num.id}
                onClick={() => handleSelectNumber(num)}
                style={{
                  width: '100%',
                  backgroundColor: cardBg,
                  color: textPrimary,
                  border: `2px solid ${borderCol}`,
                  borderRadius: '14px',
                  padding: '12px 14px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  cursor: 'pointer',
                  textAlign: 'left',
                  ...(idx === 0 ? guidedHighlight : {})
                }}
              >
                <div>
                  <div style={{ fontWeight: 800, fontSize: '1rem' }}>{t(num.labelKey)}</div>
                  <div style={{ fontSize: '0.88rem', color: textMuted }}>{num.number}</div>
                </div>
                <span style={{ fontSize: '0.78rem', fontWeight: 800, color: num.statusColor, backgroundColor: num.statusBg, padding: '4px 10px', borderRadius: '999px' }}>
                  {t(num.statusKey)}
                </span>
              </button>
            ))}
          </div>

          <div style={{ fontSize: '1.05rem', fontWeight: 900, marginBottom: '10px' }}>{t('rechargeChooseOperator')}</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px' }}>
            {OPERATORS.map(op => (
              <button
                key={op.id}
                type="button"
                data-recharge-operator={op.id}
                onClick={() => handleSelectOperator(op)}
                style={{
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  color: textPrimary,
                  padding: '4px',
                  textAlign: 'center'
                }}
              >
                <div style={{
                  width: '58px',
                  height: '58px',
                  borderRadius: '50%',
                  backgroundColor: op.color,
                  color: '#ffffff',
                  fontWeight: 900,
                  fontSize: '0.92rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 6px'
                }}>
                  {op.name}
                </div>
                <div style={{ fontSize: '0.82rem', fontWeight: 800 }}>{op.name}</div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* STEP B: Select a Plan (strictly filtered to chosen operator) */}
      {step === 'plans' && (
        <div style={{ padding: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px', flexWrap: 'wrap', gap: '8px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{ width: '40px', height: '40px', borderRadius: '50%', backgroundColor: selectedOperator.color, color: '#fff', fontWeight: 900, fontSize: '0.8rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {selectedOperator.name}
              </div>
              <div>
                <div style={{ fontWeight: 900, fontSize: '1.1rem' }}>{selectedOperator.name} {t('rechargePrepaidSuffix')}</div>
                <div style={{ fontSize: '0.82rem', color: textMuted }}>{t(selectedNumber.labelKey)} • {selectedNumber.number}</div>
              </div>
            </div>
            <span style={{ fontSize: '0.78rem', fontWeight: 800, color: '#b45309', backgroundColor: '#fffbeb', padding: '4px 10px', borderRadius: '999px' }}>
              {t('rechargePracticePlanLabel')}
            </span>
          </div>

          {/* Plan Tabs */}
          <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '8px', marginBottom: '10px' }}>
            {PLAN_TABS.map(tab => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  style={{
                    whiteSpace: 'nowrap',
                    borderRadius: '999px',
                    padding: '8px 14px',
                    fontSize: '0.88rem',
                    fontWeight: 800,
                    cursor: 'pointer',
                    border: `2px solid ${active ? selectedOperator.color : borderCol}`,
                    backgroundColor: active ? selectedOperator.color : cardBg,
                    color: active ? '#ffffff' : textPrimary
                  }}
                >
                  {t(tab.labelKey)}
                </button>
              );
            })}
          </div>

          {/* Scrollable Operator Plan List */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', maxHeight: '380px', overflowY: 'auto', paddingRight: '4px' }}>
            {operatorPlans.map((plan, idx) => (
              <button
                key={plan.id}
                type="button"
                data-recharge-plan={plan.id}
                onClick={() => handleSelectPlan(plan)}
                style={{
                  width: '100%',
                  backgroundColor: cardBg,
                  color: textPrimary,
                  border: `2px solid ${borderCol}`,
                  borderRadius: '16px',
                  padding: '14px',
                  textAlign: 'left',
                  cursor: 'pointer',
                  ...(idx === 0 ? guidedHighlight : {})
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '6px' }}>
                  <span style={{ fontSize: '1.55rem', fontWeight: 900, color: darkTheme ? '#60a5fa' : selectedOperator.color }}>
                    ₹{plan.price}
                  </span>
                  <span style={{ fontSize: '0.88rem', fontWeight: 800, color: textPrimary }}>
                    {t('rechargeValidityDays', { days: plan.days })}
                  </span>
                </div>
                <div style={{ fontSize: '0.92rem', fontWeight: 700, color: textMuted, display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  <span>{plan.data}</span>
                  {plan.calls && <span>• {t('rechargeUnlimitedCalls')}</span>}
                  {plan.sms && <span>• {t('rechargeSmsPerDay')}</span>}
                </div>
                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginTop: '8px' }}>
                  {plan.streaming && (
                    <span style={{ fontSize: '0.76rem', fontWeight: 800, backgroundColor: '#dbeafe', color: '#1e3a8a', padding: '2px 8px', borderRadius: '8px' }}>
                      {t('rechargeStreamingExtra')}
                    </span>
                  )}
                  <span style={{ fontSize: '0.76rem', fontWeight: 800, backgroundColor: '#fef3c7', color: '#92400e', padding: '2px 8px', borderRadius: '8px' }}>
                    {t('rechargePracticePlanLabel')}
                  </span>
                </div>
              </button>
            ))}

            {operatorPlans.length === 0 && (
              <div style={{ padding: '20px', textAlign: 'center', color: textMuted, fontWeight: 700 }}>
                {t('rechargeNoPlansTab')}
              </div>
            )}
          </div>
        </div>
      )}

      {/* STEP C: Review Page */}
      {step === 'review' && selectedPlan && (
        <div style={{ padding: '20px 16px' }}>
          <div style={{ backgroundColor: cardBg, border: `2px solid ${borderCol}`, borderRadius: '18px', padding: '16px', marginBottom: '16px' }}>
            <h4 style={{ fontSize: '1.15rem', fontWeight: 900, marginBottom: '12px' }}>{t('rechargeReviewTitle')}</h4>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
              <span style={{ color: textMuted }}>{t('rechargeOperatorLabel')}</span>
              <strong>{selectedOperator.name}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
              <span style={{ color: textMuted }}>{t('rechargeNumberLabel')}</span>
              <strong>{t(selectedNumber.labelKey)} ({selectedNumber.number})</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
              <span style={{ color: textMuted }}>{t('rechargePlanLabel')}</span>
              <strong>{selectedPlan.data} • {t('rechargeValidityDays', { days: selectedPlan.days })}</strong>
            </div>
            <div style={{ borderTop: `1px solid ${borderCol}`, paddingTop: '10px', marginTop: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontWeight: 800 }}>{t('upiAmountPaidLabel')}</span>
              <span style={{ fontSize: '1.7rem', fontWeight: 900, color: darkTheme ? '#60a5fa' : selectedOperator.color }}>
                ₹{selectedPlan.price}
              </span>
            </div>
            <div style={{ fontSize: '0.82rem', color: '#b45309', fontWeight: 700, marginTop: '8px' }}>
              {t('rechargePracticePlanLabel')}
            </div>
          </div>

          <button
            type="button"
            onClick={() => setStep('pin')}
            className="btn btn-primary"
            style={{ width: '100%', minHeight: '54px', fontSize: '1.15rem', backgroundColor: selectedOperator.color, borderColor: selectedOperator.color, ...guidedHighlight }}
          >
            <span>{t('rechargeButtonLabel', { price: selectedPlan.price })}</span>
          </button>
        </div>
      )}

      {/* STEP D: Fake PIN Screen */}
      {step === 'pin' && selectedPlan && (
        <div style={{ padding: '18px 16px' }}>
          <div style={{ backgroundColor: '#fef2f2', border: '3px solid #ef4444', borderRadius: '16px', padding: '12px', marginBottom: '14px', display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
            <AlertTriangle size={24} color="#dc2626" style={{ flexShrink: 0, marginTop: '2px' }} />
            <div>
              <div style={{ fontWeight: 900, color: '#b91c1c' }}>{t('gpayEnterPinTitle')}</div>
              <div style={{ fontWeight: 700, fontSize: '0.88rem', color: '#7f1d1d', marginTop: '2px' }}>{t('upiPinPracticeWarning')}</div>
            </div>
          </div>

          <div style={{ textAlign: 'center', marginBottom: '14px' }}>
            <div style={{ fontSize: '0.9rem', color: textMuted }}>{selectedOperator.name} • {selectedNumber.number}</div>
            <div style={{ fontSize: '1.7rem', fontWeight: 900, color: darkTheme ? '#60a5fa' : selectedOperator.color }}>₹{selectedPlan.price}</div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'center', gap: '14px', marginBottom: '14px' }}>
            {[0, 1, 2, 3].map(i => (
              <div
                key={i}
                style={{
                  width: '44px',
                  height: '44px',
                  borderRadius: '50%',
                  border: `3px solid ${pinDigits.length > i ? selectedOperator.color : borderCol}`,
                  backgroundColor: pinDigits.length > i ? selectedOperator.color : 'transparent',
                  color: '#fff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '1.4rem'
                }}
              >
                {pinDigits.length > i ? '●' : ''}
              </div>
            ))}
          </div>

          {pinErrorKey && <p style={{ color: '#ef4444', textAlign: 'center', fontWeight: 700, marginBottom: '10px' }}>{t(pinErrorKey)}</p>}

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px', maxWidth: '300px', margin: '0 auto' }}>
            {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(num => (
              <button
                key={num}
                type="button"
                onClick={() => { setPinErrorKey(''); if (pinDigits.length < 4) setPinDigits(p => [...p, String(num)]); }}
                style={{ height: '52px', borderRadius: '14px', backgroundColor: cardBg, border: `2px solid ${borderCol}`, color: textPrimary, fontSize: '1.4rem', fontWeight: 900, cursor: 'pointer' }}
              >
                {num}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setPinDigits(p => p.slice(0, -1))}
              aria-label={t('upiDeleteDigitAria')}
              style={{ height: '52px', borderRadius: '14px', backgroundColor: '#fee2e2', border: '2px solid #fca5a5', color: '#dc2626', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
            >
              <Delete size={22} />
            </button>
            <button
              type="button"
              onClick={() => { setPinErrorKey(''); if (pinDigits.length < 4) setPinDigits(p => [...p, '0']); }}
              style={{ height: '52px', borderRadius: '14px', backgroundColor: cardBg, border: `2px solid ${borderCol}`, color: textPrimary, fontSize: '1.4rem', fontWeight: 900, cursor: 'pointer' }}
            >
              0
            </button>
            <button
              type="button"
              onClick={handleConfirmPin}
              aria-label={t('upiSubmitPinAria')}
              style={{ height: '52px', borderRadius: '14px', backgroundColor: '#22c55e', border: 'none', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', ...(pinDigits.length === 4 ? guidedHighlight : {}) }}
            >
              <Check size={26} strokeWidth={3} />
            </button>
          </div>
        </div>
      )}

      {/* STEP E: Recharge Success */}
      {step === 'success' && selectedPlan && (
        <div style={{ padding: '24px 18px', textAlign: 'center' }}>
          <CheckCircle2 size={60} color="#22c55e" style={{ margin: '0 auto 10px' }} />
          <h3 style={{ fontSize: '1.45rem', fontWeight: 900, color: '#22c55e', marginBottom: '6px' }}>
            {t('rechargeSuccessTitle')}
          </h3>
          <div style={{ fontSize: '2rem', fontWeight: 900, marginBottom: '4px' }}>₹{selectedPlan.price}</div>
          <div style={{ fontSize: '1rem', color: textMuted, marginBottom: '4px' }}>
            {selectedOperator.name} • {selectedPlan.data} • {t('rechargeValidityDays', { days: selectedPlan.days })}
          </div>
          <div style={{ fontSize: '0.95rem', fontWeight: 700, color: '#16a34a', marginBottom: '16px' }}>
            {t('rechargeSuccessNote')}
          </div>

          <div style={{ backgroundColor: cardBg, border: `2px solid ${borderCol}`, borderRadius: '14px', padding: '12px', marginBottom: '18px', fontWeight: 800, color: darkTheme ? '#fde047' : '#15803d' }}>
            {guided ? `🎉 ${t('upiScorecardTitle')}` : `🎉 ${t('upiTestScoreTitle', { score: lastScore })}`}
          </div>

          <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <button type="button" onClick={handleRechargeAgain} className="btn btn-secondary" style={{ minHeight: '48px', padding: '8px 16px', gap: '6px' }}>
              <RotateCcw size={18} />
              <span>{t('rechargeAgainBtn')}</span>
            </button>
            <button type="button" onClick={onBackHome} className="btn btn-primary" style={{ minHeight: '48px', padding: '8px 18px', backgroundColor: accent, borderColor: accent, gap: '6px' }}>
              <Home size={18} />
              <span>{t('rechargeBackHomeBtn')}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
