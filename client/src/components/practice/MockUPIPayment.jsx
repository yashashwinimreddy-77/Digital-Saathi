import React, { useState, useEffect } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { useAccessibility } from '../../context/AccessibilityContext';
import { ttsService } from '../../services/ttsService';
import ReadAloudPlayer from '../common/ReadAloudPlayer';
import MockMobileRecharge from './MockMobileRecharge';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  Delete,
  IndianRupee,
  Landmark,
  Lightbulb,
  AlertTriangle,
  QrCode,
  Search,
  Send,
  ShieldCheck,
  Smartphone,
  UserRound,
  Wallet,
  Home,
  CircleUser,
  RotateCcw,
  Plus
} from 'lucide-react';

const UPI_APPS = [
  {
    id: 'paytm',
    name: 'Paytm',
    styleType: 'phonepe',
    accent: '#0066b2',
    headerBg: '#e0f2fe',
    headerText: '#0c4a6e',
    cardGrad: 'linear-gradient(135deg, #0066b2 0%, #0284c7 100%)',
    styleNoteKey: 'upiStylePhonepeNote'
  },
  {
    id: 'phonepe',
    name: 'PhonePe',
    styleType: 'phonepe',
    accent: '#5f259f',
    headerBg: '#f3e8ff',
    headerText: '#4c1d95',
    cardGrad: 'linear-gradient(135deg, #5f259f 0%, #7c3aed 100%)',
    styleNoteKey: 'upiStylePhonepeNote'
  },
  {
    id: 'gpay',
    name: 'Google Pay',
    styleType: 'gpay',
    accent: '#1a73e8',
    headerBg: '#111827',
    headerText: '#ffffff',
    cardGrad: 'linear-gradient(135deg, #1a73e8 0%, #2563eb 100%)',
    styleNoteKey: 'upiStyleGpayNote'
  }
];

const FAKE_CONTACTS = [
  { id: 'ramesh', nameKey: 'upiRecipientVendor', upi: 'ramesh.practice@demo', initial: 'R', color: '#2563eb', lastAmount: 150, lastTime: '9:40 AM', lastDate: 'Dec 30, 2026', receivedAmount: 120, receivedTime: '11:26 AM' },
  { id: 'sunita', nameKey: 'upiRecipientSunita', upi: 'sunita.practice@demo', initial: 'S', color: '#db2777', lastAmount: 500, lastTime: '11:20 AM', lastDate: 'Dec 29, 2026', receivedAmount: 1, receivedTime: '10:05 AM' },
  { id: 'nandini', nameKey: 'upiRecipientMilk', upi: 'nandini.practice@demo', initial: 'N', color: '#059669', lastAmount: 60, lastTime: '7:15 AM', lastDate: 'Dec 31, 2026', receivedAmount: 60, receivedTime: '8:00 AM' },
  { id: 'ravi', nameKey: 'upiRecipientRavi', upi: 'ravi.practice@demo', initial: 'R', color: '#d97706', lastAmount: 120, lastTime: '4:05 PM', lastDate: 'Dec 28, 2026', receivedAmount: 50, receivedTime: '5:30 PM' },
  { id: 'meera', nameKey: 'upiRecipientMeera', upi: 'meera.practice@demo', initial: 'M', color: '#7c3aed', lastAmount: 250, lastTime: '2:15 PM', lastDate: 'Dec 27, 2026', receivedAmount: 250, receivedTime: '3:00 PM' },
  { id: 'arjun', nameKey: 'upiRecipientArjun', upi: 'arjun.practice@demo', initial: 'A', color: '#0891b2', lastAmount: 300, lastTime: '6:10 PM', lastDate: 'Dec 26, 2026', receivedAmount: 100, receivedTime: '6:45 PM' }
];

const PROGRESS_STORAGE_KEY = 'ds_upi_practice_progress';

