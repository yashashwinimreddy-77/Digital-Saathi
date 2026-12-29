import React, { useState, useRef, useEffect } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import ReadAloudPlayer from '../common/ReadAloudPlayer';
import {
  Send,
  CheckCheck,
  ArrowLeft,
  Lightbulb,
  Paperclip,
  Mic,
  Square,
  Play,
  Pause,
  RotateCcw
} from 'lucide-react';

const SAMPLE_PHOTOS = [
  { id: 'temple', titleKey: 'waPhotoTempleTitle', emoji: '🛕', captionKey: 'waPhotoTempleCaption' },
  { id: 'family', titleKey: 'waPhotoFamilyTitle', emoji: '👨‍👩‍👧‍👦', captionKey: 'waPhotoFamilyCaption' },
  { id: 'flowers', titleKey: 'waPhotoFlowersTitle', emoji: '💐', captionKey: 'waPhotoFlowersCaption' }
];

export default function MockWhatsApp({ guided = true, onComplete, onBack }) {
  const { t } = useLanguage();

  const [tasksCompleted, setTasksCompleted] = useState({
    sentMessage: false,
    sentVoiceNote: false,
    sentPhoto: false
  });

  const [messages, setMessages] = useState([
    {
      id: 1,
      from: 'bot',
      textKey: 'waInitBotMsg',
      nameKey: 'emergDefaultFamilyName',
      avatar: '👩',
      time: '10:15'
    }
  ]);

  const [inputText, setInputText] = useState('');
  const [isRecordingVoice, setIsRecordingVoice] = useState(false);
  const [voiceSeconds, setVoiceSeconds] = useState(0);
  const [showPhotoPicker, setShowPhotoPicker] = useState(false);
  const [playingVoiceId, setPlayingVoiceId] = useState(null);
  const [allDone, setAllDone] = useState(false);

  const chatEndRef = useRef(null);
  const recordTimerRef = useRef(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isRecordingVoice]);

  useEffect(() => {
    if (isRecordingVoice) {
      setVoiceSeconds(0);
      recordTimerRef.current = setInterval(() => {
        setVoiceSeconds(s => s + 1);
      }, 1000);
    } else if (recordTimerRef.current) {
      clearInterval(recordTimerRef.current);
    }
    return () => {
      if (recordTimerRef.current) clearInterval(recordTimerRef.current);
    };
  }, [isRecordingVoice]);

  useEffect(() => {
    if (tasksCompleted.sentMessage && tasksCompleted.sentVoiceNote && tasksCompleted.sentPhoto) {
      setAllDone(true);
    }
  }, [tasksCompleted]);

  const getCurrentTime = () => {
    return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const handleSendMessage = (textToSend = null) => {
    const text = (textToSend || inputText).trim();
    if (!text) return;

    const newMsg = {
      id: Date.now(),
      from: 'user',
      text,
      time: getCurrentTime(),
      type: 'text'
    };

    setMessages(prev => [...prev, newMsg]);
    setInputText('');
    setTasksCompleted(prev => ({ ...prev, sentMessage: true }));

    setTimeout(() => {
      setMessages(prev => [
        ...prev,
        {
          id: Date.now() + 1,
          from: 'bot',
          nameKey: 'emergDefaultFamilyName',
          avatar: '👩',
          textKey: 'waReplyAfterText',
          time: getCurrentTime()
        }
      ]);
    }, 1200);
  };

  const handleToggleVoiceRecording = () => {
    if (!isRecordingVoice) {
      setIsRecordingVoice(true);
    } else {
      setIsRecordingVoice(false);
      const duration = voiceSeconds || 3;
      const newMsg = {
        id: Date.now(),
        from: 'user',
        time: getCurrentTime(),
        type: 'voice',
        durationSec: duration
      };

      setMessages(prev => [...prev, newMsg]);
      setTasksCompleted(prev => ({ ...prev, sentVoiceNote: true }));

      setTimeout(() => {
        setMessages(prev => [
          ...prev,
          {
            id: Date.now() + 1,
            from: 'bot',
            nameKey: 'emergDefaultFamilyName',
            avatar: '👩',
            textKey: 'waReplyAfterVoice',
            time: getCurrentTime()
          }
        ]);
      }, 1200);
    }
  };

  const handleSelectPhoto = (photo) => {
    setShowPhotoPicker(false);
    const newMsg = {
      id: Date.now(),
      from: 'user',
      time: getCurrentTime(),
      type: 'photo',
      photo
    };

    setMessages(prev => [...prev, newMsg]);
    setTasksCompleted(prev => ({ ...prev, sentPhoto: true }));

    setTimeout(() => {
      setMessages(prev => [
        ...prev,
        {
          id: Date.now() + 1,
          from: 'bot',
          nameKey: 'emergDefaultFamilyName',
          avatar: '👩',
          textKey: 'waReplyAfterPhoto',
          textVars: { title: t(photo.titleKey) },
          time: getCurrentTime()
        }
      ]);
    }, 1200);
  };

  const handlePlayVoice = (id) => {
    if (playingVoiceId === id) {
      setPlayingVoiceId(null);
    } else {
      setPlayingVoiceId(id);
      setTimeout(() => {
        setPlayingVoiceId(null);
      }, 3500);
    }
  };

  const handleReset = () => {
    setMessages([
      {
        id: 1,
        from: 'bot',
        textKey: 'waInitBotMsg',
        nameKey: 'emergDefaultFamilyName',
        avatar: '👩',
        time: '10:15'
      }
    ]);
    setTasksCompleted({ sentMessage: false, sentVoiceNote: false, sentPhoto: false });
    setAllDone(false);
    setInputText('');
    setIsRecordingVoice(false);
  };

  const completedCount = Object.values(tasksCompleted).filter(Boolean).length;
  const scorePercent = Math.round((completedCount / 3) * 100);
  const narrationText = guided ? t('waNarrationGuided') : t('waNarrationTest');

  return (
    <div style={{ maxWidth: '540px', margin: '0 auto' }}>
      <ReadAloudPlayer contentToRead={narrationText} title={t('pracSimWaTitle')} />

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

      {/* WhatsApp Frame */}
      <div style={{
        border: '3px solid #075e54',
        borderRadius: '24px',
        overflow: 'hidden',
        boxShadow: 'var(--shadow)',
        backgroundColor: '#ffffff'
      }}>
        {/* Authentic WhatsApp Green Header */}
        <div style={{
          backgroundColor: '#075e54',
          color: '#ffffff',
          padding: '14px 18px',
          display: 'flex',
          alignItems: 'center',
          gap: '12px'
        }}>
          <span style={{ fontSize: '1.8rem', lineHeight: 1 }}>👩</span>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 800, fontSize: '1.15rem' }}>{t('emergDefaultFamilyName')}</div>
            <div style={{ fontSize: '0.8rem', opacity: 0.9 }}>🟢 {t('waOnlineSub')}</div>
          </div>
          <span style={{
            fontSize: '0.75rem',
            backgroundColor: '#128c7e',
            color: '#fff',
            padding: '4px 10px',
            borderRadius: '12px',
            fontWeight: 800
          }}>
            {t('waSafeChatBadge')}
          </span>
        </div>

        {/* Task Progress Tracker Bar */}
        <div style={{
          backgroundColor: '#f1f5f9',
          borderBottom: '2px solid #e2e8f0',
          padding: '10px 16px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '8px'
        }}>
          <span style={{ fontSize: '0.85rem', fontWeight: 800, color: '#334155' }}>
            {t('waGoalBanner', { done: completedCount })}
          </span>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <span style={{
              fontSize: '0.75rem',
              fontWeight: 700,
              padding: '3px 8px',
              borderRadius: '8px',
              backgroundColor: tasksCompleted.sentMessage ? '#dcfce7' : '#e2e8f0',
              color: tasksCompleted.sentMessage ? '#15803d' : '#64748b'
            }}>
              {t('waTask1Label')} {tasksCompleted.sentMessage ? '✓' : ''}
            </span>
            <span style={{
              fontSize: '0.75rem',
              fontWeight: 700,
              padding: '3px 8px',
              borderRadius: '8px',
              backgroundColor: tasksCompleted.sentVoiceNote ? '#dcfce7' : '#e2e8f0',
              color: tasksCompleted.sentVoiceNote ? '#15803d' : '#64748b'
            }}>
              {t('waTask2Label')} {tasksCompleted.sentVoiceNote ? '✓' : ''}
            </span>
            <span style={{
              fontSize: '0.75rem',
              fontWeight: 700,
              padding: '3px 8px',
              borderRadius: '8px',
              backgroundColor: tasksCompleted.sentPhoto ? '#dcfce7' : '#e2e8f0',
              color: tasksCompleted.sentPhoto ? '#15803d' : '#64748b'
            }}>
              {t('waTask3Label')} {tasksCompleted.sentPhoto ? '✓' : ''}
            </span>
          </div>
        </div>

        {/* Guided Step Highlight Banner */}
        {guided && !allDone && (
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
              {!tasksCompleted.sentMessage && `👉 ${t('waGuidedStep1')}`}
              {tasksCompleted.sentMessage && !tasksCompleted.sentVoiceNote && `👉 ${t('waGuidedStep2')}`}
              {tasksCompleted.sentMessage && tasksCompleted.sentVoiceNote && !tasksCompleted.sentPhoto && `👉 ${t('waGuidedStep3')}`}
            </span>
          </div>
        )}

        {/* Chat Message Scroll Area */}
        <div style={{
          backgroundColor: '#ece5dd',
          backgroundImage: 'radial-gradient(#d4cbbe 1px, transparent 1px)',
          backgroundSize: '16px 16px',
          minHeight: '340px',
          maxHeight: '420px',
          overflowY: 'auto',
          padding: '16px 12px',
          display: 'flex',
          flexDirection: 'column',
          gap: '10px'
        }}>
          {messages.map(msg => (
            <div
              key={msg.id}
              style={{
                alignSelf: msg.from === 'user' ? 'flex-end' : 'flex-start',
                maxWidth: '85%'
              }}
            >
              <div style={{
                backgroundColor: msg.from === 'user' ? '#dcf8c6' : '#ffffff',
                padding: '12px 14px',
                borderRadius: msg.from === 'user' ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
                fontSize: '1.05rem',
                lineHeight: 1.45,
                boxShadow: '0 1px 3px rgba(0,0,0,0.15)',
                color: '#0f172a'
              }}>
                {msg.from === 'bot' && (
                  <div style={{ fontSize: '0.8rem', fontWeight: 800, color: '#075e54', marginBottom: '4px' }}>
                    {msg.avatar} {msg.nameKey ? t(msg.nameKey) : msg.name}
                  </div>
                )}

                {(!msg.type || msg.type === 'text') && (
                  <div style={{ whiteSpace: 'pre-line' }}>
                    {msg.textKey ? t(msg.textKey, msg.textVars) : msg.text}
                  </div>
                )}

                {msg.type === 'voice' && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: '180px' }}>
                    <button
                      onClick={() => handlePlayVoice(msg.id)}
                      style={{
                        width: '42px',
                        height: '42px',
                        borderRadius: '50%',
                        backgroundColor: '#075e54',
                        color: '#fff',
                        border: 'none',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer'
                      }}
                      aria-label={t('waPlayVoiceAria')}
                    >
                      {playingVoiceId === msg.id ? <Pause size={20} /> : <Play size={20} />}
                    </button>
                    <div style={{ flex: 1 }}>
                      <div style={{
                        height: '6px',
                        backgroundColor: '#cbd5e1',
                        borderRadius: '3px',
                        overflow: 'hidden'
                      }}>
                        <div style={{
                          width: playingVoiceId === msg.id ? '100%' : '35%',
                          height: '100%',
                          backgroundColor: '#075e54',
                          transition: playingVoiceId === msg.id ? 'width 3.5s linear' : 'none'
                        }} />
                      </div>
                      <span style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '4px', display: 'block' }}>
                        🎙️ {t('waVoiceMsgLabel', { sec: msg.durationSec })} {playingVoiceId === msg.id ? `• ${t('waPlayingWord')}` : ''}
                      </span>
                    </div>
                  </div>
                )}

                {msg.type === 'photo' && (
                  <div>
                    <div style={{
                      backgroundColor: '#e2e8f0',
                      borderRadius: '12px',
                      padding: '24px 16px',
                      textAlign: 'center',
                      fontSize: '2.5rem',
                      marginBottom: '6px'
                    }}>
                      {msg.photo.emoji}
                    </div>
                    <div style={{ fontWeight: 800, fontSize: '0.95rem' }}>{t(msg.photo.titleKey)}</div>
                    <div style={{ fontSize: '0.85rem', color: '#475569' }}>{t(msg.photo.captionKey)}</div>
                  </div>
                )}

                <div style={{
                  fontSize: '0.7rem',
                  color: '#64748b',
                  textAlign: 'right',
                  marginTop: '4px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'flex-end',
                  gap: '4px'
                }}>
                  <span>{msg.time}</span>
                  {msg.from === 'user' && <CheckCheck size={14} color="#0284c7" />}
                </div>
              </div>
            </div>
          ))}

          {isRecordingVoice && (
            <div style={{
              alignSelf: 'center',
              backgroundColor: '#fee2e2',
              border: '2px solid #ef4444',
              borderRadius: '16px',
              padding: '10px 18px',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              animation: 'pulse 1s infinite'
            }}>
              <span style={{ width: '12px', height: '12px', borderRadius: '50%', backgroundColor: '#ef4444' }} />
              <span style={{ fontWeight: 800, color: '#b91c1c', fontSize: '0.95rem' }}>
                {t('waRecordingVoiceLabel', { sec: voiceSeconds < 10 ? `0${voiceSeconds}` : voiceSeconds })}
              </span>
            </div>
          )}

          <div ref={chatEndRef} />
        </div>

        {/* Quick Suggestion Chips */}
        {!tasksCompleted.sentMessage && (
          <div style={{
            backgroundColor: '#ffffff',
            padding: '8px 12px',
            borderTop: '1px solid #e2e8f0',
            display: 'flex',
            gap: '8px',
            overflowX: 'auto'
          }}>
            <span style={{ fontSize: '0.8rem', color: '#64748b', alignSelf: 'center', fontWeight: 700, flexShrink: 0 }}>
              {t('waQuickReplyLabel')}
            </span>
            <button
              onClick={() => handleSendMessage(t('waQuickReply1'))}
              style={{
                backgroundColor: '#f1f5f9',
                border: '1px solid #cbd5e1',
                borderRadius: '14px',
                padding: '6px 12px',
                fontSize: '0.85rem',
                fontWeight: 700,
                cursor: 'pointer',
                flexShrink: 0
              }}
            >
              "{t('waQuickReply1')}"
            </button>
            <button
              onClick={() => handleSendMessage(t('waQuickReply2'))}
              style={{
                backgroundColor: '#f1f5f9',
                border: '1px solid #cbd5e1',
                borderRadius: '14px',
                padding: '6px 12px',
                fontSize: '0.85rem',
                fontWeight: 700,
                cursor: 'pointer',
                flexShrink: 0
              }}
            >
              "{t('waQuickReply2')}"
            </button>
          </div>
        )}

        {/* Bottom Input Action Bar */}
        <div style={{
          backgroundColor: '#f0f2f5',
          padding: '10px 12px',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          borderTop: '2px solid #cbd5e1'
        }}>
          <button
            onClick={() => setShowPhotoPicker(prev => !prev)}
            style={{
              width: '48px',
              height: '48px',
              borderRadius: '50%',
              backgroundColor: !tasksCompleted.sentPhoto && guided ? '#fef08a' : '#ffffff',
              border: !tasksCompleted.sentPhoto && guided ? '3px solid #ca8a04' : '2px solid #cbd5e1',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'all 0.15s ease'
            }}
            title={t('waAttachPhotoAria')}
            aria-label={t('waAttachPhotoAria')}
          >
            <Paperclip size={22} color={!tasksCompleted.sentPhoto && guided ? '#ca8a04' : '#475569'} />
          </button>

          <input
            type="text"
            value={inputText}
            onChange={e => setInputText(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSendMessage()}
            placeholder={t('waTypeMessagePlaceholder')}
            style={{
              flex: 1,
              backgroundColor: '#ffffff',
              border: !tasksCompleted.sentMessage && guided ? '3px solid var(--color-primary)' : '2px solid #cbd5e1',
              borderRadius: '24px',
              padding: '10px 18px',
              fontSize: '1.05rem',
              color: '#0f172a',
              outline: 'none',
              minHeight: '48px'
            }}
          />

          {inputText.trim() ? (
            <button
              onClick={() => handleSendMessage()}
              style={{
                width: '52px',
                height: '52px',
                borderRadius: '50%',
                backgroundColor: '#25d366',
                border: 'none',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 2px 8px rgba(37,211,102,0.4)'
              }}
              aria-label={t('waSendMessageAria')}
            >
              <Send size={24} color="#ffffff" />
            </button>
          ) : (
            <button
              onClick={handleToggleVoiceRecording}
              style={{
                width: '52px',
                height: '52px',
                borderRadius: '50%',
                backgroundColor: isRecordingVoice ? '#ef4444' : (!tasksCompleted.sentVoiceNote && guided ? '#25d366' : '#075e54'),
                border: !tasksCompleted.sentVoiceNote && guided ? '3px solid #16a34a' : 'none',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: isRecordingVoice ? '0 0 15px rgba(239,68,68,0.5)' : '0 2px 8px rgba(7,94,84,0.3)',
                animation: isRecordingVoice ? 'pulse 1s infinite' : (!tasksCompleted.sentVoiceNote && guided ? 'pulse 1.5s infinite' : 'none')
              }}
              title={isRecordingVoice ? t('waTapSendVoiceAria') : t('waTapRecordVoiceAria')}
              aria-label={isRecordingVoice ? t('waTapSendVoiceAria') : t('waTapRecordVoiceAria')}
            >
              {isRecordingVoice ? <Square size={22} color="#ffffff" /> : <Mic size={24} color="#ffffff" />}
            </button>
          )}
        </div>
      </div>

      {/* Photo Picker Modal */}
      {showPhotoPicker && (
        <div style={{
          marginTop: '12px',
          backgroundColor: '#ffffff',
          borderRadius: '16px',
          border: '2px solid var(--color-primary)',
          padding: '16px',
          boxShadow: 'var(--shadow)'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <strong style={{ fontSize: '1rem', color: 'var(--color-primary)' }}>
              📷 {t('waSelectPhotoTitle')}
            </strong>
            <button
              onClick={() => setShowPhotoPicker(false)}
              className="btn btn-secondary"
              style={{ minHeight: '34px', padding: '4px 10px', fontSize: '0.8rem' }}
            >
              {t('quizResetConfirmCancel')}
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px' }}>
            {SAMPLE_PHOTOS.map(p => (
              <button
                key={p.id}
                onClick={() => handleSelectPhoto(p)}
                style={{
                  backgroundColor: '#f8fafc',
                  border: '2px solid #cbd5e1',
                  borderRadius: '12px',
                  padding: '14px 8px',
                  cursor: 'pointer',
                  textAlign: 'center',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '6px',
                  transition: 'all 0.15s ease'
                }}
              >
                <span style={{ fontSize: '2rem' }}>{p.emoji}</span>
                <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#334155' }}>{t(p.titleKey)}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Scorecard / Completion Screen */}
      {allDone && (
        <div style={{
          marginTop: '20px',
          backgroundColor: '#f0fdf4',
          border: '3px solid #22c55e',
          borderRadius: '20px',
          padding: '24px',
          textAlign: 'center',
          boxShadow: 'var(--shadow)'
        }}>
          <div style={{ fontSize: '3rem', marginBottom: '8px' }}>🎉 ⭐ ⭐ ⭐</div>
          <h3 style={{ fontSize: '1.5rem', fontWeight: 900, color: '#15803d', marginBottom: '8px' }}>
            {guided ? t('waCompleteGuidedTitle') : t('waCompleteTestTitle')}
          </h3>

          <div style={{
            display: 'inline-block',
            backgroundColor: '#ffffff',
            border: '2px solid #22c55e',
            borderRadius: '16px',
            padding: '10px 24px',
            fontSize: '1.25rem',
            fontWeight: 900,
            color: '#15803d',
            marginBottom: '14px'
          }}>
            {t('waScoreSummary', { percent: scorePercent })}
          </div>

          <p style={{ fontSize: '1.05rem', color: '#166534', lineHeight: 1.5, marginBottom: '20px' }}>
            {t('waCompleteCongratsDesc')}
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
              style={{ minHeight: '52px', padding: '10px 24px', backgroundColor: '#15803d', borderColor: '#15803d' }}
            >
              <span>{t('pracBackToMenuBtn')}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
