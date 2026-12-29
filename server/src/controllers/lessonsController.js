const seedLessons = require('../data/seedLessons.json');
const {
  getVideoForLesson,
  reportBadVideo,
  addCuratedVideo,
  buildCoverageReport,
  runQuotaSmartBatch
} = require('../services/youtubeService');
const {
  hasAllLessonsCached,
  readLessonCache,
  applyCachedLessonTranslation,
  ensureLessonLocalization
} = require('./i18nController');

// In-memory reported videos store (for demo mode)
const reportedVideos = new Set();

function buildLessonSummaries(lessons) {
  return lessons.map(lesson => ({
    id: lesson.id,
    title: lesson.title,
    category: lesson.category,
    level: lesson.level,
    summary: lesson.summary,
    estimatedMinutes: lesson.estimatedMinutes,
    icon: lesson.icon,
    stepCount: lesson.steps.length
  }));
}

function getAllLessons(req, res) {
  const { category, level, lang = 'en' } = req.query;
  let filtered = [...seedLessons];

  if (category) {
    filtered = filtered.filter(l => l.category === category);
  }

  if (level) {
    filtered = filtered.filter(l => l.level === level);
  }

  // Fast synchronous path for English or already-cached languages (preserves unit test compatibility)
  if (!lang || lang === 'en' || hasAllLessonsCached(filtered, lang)) {
    const cache = lang && lang !== 'en' ? (readLessonCache()[lang] || null) : null;
    const localized = cache ? filtered.map(l => applyCachedLessonTranslation(l, cache)) : filtered;
    const summaries = buildLessonSummaries(localized);
    return res.json({
      success: true,
      lang,
      total: summaries.length,
      lessons: summaries
    });
  }

  // Asynchronous server translation + disk cache for any uncached language
  return ensureLessonLocalization(filtered, lang)
    .then(localized => {
      const summaries = buildLessonSummaries(localized);
      res.json({
        success: true,
        lang,
        total: summaries.length,
        lessons: summaries
      });
    })
    .catch(() => {
      const summaries = buildLessonSummaries(filtered);
      res.json({
        success: true,
        lang: 'en',
        total: summaries.length,
        lessons: summaries
      });
    });
}

async function getLessonById(req, res, next) {
  try {
    const { id } = req.params;
    const { lang = 'en' } = req.query;

    const lesson = seedLessons.find(l => l.id === id);
    if (!lesson) {
      return res.status(404).json({
        success: false,
        message: 'Lesson not found'
      });
    }

    const [localizedLesson] = await ensureLessonLocalization([lesson], lang);
    let videoInfo = await getVideoForLesson(id, lang);

    // If this video was reported by a user, suppress it and use fallback
    if (videoInfo.hasVerifiedVideo && reportedVideos.has(videoInfo.youtubeVideoId)) {
      videoInfo = {
        hasVerifiedVideo: false,
        source: 'slideshow_fallback',
        reasonKey: 'videoReportedFallbackReason',
        reason: 'This video was reported for review. Using narrated interactive slideshow.',
        status: 'pending_review'
      };
    }

    res.json({
      success: true,
      lang,
      lesson: {
        ...(localizedLesson || lesson),
        video: videoInfo
      }
    });
  } catch (err) {
    if (next) next(err);
    else res.status(500).json({ success: false, message: err.message });
  }
}

async function reportVideo(req, res) {
  const { id } = req.params;
  const { videoId, lang = 'en' } = req.body || {};

  if (videoId) {
    reportedVideos.add(videoId);
    reportBadVideo(id, videoId);
  }

  const nextVideo = await getVideoForLesson(id, lang);

  res.json({
    success: true,
    nextVideo,
    messageKey: 'videoReportSuccessMsg',
    message: 'Thank you for reporting. This video has been hidden and replaced with the next best option.'
  });
}

function getVideoCoverage(req, res) {
  const { lang = 'en' } = req.query;
  const report = buildCoverageReport(lang);
  res.json({
    success: true,
    ...report
  });
}

async function saveCuratedVideo(req, res) {
  const { lessonId, languageCode = 'en', youtubeUrl = '' } = req.body || {};
  if (!lessonId || !youtubeUrl) {
    return res.status(400).json({ success: false, error: 'lessonId and youtubeUrl are required' });
  }
  const result = await addCuratedVideo(lessonId, languageCode, youtubeUrl);
  if (!result.success) {
    return res.status(400).json(result);
  }
  res.json(result);
}

async function triggerVideoBatch(req, res) {
  const { langs } = req.body || {};
  const result = await runQuotaSmartBatch(Array.isArray(langs) && langs.length ? langs : undefined);
  res.json({ success: true, result });
}

module.exports = {
  getAllLessons,
  getLessonById,
  reportVideo,
  getVideoCoverage,
  saveCuratedVideo,
  triggerVideoBatch
};