function loadUpiProgress() {
  try {
    const raw = localStorage.getItem(PROGRESS_STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveUpiProgress(progress) {
  try {
    localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // ignore storage errors
  }
}

export default function MockUPIPayment({ guided = true, onBack }) {
  const { t, currentLanguage } = useLanguage();
  const { voiceSpeed } = useAccessibility();

  const [selectedApp, setSelectedApp] = useState(null);
  const [screen, setScreen] = useState('home'); // 'home' | 'chat' | 'amount' | 'review' | 'pin' | 'success' | 'receipt' | 'recharge'
  const [selectedReceipt, setSelectedReceipt] = useState(null);
  const [bubbleNote, setBubbleNote] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedContact, setSelectedContact] = useState(FAKE_CONTACTS[0]);
  const [amount, setAmount] = useState('150');
  const [note, setNote] = useState('');
  const [chatInput, setChatInput] = useState('');
  const [chatItems, setChatItems] = useState([]);
  const [pinDigits, setPinDigits] = useState([]);
  const [pinErrorKey, setPinErrorKey] = useState('');
  const [infoBannerKey, setInfoBannerKey] = useState('');
  const [gpayNavTab, setGpayNavTab] = useState('home');
  const [testMistakes, setTestMistakes] = useState(0);
  const [lastScore, setLastScore] = useState(100);
  const [lastPaidTime, setLastPaidTime] = useState('');
  const [progress, setProgress] = useState(loadUpiProgress);

  const isGpay = selectedApp?.styleType === 'gpay';
  const accent = selectedApp?.accent || '#5f259f';
  const guidedHighlight = guided ? { boxShadow: '0 0 0 4px #facc15', outline: '2px solid #facc15' } : {};

  const filteredContacts = FAKE_CONTACTS.filter(c => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return t(c.nameKey).toLowerCase().includes(q) || c.upi.toLowerCase().includes(q);
  });

  const getGuidedHintText = () => {
    if (!selectedApp) return '';
    if (screen === 'home') return t('upiGuidedHintSelectContact');
    if (screen === 'chat') return t('upiGuidedHintChat');
    if (screen === 'amount') return t('upiGuidedHintAmount');
    if (screen === 'review') return t('upiGuidedHintReview');
    if (screen === 'pin') return t('upiGuidedHintPin');
    return '';
  };

  const narrationText = !selectedApp
    ? `${t('upiChooseAppTitle')}. ${t('upiPracticeOnlyNote')}`
    : guided
      ? `${selectedApp.name}. ${getGuidedHintText() || t('upiPracticeSuccessNote')}`
      : `${selectedApp.name}. ${t('upiNarrationTest')}`;

  useEffect(() => {
    if (!selectedApp || !guided || screen === 'success') return;
    const msg = getGuidedHintText();
    if (msg) {
      ttsService.speak(msg, currentLanguage, voiceSpeed);
    }
    return () => {
      ttsService.stop();
    };
  }, [selectedApp?.id, screen, guided, currentLanguage]);

  const openApp = (app) => {
    setSelectedApp(app);
    setScreen('home');
    setSearchQuery('');
    setSelectedContact(FAKE_CONTACTS[0]);
    setAmount('150');
    setNote('');
    setChatInput('');
    setChatItems([]);
    setPinDigits([]);
    setPinErrorKey('');
    setInfoBannerKey('');
    setGpayNavTab('home');
    setTestMistakes(0);
    setLastScore(100);
  };

  const backToApps = () => {
    ttsService.stop();
    setSelectedApp(null);
    setScreen('home');
    setPinDigits([]);
    setPinErrorKey('');
    setInfoBannerKey('');
  };

  const openContact = (contact) => {
    setSelectedContact(contact);
    setInfoBannerKey('');
    setBubbleNote('');
    setAmount(String(contact.lastAmount || 150));
    setNote('');
    setChatInput('');
    setChatItems([
      {
        id: 'recv-prev',
        type: 'payment',
        direction: 'received',
        amount: contact.receivedAmount || 120,
        time: contact.receivedTime || '11:26 AM',
        date: contact.lastDate || 'Dec 30, 2026',
        status: t('phonepeReceivedBadge')
      },
      {
        id: 'paid-prev',
        type: 'payment',
        direction: 'paid',
        amount: contact.lastAmount,
        time: contact.lastTime,
        date: contact.lastDate || 'Dec 30, 2026',
        status: t('phonepePaidBadge')
      }
    ]);
    setScreen(isGpay ? 'amount' : 'chat');
  };

  const openReceipt = (item) => {
    setSelectedReceipt({
      contactName: t(selectedContact.nameKey),
      upi: selectedContact.upi,
      amount: item.amount,
      status: item.status,
      direction: item.direction || 'paid',
      date: item.date || new Date().toLocaleDateString(),
      time: item.time || new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    });
    setScreen('receipt');
  };

  const handlePhonepeChip = (chipType) => {
    if (chipType === 'hi') {
      setChatItems(prev => [...prev, { id: `msg-${Date.now()}`, type: 'text', text: t('phonepeChipHi') }]);
    } else if (chipType === 'send1') {
      setAmount('1');
      setScreen('amount');
    } else if (chipType === 'sendMoney') {
      setScreen('amount');
    }
  };

  const handlePhonepeChatSend = () => {
    const raw = chatInput.trim();
    if (!raw) return;
    if (/^\d+(\.\d{1,2})?$/.test(raw) && Number(raw) > 0) {
      setAmount(raw);
      setChatInput('');
      setScreen('amount');
      return;
    }
    // Plain harmless text bubble (never treated as phone/UPI ID)
    setChatItems(prev => [...prev, { id: `msg-${Date.now()}`, type: 'text', text: raw.slice(0, 80) }]);
    setChatInput('');
  };

  const handlePinDigit = (d) => {
    setPinErrorKey('');
    if (pinDigits.length < 4) setPinDigits(prev => [...prev, d]);
  };

  const handlePinConfirm = () => {
    if (pinDigits.length < 4) {
      setPinErrorKey('upiPin4DigitsError');
      if (!guided) setTestMistakes(prev => prev + 1);
      return;
    }
    // Never store, send, or verify the practice PIN
    setPinDigits([]);
    const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setLastPaidTime(timeStr);

    const score = guided ? 100 : Math.max(70, 100 - testMistakes * 10);
    setLastScore(score);

    if (selectedApp) {
      const next = {
        ...progress,
        [selectedApp.id]: {
          guidedDone: Boolean(progress[selectedApp.id]?.guidedDone || guided),
          testDone: Boolean(progress[selectedApp.id]?.testDone || !guided),
          bestScore: Math.max(progress[selectedApp.id]?.bestScore || 0, score),
          lastPracticedAt: new Date().toISOString()
        }
      };
      setProgress(next);
      saveUpiProgress(next);
    }

    if (!isGpay) {
      setChatItems(prev => [
        ...prev,
        { id: `paid-${Date.now()}`, type: 'payment', amount, time: timeStr, status: t('phonepePaidBadge') }
      ]);
    }
    setScreen('success');
  };

  const resetCurrentApp = () => {
    setScreen('home');
    setSearchQuery('');
    setAmount('150');
    setNote('');
    setPinDigits([]);
    setPinErrorKey('');
    setInfoBannerKey('');
    setBubbleNote('');
    setTestMistakes(0);
    setLastScore(100);
  };

  // Dedicated Mobile Recharge Flow (reachable from GPay & PhonePe/Paytm)
  if (selectedApp && screen === 'recharge') {
    return (
      <div style={{ maxWidth: '480px', margin: '0 auto', paddingBottom: '120px' }}>
        <MockMobileRecharge
          appName={selectedApp.name}
          accent={selectedApp.accent}
          darkTheme={isGpay}
          guided={guided}
          onBackHome={() => setScreen('home')}
          onComplete={({ score, guided: wasGuided }) => {
            const next = {
              ...progress,
              [selectedApp.id]: {
                guidedDone: Boolean(progress[selectedApp.id]?.guidedDone || wasGuided),
                testDone: Boolean(progress[selectedApp.id]?.testDone || !wasGuided),
                bestScore: Math.max(progress[selectedApp.id]?.bestScore || 0, score),
                lastPracticedAt: new Date().toISOString()
              }
            };
            setProgress(next);
            saveUpiProgress(next);
          }}
        />
      </div>
    );
  }

  // Dedicated Receipt Screen (when tapping any PAID or RECEIVED payment card)
  if (selectedApp && screen === 'receipt' && selectedReceipt) {
    const isReceived = selectedReceipt.direction === 'received';
    return (
      <div style={{ maxWidth: '480px', margin: '0 auto', paddingBottom: '120px' }}>
        <div className="card" style={{ padding: '22px', border: `3px solid ${selectedApp.accent}` }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
            <button
              type="button"
              onClick={() => setScreen(isGpay ? 'home' : 'chat')}
              className="btn btn-secondary"
              style={{ minHeight: '44px', padding: '6px 12px', gap: '6px' }}
            >
              <ArrowLeft size={18} />
              <span>{t('back')}</span>
            </button>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 900, margin: 0 }}>{t('upiReceiptTitle')}</h3>
          </div>

          <div style={{ textAlign: 'center', padding: '16px', backgroundColor: isReceived ? '#f0fdf4' : '#f8fafc', borderRadius: '16px', marginBottom: '16px', border: `2px solid ${isReceived ? '#86efac' : '#cbd5e1'}` }}>
            <CheckCircle2 size={46} color={isReceived ? '#16a34a' : selectedApp.accent} style={{ margin: '0 auto 8px' }} />
            <div style={{ fontSize: '2rem', fontWeight: 900, color: '#0f172a' }}>₹{selectedReceipt.amount}</div>
            <div style={{ display: 'inline-block', marginTop: '6px', padding: '3px 12px', borderRadius: '999px', fontWeight: 800, fontSize: '0.82rem', backgroundColor: isReceived ? '#dcfce7' : '#e0e7ff', color: isReceived ? '#166534' : selectedApp.accent }}>
              {selectedReceipt.status}
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.96rem', marginBottom: '18px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: '#64748b' }}>{t('upiPaidToLabel')}</span>
              <strong>{selectedReceipt.contactName}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: '#64748b' }}>{t('upiPracticeIdLabel')}</span>
              <strong>{selectedReceipt.upi}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: '#64748b' }}>{t('upiReceiptDateLabel')}</span>
              <strong>{selectedReceipt.date} • {selectedReceipt.time}</strong>
            </div>
          </div>

          <div style={{ backgroundColor: '#f0fdf4', border: '2px solid #86efac', borderRadius: '12px', padding: '10px 14px', textAlign: 'center', fontWeight: 800, color: '#166534', marginBottom: '16px' }}>
            {t('upiPracticeSuccessNote')}
          </div>

          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <button type="button" onClick={() => setScreen(isGpay ? 'home' : 'chat')} className="btn btn-secondary" style={{ flex: 1, minHeight: '48px' }}>
              <span>{t('back')}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setAmount(String(selectedReceipt.amount || 150));
                setScreen('amount');
              }}
              className="btn btn-primary"
              style={{ flex: 1, minHeight: '48px', backgroundColor: selectedApp.accent, borderColor: selectedApp.accent }}
            >
              <span>{t('upiPayAgainBtn')}</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  const contactName = t(selectedContact.nameKey);

  // ───────────────────────────────────────────────────────────────
  // 1. APP CHOOSER SCREEN
  // ───────────────────────────────────────────────────────────────
  if (!selectedApp) {
    return (
      <div style={{ maxWidth: '480px', margin: '0 auto', paddingBottom: '120px' }}>
        <ReadAloudPlayer contentToRead={narrationText} title={t('pracSimUpiTitle')} />

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', flexWrap: 'wrap', gap: '8px' }}>
          <button onClick={onBack} className="btn btn-secondary" style={{ minHeight: '46px', padding: '8px 14px', gap: '8px' }}>
            <ArrowLeft size={20} />
            <span>{t('pracBackToMenuBtn')}</span>
          </button>
          <span style={{
            backgroundColor: guided ? 'var(--color-primary-light)' : '#fef3c7',
            border: `2px solid ${guided ? 'var(--color-primary)' : '#f59e0b'}`,
            borderRadius: '12px',
            padding: '6px 12px',
            fontSize: '0.88rem',
            fontWeight: 800,
            color: guided ? 'var(--color-primary)' : '#92400e'
          }}>
            {guided ? `🎯 ${t('pracGuidedBadgeShort')}` : `📝 ${t('pracTestBadgeShort')}`}
          </span>
        </div>

        <div className="card" style={{ padding: '22px' }}>
          <h3 style={{ fontSize: '1.45rem', fontWeight: 900, textAlign: 'center', marginBottom: '16px' }}>
            {t('upiChooseAppTitle')}
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {UPI_APPS.map(app => {
              const p = progress[app.id];
              return (
                <button
                  key={app.id}
                  type="button"
                  data-upi-app={app.id}
                  onClick={() => openApp(app)}
                  style={{
                    width: '100%',
                    minHeight: '94px',
                    backgroundColor: app.accent,
                    color: '#ffffff',
                    border: 'none',
                    borderRadius: '20px',
                    padding: '18px 20px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    cursor: 'pointer',
                    textAlign: 'left',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.14)'
                  }}
                >
                  <div>
                    <div style={{ fontSize: '1.55rem', fontWeight: 900 }}>{app.name}</div>
                    <div style={{ fontSize: '0.85rem', opacity: 0.92, marginTop: '2px' }}>{t(app.styleNoteKey)}</div>
                    <div style={{ display: 'flex', gap: '6px', marginTop: '8px', flexWrap: 'wrap' }}>
                      {p?.guidedDone && (
                        <span style={{ backgroundColor: 'rgba(255,255,255,0.22)', fontSize: '0.78rem', fontWeight: 800, padding: '2px 10px', borderRadius: '999px' }}>
                          ✓ {t('upiGuidedDoneBadge')}
                        </span>
                      )}
                      {p?.testDone && (
                        <span style={{ backgroundColor: 'rgba(255,255,255,0.22)', fontSize: '0.78rem', fontWeight: 800, padding: '2px 10px', borderRadius: '999px' }}>
                          ✓ {t('upiTestDoneBadge', { score: p.bestScore || 100 })}
                        </span>
                      )}
                    </div>
                  </div>
                  <ArrowRight size={26} />
                </button>
              );
            })}
          </div>

          <div style={{
            marginTop: '18px',
            padding: '12px 14px',
            backgroundColor: '#f0fdf4',
            border: '2px solid #86efac',
            borderRadius: '14px',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            justifyContent: 'center'
          }}>
            <ShieldCheck size={20} color="#15803d" style={{ flexShrink: 0 }} />
            <span style={{ fontSize: '0.95rem', fontWeight: 800, color: '#166534' }}>
              {t('upiPracticeOnlyNote')}
            </span>
          </div>
        </div>
      </div>
    );
  }

  // Reusable Guided Yellow Hint Box
  const GuidedHintBox = () => {
    if (!guided || screen === 'success') return null;
    const msg = getGuidedHintText();
    if (!msg) return null;
    return (
      <div
        data-guided-hint="true"
        style={{
          backgroundColor: '#fef9c3',
          border: '2px solid #facc15',
          borderRadius: '12px',
          padding: '10px 14px',
          marginBottom: '12px',
          display: 'flex',
          alignItems: 'center',
          gap: '10px'
        }}
      >
        <Lightbulb size={22} color="#ca8a04" style={{ flexShrink: 0 }} />
        <span style={{ fontSize: '0.95rem', fontWeight: 700, color: '#713f12', lineHeight: 1.35 }}>
          {msg}
        </span>
      </div>
    );
  };

  // Reusable Fake PIN Keypad (identical safety warning across GPay & PhonePe styles)
  const renderPinScreen = (darkTheme) => (
    <div style={{ padding: '20px 16px', backgroundColor: darkTheme ? '#0f172a' : '#ffffff', color: darkTheme ? '#f8fafc' : '#0f172a' }}>
      <div style={{
        backgroundColor: '#fef2f2',
        border: '3px solid #ef4444',
        borderRadius: '16px',
        padding: '12px 14px',
        marginBottom: '16px',
        display: 'flex',
        alignItems: 'flex-start',
        gap: '10px'
      }}>
        <AlertTriangle size={26} color="#dc2626" style={{ flexShrink: 0, marginTop: '2px' }} />
        <div>
          <div style={{ fontWeight: 900, fontSize: '1rem', color: '#b91c1c' }}>{t('gpayEnterPinTitle')}</div>
          <div style={{ fontWeight: 700, fontSize: '0.88rem', color: '#7f1d1d', marginTop: '4px' }}>
            {t('upiPinPracticeWarning')}
          </div>
        </div>
      </div>

      <div style={{ textAlign: 'center', marginBottom: '14px' }}>
        <div style={{ fontSize: '0.9rem', opacity: 0.85 }}>
          {selectedApp.name} • {contactName}
        </div>
        <div style={{ fontSize: '1.8rem', fontWeight: 900, color: darkTheme ? '#60a5fa' : accent }}>₹{amount}</div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'center', gap: '14px', marginBottom: '16px' }}>
        {[0, 1, 2, 3].map(i => {
          const filled = pinDigits.length > i;
          return (
            <div
              key={i}
              style={{
                width: '44px',
                height: '44px',
                borderRadius: '50%',
                border: `3px solid ${filled ? (darkTheme ? '#60a5fa' : accent) : (darkTheme ? '#475569' : '#cbd5e1')}`,
                backgroundColor: filled ? (darkTheme ? '#2563eb' : accent) : 'transparent',
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '1.4rem'
              }}
            >
              {filled ? '●' : ''}
            </div>
          );
        })}
      </div>

      {pinErrorKey && (
        <p style={{ color: '#f87171', fontWeight: 700, textAlign: 'center', marginBottom: '10px', fontSize: '0.92rem' }}>
          {t(pinErrorKey)}
        </p>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px', maxWidth: '300px', margin: '0 auto 16px' }}>
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(num => (
          <button
            key={num}
            type="button"
            onClick={() => handlePinDigit(String(num))}
            style={{
              height: '52px',
              borderRadius: '14px',
              backgroundColor: darkTheme ? '#1e293b' : '#f8fafc',
              border: `2px solid ${darkTheme ? '#334155' : '#cbd5e1'}`,
              color: darkTheme ? '#ffffff' : '#0f172a',
              fontSize: '1.4rem',
              fontWeight: 900,
              cursor: 'pointer'
            }}
          >
            {num}
          </button>
        ))}

        <button
          type="button"
          onClick={() => setPinDigits(prev => prev.slice(0, -1))}
          aria-label={t('upiDeleteDigitAria')}
          style={{
            height: '52px',
            borderRadius: '14px',
            backgroundColor: '#fee2e2',
            border: '2px solid #fca5a5',
            color: '#dc2626',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer'
          }}
        >
          <Delete size={22} />
        </button>

        <button
          type="button"
          onClick={() => handlePinDigit('0')}
          style={{
            height: '52px',
            borderRadius: '14px',
            backgroundColor: darkTheme ? '#1e293b' : '#f8fafc',
            border: `2px solid ${darkTheme ? '#334155' : '#cbd5e1'}`,
            color: darkTheme ? '#ffffff' : '#0f172a',
            fontSize: '1.4rem',
            fontWeight: 900,
            cursor: 'pointer'
          }}
        >
          0
        </button>

        <button
          type="button"
          onClick={handlePinConfirm}
          aria-label={t('upiSubmitPinAria')}
          style={{
            height: '52px',
            borderRadius: '14px',
            backgroundColor: '#22c55e',
            border: 'none',
            color: '#ffffff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            ...(pinDigits.length === 4 ? guidedHighlight : {})
          }}
        >
          <Check size={26} strokeWidth={3} />
        </button>
      </div>

      <button
        type="button"
        onClick={() => setScreen(isGpay ? 'review' : 'amount')}
        className="btn btn-secondary"
        style={{ width: '100%', minHeight: '46px' }}
      >
        <ArrowLeft size={18} />
        <span>{t('back')}</span>
      </button>
    </div>
  );

  // ───────────────────────────────────────────────────────────────
  // 2. GPAY-STYLE LAYOUT (Google Pay)
  // ───────────────────────────────────────────────────────────────
  if (isGpay) {
    return (
      <div style={{ maxWidth: '480px', margin: '0 auto', paddingBottom: '120px' }}>
        <ReadAloudPlayer contentToRead={narrationText} title={selectedApp.name} />

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px', flexWrap: 'wrap', gap: '8px' }}>
          <button onClick={backToApps} className="btn btn-secondary" style={{ minHeight: '44px', padding: '6px 14px', gap: '6px' }}>
            <ArrowLeft size={18} />
            <span>{t('upiBackToAppsBtn')}</span>
          </button>
          <span style={{ fontWeight: 800, fontSize: '0.88rem', color: guided ? 'var(--color-primary)' : '#92400e', backgroundColor: guided ? 'var(--color-primary-light)' : '#fef3c7', padding: '5px 12px', borderRadius: '10px', border: `2px solid ${guided ? 'var(--color-primary)' : '#f59e0b'}` }}>
            {guided ? `🎯 ${t('pracGuidedBadgeShort')}` : `📝 ${t('pracTestBadgeShort')}`}
          </span>
        </div>

        <GuidedHintBox />

        <div style={{ backgroundColor: '#111827', color: '#f8fafc', borderRadius: '24px', overflow: 'hidden', border: '2px solid #334155', boxShadow: 'var(--shadow)' }}>
          {/* GPay Top Bar */}
          <div style={{ padding: '14px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid #1f2937' }}>
            <span style={{ fontSize: '1.15rem', fontWeight: 900, color: '#ffffff' }}>{selectedApp.name}</span>
            <span style={{ fontSize: '0.75rem', fontWeight: 900, backgroundColor: '#fbbf24', color: '#000', padding: '3px 9px', borderRadius: '999px' }}>
              {t('pracBadgeWord')}
            </span>
          </div>

          {/* 2a. GPay Home */}
          {screen === 'home' && (
            <div style={{ padding: '16px' }}>
              {/* Search bar: fake contacts only */}
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                backgroundColor: '#1f2937',
                borderRadius: '999px',
                padding: '10px 16px',
                marginBottom: '18px',
                border: '1px solid #374151'
              }}>
                <Search size={18} color="#9ca3af" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  placeholder={t('gpaySearchPlaceholder')}
                  aria-label={t('gpaySearchPlaceholder')}
                  style={{
                    flex: 1,
                    background: 'transparent',
                    border: 'none',
                    outline: 'none',
                    color: '#ffffff',
                    fontSize: '1rem'
                  }}
                />
              </div>

              {gpayNavTab === 'home' && (
                <>
                  {/* 4 big blue square buttons */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px', marginBottom: '18px', textAlign: 'center' }}>
                    {[
                      { icon: QrCode, label: t('gpayScanQr'), onClick: () => setInfoBannerKey('gpayPracticeInfoQr') },
                      { icon: UserRound, label: t('gpayPayAnyone'), onClick: () => setInfoBannerKey('') },
                      { icon: Landmark, label: t('gpayBankTransfer'), onClick: () => setInfoBannerKey('gpayPracticeInfoBank') },
                      { icon: Smartphone, label: t('gpayMobileRecharge'), onClick: () => setScreen('recharge') }
                    ].map((tile, idx) => {
                      const Icon = tile.icon;
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={tile.onClick}
                          style={{ background: 'none', border: 'none', color: '#f1f5f9', cursor: 'pointer', padding: '4px' }}
                        >
                          <div style={{
                            width: '54px',
                            height: '54px',
                            borderRadius: '14px',
                            backgroundColor: '#1a73e8',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            margin: '0 auto 6px'
                          }}>
                            <Icon size={24} color="#ffffff" />
                          </div>
                          <div style={{ fontSize: '0.78rem', fontWeight: 700, lineHeight: 1.2 }}>{tile.label}</div>
                        </button>
                      );
                    })}
                  </div>

                  {infoBannerKey && (
                    <div style={{ backgroundColor: '#1e3a8a', color: '#dbeafe', padding: '10px 12px', borderRadius: '12px', fontSize: '0.88rem', fontWeight: 600, marginBottom: '14px' }}>
                      {t(infoBannerKey)}
                    </div>
                  )}

                  {/* Send money row with circular avatars + More */}
                  <div style={{ fontSize: '1.1rem', fontWeight: 800, marginBottom: '12px', color: '#ffffff' }}>
                    {t('gpaySendMoneyRow')}
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px', marginBottom: '16px', textAlign: 'center' }}>
                    {filteredContacts.map((c, idx) => (
                      <button
                        key={c.id}
                        type="button"
                        data-upi-contact={c.id}
                        onClick={() => openContact(c)}
                        style={{ background: 'none', border: 'none', color: '#f8fafc', cursor: 'pointer', padding: '4px', borderRadius: '12px', ...(idx === 0 ? guidedHighlight : {}) }}
                      >
                        <div style={{
                          width: '52px',
                          height: '52px',
                          borderRadius: '50%',
                          backgroundColor: c.color,
                          color: '#ffffff',
                          fontSize: '1.3rem',
                          fontWeight: 900,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          margin: '0 auto 6px'
                        }}>
                          {c.initial}
                        </div>
                        <div style={{ fontSize: '0.78rem', fontWeight: 700, lineHeight: 1.2 }}>
                          {t(c.nameKey).split('(')[0].trim()}
                        </div>
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => setInfoBannerKey('gpayMoreInfoNote')}
                      style={{ background: 'none', border: 'none', color: '#cbd5e1', cursor: 'pointer', padding: '4px' }}
                    >
                      <div style={{
                        width: '52px',
                        height: '52px',
                        borderRadius: '50%',
                        backgroundColor: '#374151',
                        color: '#ffffff',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        margin: '0 auto 6px'
                      }}>
                        <ChevronDown size={24} />
                      </div>
                      <div style={{ fontSize: '0.78rem', fontWeight: 700 }}>{t('gpayMoreLabel')}</div>
                    </button>
                  </div>

                  {filteredContacts.length === 0 && (
                    <p style={{ textAlign: 'center', color: '#94a3b8', fontSize: '0.9rem', marginBottom: '12px' }}>
                      {t('upiNoMatchingContact')}
                    </p>
                  )}
                </>
              )}

              {gpayNavTab === 'money' && (
                <div style={{ backgroundColor: '#1f2937', borderRadius: '16px', padding: '20px', textAlign: 'center', marginBottom: '14px' }}>
                  <Wallet size={32} color="#60a5fa" style={{ margin: '0 auto 8px' }} />
                  <p style={{ fontSize: '0.95rem', color: '#e2e8f0', margin: 0 }}>{t('gpayMoneyTabInfo')}</p>
                </div>
              )}

              {gpayNavTab === 'you' && (
                <div style={{ backgroundColor: '#1f2937', borderRadius: '16px', padding: '20px', textAlign: 'center', marginBottom: '14px' }}>
                  <CircleUser size={32} color="#60a5fa" style={{ margin: '0 auto 8px' }} />
                  <p style={{ fontSize: '0.95rem', color: '#e2e8f0', margin: 0 }}>{t('gpayYouTabInfo')}</p>
                </div>
              )}

              {/* Bottom bar: Home, Money, You (inside mock frame) */}
              <div style={{ display: 'flex', justifyContent: 'space-around', borderTop: '1px solid #1f2937', paddingTop: '10px', marginTop: '8px' }}>
                {[
                  { id: 'home', icon: Home, label: t('gpayNavHome') },
                  { id: 'money', icon: IndianRupee, label: t('gpayNavMoney') },
                  { id: 'you', icon: CircleUser, label: t('gpayNavYou') }
                ].map(tab => {
                  const Icon = tab.icon;
                  const active = gpayNavTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setGpayNavTab(tab.id)}
                      style={{
                        background: active ? '#1e3a8a' : 'transparent',
                        color: active ? '#ffffff' : '#94a3b8',
                        border: 'none',
                        borderRadius: '999px',
                        padding: '6px 16px',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: '2px',
                        cursor: 'pointer',
                        fontSize: '0.78rem',
                        fontWeight: 700
                      }}
                    >
                      <Icon size={18} />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* 2b. GPay Amount Page */}
          {screen === 'amount' && (
            <div style={{ padding: '20px 16px', textAlign: 'center' }}>
              <div style={{ width: '56px', height: '56px', borderRadius: '50%', backgroundColor: selectedContact.color, margin: '0 auto 10px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', fontWeight: 900 }}>
                {selectedContact.initial}
              </div>
              <h4 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '4px' }}>
                {t('upiPayingToRecipient', { recipient: contactName })}
              </h4>
              <div style={{ fontSize: '0.85rem', color: '#94a3b8', marginBottom: '16px' }}>{selectedContact.upi}</div>

              <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '6px', marginBottom: '14px' }}>
                <IndianRupee size={32} color="#60a5fa" />
                <input
                  type="number"
                  min="1"
                  max="100000"
                  value={amount}
                  onChange={e => setAmount(e.target.value)}
                  aria-label={t('upiPracticeAmountLabel')}
                  style={{
                    fontSize: '2.4rem',
                    fontWeight: 900,
                    width: '160px',
                    textAlign: 'center',
                    background: 'transparent',
                    color: '#ffffff',
                    border: 'none',
                    borderBottom: '3px solid #3b82f6',
                    outline: 'none'
                  }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '16px' }}>
                {['50', '150', '500', '1000'].map(v => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => setAmount(v)}
                    style={{
                      backgroundColor: amount === v ? '#1a73e8' : '#1f2937',
                      color: '#ffffff',
                      border: '1px solid #374151',
                      borderRadius: '10px',
                      padding: '8px 14px',
                      fontWeight: 800,
                      cursor: 'pointer'
                    }}
                  >
                    ₹{v}
                  </button>
                ))}
              </div>

              <div style={{ textAlign: 'left', marginBottom: '18px' }}>
                <label style={{ display: 'block', fontSize: '0.85rem', color: '#cbd5e1', marginBottom: '4px', fontWeight: 700 }}>
                  {t('gpayAddNoteLabel')}
                </label>
                <input
                  type="text"
                  value={note}
                  onChange={e => setNote(e.target.value.slice(0, 60))}
                  placeholder={t('gpayAddNoteHint')}
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    borderRadius: '10px',
                    backgroundColor: '#1f2937',
                    border: '1px solid #374151',
                    color: '#ffffff',
                    fontSize: '0.92rem'
                  }}
                />
              </div>

              <div style={{ display: 'flex', gap: '10px' }}>
                <button onClick={() => setScreen('home')} className="btn btn-secondary" style={{ flex: 1, minHeight: '48px' }}>
                  <ArrowLeft size={18} />
                  <span>{t('back')}</span>
                </button>
                <button
                  onClick={() => Number(amount) > 0 && setScreen('review')}
                  disabled={!amount || Number(amount) <= 0}
                  className="btn btn-primary"
                  style={{ flex: 2, minHeight: '48px', backgroundColor: '#1a73e8', borderColor: '#1a73e8', ...guidedHighlight }}
                >
                  <span>{t('gpayContinueBtn')}</span>
                </button>
              </div>
            </div>
          )}

          {/* 2c. GPay Review Page */}
          {screen === 'review' && (
            <div style={{ padding: '24px 16px' }}>
              <div style={{ backgroundColor: '#1f2937', borderRadius: '18px', padding: '18px', marginBottom: '18px', border: '1px solid #374151' }}>
                <div style={{ fontSize: '1.05rem', fontWeight: 700, color: '#cbd5e1', marginBottom: '8px' }}>
                  {t('gpayReviewTitle', { recipient: contactName })}
                </div>
                <div style={{ fontSize: '2.5rem', fontWeight: 900, color: '#ffffff', marginBottom: '10px' }}>
                  ₹{amount}
                </div>
                <div style={{ fontSize: '0.9rem', color: '#93c5fd', fontWeight: 700 }}>
                  {t('gpaySentToPracticeId', { id: selectedContact.upi })}
                </div>
                {note.trim() && (
                  <div style={{ fontSize: '0.88rem', color: '#e2e8f0', marginTop: '8px', borderTop: '1px dashed #475569', paddingTop: '8px' }}>
                    {note}
                  </div>
                )}
              </div>

              <div style={{ display: 'flex', gap: '10px' }}>
                <button onClick={() => setScreen('amount')} className="btn btn-secondary" style={{ flex: 1, minHeight: '50px' }}>
                  <ArrowLeft size={18} />
                  <span>{t('back')}</span>
                </button>
                <button
                  onClick={() => setScreen('pin')}
                  className="btn btn-primary"
                  style={{ flex: 2, minHeight: '50px', fontSize: '1.1rem', backgroundColor: '#1a73e8', borderColor: '#1a73e8', ...guidedHighlight }}
                >
                  <span>{t('gpayPayBtn')}</span>
                </button>
              </div>
            </div>
          )}

          {/* 2d. GPay PIN Screen */}
          {screen === 'pin' && renderPinScreen(true)}

          {/* 2e. GPay Success Screen */}
          {screen === 'success' && (
            <div style={{ padding: '26px 18px', textAlign: 'center' }}>
              <CheckCircle2 size={62} color="#22c55e" style={{ margin: '0 auto 12px' }} />
              <h3 style={{ fontSize: '1.45rem', fontWeight: 900, color: '#4ade80', marginBottom: '8px' }}>
                {t('gpaySuccessTitle')}
              </h3>
              <div style={{ fontSize: '2.2rem', fontWeight: 900, marginBottom: '4px' }}>₹{amount}</div>
              <div style={{ fontSize: '1rem', color: '#cbd5e1', marginBottom: '6px' }}>{contactName}</div>
              <div style={{ fontSize: '0.95rem', color: '#86efac', fontWeight: 700, marginBottom: '18px' }}>
                {t('gpayNoMoneySent')}
              </div>

              <div style={{ backgroundColor: '#1f2937', borderRadius: '14px', padding: '12px', marginBottom: '18px', fontWeight: 800, color: '#fde047' }}>
                {guided ? `🎉 ${t('upiScorecardTitle')}` : `🎉 ${t('upiTestScoreTitle', { score: lastScore })}`}
              </div>

              <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', flexWrap: 'wrap' }}>
                <button onClick={resetCurrentApp} className="btn btn-secondary" style={{ minHeight: '48px', padding: '8px 16px', gap: '6px' }}>
                  <RotateCcw size={18} />
                  <span>{guided ? t('pracAgainBtn') : t('upiTryAgainBtn')}</span>
                </button>
                <button onClick={backToApps} className="btn btn-primary" style={{ minHeight: '48px', padding: '8px 18px', backgroundColor: '#1a73e8', borderColor: '#1a73e8' }}>
                  <span>{t('upiBackToAppsBtn')}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // ───────────────────────────────────────────────────────────────
  // 3. PHONEPE-STYLE LAYOUT (PhonePe & Paytm)
  // ───────────────────────────────────────────────────────────────
  return (
    <div style={{ maxWidth: '480px', margin: '0 auto', paddingBottom: '120px' }}>
      <ReadAloudPlayer contentToRead={narrationText} title={selectedApp.name} />

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px', flexWrap: 'wrap', gap: '8px' }}>
        <button onClick={backToApps} className="btn btn-secondary" style={{ minHeight: '44px', padding: '6px 14px', gap: '6px' }}>
          <ArrowLeft size={18} />
          <span>{t('upiBackToAppsBtn')}</span>
        </button>
        <span style={{ fontWeight: 800, fontSize: '0.88rem', color: guided ? 'var(--color-primary)' : '#92400e', backgroundColor: guided ? 'var(--color-primary-light)' : '#fef3c7', padding: '5px 12px', borderRadius: '10px', border: `2px solid ${guided ? 'var(--color-primary)' : '#f59e0b'}` }}>
          {guided ? `🎯 ${t('pracGuidedBadgeShort')}` : `📝 ${t('pracTestBadgeShort')}`}
        </span>
      </div>

      <GuidedHintBox />

      <div style={{ backgroundColor: '#ffffff', borderRadius: '24px', overflow: 'hidden', border: `3px solid ${accent}`, boxShadow: 'var(--shadow)' }}>
        {/* 3a. PhonePe-Style Home */}
        {screen === 'home' && (
          <div>
            <div style={{ backgroundColor: selectedApp.headerBg, color: selectedApp.headerText, padding: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                <span style={{ fontWeight: 900, fontSize: '1.2rem' }}>{selectedApp.name}</span>
                <span style={{ fontSize: '0.72rem', fontWeight: 900, backgroundColor: '#fbbf24', color: '#000', padding: '3px 9px', borderRadius: '999px' }}>
                  {t('pracBadgeWord')}
                </span>
              </div>
              <div style={{ fontSize: '1.1rem', fontWeight: 900, marginBottom: '6px' }}>
                {t('phonepeHeaderTitle')}
              </div>
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '12px' }}>
                {['Paytm', 'PhonePe', 'Google Pay'].map(tag => (
                  <span key={tag} style={{ fontSize: '0.76rem', fontWeight: 800, backgroundColor: '#ffffff', color: selectedApp.headerText, padding: '2px 8px', borderRadius: '8px', border: '1px solid #cbd5e1' }}>
                    {tag}
                  </span>
                ))}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', backgroundColor: '#ffffff', borderRadius: '999px', padding: '8px 14px', border: '2px solid #cbd5e1' }}>
                <Search size={18} color="#64748b" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  placeholder={t('phonepeSearchPlaceholder')}
                  aria-label={t('phonepeSearchPlaceholder')}
                  style={{ flex: 1, border: 'none', outline: 'none', fontSize: '0.98rem', color: '#0f172a', background: 'transparent' }}
                />
              </div>
            </div>

            <div style={{ padding: '16px' }}>
              <div style={{ fontSize: '0.85rem', fontWeight: 900, color: '#64748b', letterSpacing: '0.5px', marginBottom: '10px', textTransform: 'uppercase' }}>
                {t('phonepePaymentsChatTitle')}
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '16px' }}>
                {filteredContacts.map((c, idx) => (
                  <button
                    key={c.id}
                    type="button"
                    data-upi-contact={c.id}
                    onClick={() => openContact(c)}
                    style={{
                      width: '100%',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                      padding: '12px',
                      borderRadius: '14px',
                      border: '2px solid #e2e8f0',
                      backgroundColor: '#f8fafc',
                      cursor: 'pointer',
                      textAlign: 'left',
                      ...(idx === 0 ? guidedHighlight : {})
                    }}
                  >
                    <div style={{
                      width: '46px',
                      height: '46px',
                      borderRadius: '50%',
                      backgroundColor: c.color,
                      color: '#ffffff',
                      fontSize: '1.25rem',
                      fontWeight: 900,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0
                    }}>
                      {c.initial}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 800, color: '#0f172a', fontSize: '1rem' }}>{t(c.nameKey)}</div>
                      <div style={{ fontSize: '0.82rem', color: '#475569' }}>
                        ₹{c.lastAmount} • {t('phonepeSentSecurely')}
                      </div>
                    </div>
                    <ArrowRight size={18} color="#64748b" />
                  </button>
                ))}
                {filteredContacts.length === 0 && (
                  <p style={{ textAlign: 'center', color: '#64748b', fontSize: '0.9rem' }}>{t('upiNoMatchingContact')}</p>
                )}
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  data-phonepe-recharge="true"
                  onClick={() => setScreen('recharge')}
                  style={{
                    backgroundColor: selectedApp.headerBg,
                    color: selectedApp.headerText,
                    border: `2px solid ${accent}`,
                    borderRadius: '14px',
                    padding: '10px 14px',
                    fontSize: '0.94rem',
                    fontWeight: 800,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    cursor: 'pointer'
                  }}
                >
                  <Smartphone size={18} />
                  <span>{t('rechargeTitle')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => openContact(FAKE_CONTACTS[0])}
                  style={{
                    backgroundColor: accent,
                    color: '#ffffff',
                    border: 'none',
                    borderRadius: '14px',
                    padding: '12px 18px',
                    fontSize: '0.98rem',
                    fontWeight: 800,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    cursor: 'pointer'
                  }}
                >
                  <Plus size={18} />
                  <span>{t('phonepeNewPaymentBtn').replace(/^\+\s*/, '')}</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* 3b & 3e. PhonePe Chat Screen + Paid Card Success */}
        {(screen === 'chat' || screen === 'success') && (
          <div style={{ display: 'flex', flexDirection: 'column', minHeight: '420px', backgroundColor: '#f8fafc' }}>
            <div style={{ backgroundColor: accent, color: '#ffffff', padding: '14px 16px', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <button
                type="button"
                onClick={() => setScreen('home')}
                aria-label={t('back')}
                style={{ background: 'none', border: 'none', color: '#ffffff', cursor: 'pointer', display: 'flex', padding: '4px' }}
              >
                <ArrowLeft size={22} />
              </button>
              <div style={{ width: '38px', height: '38px', borderRadius: '50%', backgroundColor: selectedContact.color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900 }}>
                {selectedContact.initial}
              </div>
              <div>
                <div style={{ fontWeight: 800, fontSize: '1.05rem' }}>{contactName}</div>
                <div style={{ fontSize: '0.78rem', opacity: 0.9 }}>{t('phonepePracticeAccount')} • {selectedContact.upi}</div>
              </div>
            </div>

            <div style={{ flex: 1, padding: '14px', display: 'flex', flexDirection: 'column', gap: '10px', justifyContent: 'flex-end' }}>
              {chatItems.map(item => (
                item.type === 'payment' ? (
                  <button
                    key={item.id}
                    type="button"
                    data-payment-card={item.direction || 'paid'}
                    onClick={() => openReceipt(item)}
                    style={{
                      alignSelf: item.direction === 'received' ? 'flex-start' : 'flex-end',
                      width: '78%',
                      background: item.direction === 'received' ? '#334155' : selectedApp.cardGrad,
                      color: '#ffffff',
                      border: 'none',
                      borderRadius: '16px',
                      padding: '14px 16px',
                      boxShadow: '0 3px 10px rgba(0,0,0,0.12)',
                      textAlign: 'left',
                      cursor: 'pointer'
                    }}
                  >
                    <div style={{ fontSize: '1.65rem', fontWeight: 900 }}>₹{item.amount}</div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '6px', fontSize: '0.82rem', fontWeight: 800 }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <CheckCircle2 size={15} color="#4ade80" />
                        <span>{item.status}</span>
                      </span>
                      <span style={{ opacity: 0.9 }}>{item.time}</span>
                    </div>
                  </button>
                ) : (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setBubbleNote(t('upiBubbleTappedNote'))}
                    style={{
                      alignSelf: 'flex-end',
                      backgroundColor: '#e2e8f0',
                      color: '#0f172a',
                      padding: '8px 14px',
                      borderRadius: '14px',
                      fontWeight: 700,
                      fontSize: '0.95rem',
                      border: 'none',
                      cursor: 'pointer'
                    }}
                  >
                    {item.text}
                  </button>
                )
              ))}

              {bubbleNote && (
                <div style={{ alignSelf: 'center', fontSize: '0.8rem', fontWeight: 700, color: '#475569', backgroundColor: '#f1f5f9', padding: '4px 10px', borderRadius: '999px' }}>
                  {bubbleNote}
                </div>
              )}

              {screen === 'success' && (
                <div style={{ backgroundColor: '#f0fdf4', border: '2px solid #22c55e', borderRadius: '14px', padding: '12px', textAlign: 'center', marginTop: '6px' }}>
                  <div style={{ fontWeight: 900, color: '#15803d', fontSize: '1rem' }}>
                    {t('upiPracticeSuccessNote')}
                  </div>
                  <div style={{ fontWeight: 800, color: '#166534', fontSize: '0.92rem', marginTop: '4px' }}>
                    {guided ? `🎉 ${t('upiScorecardTitle')}` : `🎉 ${t('upiTestScoreTitle', { score: lastScore })}`}
                  </div>
                  <div style={{ display: 'flex', gap: '8px', justifyContent: 'center', marginTop: '10px', flexWrap: 'wrap' }}>
                    <button onClick={resetCurrentApp} className="btn btn-secondary" style={{ minHeight: '44px', padding: '6px 14px', gap: '6px' }}>
                      <RotateCcw size={16} />
                      <span>{guided ? t('pracAgainBtn') : t('upiTryAgainBtn')}</span>
                    </button>
                    <button onClick={backToApps} className="btn btn-primary" style={{ minHeight: '44px', padding: '6px 14px', backgroundColor: accent, borderColor: accent }}>
                      <span>{t('upiBackToAppsBtn')}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            {screen === 'chat' && (
              <div style={{ padding: '10px 12px', backgroundColor: '#ffffff', borderTop: '2px solid #e2e8f0' }}>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '10px' }}>
                  <button
                    type="button"
                    onClick={() => handlePhonepeChip('hi')}
                    style={{ border: '2px dashed #94a3b8', background: '#f8fafc', color: '#0f172a', borderRadius: '999px', padding: '6px 14px', fontWeight: 700, cursor: 'pointer' }}
                  >
                    {t('phonepeChipHi')}
                  </button>
                  <button
                    type="button"
                    onClick={() => handlePhonepeChip('send1')}
                    style={{ border: `2px dashed ${accent}`, background: '#f8fafc', color: accent, borderRadius: '999px', padding: '6px 14px', fontWeight: 800, cursor: 'pointer', ...guidedHighlight }}
                  >
                    {t('phonepeChipSend1')}
                  </button>
                  <button
                    type="button"
                    onClick={() => handlePhonepeChip('sendMoney')}
                    style={{ border: `2px solid ${accent}`, background: selectedApp.headerBg, color: selectedApp.headerText, borderRadius: '999px', padding: '6px 14px', fontWeight: 800, cursor: 'pointer' }}
                  >
                    {t('phonepeChipSendMoney')}
                  </button>
                </div>

                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                  <input
                    type="text"
                    value={chatInput}
                    onChange={e => setChatInput(e.target.value)}
                    placeholder={t('phonepeInputPlaceholder')}
                    aria-label={t('phonepeInputPlaceholder')}
                    style={{ flex: 1, padding: '10px 14px', borderRadius: '999px', border: '2px solid #cbd5e1', fontSize: '0.96rem', outline: 'none' }}
                  />
                  <button
                    type="button"
                    onClick={handlePhonepeChatSend}
                    aria-label={t('send')}
                    style={{ width: '44px', height: '44px', borderRadius: '50%', backgroundColor: accent, color: '#ffffff', border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
                  >
                    <Send size={18} />
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* 3c. PhonePe Enter Amount Screen */}
        {screen === 'amount' && (
          <div style={{ padding: '24px 18px', textAlign: 'center' }}>
            <div style={{ fontSize: '0.95rem', color: '#475569', fontWeight: 700, marginBottom: '4px' }}>
              {t('upiPayingToRecipient', { recipient: contactName })}
            </div>
            <div style={{ fontSize: '0.82rem', color: '#64748b', marginBottom: '16px' }}>{selectedContact.upi}</div>

            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '6px', marginBottom: '16px' }}>
              <IndianRupee size={32} color={accent} />
              <input
                type="number"
                min="1"
                max="100000"
                value={amount}
                onChange={e => setAmount(e.target.value)}
                aria-label={t('upiPracticeAmountLabel')}
                style={{ fontSize: '2.5rem', fontWeight: 900, width: '160px', textAlign: 'center', border: 'none', borderBottom: `3px solid ${accent}`, outline: 'none', color: '#0f172a' }}
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '20px' }}>
              {['50', '150', '500', '1000'].map(v => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setAmount(v)}
                  style={{
                    backgroundColor: amount === v ? accent : '#f1f5f9',
                    color: amount === v ? '#ffffff' : '#0f172a',
                    border: '2px solid #cbd5e1',
                    borderRadius: '10px',
                    padding: '8px 14px',
                    fontWeight: 800,
                    cursor: 'pointer'
                  }}
                >
                  ₹{v}
                </button>
              ))}
            </div>

            <div style={{ display: 'flex', gap: '10px' }}>
              <button onClick={() => setScreen('chat')} className="btn btn-secondary" style={{ flex: 1, minHeight: '50px' }}>
                <ArrowLeft size={18} />
                <span>{t('back')}</span>
              </button>
              <button
                onClick={() => Number(amount) > 0 && setScreen('pin')}
                disabled={!amount || Number(amount) <= 0}
                className="btn btn-primary"
                style={{ flex: 2, minHeight: '50px', fontSize: '1.1rem', backgroundColor: accent, borderColor: accent, ...guidedHighlight }}
              >
                <span>{t('gpayPayBtn')}</span>
              </button>
            </div>
          </div>
        )}

        {/* 3d. PhonePe PIN Screen */}
        {screen === 'pin' && renderPinScreen(false)}
      </div>
    </div>
  );
}
