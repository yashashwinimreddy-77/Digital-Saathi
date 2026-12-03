import React, { useState, useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext';
import ReadAloudPlayer from '../components/common/ReadAloudPlayer';
import {
  ShieldAlert,
  PhoneCall,
  Globe,
  AlertTriangle,
  HeartHandshake,
  Truck,
  Phone,
  Volume2,
  Wifi,
  Sun,
  BatteryCharging,
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  HelpCircle,
  Sparkles,
  UserCheck
} from 'lucide-react';

export default function EmergencyPage({ navigateTo }) {
  const { t, currentLanguage } = useLanguage();

  // Read trusted family member for one-tap calling
  const [trustedFamily, setTrustedFamily] = useState({ name: 'Priya (Daughter)', phone: '9876543210' });
  const [openProblemIndex, setOpenProblemIndex] = useState(0);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('digital_saathi_family');
      if (saved) {
        const list = JSON.parse(saved);
        if (list && list.length > 0) {
          setTrustedFamily(list[0]);
        }
      }
    } catch {
      // Safe fallback
    }
  }, []);

  const emergencyNarration = "Emergency Help Center. One-tap buttons are available above: call your trusted family member, call 112 for Police, call 1930 for Cyber Fraud, or request a community volunteer helper. Below is a guide for common phone problems including no sound, no internet, dark screen, low battery, and accidental taps.";

  const commonProblems = [
    {
      id: 'sound',
      icon: Volume2,
      color: '#0284c7',
      title: 'No Sound / Cannot Hear Calls',
      titleKn: 'ಫೋನ್‌ನಲ್ಲಿ ಧ್ವನಿ ಕೇಳಿಸುತ್ತಿಲ್ಲ (No Sound)',
      titleHi: 'फोन में आवाज़ नहीं आ रही है',
      titleTe: 'ఫోన్‌లో శబ్దం రావడం లేదు',
      fix: 'Press the Volume UP button on the right or left edge of your phone. Also pull down the top menu to check if Silent (Do Not Disturb) is turned on.',
      fixKn: 'ಫೋನ್ ಪಕ್ಕದಲ್ಲಿರುವ ವಾಲ್ಯೂಮ್ ಹೆಚ್ಚಿಸುವ ಬಟನ್ ಒತ್ತಿ. ಸ್ಕ್ರೀನ್ ಮೇಲಿಂದ ಕೆಳಕ್ಕೆ ಎಳೆದು ಸೈಲೆಂಟ್ ಮೋಡ್ ಆನ್ ಆಗಿದೆಯೇ ಎಂದು ನೋಡಿ ಆಫ್ ಮಾಡಿ.',
      fixHi: 'फोन की साइड में वॉल्यूम बढ़ाने वाला बटन दबाएं। स्क्रीन ऊपर से नीचे खींचकर देखें कि कहीं साइलेंट मोड चालू तो नहीं है।'
    },
    {
      id: 'internet',
      icon: Wifi,
      color: '#15803d',
      title: 'No Internet / Web Pages Not Opening',
      titleKn: 'ಇಂಟರ್ನೆಟ್ ಸಂಪರ್ಕವಿಲ್ಲ / ಪೇಜ್ ಓಪನ್ ಆಗುತ್ತಿಲ್ಲ',
      titleHi: 'इंटरनेट नहीं चल रहा या पेज नहीं खुल रहा',
      titleTe: 'ఇంటర్నెట్ పనిచేయడం లేదు',
      fix: 'Pull down the top menu. Make sure "Mobile Data" or "Wi-Fi" is turned ON (colored green/blue). If still stuck, turn Airplane Mode ✈️ ON for 5 seconds, then turn it OFF.',
      fixKn: 'ಸ್ಕ್ರೀನ್ ಮೇಲಿಂದ ಕೆಳಕ್ಕೆ ಎಳೆಯಿರಿ. ಮೊಬೈಲ್ ಡೇಟಾ ಅಥವಾ ವೈ-ಫೈ ಆನ್ ಆಗಿದೆಯೇ ಪರಿಶೀಲಿಸಿ. ಇನ್ನೂ ಬಾರದಿದ್ದರೆ ಏರ್‌ಪ್ಲೇನ್ ಮೋಡ್ ✈️ 5 ಸೆಕೆಂಡ್ ಆನ್ ಮಾಡಿ ನಂತರ ಆಫ್ ಮಾಡಿ.',
      fixHi: 'ऊपर से स्क्रीन खींचकर मोबाइल डेटा या वाई-फाई चालू करें। फिर भी न चले तो एयरप्लेन मोड ✈️ को 5 सेकंड चालू करके बंद करें।'
    },
    {
      id: 'screen',
      icon: Sun,
      color: '#d97706',
      title: 'Screen Too Dark to Read Clearly',
      titleKn: 'ಸ್ಕ್ರೀನ್ ತುಂಬಾ ಕತ್ತಲೆಯಾಗಿದೆ (Screen Too Dark)',
      titleHi: 'स्क्रीन बहुत धुंधली या अंधेरी दिख रही है',
      titleTe: 'స్క్రీన్ చాలా చీకటిగా ఉంది',
      fix: 'Swipe down from the top of your phone. Look for the Sun icon ☀️ slider. Drag it to the right with your finger to make the screen bright and clear.',
      fixKn: 'ಫೋನ್ ಸ್ಕ್ರೀನ್ ಮೇಲಿನಿಂದ ಕೆಳಕ್ಕೆ ಎಳೆಯಿರಿ. ಸೂರ್ಯನ ಚಿಹ್ನೆ ☀️ ಇರುವ ಬ್ರೈಟ್‌ನೆಸ್ ಗೆರೆಯನ್ನು ಬಲಕ್ಕೆ ಸರಿಸಿ ಬೆಳಕು ಹೆಚ್ಚಿಸಿ.',
      fixHi: 'फोन की स्क्रीन ऊपर से नीचे खींचें और सूरज ☀️ वाले निशान को दाईं तरफ खिसकाकर स्क्रीन की रोशनी बढ़ाएं।'
    },
    {
      id: 'battery',
      icon: BatteryCharging,
      color: '#dc2626',
      title: 'Battery Red / Forgot to Charge',
      titleKn: 'ಬ್ಯಾಟರಿ ಖಾಲಿಯಾಗಿದೆ / ಚಾರ್ಜ್ ಮಾಡಿಲ್ಲ',
      titleHi: 'बैटरी खत्म हो गई / चार्ज करना भूल गए',
      titleTe: 'బ్యాటరీ అయిపోయింది / ఛార్జ్ చేయలేదు',
      fix: 'Plug your phone charger into the wall socket. Check for the lightning bolt ⚡ on your battery icon. Let it charge quietly for 30 minutes before using.',
      fixKn: 'ಚಾರ್ಜರ್ ಅನ್ನು ಗೋಡೆಯ ಸಾಕೆಟ್‌ಗೆ ಮತ್ತು ಫೋನ್‌ಗೆ ಸಿಕ್ಕಿಸಿ. ಬ್ಯಾಟರಿ ಮೇಲೆ ಮಿಂಚಿನ ಚಿಹ್ನೆ ⚡ ಬರುತ್ತಿದೆಯೇ ನೋಡಿ. ೩೦ ನಿಮಿಷ ಚಾರ್ಜ್ ಆಗಲು ಬಿಡಿ.',
      fixHi: 'फोन को चार्जर में लगाएं और देखें कि बैटरी पर बिजली ⚡ का निशान आ रहा है या नहीं। 30 मिनट तक चार्ज होने दें।'
    },
    {
      id: 'tap',
      icon: ArrowLeft,
      color: '#7c3aed',
      title: 'Accidental Tap / Opened Wrong Screen',
      titleKn: 'ತಪ್ಪಾಗಿ ಬೇರೆ ಪೇಜ್ ತೆರೆದಿದೆ (Accidental Tap)',
      titleHi: 'गलती से दूसरा अनजान पेज खुल गया',
      titleTe: 'పొరపాటున వేరే పేజీ ఓపెన్ అయింది',
      fix: 'Do not panic! Simply tap the Back button ◀️ (bottom arrow) once, or tap the Home circle ⚪ at the bottom of your phone to return to your normal home screen.',
      fixKn: 'ಗಾಬರಿಯಾಗಬೇಡಿ! ಫೋನಿನ ಕೆಳಗಿರುವ ಹಿಂದಕ್ಕೆ (Back ◀️) ಬಟನ್ ಒಮ್ಮೆ ಒತ್ತಿ, ಅಥವಾ ಹೋಮ್ ಬಟನ್ ⚪ ಒತ್ತಿ ಮುಖಪುಟಕ್ಕೆ ಹಿಂತಿರುಗಿ.',
      fixHi: 'बिल्कुल न घबराएं! नीचे दिए गए बैक बटन ◀️ को एक बार दबाएं या होम बटन ⚪ दबाकर सामान्य स्क्रीन पर वापस आ जाएं।'
    }
  ];

  return (
    <div className="emergency-page">
      <ReadAloudPlayer contentToRead={emergencyNarration} title="Emergency & Problem Fixes" />

      {/* Main Heading */}
      <div style={{ marginBottom: '22px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <ShieldAlert size={40} color="var(--color-danger)" />
          <div>
            <h2 style={{ fontSize: '1.8rem', fontWeight: 900, color: 'var(--color-danger)', margin: 0 }}>
              {t('emergencyHelpTitle')}
            </h2>
            <p style={{ fontSize: '1.05rem', color: 'var(--color-text-muted)', marginTop: '4px' }}>
              {t('emergencyHelpNotice')}
            </p>
          </div>
        </div>
      </div>

      {/* ======================================================== */}
      {/* 4 BIG ONE-TAP EMERGENCY & ASSISTANCE BUTTONS */}
      {/* ======================================================== */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '16px', marginBottom: '28px' }}>
        {/* 1. CALL TRUSTED FAMILY MEMBER */}
        <div className="card" style={{
          padding: '20px',
          borderColor: '#e11d48',
          borderWidth: '3px',
          backgroundColor: '#fff1f2',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          gap: '12px'
        }}>
          <div>
            <span style={{ fontSize: '0.8rem', fontWeight: 900, color: '#e11d48', textTransform: 'uppercase' }}>
              ❤️ TRUSTED FAMILY
            </span>
            <h3 style={{ fontSize: '1.35rem', fontWeight: 900, color: '#9f1239', margin: '4px 0 2px' }}>
              Call {trustedFamily.name}
            </h3>
            <span style={{ fontSize: '0.9rem', color: '#881337' }}>
              {trustedFamily.phone}
            </span>
          </div>

          <a
            href={`tel:${trustedFamily.phone}`}
            className="btn btn-danger"
            style={{
              minHeight: '56px',
              backgroundColor: '#e11d48',
              borderColor: '#e11d48',
              fontSize: '1.15rem',
              fontWeight: 900,
              textDecoration: 'none',
              gap: '10px'
            }}
          >
            <Phone size={24} />
            <span>Call Family Now</span>
          </a>
        </div>

        {/* 2. CALL 1930 CYBER FRAUD */}
        <div className="card" style={{
          padding: '20px',
          borderColor: '#dc2626',
          borderWidth: '3px',
          backgroundColor: '#fef2f2',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          gap: '12px'
        }}>
          <div>
            <span style={{ fontSize: '0.8rem', fontWeight: 900, color: '#dc2626', textTransform: 'uppercase' }}>
              🛡️ CYBER FRAUD (GOLDEN HOUR)
            </span>
            <h3 style={{ fontSize: '1.35rem', fontWeight: 900, color: '#991b1b', margin: '4px 0 2px' }}>
              National Helpline 1930
            </h3>
            <span style={{ fontSize: '0.9rem', color: '#7f1d1d' }}>
              Freeze unauthorized bank debits immediately
            </span>
          </div>

          <a
            href="tel:1930"
            className="btn btn-danger"
            style={{ minHeight: '56px', fontSize: '1.15rem', fontWeight: 900, textDecoration: 'none', gap: '10px' }}
          >
            <PhoneCall size={24} />
            <span>Call 1930 (Free)</span>
          </a>
        </div>

        {/* 3. CALL 112 ALL-INDIA EMERGENCY */}
        <div className="card" style={{
          padding: '20px',
          borderColor: '#0284c7',
          borderWidth: '3px',
          backgroundColor: '#f0f9ff',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          gap: '12px'
        }}>
          <div>
            <span style={{ fontSize: '0.8rem', fontWeight: 900, color: '#0284c7', textTransform: 'uppercase' }}>
              🚨 POLICE & MEDICAL
            </span>
            <h3 style={{ fontSize: '1.35rem', fontWeight: 900, color: '#075985', margin: '4px 0 2px' }}>
              Emergency Dial 112
            </h3>
            <span style={{ fontSize: '0.9rem', color: '#0369a1' }}>
              All-India single emergency response
            </span>
          </div>

          <a
            href="tel:112"
            className="btn btn-primary"
            style={{ minHeight: '56px', fontSize: '1.15rem', fontWeight: 900, textDecoration: 'none', gap: '10px' }}
          >
            <AlertTriangle size={24} />
            <span>Dial 112 (Police)</span>
          </a>
        </div>

        {/* 4. REQUEST A VOLUNTEER HELPER */}
        <div className="card" style={{
          padding: '20px',
          borderColor: '#15803d',
          borderWidth: '3px',
          backgroundColor: '#f0fdf4',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          gap: '12px'
        }}>
          <div>
            <span style={{ fontSize: '0.8rem', fontWeight: 900, color: '#15803d', textTransform: 'uppercase' }}>
              🤝 COMMUNITY SUPPORT
            </span>
            <h3 style={{ fontSize: '1.35rem', fontWeight: 900, color: '#166534', margin: '4px 0 2px' }}>
              Request Volunteer Help
            </h3>
            <span style={{ fontSize: '0.9rem', color: '#14532d' }}>
              Get gentle one-on-one phone guidance
            </span>
          </div>

          <button
            onClick={() => navigateTo('community')}
            className="btn btn-primary"
            style={{
              minHeight: '56px',
              backgroundColor: '#15803d',
              borderColor: '#15803d',
              fontSize: '1.15rem',
              fontWeight: 900,
              gap: '10px'
            }}
          >
            <UserCheck size={24} />
            <span>Request a Volunteer</span>
          </button>
        </div>
      </div>

      {/* ======================================================== */}
      {/* SECTION: COMMON PHONE PROBLEMS & SIMPLE FIXES */}
      {/* ======================================================== */}
      <div className="card" style={{ padding: '28px' }}>
        <div style={{ marginBottom: '18px' }}>
          <h3 style={{ fontSize: '1.45rem', fontWeight: 900, color: '#0f172a', margin: 0 }}>
            {t('commonPhoneProblemsTitle')}
          </h3>
          <p style={{ fontSize: '1rem', color: 'var(--color-text-muted)', marginTop: '4px' }}>
            {t('tapToReadFix')}
          </p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {commonProblems.map((p, idx) => {
            const Icon = p.icon;
            const isOpen = openProblemIndex === idx;
            return (
              <div
                key={p.id}
                style={{
                  border: `2px solid ${isOpen ? p.color : 'var(--color-border)'}`,
                  borderRadius: '16px',
                  overflow: 'hidden',
                  backgroundColor: '#ffffff'
                }}
              >
                <button
                  onClick={() => setOpenProblemIndex(isOpen ? -1 : idx)}
                  style={{
                    width: '100%',
                    padding: '16px 20px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    textAlign: 'left'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                    <div style={{
                      width: '44px',
                      height: '44px',
                      borderRadius: '12px',
                      backgroundColor: `${p.color}15`,
                      color: p.color,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}>
                      <Icon size={24} />
                    </div>
                    <div>
                      <strong style={{ fontSize: '1.15rem', color: '#0f172a', display: 'block' }}>
                        {p.title}
                      </strong>
                      <span style={{ fontSize: '0.85rem', color: p.color, fontWeight: 700 }}>
                        {p.titleKn}
                      </span>
                    </div>
                  </div>

                  {isOpen ? <ChevronUp size={24} color="#64748b" /> : <ChevronDown size={24} color="#64748b" />}
                </button>

                {isOpen && (
                  <div style={{
                    padding: '0 20px 20px 20px',
                    backgroundColor: '#f8fafc',
                    borderTop: '1px solid #e2e8f0'
                  }}>
                    <div style={{
                      backgroundColor: '#ffffff',
                      border: `2px solid ${p.color}`,
                      borderRadius: '14px',
                      padding: '16px',
                      marginTop: '14px'
                    }}>
                      <strong style={{ display: 'block', fontSize: '1rem', color: p.color, marginBottom: '6px' }}>
                        💡 Simple Fix:
                      </strong>
                      <p style={{ fontSize: '1.05rem', lineHeight: 1.5, color: '#1e293b', margin: 0, fontWeight: 600 }}>
                        {p.fix}
                      </p>
                      <p style={{ fontSize: '0.95rem', lineHeight: 1.4, color: '#475569', margin: '8px 0 0' }}>
                        {p.fixKn}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
