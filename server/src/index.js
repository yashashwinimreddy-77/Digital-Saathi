const path = require('path');
const fs = require('fs');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const config = require('./config/env');
const errorHandler = require('./middleware/errorHandler');

const {
  getAllLessons,
  getLessonById,
  reportVideo,
  getVideoCoverage,
  saveCuratedVideo,
  triggerVideoBatch
} = require('./controllers/lessonsController');
const {
  getAllTerms,
  getTermById,
  searchDictionaryTerm,
  getDailyWords,
  localizeDictionaryTerms
} = require('./controllers/dictionaryController');
const { handleVoiceQuery, handleChatStream, handleVoiceAudio } = require('./controllers/voiceController');
const { getAllQuizQuestions, buildQuizRound, localizeQuizQuestions, checkQuizAnswer, checkSuspiciousMessage } = require('./controllers/quizController');
const { synthesizeSpeech } = require('./services/ttsService');
const { startVideoBatchScheduler } = require('./services/youtubeService');
const { translateDictionary, translateDynamic } = require('./controllers/i18nController');

const app = express();

// Security middleware
app.use(helmet({
  contentSecurityPolicy: false, // Vite dev server and YouTube embeds support
  crossOriginEmbedderPolicy: false
}));

app.use(cors({
  origin: [config.clientUrl, 'http://localhost:5173', 'http://127.0.0.1:5173'],
  credentials: true
}));

app.use(express.json({ limit: '10mb' }));

// Rate limiting (generous for elderly users, prevents abuse)
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 1500,
  message: {
    success: false,
    message: 'Too many requests. Please relax and take a break; you can continue in a few minutes.'
  }
});
app.use('/api/', limiter);

// Dedicated AI Voice Assistant rate limiter (protects Gemini quota)
const voiceLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 60, // max 60 voice/chat questions per minute per IP
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    matched: false,
    title: 'Please take a short rest',
    message: 'You have asked many questions very quickly.',
    steps: [
      '1. You have asked several questions in one minute.',
      '2. Please wait a moment and relax.',
      '3. You can ask your next question in 60 seconds.'
    ],
    speech: 'You have asked several questions very quickly. Please relax for a minute and try again.'
  }
});

// 1. Health check endpoint (Required by prompt: GET /api/health)
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    app: 'Digital Saathi Server',
    version: '1.0.0',
    mode: config.isDemoMode ? 'demo' : 'production',
    geminiConfigured: !!config.geminiApiKey,
    youtubeConfigured: !!config.youtubeApiKey,
    firebaseConfigured: !config.isDemoMode,
    timestamp: new Date().toISOString()
  });
});

// 2. Lesson routes
app.get('/api/lessons', getAllLessons);
app.get('/api/lessons/coverage', getVideoCoverage);
app.post('/api/lessons/curated', saveCuratedVideo);
app.post('/api/lessons/batch-search', triggerVideoBatch);
app.get('/api/lessons/:id', getLessonById);
app.post('/api/lessons/:id/report-video', reportVideo);

// 3. Digital dictionary routes
app.get('/api/dictionary', getAllTerms);
app.get('/api/dictionary/:id', getTermById);
app.post('/api/dictionary/search', searchDictionaryTerm);
app.post('/api/dictionary/daily', getDailyWords);
app.post('/api/dictionary/localize', localizeDictionaryTerms);

// 4. Voice assistance route (with dedicated rate limiting)
app.post('/api/voice', voiceLimiter, handleVoiceQuery);

// 4b. Streaming chat route — SSE endpoint for new chat UI
app.post('/api/chat', voiceLimiter, handleChatStream);

// 4b-audio. Multimodal Gemini audio transcription + reply (any Indian language, no pre-selection needed)
app.post('/api/voice/audio', voiceLimiter, handleVoiceAudio);

// 4c. Server-side Gemini TTS (with WAV disk & memory cache)
const ttsLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 120,
  message: { success: false, fallbackToBrowser: true, message: 'Too many audio requests, please wait a moment.' }
});

app.post('/api/tts', ttsLimiter, async (req, res) => {
  const { text = '', languageCode = 'en' } = req.body || {};
  if (!String(text).trim()) {
    return res.status(400).json({ success: false, error: 'No text provided' });
  }
  try {
    const result = await synthesizeSpeech(text, languageCode);
    res.setHeader('Content-Type', result.mimeType || 'audio/wav');
    res.setHeader('X-TTS-Source', result.cached ? 'gemini-tts-cache' : 'gemini-tts');
    res.setHeader('X-TTS-Model', result.modelUsed || 'gemini');
    res.setHeader('X-TTS-Language', languageCode);
    return res.send(result.buffer);
  } catch (err) {
    console.warn(`[TTS] Falling back to browser TTS (${err.message})`);
    return res.status(503).json({
      success: false,
      fallbackToBrowser: true,
      error: err.message
    });
  }
});

// 4d. Whole-app UI translation endpoints (cached via Gemini)
app.post('/api/i18n/translate', translateDictionary);
app.post('/api/i18n/translate-dynamic', translateDynamic);

// 5. Cyber Shield quiz routes
app.get('/api/quiz', getAllQuizQuestions);
app.post('/api/quiz/round', buildQuizRound);
app.post('/api/quiz/localize', localizeQuizQuestions);
app.post('/api/quiz/check', checkQuizAnswer);
app.post('/api/quiz/check-message', checkSuspiciousMessage);

// 6. Serve built React frontend (client/dist) in single-service production deployments
const clientDistDir = path.resolve(__dirname, '../../client/dist');
if (fs.existsSync(clientDistDir)) {
  app.use(express.static(clientDistDir));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api/')) return next();
    res.sendFile(path.join(clientDistDir, 'index.html'));
  });
}

// Error handler
app.use(errorHandler);

let server = null;
if (require.main === module) {
  server = app.listen(config.port, '0.0.0.0', () => {
    console.log(`========================================================`);
    console.log(`  Digital Saathi Backend Server running on port ${config.port}`);
    console.log(`  Health Check: http://localhost:${config.port}/api/health`);
    console.log(`  Mode: ${config.isDemoMode ? 'DEMO MODE (Zero API Keys Required)' : 'Production'}`);
    console.log(`========================================================`);
    startVideoBatchScheduler();
  });

  // Handle graceful shutdown
  process.on('SIGTERM', () => {
    if (server) {
      server.close(() => {
        console.log('[INFO] Server gracefully terminated.');
      });
    }
  });

  process.on('SIGINT', () => {
    if (server) {
      server.close(() => {
        console.log('[INFO] Server closed on manual interrupt.');
      });
    }
  });
}

module.exports = app;

