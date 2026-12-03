import React, { useState, useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import ReadAloudPlayer from '../components/common/ReadAloudPlayer';
import {
  Users,
  Heart,
  UserCheck,
  UserPlus,
  Phone,
  MessageSquare,
  Share2,
  Lock,
  Unlock,
  CheckCircle2,
  Clock,
  Star,
  BookOpen,
  ArrowRight,
  ArrowLeft,
  AlertCircle,
  HelpCircle,
  Sparkles,
  ShieldCheck,
  Calendar,
  Send
} from 'lucide-react';

const DEFAULT_FAMILY_MEMBERS = [
  { id: 'fam-1', name: 'Priya (Daughter)', relation: 'Daughter', phone: '9876543210' },
  { id: 'fam-2', name: 'Ramesh (Son)', relation: 'Son', phone: '9845012345' }
];

const DEFAULT_RECOMMENDED_LESSONS = [
  {
    id: 'lesson-whatsapp-1',
    title: 'How to Send Photos on WhatsApp',
    titleKn: 'ವಾಟ್ಸಾಪ್‌ನಲ್ಲಿ ಫೋಟೋ ಕಳುಹಿಸುವುದು ಹೇಗೆ',
    titleHi: 'व्हाट्सएप पर फोटो कैसे भेजें',
    recommendedBy: 'Priya (Daughter)',
    category: 'WhatsApp',
    color: '#15803d'
  },
  {
    id: 'lesson-payments-1',
    title: 'UPI Safety: Never Share Your PIN',
    titleKn: 'ಯುಪಿಐ ಸುರಕ್ಷತೆ: ರಹಸ್ಯ ಪಿನ್ ರಕ್ಷಣೆ',
    titleHi: 'यूपीआई सुरक्षा: पिन कभी न बताएं',
    recommendedBy: 'Ramesh (Son)',
    category: 'Payments',
    color: '#7c3aed'
  }
];

const DEFAULT_VOLUNTEERS = [
  {
    id: 'vol-1',
    name: 'Ananya Sharma',
    languages: 'Kannada, English, Hindi',
    availableTimes: 'Weekdays 10:00 AM - 1:00 PM',
    rating: 4.9,
    reviewsCount: 14,
    verified: true
  },
  {
    id: 'vol-2',
    name: 'Karthik Rao',
    languages: 'Telugu, Kannada, English',
    availableTimes: 'Weekends 3:00 PM - 6:00 PM',
    rating: 5.0,
    reviewsCount: 9,
    verified: true
  },
  {
    id: 'vol-3',
    name: 'Sunil Kumar',
    languages: 'Hindi, Punjabi, English',
    availableTimes: 'Mon, Wed, Fri 4:00 PM - 6:00 PM',
    rating: 4.8,
    reviewsCount: 6,
    verified: false,
    pendingVerification: true
  }
];

const DEFAULT_REQUESTS = [
  {
    id: 'req-1',
    topic: 'Help with WhatsApp video call with grandkids',
    language: 'Kannada',
    time: 'Tomorrow 11:00 AM',
    status: 'Accepted', // 'Open' | 'Accepted' | 'Completed'
    volunteerName: 'Ananya Sharma',
    rated: false,
    rating: 0
  }
];

export default function CommunityPage({ navigateTo }) {
  const { t, currentLanguage } = useLanguage();
  const { completedLessons } = useAuth ? useAuth() : { completedLessons: [] };

  const [activeTab, setActiveTab] = useState('family'); // 'family' | 'volunteers'

  // Family Connect state
  const [familyMembers, setFamilyMembers] = useState(() => {
    try {
      const saved = localStorage.getItem('digital_saathi_family');
      return saved ? JSON.parse(saved) : DEFAULT_FAMILY_MEMBERS;
    } catch {
      return DEFAULT_FAMILY_MEMBERS;
    }
  });

  const [shareProgress, setShareProgress] = useState(() => {
    try {
      const val = localStorage.getItem('digital_saathi_share_progress');
      return val !== null ? val === 'true' : true;
    } catch {
      return true;
    }
  });

  // Modal for adding family member
  const [showAddFamily, setShowAddFamily] = useState(false);
  const [newFamName, setNewFamName] = useState('');
  const [newFamRelation, setNewFamRelation] = useState('Daughter');
  const [newFamPhone, setNewFamPhone] = useState('');

  // "Ask my family for help" modal
  const [showAskHelp, setShowAskHelp] = useState(false);
  const [helpTopic, setHelpTopic] = useState('WhatsApp');
  const [selectedFamilyForHelp, setSelectedFamilyForHelp] = useState(familyMembers[0] || null);

  // Volunteer Connect state
  const [volunteers, setVolunteers] = useState(() => {
    try {
      const saved = localStorage.getItem('digital_saathi_volunteers');
      return saved ? JSON.parse(saved) : DEFAULT_VOLUNTEERS;
    } catch {
      return DEFAULT_VOLUNTEERS;
    }
  });

  const [volunteerRequests, setVolunteerRequests] = useState(() => {
    try {
      const saved = localStorage.getItem('digital_saathi_volunteer_requests');
      return saved ? JSON.parse(saved) : DEFAULT_REQUESTS;
    } catch {
      return DEFAULT_REQUESTS;
    }
  });

  // Request help modal
  const [showRequestHelpModal, setShowRequestHelpModal] = useState(false);
  const [reqTopic, setReqTopic] = useState('WhatsApp video calling');
  const [reqLang, setReqLang] = useState('Kannada');
  const [reqTime, setReqTime] = useState('Today Evening (4 PM)');

  // Volunteer registration modal
  const [showVolRegModal, setShowVolRegModal] = useState(false);
  const [volRegName, setVolRegName] = useState('');
  const [volRegLangs, setVolRegLangs] = useState('');
  const [volRegTimes, setVolRegTimes] = useState('');
  const [volRegSubmitted, setVolRegSubmitted] = useState(false);

  // Rating modal
  const [ratingRequestId, setRatingRequestId] = useState(null);
  const [selectedRating, setSelectedRating] = useState(5);
  const [ratingComment, setRatingComment] = useState('');

  // Persist family & share toggle
  useEffect(() => {
    try {
      localStorage.setItem('digital_saathi_family', JSON.stringify(familyMembers));
      localStorage.setItem('digital_saathi_share_progress', shareProgress.toString());
    } catch (e) {
      // Safe ignore
    }
  }, [familyMembers, shareProgress]);

  // Persist volunteers & requests
  useEffect(() => {
    try {
      localStorage.setItem('digital_saathi_volunteers', JSON.stringify(volunteers));
      localStorage.setItem('digital_saathi_volunteer_requests', JSON.stringify(volunteerRequests));
    } catch (e) {
      // Safe ignore
    }
  }, [volunteers, volunteerRequests]);

  const handleAddFamilyMember = (e) => {
    e.preventDefault();
    if (!newFamName.trim()) return;
    const newMember = {
      id: `fam-${Date.now()}`,
      name: newFamName.trim(),
      relation: newFamRelation,
      phone: newFamPhone.trim() || '9876543210'
    };
    setFamilyMembers(prev => [...prev, newMember]);
    setNewFamName('');
    setNewFamPhone('');
    setShowAddFamily(false);
  };

  const handleDeleteFamily = (id) => {
    setFamilyMembers(prev => prev.filter(f => f.id !== id));
  };

  const handleCreateRequest = (e) => {
    e.preventDefault();
    const newReq = {
      id: `req-${Date.now()}`,
      topic: reqTopic,
      language: reqLang,
      time: reqTime,
      status: 'Open',
      volunteerName: null,
      rated: false,
      rating: 0
    };
    setVolunteerRequests(prev => [newReq, ...prev]);
    setShowRequestHelpModal(false);
  };

  const handleAcceptRequest = (requestId, volunteerName = 'Karthik Rao (Volunteer)') => {
    setVolunteerRequests(prev => prev.map(r => {
      if (r.id === requestId) {
        return { ...r, status: 'Accepted', volunteerName };
      }
      return r;
    }));
  };

  const handleCompleteRequest = (requestId) => {
    setVolunteerRequests(prev => prev.map(r => {
      if (r.id === requestId) {
        return { ...r, status: 'Completed' };
      }
      return r;
    }));
  };

  const handleSubmitRating = (requestId) => {
    setVolunteerRequests(prev => prev.map(r => {
      if (r.id === requestId) {
        return { ...r, rated: true, rating: selectedRating, review: ratingComment };
      }
      return r;
    }));
    setRatingRequestId(null);
    setRatingComment('');
  };

  const handleRegisterVolunteer = (e) => {
    e.preventDefault();
    if (!volRegName.trim()) return;
    const newVol = {
      id: `vol-${Date.now()}`,
      name: volRegName.trim(),
      languages: volRegLangs.trim() || 'English, Hindi',
      availableTimes: volRegTimes.trim() || 'Weekends',
      rating: 5.0,
      reviewsCount: 0,
      verified: false,
      pendingVerification: true
    };
    setVolunteers(prev => [...prev, newVol]);
    setVolRegSubmitted(true);
  };

  const pageNarration = activeTab === 'family'
    ? "Family Connect. Add your trusted family members, choose whether to share your learning progress, view lessons recommended by your family, and tap the button to ask your family for help via WhatsApp or SMS."
    : "Volunteer Connect. Request gentle one-on-one help from a verified community volunteer in your mother tongue, or register as a youth helper. All volunteers are reviewed by the administrator before they appear.";

  // Generate WhatsApp / SMS pre-filled message text
  const getHelpMessageText = () => {
    const memberName = selectedFamilyForHelp ? selectedFamilyForHelp.name : 'my family';
    return encodeURIComponent(
      `Namaste! 🙏 I am using Digital Saathi to practice using my smartphone. Could you please help me with ${helpTopic}? Thank you!`
    );
  };

  const getHelpPhoneNumber = () => {
    return selectedFamilyForHelp ? selectedFamilyForHelp.phone.replace(/\D/g, '') : '';
  };

  return (
    <div className="community-page">
      <ReadAloudPlayer contentToRead={pageNarration} title="Family and Volunteer Connect" />

      {/* Top Banner */}
      <div className="card" style={{ padding: '24px', marginBottom: '20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '0.95rem', fontWeight: 800, color: 'var(--color-primary)' }}>
                🤝 {t('tileCommunity')}
              </span>
              <span style={{
                fontSize: '0.8rem',
                backgroundColor: '#dcfce7',
                color: '#15803d',
                padding: '3px 10px',
                borderRadius: '12px',
                fontWeight: 800
              }}>
                {t('communityCareBadge')}
              </span>
            </div>
            <h2 style={{ fontSize: '1.7rem', fontWeight: 900, marginTop: '4px' }}>
              {t('communityTitle')}
            </h2>
            <p style={{ fontSize: '1.05rem', color: 'var(--color-text-muted)', marginTop: '4px' }}>
              {t('communitySubtitle')}
            </p>
          </div>

          {/* Tab Selector */}
          <div style={{ display: 'flex', gap: '10px' }}>
            <button
              onClick={() => setActiveTab('family')}
              className={`btn ${activeTab === 'family' ? 'btn-primary' : 'btn-secondary'}`}
              style={{ minHeight: '52px', fontSize: '1.05rem', gap: '8px' }}
            >
              <Heart size={20} />
              <span>{t('familyTab')}</span>
            </button>

            <button
              onClick={() => setActiveTab('volunteers')}
              className={`btn ${activeTab === 'volunteers' ? 'btn-primary' : 'btn-secondary'}`}
              style={{ minHeight: '52px', fontSize: '1.05rem', gap: '8px' }}
            >
              <UserCheck size={20} />
              <span>{t('volunteerTab')}</span>
            </button>
          </div>
        </div>
      </div>

      {/* ======================================================== */}
      {/* TAB 1: FAMILY CONNECT */}
      {/* ======================================================== */}
      {activeTab === 'family' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Section A: Share Progress Switch & Big "Ask Family for Help" Button */}
          <div className="card" style={{ padding: '24px' }}>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '16px',
              paddingBottom: '20px',
              borderBottom: '2px solid var(--color-border)'
            }}>
              <div>
                <h3 style={{ fontSize: '1.35rem', fontWeight: 900, display: 'flex', alignItems: 'center', gap: '8px' }}>
                  {shareProgress ? <Unlock size={24} color="#15803d" /> : <Lock size={24} color="#64748b" />}
                  <span>{t('shareProgressTitle')}</span>
                </h3>
                <p style={{ fontSize: '1rem', color: 'var(--color-text-muted)', marginTop: '4px' }}>
                  {shareProgress
                    ? t('shareProgressActiveDesc')
                    : t('shareProgressPrivateDesc')}
                </p>
              </div>

              {/* Accessible Toggle Switch */}
              <button
                onClick={() => setShareProgress(prev => !prev)}
                style={{
                  backgroundColor: shareProgress ? '#dcfce7' : '#f1f5f9',
                  border: `3px solid ${shareProgress ? '#16a34a' : '#cbd5e1'}`,
                  borderRadius: '24px',
                  padding: '10px 22px',
                  fontSize: '1.1rem',
                  fontWeight: 900,
                  color: shareProgress ? '#15803d' : '#64748b',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.06)'
                }}
                aria-label="Toggle share progress"
              >
                <span>{shareProgress ? t('sharingOn') : t('sharingOff')}</span>
              </button>
            </div>

            {/* BIG ACTION: Ask My Family for Help */}
            <div style={{
              marginTop: '20px',
              backgroundColor: '#f0f9ff',
              border: '2px dashed #0284c7',
              borderRadius: '20px',
              padding: '20px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '16px'
            }}>
              <div>
                <span style={{ fontSize: '0.9rem', fontWeight: 800, color: '#0284c7' }}>
                  {t('stuckQuestion')}
                </span>
                <h4 style={{ fontSize: '1.3rem', fontWeight: 900, color: '#0f172a', margin: '4px 0' }}>
                  {t('askFamilyHelpTitle')}
                </h4>
                <p style={{ fontSize: '0.95rem', color: '#475569', margin: 0 }}>
                  {t('askFamilyHelpDesc')}
                </p>
              </div>

              <button
                onClick={() => setShowAskHelp(true)}
                className="btn btn-primary"
                style={{ minHeight: '56px', fontSize: '1.15rem', fontWeight: 900, padding: '12px 24px', gap: '10px' }}
              >
                <MessageSquare size={22} />
                <span>{t('askFamilyBtn')}</span>
              </button>
            </div>
          </div>

          {/* Section B: Trusted Family Members List */}
          <div className="card" style={{ padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px', flexWrap: 'wrap', gap: '10px' }}>
              <div>
                <h3 style={{ fontSize: '1.3rem', fontWeight: 900, margin: 0 }}>
                  {t('trustedFamilyTitle')}
                </h3>
                <span style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)' }}>
                  {t('trustedFamilySubtitle')}
                </span>
              </div>

              <button
                onClick={() => setShowAddFamily(true)}
                className="btn btn-secondary"
                style={{ minHeight: '48px', padding: '8px 18px', gap: '8px', fontWeight: 800 }}
              >
                <UserPlus size={18} />
                <span>{t('addFamilyBtn')}</span>
              </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px' }}>
              {familyMembers.map(member => (
                <div
                  key={member.id}
                  style={{
                    backgroundColor: '#ffffff',
                    border: '2px solid var(--color-border)',
                    borderRadius: '18px',
                    padding: '18px 20px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    boxShadow: '0 2px 6px rgba(0,0,0,0.05)'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                    <div style={{
                      width: '52px',
                      height: '52px',
                      borderRadius: '50%',
                      backgroundColor: 'var(--color-primary-light)',
                      color: 'var(--color-primary)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '1.5rem'
                    }}>
                      {member.relation === 'Daughter' ? '👩' : member.relation === 'Son' ? '👨' : '❤️'}
                    </div>
                    <div>
                      <strong style={{ fontSize: '1.15rem', display: 'block', color: '#0f172a' }}>
                        {member.name}
                      </strong>
                      <span style={{ fontSize: '0.85rem', color: '#64748b' }}>
                        {member.relation} • {member.phone}
                      </span>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '8px' }}>
                    <a
                      href={`tel:${member.phone}`}
                      className="btn btn-secondary btn-icon-square"
                      style={{ color: '#15803d', borderColor: '#15803d' }}
                      title={`Call ${member.name}`}
                    >
                      <Phone size={18} />
                    </a>
                    <button
                      onClick={() => handleDeleteFamily(member.id)}
                      style={{
                        background: 'none',
                        border: 'none',
                        color: '#94a3b8',
                        cursor: 'pointer',
                        fontSize: '0.8rem',
                        padding: '4px 8px'
                      }}
                      title="Remove member"
                    >
                      ✕
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Section C: Family Recommended Lessons */}
          <div className="card" style={{ padding: '24px' }}>
            <h3 style={{ fontSize: '1.3rem', fontWeight: 900, marginBottom: '6px' }}>
              {t('recommendedLessonsTitle')}
            </h3>
            <p style={{ fontSize: '0.95rem', color: 'var(--color-text-muted)', marginBottom: '18px' }}>
              {t('recommendedLessonsSubtitle')}
            </p>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px' }}>
              {DEFAULT_RECOMMENDED_LESSONS.map(rec => (
                <div
                  key={rec.id}
                  style={{
                    border: '2px solid var(--color-border)',
                    borderRadius: '18px',
                    padding: '20px',
                    backgroundColor: 'var(--color-surface)',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: '12px'
                  }}
                >
                  <div>
                    <span style={{
                      fontSize: '0.8rem',
                      fontWeight: 800,
                      color: rec.color,
                      backgroundColor: '#f1f5f9',
                      padding: '3px 10px',
                      borderRadius: '10px'
                    }}>
                      💌 Recommended by {rec.recommendedBy}
                    </span>
                    <h4 style={{ fontSize: '1.2rem', fontWeight: 900, marginTop: '8px', marginBottom: '4px' }}>
                      {rec.title}
                    </h4>
                    <p style={{ fontSize: '0.9rem', color: rec.color, fontWeight: 700, margin: 0 }}>
                      {rec.titleKn}
                    </p>
                  </div>

                  <button
                    onClick={() => navigateTo('learn')}
                    className="btn btn-primary"
                    style={{
                      width: '100%',
                      minHeight: '46px',
                      fontSize: '1rem',
                      fontWeight: 800,
                      backgroundColor: rec.color,
                      borderColor: rec.color,
                      gap: '8px'
                    }}
                  >
                    <span>Start Lesson</span>
                    <ArrowRight size={18} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* TAB 2: VOLUNTEER CONNECT */}
      {/* ======================================================== */}
      {activeTab === 'volunteers' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Admin Verification Notice (Mandatory requirement) */}
          <div style={{
            backgroundColor: '#eff6ff',
            border: '2px solid #3b82f6',
            borderRadius: '18px',
            padding: '16px 20px',
            display: 'flex',
            alignItems: 'center',
            gap: '14px'
          }}>
            <ShieldCheck size={32} color="#2563eb" style={{ flexShrink: 0 }} />
            <div>
              <strong style={{ fontSize: '1.05rem', color: '#1e40af', display: 'block' }}>
                {t('verifiedVolunteersTitle')}
              </strong>
              <p style={{ fontSize: '0.95rem', color: '#1e3a8a', margin: '2px 0 0', lineHeight: 1.4 }}>
                {t('volunteersVerifiedNotice')}
              </p>
            </div>
          </div>

          {/* Action Row: Request a Volunteer & Register as Volunteer */}
          <div className="card" style={{ padding: '24px' }}>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '16px'
            }}>
              <div>
                <h3 style={{ fontSize: '1.35rem', fontWeight: 900, margin: 0 }}>
                  {t('volunteerRequestsTitle')}
                </h3>
                <p style={{ fontSize: '1rem', color: 'var(--color-text-muted)', marginTop: '4px' }}>
                  {t('communitySubtitle')}
                </p>
              </div>

              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                <button
                  onClick={() => setShowRequestHelpModal(true)}
                  className="btn btn-primary"
                  style={{ minHeight: '56px', fontSize: '1.1rem', fontWeight: 900, padding: '10px 22px', gap: '8px' }}
                >
                  <HandHeart size={22} />
                  <span>{t('requestVolunteerBtn')}</span>
                </button>

                <button
                  onClick={() => setShowVolRegModal(true)}
                  className="btn btn-secondary"
                  style={{ minHeight: '56px', fontSize: '1rem', fontWeight: 700, padding: '10px 18px' }}
                >
                  {t('registerAsVolunteerBtn')}
                </button>
              </div>
            </div>
          </div>

          {/* My Help Requests List */}
          <div className="card" style={{ padding: '24px' }}>
            <h3 style={{ fontSize: '1.3rem', fontWeight: 900, marginBottom: '16px' }}>
              {t('volunteerRequestsTitle')}
            </h3>

            {volunteerRequests.length === 0 ? (
              <p style={{ color: 'var(--color-text-muted)' }}>No requests yet. Tap "Request Volunteer Help" above anytime you need assistance.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                {volunteerRequests.map(req => (
                  <div
                    key={req.id}
                    style={{
                      border: '2px solid var(--color-border)',
                      borderRadius: '16px',
                      padding: '18px 20px',
                      backgroundColor: req.status === 'Completed' ? '#f8fafc' : '#ffffff',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: '12px'
                    }}
                  >
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
                        <span style={{
                          fontSize: '0.8rem',
                          fontWeight: 900,
                          padding: '4px 12px',
                          borderRadius: '12px',
                          backgroundColor: req.status === 'Open' ? '#fef3c7' : req.status === 'Accepted' ? '#e0f2fe' : '#dcfce7',
                          color: req.status === 'Open' ? '#92400e' : req.status === 'Accepted' ? '#0284c7' : '#15803d'
                        }}>
                          STATUS: {req.status.toUpperCase()}
                        </span>
                        <span style={{ fontSize: '0.85rem', color: '#64748b' }}>
                          Preferred: {req.language} • {req.time}
                        </span>
                      </div>

                      <strong style={{ fontSize: '1.15rem', color: '#0f172a', display: 'block' }}>
                        {req.topic}
                      </strong>

                      {req.volunteerName && (
                        <span style={{ fontSize: '0.9rem', color: '#15803d', fontWeight: 700, display: 'block', marginTop: '4px' }}>
                          🤝 Assigned Helper: {req.volunteerName}
                        </span>
                      )}

                      {req.rated && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginTop: '6px' }}>
                          <span style={{ fontSize: '0.85rem', color: '#d97706', fontWeight: 800 }}>Your Rating:</span>
                          {[1, 2, 3, 4, 5].map(s => (
                            <Star
                              key={s}
                              size={16}
                              color={s <= req.rating ? '#f59e0b' : '#cbd5e1'}
                              fill={s <= req.rating ? '#f59e0b' : 'none'}
                            />
                          ))}
                        </div>
                      )}
                    </div>

                    <div style={{ display: 'flex', gap: '10px' }}>
                      {req.status === 'Open' && (
                        <button
                          onClick={() => handleAcceptRequest(req.id)}
                          className="btn btn-secondary"
                          style={{ fontSize: '0.9rem', minHeight: '44px' }}
                        >
                          Simulate Accept
                        </button>
                      )}

                      {req.status === 'Accepted' && (
                        <button
                          onClick={() => handleCompleteRequest(req.id)}
                          className="btn btn-success"
                          style={{ fontSize: '0.9rem', minHeight: '44px' }}
                        >
                          Mark Completed ✓
                        </button>
                      )}

                      {req.status === 'Completed' && !req.rated && (
                        <button
                          onClick={() => {
                            setRatingRequestId(req.id);
                            setSelectedRating(5);
                          }}
                          className="btn btn-primary"
                          style={{ fontSize: '0.9rem', minHeight: '44px', gap: '6px' }}
                        >
                          <Star size={16} />
                          <span>Rate Volunteer</span>
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Available Verified Volunteers Directory */}
          <div className="card" style={{ padding: '24px' }}>
            <h3 style={{ fontSize: '1.3rem', fontWeight: 900, marginBottom: '14px' }}>
              Active Volunteers Directory
            </h3>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px' }}>
              {volunteers.map(vol => (
                <div
                  key={vol.id}
                  style={{
                    border: '2px solid var(--color-border)',
                    borderRadius: '18px',
                    padding: '20px',
                    backgroundColor: vol.verified ? '#ffffff' : '#f8fafc',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '10px'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div>
                      <strong style={{ fontSize: '1.2rem', color: '#0f172a' }}>{vol.name}</strong>
                      <span style={{ fontSize: '0.85rem', color: '#64748b', display: 'block', marginTop: '2px' }}>
                        Languages: {vol.languages}
                      </span>
                    </div>

                    {vol.verified ? (
                      <span style={{
                        fontSize: '0.75rem',
                        backgroundColor: '#dcfce7',
                        color: '#15803d',
                        padding: '4px 10px',
                        borderRadius: '12px',
                        fontWeight: 900
                      }}>
                        VERIFIED ✓
                      </span>
                    ) : (
                      <span style={{
                        fontSize: '0.75rem',
                        backgroundColor: '#fef3c7',
                        color: '#92400e',
                        padding: '4px 10px',
                        borderRadius: '12px',
                        fontWeight: 900
                      }}>
                        PENDING VERIFICATION ⏳
                      </span>
                    )}
                  </div>

                  <div style={{ fontSize: '0.9rem', color: '#334155' }}>
                    🕒 Available: <strong>{vol.availableTimes}</strong>
                  </div>

                  {vol.verified && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.9rem' }}>
                      <Star size={18} color="#f59e0b" fill="#f59e0b" />
                      <strong>{vol.rating}</strong>
                      <span style={{ color: '#64748b' }}>({vol.reviewsCount} sessions)</span>
                    </div>
                  )}

                  {!vol.verified && (
                    <p style={{ fontSize: '0.85rem', color: '#64748b', fontStyle: 'italic', margin: 0 }}>
                      Under administrative background review before matching with seniors.
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL 1: ADD TRUSTED FAMILY MEMBER */}
      {/* ======================================================== */}
      {showAddFamily && (
        <div style={{
          position: 'fixed',
          top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.6)',
          backdropFilter: 'blur(4px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '20px',
          zIndex: 999
        }}>
          <div className="card" style={{ maxWidth: '480px', width: '100%', padding: '28px', backgroundColor: '#ffffff' }}>
            <h3 style={{ fontSize: '1.4rem', fontWeight: 900, marginBottom: '6px' }}>
              Add Trusted Family Member
            </h3>
            <p style={{ fontSize: '0.95rem', color: 'var(--color-text-muted)', marginBottom: '18px' }}>
              Enter their name, relation, and phone number so you can connect anytime.
            </p>

            <form onSubmit={handleAddFamilyMember}>
              <div style={{ marginBottom: '14px' }}>
                <label style={{ display: 'block', fontSize: '0.95rem', fontWeight: 700, marginBottom: '6px' }}>
                  Name (ಹೆಸರು):
                </label>
                <input
                  type="text"
                  required
                  value={newFamName}
                  onChange={e => setNewFamName(e.target.value)}
                  placeholder="e.g. Priya or Ramesh"
                  className="input-field"
                  style={{ minHeight: '48px', fontSize: '1rem' }}
                />
              </div>

              <div style={{ marginBottom: '14px' }}>
                <label style={{ display: 'block', fontSize: '0.95rem', fontWeight: 700, marginBottom: '6px' }}>
                  Relation (ಸಂಬಂಧ):
                </label>
                <select
                  value={newFamRelation}
                  onChange={e => setNewFamRelation(e.target.value)}
                  className="input-field"
                  style={{ minHeight: '48px', fontSize: '1rem' }}
                >
                  <option value="Daughter">Daughter (ಮಗಳು / बेटी)</option>
                  <option value="Son">Son (ಮಗ / बेटा)</option>
                  <option value="Grandchild">Grandchild (ಮೊಮ್ಮಗಳು / ಮೊಮ್ಮಗ)</option>
                  <option value="Spouse">Spouse (ಪತ್ನಿ / ಪತಿ)</option>
                  <option value="Relative">Relative (ಆಪ್ತರು / रिश्तेदार)</option>
                </select>
              </div>

              <div style={{ marginBottom: '20px' }}>
                <label style={{ display: 'block', fontSize: '0.95rem', fontWeight: 700, marginBottom: '6px' }}>
                  10-Digit Mobile Number (ಮೊಬೈಲ್ ನಂಬರ್):
                </label>
                <input
                  type="tel"
                  required
                  value={newFamPhone}
                  onChange={e => setNewFamPhone(e.target.value)}
                  placeholder="e.g. 9876543210"
                  className="input-field"
                  style={{ minHeight: '48px', fontSize: '1rem' }}
                />
              </div>

              <div style={{ display: 'flex', gap: '10px' }}>
                <button
                  type="button"
                  onClick={() => setShowAddFamily(false)}
                  className="btn btn-secondary"
                  style={{ flex: 1, minHeight: '48px' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  style={{ flex: 1, minHeight: '48px', fontWeight: 900 }}
                >
                  Save Member
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL 2: ASK FAMILY FOR HELP (WHATSAPP & SMS SHARE LINKS) */}
      {/* ======================================================== */}
      {showAskHelp && (
        <div style={{
          position: 'fixed',
          top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.6)',
          backdropFilter: 'blur(4px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '20px',
          zIndex: 999
        }}>
          <div className="card" style={{ maxWidth: '520px', width: '100%', padding: '28px', backgroundColor: '#ffffff' }}>
            <h3 style={{ fontSize: '1.4rem', fontWeight: 900, marginBottom: '6px' }}>
              Ask My Family for Help
            </h3>
            <p style={{ fontSize: '0.95rem', color: 'var(--color-text-muted)', marginBottom: '18px' }}>
              Choose which family member to message and select what topic you need help with.
            </p>

            <div style={{ marginBottom: '14px' }}>
              <label style={{ display: 'block', fontSize: '0.95rem', fontWeight: 700, marginBottom: '6px' }}>
                Select Family Member:
              </label>
              <select
                value={selectedFamilyForHelp?.id || ''}
                onChange={e => {
                  const m = familyMembers.find(f => f.id === e.target.value);
                  setSelectedFamilyForHelp(m);
                }}
                className="input-field"
                style={{ minHeight: '48px', fontSize: '1rem' }}
              >
                {familyMembers.map(f => (
                  <option key={f.id} value={f.id}>
                    {f.name} ({f.relation}) — {f.phone}
                  </option>
                ))}
              </select>
            </div>

            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', fontSize: '0.95rem', fontWeight: 700, marginBottom: '6px' }}>
                What do you need help with?
              </label>
              <select
                value={helpTopic}
                onChange={e => setHelpTopic(e.target.value)}
                className="input-field"
                style={{ minHeight: '48px', fontSize: '1rem' }}
              >
                <option value="making a WhatsApp video call">Making a WhatsApp video call</option>
                <option value="booking a train ticket">Booking a train ticket on IRCTC</option>
                <option value="checking my bank balance safely">Checking my bank balance safely</option>
                <option value="checking a suspicious SMS message">Checking a suspicious SMS message</option>
                <option value="using Google Maps to find places">Using Google Maps to find places</option>
                <option value="my phone settings">My phone settings & volume</option>
              </select>
            </div>

            {/* Note on manual share link */}
            <div style={{
              backgroundColor: '#f8fafc',
              border: '1px solid #cbd5e1',
              borderRadius: '12px',
              padding: '12px',
              fontSize: '0.85rem',
              color: '#64748b',
              marginBottom: '20px'
            }}>
              ℹ️ <em>Opens your phone's messaging app with a polite message ready. You can review it before tapping send. No message is sent automatically.</em>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <a
                href={`https://wa.me/91${getHelpPhoneNumber()}?text=${getHelpMessageText()}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-success"
                style={{ minHeight: '52px', fontSize: '1.1rem', fontWeight: 900, textDecoration: 'none', gap: '8px' }}
              >
                <MessageSquare size={20} />
                <span>Open in WhatsApp</span>
              </a>

              <a
                href={`sms:${getHelpPhoneNumber()}?body=${getHelpMessageText()}`}
                className="btn btn-secondary"
                style={{ minHeight: '52px', fontSize: '1.05rem', fontWeight: 800, textDecoration: 'none', gap: '8px' }}
              >
                <Send size={18} />
                <span>Open in Regular SMS</span>
              </a>

              <button
                type="button"
                onClick={() => setShowAskHelp(false)}
                className="btn btn-secondary"
                style={{ minHeight: '46px', marginTop: '6px' }}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL 3: REQUEST VOLUNTEER HELP */}
      {/* ======================================================== */}
      {showRequestHelpModal && (
        <div style={{
          position: 'fixed',
          top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.6)',
          backdropFilter: 'blur(4px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '20px',
          zIndex: 999
        }}>
          <div className="card" style={{ maxWidth: '480px', width: '100%', padding: '28px', backgroundColor: '#ffffff' }}>
            <h3 style={{ fontSize: '1.4rem', fontWeight: 900, marginBottom: '6px' }}>
              Request a Volunteer Session
            </h3>
            <p style={{ fontSize: '0.95rem', color: 'var(--color-text-muted)', marginBottom: '16px' }}>
              A verified youth helper will contact you at your preferred time to guide you patiently.
            </p>

            <form onSubmit={handleCreateRequest}>
              <div style={{ marginBottom: '14px' }}>
                <label style={{ display: 'block', fontSize: '0.95rem', fontWeight: 700, marginBottom: '6px' }}>
                  What topic would you like help with?
                </label>
                <select
                  value={reqTopic}
                  onChange={e => setReqTopic(e.target.value)}
                  className="input-field"
                  style={{ minHeight: '48px', fontSize: '1rem' }}
                >
                  <option value="WhatsApp video call with grandkids">WhatsApp video calling</option>
                  <option value="Practice UPI payments safely">Practice UPI payments safely</option>
                  <option value="Booking IRCTC train tickets">Booking IRCTC train tickets</option>
                  <option value="Identifying fake SMS & scams">Identifying fake SMS & scams</option>
                  <option value="Adjusting phone font and sound">Adjusting phone font and sound</option>
                </select>
              </div>

              <div style={{ marginBottom: '14px' }}>
                <label style={{ display: 'block', fontSize: '0.95rem', fontWeight: 700, marginBottom: '6px' }}>
                  Preferred Language (ಆದ್ಯತೆಯ ಭಾಷೆ):
                </label>
                <select
                  value={reqLang}
                  onChange={e => setReqLang(e.target.value)}
                  className="input-field"
                  style={{ minHeight: '48px', fontSize: '1rem' }}
                >
                  <option value="Kannada">Kannada (ಕನ್ನಡ)</option>
                  <option value="Hindi">Hindi (हिन्दी)</option>
                  <option value="Telugu">Telugu (తెలుగు)</option>
                  <option value="Tamil">Tamil (தமிழ்)</option>
                  <option value="Malayalam">Malayalam (മലയാളം)</option>
                  <option value="English">English</option>
                </select>
              </div>

              <div style={{ marginBottom: '20px' }}>
                <label style={{ display: 'block', fontSize: '0.95rem', fontWeight: 700, marginBottom: '6px' }}>
                  Preferred Time (ಸಮಯ):
                </label>
                <select
                  value={reqTime}
                  onChange={e => setReqTime(e.target.value)}
                  className="input-field"
                  style={{ minHeight: '48px', fontSize: '1rem' }}
                >
                  <option value="Today Morning (10 AM)">Today Morning (10 AM)</option>
                  <option value="Today Evening (4 PM)">Today Evening (4 PM)</option>
                  <option value="Tomorrow Morning (11 AM)">Tomorrow Morning (11 AM)</option>
                  <option value="Weekend Afternoon (3 PM)">Weekend Afternoon (3 PM)</option>
                </select>
              </div>

              <div style={{ display: 'flex', gap: '10px' }}>
                <button
                  type="button"
                  onClick={() => setShowRequestHelpModal(false)}
                  className="btn btn-secondary"
                  style={{ flex: 1, minHeight: '48px' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  style={{ flex: 1, minHeight: '48px', fontWeight: 900 }}
                >
                  Submit Request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL 4: VOLUNTEER REGISTRATION (WITH MANDATORY VERIFICATION NOTE) */}
      {/* ======================================================== */}
      {showVolRegModal && (
        <div style={{
          position: 'fixed',
          top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.6)',
          backdropFilter: 'blur(4px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '20px',
          zIndex: 999
        }}>
          <div className="card" style={{ maxWidth: '480px', width: '100%', padding: '28px', backgroundColor: '#ffffff' }}>
            <h3 style={{ fontSize: '1.4rem', fontWeight: 900, marginBottom: '6px' }}>
              Register as a Community Helper
            </h3>

            {/* MANDATORY EXPLICIT NOTE */}
            <div style={{
              backgroundColor: '#fef3c7',
              border: '2px solid #f59e0b',
              borderRadius: '12px',
              padding: '12px 14px',
              marginBottom: '16px',
              fontSize: '0.9rem',
              color: '#92400e',
              lineHeight: 1.4
            }}>
              ⚠️ <strong>Important Note:</strong> Volunteers are verified by the admin before they appear to elderly learners.
            </div>

            {volRegSubmitted ? (
              <div style={{ textAlign: 'center', padding: '16px 0' }}>
                <CheckCircle2 size={48} color="#15803d" style={{ margin: '0 auto 10px' }} />
                <h4 style={{ fontSize: '1.25rem', fontWeight: 900, color: '#15803d' }}>
                  Application Received!
                </h4>
                <p style={{ fontSize: '0.95rem', color: '#475569', marginTop: '6px' }}>
                  Your status is currently <strong>Pending Admin Verification ⏳</strong>. Once approved, you will be able to assist elders in your area.
                </p>
                <button
                  onClick={() => {
                    setShowVolRegModal(false);
                    setVolRegSubmitted(false);
                  }}
                  className="btn btn-primary"
                  style={{ marginTop: '14px', minHeight: '46px', width: '100%' }}
                >
                  Close
                </button>
              </div>
            ) : (
              <form onSubmit={handleRegisterVolunteer}>
                <div style={{ marginBottom: '14px' }}>
                  <label style={{ display: 'block', fontSize: '0.95rem', fontWeight: 700, marginBottom: '6px' }}>
                    Full Name:
                  </label>
                  <input
                    type="text"
                    required
                    value={volRegName}
                    onChange={e => setVolRegName(e.target.value)}
                    placeholder="e.g. Ramesh K or Sneha"
                    className="input-field"
                    style={{ minHeight: '48px', fontSize: '1rem' }}
                  />
                </div>

                <div style={{ marginBottom: '14px' }}>
                  <label style={{ display: 'block', fontSize: '0.95rem', fontWeight: 700, marginBottom: '6px' }}>
                    Languages Spoken:
                  </label>
                  <input
                    type="text"
                    required
                    value={volRegLangs}
                    onChange={e => setVolRegLangs(e.target.value)}
                    placeholder="e.g. Kannada, English, Hindi"
                    className="input-field"
                    style={{ minHeight: '48px', fontSize: '1rem' }}
                  />
                </div>

                <div style={{ marginBottom: '20px' }}>
                  <label style={{ display: 'block', fontSize: '0.95rem', fontWeight: 700, marginBottom: '6px' }}>
                    Available Times:
                  </label>
                  <input
                    type="text"
                    required
                    value={volRegTimes}
                    onChange={e => setVolRegTimes(e.target.value)}
                    placeholder="e.g. Weekends 10 AM - 1 PM"
                    className="input-field"
                    style={{ minHeight: '48px', fontSize: '1rem' }}
                  />
                </div>

                <div style={{ display: 'flex', gap: '10px' }}>
                  <button
                    type="button"
                    onClick={() => setShowVolRegModal(false)}
                    className="btn btn-secondary"
                    style={{ flex: 1, minHeight: '48px' }}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn btn-primary"
                    style={{ flex: 1, minHeight: '48px', fontWeight: 900 }}
                  >
                    Register
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL 5: RATE VOLUNTEER */}
      {/* ======================================================== */}
      {ratingRequestId && (
        <div style={{
          position: 'fixed',
          top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.6)',
          backdropFilter: 'blur(4px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '20px',
          zIndex: 999
        }}>
          <div className="card" style={{ maxWidth: '440px', width: '100%', padding: '28px', backgroundColor: '#ffffff', textAlign: 'center' }}>
            <h3 style={{ fontSize: '1.35rem', fontWeight: 900, marginBottom: '6px' }}>
              How was your helper session?
            </h3>
            <p style={{ fontSize: '0.95rem', color: 'var(--color-text-muted)', marginBottom: '16px' }}>
              Tap the stars to rate your volunteer:
            </p>

            <div style={{ display: 'flex', justifyContent: 'center', gap: '10px', marginBottom: '18px' }}>
              {[1, 2, 3, 4, 5].map(star => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setSelectedRating(star)}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '4px' }}
                >
                  <Star
                    size={36}
                    color="#f59e0b"
                    fill={star <= selectedRating ? '#f59e0b' : 'none'}
                  />
                </button>
              ))}
            </div>

            <textarea
              rows={3}
              value={ratingComment}
              onChange={e => setRatingComment(e.target.value)}
              placeholder="Leave a short thank you note (e.g. Very patient and kind!)..."
              className="input-field"
              style={{ width: '100%', marginBottom: '18px', fontSize: '0.95rem' }}
            />

            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                onClick={() => setRatingRequestId(null)}
                className="btn btn-secondary"
                style={{ flex: 1, minHeight: '48px' }}
              >
                Cancel
              </button>
              <button
                onClick={() => handleSubmitRating(ratingRequestId)}
                className="btn btn-primary"
                style={{ flex: 1, minHeight: '48px', fontWeight: 900 }}
              >
                Submit Rating
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Icon helper
function HandHeart(props) {
  return <Heart {...props} />;
}
