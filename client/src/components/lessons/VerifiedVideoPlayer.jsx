import React, { useState } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { reportVideoIssue } from '../../services/api';
import { ShieldCheck, Flag, CheckCircle } from 'lucide-react';

export default function VerifiedVideoPlayer({ video, lessonId, onVideoReplaced }) {
  const { t, languages, currentLanguage } = useLanguage();
  const [reported, setReported] = useState(false);
  const [isReporting, setIsReporting] = useState(false);

  if (!video || !video.hasVerifiedVideo || !video.youtubeVideoId) {
    return null;
  }

  const handleReport = async () => {
    if (window.confirm(t('videoReportConfirm'))) {
      setIsReporting(true);
      const res = await reportVideoIssue(lessonId, video.youtubeVideoId, 'Reported by senior learner', currentLanguage);
      setIsReporting(false);
      if (res?.nextVideo && onVideoReplaced) {
        onVideoReplaced(res.nextVideo);
      } else {
        setReported(true);
      }
    }
  };

  if (reported) {
    return (
      <div className="card" style={{ backgroundColor: 'var(--color-primary-light)', textAlign: 'center', padding: '24px' }}>
        <CheckCircle size={40} color="#15803d" style={{ margin: '0 auto 10px' }} />
        <h4 style={{ fontWeight: 800 }}>{t('reportSuccess')}</h4>
      </div>
    );
  }

  return (
    <div className="card" style={{ padding: '16px', overflow: 'hidden' }}>
      <div style={{
        position: 'relative',
        paddingBottom: '56.25%', // 16:9 ratio
        height: 0,
        borderRadius: '16px',
        overflow: 'hidden',
        backgroundColor: '#000000'
      }}>
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${video.youtubeVideoId}?rel=0&autoplay=0`}
          title={video.title || t('videoVerifiedIframeTitle')}
          allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            border: 'none'
          }}
        />
      </div>

      <div style={{
        marginTop: '14px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '10px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          <span className="badge badge-success">
            <ShieldCheck size={16} />
            <span>{t('videoYoutubeBadge')}</span>
          </span>
          {video.videoLanguage && (
            <span className="badge" style={{ backgroundColor: 'var(--color-primary-light)', color: 'var(--color-primary)', border: '1px solid var(--color-primary)' }}>
              {(languages.find(l => l.code === video.videoLanguageCode)?.nativeName) || video.videoLanguage}
            </span>
          )}
          {video.channelName && (
            <span style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)' }}>
              {t('videoSourceLabel')} {video.channelName}
            </span>
          )}
        </div>

        <button
          onClick={handleReport}
          disabled={isReporting}
          className="btn btn-secondary"
          style={{ minHeight: '44px', padding: '6px 14px', fontSize: '0.85rem' }}
          title={t('reportVideo')}
        >
          <Flag size={16} />
          <span>{t('reportVideo')}</span>
        </button>
      </div>
    </div>
  );
}
