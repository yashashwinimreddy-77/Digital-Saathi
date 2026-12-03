import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useAccessibility } from '../context/AccessibilityContext';
import { ttsService } from '../services/ttsService';
import { streamChat, sendVoiceAudio } from '../services/api';
import {
  Mic, MicOff, Send, Volume2, RotateCcw, ShieldAlert,
  Sparkles, AlertCircle, Turtle, Ear, RefreshCw, Pause,
  VolumeX, MessageSquare, Trash2, StopCircle
} from 'lucide-react';

// ─────────────────────────────────────────────────────────
//  Quick-question buttons (always visible for easy access)
// ─────────────────────────────────────────────────────────
const QUICK_QUESTIONS = [
  { emoji: '📷', key: 'voiceQuick1' },
  { emoji: '📹', key: 'voiceQuick2' },
  { emoji: '🔑', key: 'voiceQuick3' },
  { emoji: '💳', key: 'voiceQuick4' },
  { emoji: '🚆', key: 'voiceQuick5' },
  { emoji: '🔒', key: 'voiceQuick6' },
  { emoji: '🗺️', key: 'voiceQuick7' },
  { emoji: '📋', key: 'voiceQuick8' },
];

// ─────────────────────────────────────────────────────────
//  Render message text: bold **text**, numbered lists, etc.
// ─────────────────────────────────────────────────────────
function renderMarkdown(text) {
  if (!text) return null;
  const lines = text.split('\n').filter(l => l.trim());
  return lines.map((line, i) => {
    const isStep = /^\d+[.)]\s/.test(line.trim());
    // Replace **bold** with <strong>
    const parts = line.split(/\*\*([^*]+)\*\*/g);
    const content = parts.map((p, j) => j % 2 === 1 ? <strong key={j}>{p}</strong> : p);
    return (
      <div key={i} style={{
        display: 'flex', gap: '10px', alignItems: 'flex-start',
        marginBottom: isStep ? '10px' : '6px'
      }}>
        {isStep && (
          <span style={{
            minWidth: 30, height: 30, borderRadius: '50%',
            backgroundColor: 'var(--color-primary)', color: '#fff',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontWeight: 900, fontSize: '0.9rem', flexShrink: 0, marginTop: 2
          }}>
            {line.match(/^(\d+)/)?.[1]}
          </span>
        )}
        <span style={{ fontSize: '1.1rem', lineHeight: 1.6 }}>
          {isStep ? content.map((p, j) => typeof p === 'string' ? p.replace(/^\d+[.)]\s/, '') : p) : content}
        </span>
      </div>
    );
  });
}

