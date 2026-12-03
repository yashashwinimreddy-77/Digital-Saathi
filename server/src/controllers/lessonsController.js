const seedLessons = require('../data/seedLessons.json');
const { getVideoForLesson } = require('../services/youtubeService');

// In-memory reported videos store (for demo mode)
const reportedVideos = new Set();

function getAllLessons(req, res) {
  const { category, level } = req.query;
  let filtered = [...seedLessons];

  if (category) {
    filtered = filtered.filter(l => l.category === category);
  }

  if (level) {
    filtered = filtered.filter(l => l.level === level);
  }

  const summaries = filtered.map(lesson => ({
    id: lesson.id,
    title: lesson.title,
    category: lesson.category,
    level: lesson.level,
    summary: lesson.summary,
    estimatedMinutes: lesson.estimatedMinutes,
    icon: lesson.icon,
    stepCount: lesson.steps.length
  }));

  res.json({
    success: true,
    total: summaries.length,
    lessons: summaries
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

    let videoInfo = await getVideoForLesson(id, lang);

    // If this video was reported by a user, suppress it and use fallback
    if (videoInfo.hasVerifiedVideo && reportedVideos.has(videoInfo.youtubeVideoId)) {
      videoInfo = {
        hasVerifiedVideo: false,
        source: 'slideshow_fallback',
        reason: 'This video was reported for review. Using narrated interactive slideshow.',
        status: 'pending_review'
      };
    }

    res.json({
      success: true,
      lesson: {
        ...lesson,
        video: videoInfo
      }
    });
  } catch (err) {
    if (next) next(err);
    else res.status(500).json({ success: false, message: err.message });
  }
}

function reportVideo(req, res) {
  const { id } = req.params;
  const { videoId, reason = 'Not relevant' } = req.body;

  if (videoId) {
    reportedVideos.add(videoId);
  }

  res.json({
    success: true,
    message: 'Thank you for reporting. This video has been temporarily hidden and flagged for admin review.'
  });
}

module.exports = {
  getAllLessons,
  getLessonById,
  reportVideo
};
