import React, { useState, useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { fetchVideoCoverage, saveCuratedVideoApi, triggerVideoBatchApi } from '../services/api';
import ReadAloudPlayer from '../components/common/ReadAloudPlayer';
import { ArrowLeft, Video, BookOpen, RefreshCw, PlusCircle, CheckCircle2, AlertTriangle } from 'lucide-react';

export default function VideoCoveragePage({ onBack }) {
  const { currentLanguage, t, languages } = useLanguage();
  const [coverage, setCoverage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [batchRunning, setBatchRunning] = useState(false);

  const [selectedLessonId, setSelectedLessonId] = useState('smartphone-touch-basics');
  const [selectedLangCode, setSelectedLangCode] = useState(currentLanguage || 'en');
  const [youtubeUrl, setYoutubeUrl] = useState('');
  const [saving, setSaving] = useState(false);
  const [formMsg, setFormMsg] = useState(null);

  const loadCoverage = async () => {
    setLoading(true);
    const res = await fetchVideoCoverage(currentLanguage);
    if (res && res.success) {
      setCoverage(res);
      if (res.lessons?.length && !res.lessons.some(l => l.lessonId === selectedLessonId)) {
        setSelectedLessonId(res.lessons[0].lessonId);
      }
    }
    setLoading(false);
  };

  useEffect(() => {
    loadCoverage();
  }, [currentLanguage]);

  const handleSaveCurated = async (e) => {
    e.preventDefault();
    if (!youtubeUrl.trim()) return;
    setSaving(true);
    setFormMsg(null);
    const res = await saveCuratedVideoApi({
      lessonId: selectedLessonId,
      languageCode: selectedLangCode,
      youtubeUrl: youtubeUrl.trim()
    });
    setSaving(false);
    if (res.success) {
      setYoutubeUrl('');
      setFormMsg({ type: 'success', text: t('videoSavedSuccess') });
      await loadCoverage();
    } else {
      setFormMsg({ type: 'error', text: res.error || t('errorOccurred') });
    }
  };

  const handleRunBatch = async () => {
    setBatchRunning(true);
    await triggerVideoBatchApi(['en', 'hi']);
    setBatchRunning(false);
    await loadCoverage();
  };

  const summaryNarration = coverage
    ? `${t('videoCoverageTitle')}. ${t('videoCoverageSummary', { count: coverage.lessonsWithVideo, total: coverage.totalLessons })}.`
    : t('videoCoverageTitle');

  return (
    <div className="video-coverage-page">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px', marginBottom: '16px' }}>
        <button onClick={onBack} className="btn btn-secondary" style={{ minHeight: '48px', padding: '8px 16px' }}>
          <ArrowLeft size={20} />
          <span>{t('back')}</span>
        </button>

        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <button
            onClick={handleRunBatch}
            disabled={batchRunning || coverage?.quota?.quotaExceeded}
            className="btn btn-primary"
            style={{ minHeight: '48px', padding: '8px 16px' }}
          >
            <RefreshCw size={18} />
            <span>{batchRunning ? t('videoRunningBatch') : t('videoRunBatchBtn')}</span>
          </button>
          <button onClick={loadCoverage} className="btn btn-secondary" style={{ minHeight: '48px', padding: '8px 16px' }}>
            <RefreshCw size={18} />
            <span>{t('refresh')}</span>
          </button>
        </div>
      </div>

      <ReadAloudPlayer contentToRead={summaryNarration} title={t('videoCoverageTitle')} />

      <div className="card" style={{ padding: '24px', marginBottom: '20px' }}>
        <h2 style={{ fontSize: '1.6rem', fontWeight: 900, marginBottom: '6px' }}>{t('videoCoverageTitle')}</h2>
        <p style={{ color: 'var(--color-text-muted)', fontSize: '1.05rem', marginBottom: '16px' }}>{t('videoCoverageSubtitle')}</p>

        {coverage && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
              <span className="badge badge-success" style={{ fontSize: '1rem', padding: '8px 16px' }}>
                <Video size={18} />
                <span>{t('videoCoverageSummary', { count: coverage.lessonsWithVideo, total: coverage.totalLessons })}</span>
              </span>
              {coverage.quota && (
                <span className="badge" style={{ backgroundColor: 'var(--color-primary-light)', color: 'var(--color-primary)', fontSize: '0.95rem', padding: '8px 14px' }}>
                  {t('videoQuotaStatusLabel', {
                    used: coverage.quota.searchesUsed,
                    max: coverage.quota.maxDailySearches,
                    remaining: coverage.quota.searchesRemaining
                  })}
                </span>
              )}
            </div>

            {coverage.quota?.quotaExceeded && (
              <div style={{
                backgroundColor: '#fef2f2',
                border: '2px solid #dc2626',
                color: '#991b1b',
                borderRadius: '12px',
                padding: '12px 16px',
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                fontWeight: 700
              }}>
                <AlertTriangle size={22} />
                <span>{t('videoQuotaLimitReached')}</span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Add Hand-Picked Curated YouTube Video Form */}
      <div className="card" style={{ padding: '24px', marginBottom: '20px' }}>
        <h3 style={{ fontSize: '1.3rem', fontWeight: 800, marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <PlusCircle size={22} />
          <span>{t('videoAddCuratedTitle')}</span>
        </h3>
        <form onSubmit={handleSaveCurated} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div>
            <label style={{ display: 'block', fontWeight: 700, marginBottom: '6px' }}>{t('videoSelectLessonLabel')}</label>
            <select
              value={selectedLessonId}
              onChange={(e) => setSelectedLessonId(e.target.value)}
              style={{ width: '100%', padding: '12px', fontSize: '1rem', borderRadius: '10px', border: '2px solid var(--color-border)' }}
            >
              {(coverage?.lessons || []).map(l => (
                <option key={l.lessonId} value={l.lessonId}>{l.lessonTitle}</option>
              ))}
            </select>
          </div>

          <div>
            <label style={{ display: 'block', fontWeight: 700, marginBottom: '6px' }}>{t('videoSelectLanguageLabel')}</label>
            <select
              value={selectedLangCode}
              onChange={(e) => setSelectedLangCode(e.target.value)}
              style={{ width: '100%', padding: '12px', fontSize: '1rem', borderRadius: '10px', border: '2px solid var(--color-border)' }}
            >
              {languages.map(lang => (
                <option key={lang.code} value={lang.code}>{lang.nativeName}</option>
              ))}
            </select>
          </div>

          <div>
            <label style={{ display: 'block', fontWeight: 700, marginBottom: '6px' }}>{t('videoPasteLinkLabel')}</label>
            <input
              type="text"
              value={youtubeUrl}
              onChange={(e) => setYoutubeUrl(e.target.value)}
              placeholder={t('videoPasteLinkPlaceholder')}
              style={{ width: '100%', padding: '12px', fontSize: '1rem', borderRadius: '10px', border: '2px solid var(--color-border)' }}
            />
          </div>

          {formMsg && (
            <div style={{
              padding: '10px 14px',
              borderRadius: '10px',
              fontWeight: 700,
              backgroundColor: formMsg.type === 'success' ? 'var(--color-success-bg)' : '#fef2f2',
              color: formMsg.type === 'success' ? '#166534' : '#991b1b'
            }}>
              {formMsg.text}
            </div>
          )}

          <button type="submit" disabled={saving || !youtubeUrl.trim()} className="btn btn-success" style={{ alignSelf: 'flex-start', minHeight: '50px', padding: '10px 22px' }}>
            <CheckCircle2 size={20} />
            <span>{saving ? t('videoSavingLabel') : t('videoSaveCuratedBtn')}</span>
          </button>
        </form>
      </div>

      {/* Coverage List */}
      {loading ? (
        <div className="card" style={{ padding: '40px', textAlign: 'center', fontWeight: 700 }}>{t('loading')}</div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {(coverage?.lessons || []).map(row => (
            <div key={row.lessonId} className="card" style={{ padding: '18px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '10px' }}>
                <div>
                  <h4 style={{ fontSize: '1.15rem', fontWeight: 800, marginBottom: '4px' }}>{row.lessonTitle}</h4>
                  {row.hasVideo ? (
                    <div style={{ fontSize: '0.95rem', color: 'var(--color-text-muted)' }}>
                      <div><strong>{row.title}</strong></div>
                      <div>{t('videoChannelLabel')}: {row.channelName} • {t('videoLanguageLabel')}: {row.videoLanguage}</div>
                    </div>
                  ) : (
                    <div style={{ fontSize: '0.95rem', color: '#991b1b', fontWeight: 600 }}>
                      {t('videoNoVideoYet')} — {row.reason}
                    </div>
                  )}
                </div>

                <span className={`badge ${row.hasVideo ? 'badge-success' : 'badge-warning'}`} style={{ padding: '6px 12px', gap: '6px' }}>
                  {row.hasVideo ? <Video size={16} /> : <BookOpen size={16} />}
                  <span>{row.hasVideo ? t('videoLabelYoutube') : t('videoLabelSlideshow')}</span>
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