// ─────────────────────────────────────────────────────────
//  Single chat bubble
// ─────────────────────────────────────────────────────────
function ChatBubble({ msg, onRepeat, onSlow, voiceSpeed, isSpeaking, t }) {
  const isUser = msg.role === 'user';
  const isStreaming = msg.streaming;

  return (
    <div style={{
      display: 'flex',
      flexDirection: isUser ? 'row-reverse' : 'row',
      alignItems: 'flex-end',
      gap: 10,
      marginBottom: 18,
      animation: 'fadeSlideIn 0.25s ease-out'
    }}>
      {/* Avatar */}
      <div style={{
        width: 42, height: 42, borderRadius: '50%', flexShrink: 0,
        backgroundColor: isUser ? '#3b82f6' : '#16a34a',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: '1.3rem', fontWeight: 900, color: '#fff', boxShadow: '0 2px 8px rgba(0,0,0,0.15)'
      }}>
        {isUser ? '👤' : '🤝'}
      </div>

      {/* Bubble */}
      <div style={{
        maxWidth: '78%',
        backgroundColor: isUser ? '#dbeafe' : '#f0fdf4',
        border: `2px solid ${isUser ? '#93c5fd' : '#86efac'}`,
        borderRadius: isUser ? '20px 20px 6px 20px' : '20px 20px 20px 6px',
        padding: '14px 18px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
        position: 'relative'
      }}>
        {/* Safety warning badge */}
        {msg.safetyWarning && (
          <div style={{
            backgroundColor: '#fef2f2', border: '2px solid #f87171',
            borderRadius: 10, padding: '8px 12px', marginBottom: 10,
            fontSize: '0.95rem', fontWeight: 800, color: '#b91c1c',
            display: 'flex', gap: 8, alignItems: 'flex-start'
          }}>
            <ShieldAlert size={18} style={{ flexShrink: 0, marginTop: 2 }} />
            <span>{msg.safetyWarning}</span>
          </div>
        )}

        {/* Fallback notice */}
        {msg.notice && (
          <div style={{
            backgroundColor: '#fffbeb', border: '1.5px solid #f59e0b',
            borderRadius: 8, padding: '6px 10px', marginBottom: 8,
            fontSize: '0.88rem', fontWeight: 700, color: '#92400e',
            display: 'flex', gap: 6, alignItems: 'center'
          }}>
            <AlertCircle size={14} /> {msg.notice}
          </div>
        )}

        {/* Gemini badge */}
        {msg.mode === 'gemini' && !isUser && (
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: 4,
            backgroundColor: '#dcfce7', color: '#15803d',
            borderRadius: 999, padding: '2px 10px',
            fontSize: '0.78rem', fontWeight: 800, marginBottom: 8
          }}>
            <Sparkles size={12} /> Powered by Gemini
          </div>
        )}

        {/* Message text */}
        <div
          dir={['ur', 'ks', 'sd'].includes(msg.replyLanguageCode) ? 'rtl' : 'ltr'}
          style={{ color: '#1e293b' }}
        >
          {isUser
            ? <p style={{ fontSize: '1.1rem', margin: 0, fontWeight: 600 }}>{msg.content}</p>
            : <div>{renderMarkdown(msg.content)}</div>
          }
          {isStreaming && (
            <span style={{ display: 'inline-block', animation: 'blink 1s infinite', marginLeft: 4, fontSize: '1.2rem', color: '#16a34a' }}>▌</span>
          )}
        </div>

        {/* TTS controls for assistant messages */}
        {!isUser && !isStreaming && msg.content && (
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12, borderTop: '1px solid #d1fae5', paddingTop: 10 }}>
            <button onClick={() => onRepeat(msg)} className="btn btn-secondary"
              style={{ minHeight: 44, padding: '6px 14px', fontSize: '0.9rem', gap: 6 }}
              title={t('repeat')}>
              <Volume2 size={18} /> <span>{t('repeat')}</span>
            </button>
            <button onClick={() => onSlow(msg)} className={`btn ${voiceSpeed === 'slow' ? 'btn-success' : 'btn-secondary'}`}
              style={{ minHeight: 44, padding: '6px 14px', fontSize: '0.9rem', gap: 6 }}
              title={t('slowSpeed')}>
              <Turtle size={18} /> <span>{voiceSpeed === 'slow' ? t('voiceSlowOn') : t('slowSpeed')}</span>
            </button>
            {isSpeaking && (
              <button onClick={() => ttsService.stop()} className="btn btn-danger"
                style={{ minHeight: 44, padding: '6px 14px', fontSize: '0.9rem', gap: 6 }}>
                <Pause size={18} /> <span>{t('pause')}</span>
              </button>
            )}
          </div>
        )}

        {/* Timestamp */}
        <div style={{ fontSize: '0.76rem', color: '#94a3b8', marginTop: 6, textAlign: isUser ? 'left' : 'right' }}>
          {msg.time}
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────
//  Main VoiceSaathiPage
// ─────────────────────────────────────────────────────────
export default function VoiceSaathiPage({ initialQuery = '', onConsumeInitialQuery }) {
  const { currentLanguage, setLanguage, languageConfig, languages, t, isTranslatingUI } = useLanguage();
  const { voiceSpeed, toggleVoiceSpeed } = useAccessibility();

  const [messages, setMessages] = useState([]); // { id, role, content, mode, notice, safetyWarning, time, streaming }
  const [inputText, setInputText] = useState(initialQuery || '');

  useEffect(() => {
    if (initialQuery && initialQuery.trim()) {
      setInputText(initialQuery.trim());
      if (onConsumeInitialQuery) onConsumeInitialQuery();
      setTimeout(() => {
        inputRef.current?.focus();
      }, 150);
    }
  }, [initialQuery, onConsumeInitialQuery]);
  const [isListening, setIsListening] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [heardText, setHeardText] = useState('');
  const [showHeardBox, setShowHeardBox] = useState(false);
  const [micError, setMicError] = useState('');
  const [noVoiceNotice, setNoVoiceNotice] = useState('');
  const [autoRead, setAutoRead] = useState(true);
  const [firstSoundMs, setFirstSoundMs] = useState(null);
  const [isProcessingVoice, setIsProcessingVoice] = useState(false);
  const [ttsSupported, setTtsSupported] = useState(false);
  const [showQuickQ, setShowQuickQ] = useState(true);

  const chatEndRef = useRef(null);
  const recognitionRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const mediaStreamRef = useRef(null);
  const audioCtxRef = useRef(null);
  const silenceTimerRef = useRef(null);
  const maxTimerRef = useRef(null);
  const ttsQueueRef = useRef(null);
  const abortRef = useRef(null); // AbortController for ongoing stream
  const inputRef = useRef(null);

  // ── Scroll to bottom on new message ────────────────────
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // ── Detect capabilities & cleanup ───────────────────────
  useEffect(() => {
    setTtsSupported(ttsService.isSupported());
    setNoVoiceNotice('');

    return () => {
      if (recognitionRef.current) try { recognitionRef.current.abort(); } catch {}
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        try { mediaRecorderRef.current.stop(); } catch {}
      }
      if (mediaStreamRef.current) {
        mediaStreamRef.current.getTracks().forEach(t => t.stop());
      }
      if (audioCtxRef.current) try { audioCtxRef.current.close(); } catch {}
      clearTimeout(silenceTimerRef.current);
      clearTimeout(maxTimerRef.current);
      ttsService.stop();
    };
  }, [currentLanguage]);

  // ── Add a message to chat ───────────────────────────────
  const addMessage = useCallback((role, content, extra = {}) => {
    const id = Date.now() + Math.random();
    const time = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
    setMessages(prev => [...prev, { id, role, content, time, ...extra }]);
    return id;
  }, []);

  const updateLastAssistant = useCallback((updater) => {
    setMessages(prev => {
      const idx = [...prev].reverse().findIndex(m => m.role === 'assistant');
      if (idx === -1) return prev;
      const realIdx = prev.length - 1 - idx;
      const updated = [...prev];
      updated[realIdx] = typeof updater === 'function' ? updater(updated[realIdx]) : { ...updated[realIdx], ...updater };
      return updated;
    });
  }, []);

  // ── Speak text aloud ────────────────────────────────────
  const speakText = useCallback((text, langCode, speedOverride) => {
    if (!ttsSupported || !text) return;
    setNoVoiceNotice('');
    setIsSpeaking(true);
    ttsService.speak(
      text,
      langCode || currentLanguage,
      speedOverride || voiceSpeed,
      () => setIsSpeaking(true),
      (res) => {
        setIsSpeaking(false);
        if (res && res.played === false && res.reason === 'no_voice' && res.message) {
          setNoVoiceNotice(res.message);
        }
      }
    );
  }, [ttsSupported, currentLanguage, voiceSpeed]);

  // ── Build history for API ───────────────────────────────
  const buildHistory = useCallback(() => {
    return messages
      .filter(m => !m.streaming && m.content)
      .slice(-12) // last 6 turns
      .map(m => ({ role: m.role === 'assistant' ? 'assistant' : 'user', content: m.content }));
  }, [messages]);

  // ── Send message (with fast streaming sentence-by-sentence TTS) ──
  const sendMessage = useCallback((text) => {
    const trimmed = (text || inputText).trim();
    if (!trimmed || isSending) return;

    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      setMicError('No internet connection. Please check your Wi-Fi or mobile data and try again.');
      return;
    }

    ttsService.stop();
    setIsSending(true);
    setInputText('');
    setShowHeardBox(false);
    setShowQuickQ(false);
    setFirstSoundMs(null);

    const sendStartedAt = performance.now();

    // Add user bubble
    addMessage('user', trimmed);

    // Add empty streaming assistant bubble
    const assistantId = Date.now() + 1;
    const time = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
    setMessages(prev => [...prev, { id: assistantId, role: 'assistant', content: '', time, streaming: true }]);

    const history = buildHistory();
    let accText = '';

    // Start streaming TTS queue immediately when autoRead is ON
    if (autoRead && ttsSupported) {
      ttsQueueRef.current = ttsService.createStreamQueue(
        currentLanguage,
        voiceSpeed,
        () => {
          const ms = Math.round(performance.now() - sendStartedAt);
          setFirstSoundMs(ms);
          if (typeof window !== 'undefined') window.__lastFirstSoundMs = ms;
          setIsSpeaking(true);
        },
        () => setIsSpeaking(false)
      );
    } else {
      ttsQueueRef.current = null;
    }

    // Cancel any ongoing stream
    if (abortRef.current) abortRef.current.abort();

    abortRef.current = streamChat({
      message: trimmed,
      languageCode: currentLanguage,
      history,
      onChunk: (chunk) => {
        accText += chunk;
        ttsQueueRef.current?.pushChunk(chunk);
        setMessages(prev => {
          const idx = prev.findIndex(m => m.id === assistantId);
          if (idx === -1) return prev;
          const updated = [...prev];
          updated[idx] = { ...updated[idx], content: accText };
          return updated;
        });
      },
      onDone: (meta) => {
        const replyLang = meta.replyLanguageCode || currentLanguage;
        ttsQueueRef.current?.finish(replyLang);
        setMessages(prev => {
          const idx = prev.findIndex(m => m.id === assistantId);
          if (idx === -1) return prev;
          const updated = [...prev];
          updated[idx] = {
            ...updated[idx],
            content: meta.fullText || accText,
            streaming: false,
            mode: meta.mode,
            notice: meta.notice || null,
            safetyWarning: meta.safetyWarning || null,
            modelUsed: meta.modelUsed,
            replyLanguageCode: replyLang
          };
          return updated;
        });
        setIsSending(false);
      },
      onError: () => {
        ttsQueueRef.current = null;
        ttsService.stop();
        setMessages(prev => {
          const idx = prev.findIndex(m => m.id === assistantId);
          if (idx === -1) return prev;
          const updated = [...prev];
          const errText = t('voiceServerError');
          updated[idx] = { ...updated[idx], content: errText, streaming: false, isError: true };
          return updated;
        });
        setIsSending(false);
        if (autoRead) speakText(t('voiceServerError'), currentLanguage);
      }
    });
  }, [inputText, isSending, currentLanguage, buildHistory, addMessage, autoRead, ttsSupported, voiceSpeed, speakText, t]);

  // ── Voice input: MediaRecorder -> Gemini Audio (any Indian language, no pre-selection) ──
  const cleanupRecording = () => {
    clearTimeout(silenceTimerRef.current);
    clearTimeout(maxTimerRef.current);
    if (audioCtxRef.current) {
      try { audioCtxRef.current.close(); } catch {}
      audioCtxRef.current = null;
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach(track => track.stop());
      mediaStreamRef.current = null;
    }
  };

  const processRecordedBlob = async (blob, durationMs, mimeType) => {
    if (durationMs < 450 || !blob || blob.size < 900) {
      setMicError('Audio was too short. Please tap Speak and say your full question.');
      return;
    }
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      setMicError('No internet connection. Please check your Wi-Fi or mobile data and try again.');
      return;
    }

    setIsProcessingVoice(true);
    try {
      const arrayBuffer = await blob.arrayBuffer();
      const bytes = new Uint8Array(arrayBuffer);
      let binary = '';
      for (let i = 0; i < bytes.byteLength; i++) {
        binary += String.fromCharCode(bytes[i]);
      }
      const audioBase64 = btoa(binary);

      const res = await sendVoiceAudio({
        audioBase64,
        mimeType,
        history: buildHistory()
      });

      if (!res || !res.success) {
        setMicError(res?.message || 'Could not process your voice. Please try again or type your question.');
        return;
      }

      if (res.nothingHeard || !res.transcript) {
        setMicError('Nothing was heard clearly. Please speak closer to the phone or type your question below.');
        return;
      }

      // Show "I heard: <transcript>" and display conversation bubbles + fast spoken reply
      setHeardText(res.transcript);
      setShowHeardBox(true);
      setShowQuickQ(false);
      addMessage('user', res.transcript);

      const replyLang = res.detectedLanguageCode || currentLanguage;
      addMessage('assistant', res.reply, {
        mode: res.mode,
        modelUsed: res.modelUsed,
        safetyWarning: res.safetyWarning || null,
        replyLanguageCode: replyLang
      });

      if (autoRead && res.reply) {
        speakText(res.reply, replyLang);
      }
    } catch {
      setMicError('Server error while understanding your voice. Please try again or type below.');
    } finally {
      setIsProcessingVoice(false);
    }
  };

  const startBrowserSpeechBackup = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setMicError('This browser cannot record voice. Please type your question below or open Digital Saathi in Google Chrome.');
      return;
    }
    const rec = new SpeechRecognition();
    rec.lang = languageConfig.ttsLang || 'en-IN';
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    rec.onstart = () => setIsListening(true);
    rec.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript?.trim() || '';
      setIsListening(false);
      if (transcript) {
        setHeardText(transcript);
        setShowHeardBox(true);
        sendMessage(transcript);
      } else {
        setMicError('Nothing was heard clearly. Please try again or type your question below.');
      }
    };
    rec.onerror = (event) => {
      setIsListening(false);
      if (event.error === 'not-allowed') {
        setMicError('Microphone is blocked. Please allow microphone permission in your browser settings.');
      } else {
        setMicError('Nothing was heard clearly. Please try again or type your question below.');
      }
    };
    rec.onend = () => setIsListening(false);
    recognitionRef.current = rec;
    try { rec.start(); } catch { setIsListening(false); }
  };

  const startListening = async () => {
    setHeardText('');
    setShowHeardBox(false);
    setMicError('');
    ttsService.stop();

    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      setMicError('No internet connection. Please check your Wi-Fi or mobile data and try again.');
      return;
    }

    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      startBrowserSpeechBackup();
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;

      const preferredTypes = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg'];
      const mimeType = preferredTypes.find(type => MediaRecorder.isTypeSupported?.(type)) || '';
      const recorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;

      const chunks = [];
      const startedAt = Date.now();
      let hasSpoken = false;

      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunks.push(e.data);
      };

      recorder.onstop = () => {
        const durationMs = Date.now() - startedAt;
        const actualMime = recorder.mimeType || mimeType || 'audio/webm';
        const blob = new Blob(chunks, { type: actualMime });
        cleanupRecording();
        setIsListening(false);
        processRecordedBlob(blob, durationMs, actualMime);
      };

      recorder.start(250);
      setIsListening(true);

      // Auto-stop after max 30 seconds
      maxTimerRef.current = setTimeout(() => {
        if (recorder.state === 'recording') recorder.stop();
      }, 30000);

      // Silence detection via Web Audio API (auto-stops ~1.8s after user finishes speaking)
      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          const ctx = new AudioCtx();
          audioCtxRef.current = ctx;
          const src = ctx.createMediaStreamSource(stream);
          const analyser = ctx.createAnalyser();
          analyser.fftSize = 512;
          src.connect(analyser);
          const dataArray = new Uint8Array(analyser.fftSize);

          const checkVolume = () => {
            if (recorder.state !== 'recording') return;
            analyser.getByteTimeDomainData(dataArray);
            let sum = 0;
            for (let i = 0; i < dataArray.length; i++) {
              const v = (dataArray[i] - 128) / 128;
              sum += v * v;
            }
            const rms = Math.sqrt(sum / dataArray.length);
            if (rms > 0.025) {
              hasSpoken = true;
              clearTimeout(silenceTimerRef.current);
              silenceTimerRef.current = setTimeout(() => {
                if (recorder.state === 'recording') recorder.stop();
              }, 1800);
            } else if (!hasSpoken && Date.now() - startedAt > 6000) {
              // 6 seconds of complete silence from start -> stop and tell user nothing was heard
              if (recorder.state === 'recording') recorder.stop();
              return;
            }
            requestAnimationFrame(checkVolume);
          };
          requestAnimationFrame(checkVolume);
        }
      } catch {
        // Silence detector is optional; user can always tap Stop or wait 30s
      }
    } catch (err) {
      cleanupRecording();
      setIsListening(false);
      if (err?.name === 'NotAllowedError' || err?.name === 'PermissionDeniedError') {
        setMicError('Microphone is blocked. Please allow microphone access in your browser address bar, or type your question below.');
      } else if (err?.name === 'NotFoundError' || err?.name === 'DevicesNotFoundError') {
        setMicError('No microphone was found on this device. Please connect a microphone or type your question below.');
      } else {
        setMicError('Could not start the microphone. Please check your device settings or type your question below.');
      }
    }
  };

  const stopListening = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      try { mediaRecorderRef.current.stop(); } catch {}
    } else if (recognitionRef.current) {
      try { recognitionRef.current.stop(); } catch {}
      setIsListening(false);
    } else {
      setIsListening(false);
    }
  };

  // ── Repeat / Slow handlers ──────────────────────────────
  const handleRepeat = (msg) => {
    ttsService.stop();
    speakText(msg.content, msg.replyLanguageCode || currentLanguage);
  };

  const handleSlow = (msg) => {
    toggleVoiceSpeed();
    ttsService.stop();
    const nextSpeed = voiceSpeed === 'slow' ? 'normal' : 'slow';
    speakText(msg.content, msg.replyLanguageCode || currentLanguage, nextSpeed);
  };

  // ── Clear chat ──────────────────────────────────────────
  const handleNewChat = () => {
    ttsService.stop();
    if (abortRef.current) abortRef.current.abort();
    setMessages([]);
    setInputText('');
    setHeardText('');
    setShowHeardBox(false);
    setMicError('');
    setShowQuickQ(true);
    setIsSending(false);
    setTimeout(() => inputRef.current?.focus(), 100);
  };

  const hasMessages = messages.length > 0;

  return (
    <div className="voice-saathi-page" style={{ display: 'flex', flexDirection: 'column', height: '100%', minHeight: '80vh' }}>

      {/* ── Header ── */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16, flexWrap: 'wrap', gap: 10 }}>
        <div>
          <h2 style={{ fontSize: '1.6rem', fontWeight: 900, margin: 0 }}>🤝 {t('voiceTitle')}</h2>
          <p style={{ fontSize: '0.95rem', color: 'var(--color-text-muted)', margin: '4px 0 0' }}>
            {t('voiceSubtitle')}
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
          {/* Auto-read toggle */}
          <button
            onClick={() => { ttsService.stop(); setAutoRead(a => !a); }}
            className={`btn ${autoRead ? 'btn-success' : 'btn-secondary'}`}
            style={{ minHeight: 44, padding: '6px 14px', fontSize: '0.9rem', gap: 6 }}
            title={autoRead ? t('voiceAutoReadOn') : t('voiceAutoReadOff')}
          >
            {autoRead ? <Volume2 size={18} /> : <VolumeX size={18} />}
            <span>{autoRead ? t('voiceAutoReadOn') : t('voiceAutoReadOff')}</span>
          </button>

          {/* New Chat */}
          {hasMessages && (
            <button onClick={handleNewChat} className="btn btn-secondary"
              style={{ minHeight: 44, padding: '6px 14px', fontSize: '0.9rem', gap: 6 }}>
              <Trash2 size={18} /> <span>{t('voiceNewChat')}</span>
            </button>
          )}
        </div>
      </div>

      {/* ── Single Assistant Language Picker (Mic + Reply Language) ── */}
      <div style={{
        backgroundColor: '#eff6ff', border: '2px solid #93c5fd', borderRadius: 14,
        padding: '12px 16px', marginBottom: 12,
        display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12
      }}>
        <label htmlFor="voice-saathi-lang" style={{ fontSize: '1.05rem', fontWeight: 800, color: '#1e3a8a' }}>
          🌐 {t('voiceLangLabel')}
        </label>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <select
            id="voice-saathi-lang"
            value={currentLanguage}
            onChange={(e) => { ttsService.stop(); setLanguage(e.target.value); }}
            className="input-field"
            style={{
              margin: 0, minHeight: 48, fontSize: '1.05rem', fontWeight: 700,
              padding: '8px 14px', width: 'auto', minWidth: 220, backgroundColor: '#fff'
            }}
          >
            {languages.map(lang => (
              <option key={lang.code} value={lang.code}>
                {lang.nativeName} ({lang.name})
              </option>
            ))}
          </select>
          <span style={{ fontSize: '0.88rem', fontWeight: 700, color: '#15803d' }}>
            🎙️ Speak in any language
          </span>
        </div>
        {isTranslatingUI && (
          <p style={{ width: '100%', margin: 0, fontSize: '0.9rem', fontWeight: 700, color: '#1e3a8a' }}>
            ⏳ {t('loading')}
          </p>
        )}
      </div>

      {/* ── Safety banner ── */}
      <div style={{
        backgroundColor: '#f0fdf4', border: '2px solid #86efac', borderRadius: 14,
        padding: '10px 16px', marginBottom: 16,
        display: 'flex', alignItems: 'center', gap: 10
      }}>
        <ShieldAlert size={22} color="#16a34a" style={{ flexShrink: 0 }} />
        <p style={{ fontSize: '0.92rem', fontWeight: 700, color: '#15803d', margin: 0 }}>
          {t('voiceSafetyNote')}
          {noVoiceNotice && (
            <span style={{ color: '#b45309', display: 'block', marginTop: 4 }}>
              ⚠ {noVoiceNotice}
            </span>
          )}
        </p>
      </div>

      {/* ── Chat window ── */}
      <div style={{
        flex: 1, overflowY: 'auto',
        backgroundColor: '#f8fafc', borderRadius: 16,
        border: '2px solid var(--color-border)',
        padding: '20px 16px',
        minHeight: 320,
        marginBottom: 16
      }}>
        {/* Welcome message */}
        {!hasMessages && (
          <div style={{ textAlign: 'center', paddingTop: 40, color: 'var(--color-text-muted)' }}>
            <div style={{ fontSize: '3.5rem', marginBottom: 12 }}>🤝</div>
            <p style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--color-primary)', marginBottom: 8 }}>
              {t('voiceWelcomeTitle')}
            </p>
            <p style={{ fontSize: '1.05rem', maxWidth: 420, margin: '0 auto' }}>
              {t('voiceWelcomeDesc')}
            </p>
          </div>
        )}

        {/* Messages */}
        {messages.map(msg => (
          <ChatBubble
            key={msg.id}
            msg={msg}
            onRepeat={handleRepeat}
            onSlow={handleSlow}
            voiceSpeed={voiceSpeed}
            isSpeaking={isSpeaking}
            t={t}
          />
        ))}
        <div ref={chatEndRef} />
      </div>

      {/* ── "I heard:" box ── */}
      {showHeardBox && heardText && (
        <div className="card" style={{
          backgroundColor: '#f0f9ff', border: '2px solid #0284c7',
          padding: 16, marginBottom: 14, borderRadius: 14
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
            <Ear size={20} color="#0284c7" />
            <strong style={{ fontSize: '1.1rem', color: '#0284c7' }}>{t('voiceHeard')}</strong>
          </div>
          <textarea
            value={heardText}
            onChange={e => { setHeardText(e.target.value); setInputText(e.target.value); }}
            rows={2}
            className="input-field"
            style={{ fontSize: '1.1rem', fontWeight: 700, margin: '0 0 10px', minHeight: 60 }}
            placeholder={t('voiceHeard')}
          />
          <button onClick={() => { sendMessage(heardText); setShowHeardBox(false); }}
            disabled={!heardText.trim() || isSending}
            className="btn btn-primary"
            style={{ minHeight: 50, fontSize: '1rem', gap: 8 }}>
            <RefreshCw size={18} /> {t('voiceAskAgain')}
          </button>
        </div>
      )}

      {/* ── Mic error ── */}
      {micError && (
        <div style={{
          backgroundColor: '#fef2f2', border: '2px solid #f87171', borderRadius: 12,
          padding: '10px 16px', marginBottom: 12,
          display: 'flex', gap: 8, alignItems: 'center', color: '#b91c1c', fontSize: '1rem', fontWeight: 700
        }}>
          <AlertCircle size={20} style={{ flexShrink: 0 }} />
          <span>{micError}</span>
          <button onClick={() => setMicError('')} style={{ marginLeft: 'auto', background: 'none', border: 'none', cursor: 'pointer', color: '#b91c1c', fontSize: '1.2rem' }}>✕</button>
        </div>
      )}

      {/* ── Listening / Processing Voice Banner ── */}
      {isListening && (
        <div style={{
          backgroundColor: '#fef2f2', border: '3px solid #ef4444', borderRadius: 16,
          padding: '14px 18px', marginBottom: 14,
          display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ fontSize: '1.4rem', color: '#dc2626', animation: 'blink 1s infinite' }}>●</span>
            <div>
              <div style={{ fontSize: '1.15rem', fontWeight: 900, color: '#b91c1c' }}>
                {t('voiceListening')}
              </div>
              <div style={{ fontSize: '0.9rem', fontWeight: 700, color: '#7f1d1d' }}>
                Speak in any Indian language. Stops automatically when you finish.
              </div>
            </div>
          </div>
          <button
            onClick={stopListening}
            className="btn btn-danger"
            style={{ minHeight: 52, padding: '10px 22px', fontSize: '1.05rem', fontWeight: 800, gap: 8 }}
          >
            <StopCircle size={22} /> <span>Stop</span>
          </button>
        </div>
      )}

      {isProcessingVoice && (
        <div style={{
          backgroundColor: '#eff6ff', border: '2px solid #3b82f6', borderRadius: 14,
          padding: '12px 16px', marginBottom: 14,
          display: 'flex', alignItems: 'center', gap: 10, fontWeight: 800, color: '#1e3a8a'
        }}>
          <Sparkles size={20} /> <span>Listening finished — understanding your voice...</span>
        </div>
      )}

      {/* ── Input row ── */}
      <div style={{ display: 'flex', gap: 10, alignItems: 'flex-end', marginBottom: 16 }}>
        {/* Microphone button (NEVER blocked by language!) */}
        <button
          onClick={isListening ? stopListening : startListening}
          disabled={isSending || isProcessingVoice}
          className={`btn ${isListening ? 'btn-danger' : 'btn-primary'}`}
          style={{
            width: 64, height: 64, borderRadius: '50%', flexShrink: 0,
            flexDirection: 'column', gap: 2, padding: 0,
            animation: isListening ? 'pulse 1.4s infinite' : 'none',
            boxShadow: isListening ? '0 0 0 10px rgba(185,28,28,0.15)' : '0 4px 16px rgba(30,58,138,0.2)'
          }}
          aria-label={isListening ? 'Stop listening' : 'Tap & Speak'}
          title={isListening ? 'Stop listening' : 'Tap & Speak in any language'}
        >
          {isListening ? <StopCircle size={30} /> : <Mic size={28} />}
        </button>

        {/* Text input */}
        <div style={{ flex: 1, position: 'relative' }}>
          <textarea
            ref={inputRef}
            value={inputText}
            onChange={e => setInputText(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); } }}
            placeholder={t('voicePlaceholder')}
            className="input-field"
            disabled={isSending || isProcessingVoice}
            rows={2}
            style={{ margin: 0, fontSize: '1.1rem', paddingRight: 10, resize: 'none', minHeight: 60 }}
          />
        </div>

        {/* Send / Stop button */}
        {isSending ? (
          <button onClick={() => { if (abortRef.current) abortRef.current.abort(); setIsSending(false); }}
            className="btn btn-danger"
            style={{ width: 60, height: 60, borderRadius: '50%', flexShrink: 0, padding: 0 }}
            title="Stop">
            <StopCircle size={28} />
          </button>
        ) : (
          <button
            onClick={() => sendMessage()}
            disabled={!inputText.trim() || isSending}
            className="btn btn-primary"
            style={{ width: 60, height: 60, borderRadius: '50%', flexShrink: 0, padding: 0 }}
            title="Send">
            <Send size={26} />
          </button>
        )}
      </div>

      {/* ── Quick questions ── */}
      {showQuickQ && (
        <div style={{ marginBottom: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
            <MessageSquare size={20} color="var(--color-primary)" />
            <h4 style={{ fontSize: '1.05rem', fontWeight: 800, margin: 0 }}>{t('voiceQuickTitle')}</h4>
            <button onClick={() => setShowQuickQ(false)} style={{ marginLeft: 'auto', background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8', fontSize: '1.1rem' }}>✕</button>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: 10 }}>
            {QUICK_QUESTIONS.map((q, i) => {
              const label = t(q.key);
              return (
                <button key={i} onClick={() => sendMessage(label)}
                  className="btn btn-secondary"
                  disabled={isSending}
                  style={{ minHeight: 56, textAlign: 'left', justifyContent: 'flex-start', fontSize: '1rem', gap: 10, padding: '12px 16px', borderWidth: 2 }}>
                  <span style={{ fontSize: '1.4rem', flexShrink: 0 }}>{q.emoji}</span>
                  <span style={{ fontWeight: 700 }}>{label}</span>
                </button>
              );
            })}
          </div>
          <button onClick={() => setShowQuickQ(false)} className="btn btn-secondary"
            style={{ marginTop: 8, minHeight: 40, fontSize: '0.9rem' }}>
            {t('voiceQuickHide')}
          </button>
        </div>
      )}

      {!showQuickQ && hasMessages && (
        <button onClick={() => setShowQuickQ(true)} className="btn btn-secondary"
          style={{ marginBottom: 10, minHeight: 44, fontSize: '0.95rem', gap: 8 }}>
          <MessageSquare size={18} /> {t('voiceQuickShow')}
        </button>
      )}

      {/* ── Keyframe styles ── */}
      <style>{`
        @keyframes fadeSlideIn {
          from { opacity: 0; transform: translateY(10px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes blink {
          0%, 100% { opacity: 1; }
          50%       { opacity: 0; }
        }
        @keyframes pulse {
          0%, 100% { box-shadow: 0 0 0 0 rgba(185,28,28,0.3); }
          50%       { box-shadow: 0 0 0 14px rgba(185,28,28,0); }
        }
      `}</style>
    </div>
  );
}
