/**
 * Fast Streaming Text-to-Speech (TTS) Service for Digital Saathi
 * - Streams sentence-by-sentence so the first spoken sound starts in < 2-3 seconds.
 * - Uses the quickest correct voice for the language:
 *     1) Installed browser voice matching exact language (0ms latency)
 *     2) Otherwise server Gemini TTS (/api/tts) per sentence, prefetching the next sentence while the current plays.
 * - Never uses an English voice for a non-English answer.
 * - Caches audio URLs on client + WAVs on server.
 */

const LANG_LOCALE_MAP = {
  en: 'en-IN', kn: 'kn-IN', hi: 'hi-IN', ta: 'ta-IN', te: 'te-IN',
  bn: 'bn-IN', mr: 'mr-IN', gu: 'gu-IN', ml: 'ml-IN', pa: 'pa-IN',
  or: 'or-IN', as: 'as-IN', ur: 'ur-IN', sa: 'sa-IN', ks: 'ks-IN',
  sd: 'sd-IN', ne: 'ne-NP', kok: 'kok-IN', mai: 'mai-IN', mni: 'mni-IN',
  brx: 'brx-IN', doi: 'doi-IN', sat: 'sat-IN'
};

const NO_VOICE_MESSAGES = {
  en: 'Voice reading is not available for English on this device. Please read the large text below.',
  hi: 'इस डिवाइस पर हिन्दी में आवाज़ उपलब्ध नहीं है। कृपया नीचे बड़े अक्षरों में जवाब पढ़ें।',
  te: 'ఈ పరికరంలో తెలుగులో వాయిస్ అందుబాటులో లేదు. దయచేసి కింద పెద్ద అక్షరాలలో ఉన్న సమాధానాన్ని చదవండి.',
  kn: 'ಈ ಸಾಧನದಲ್ಲಿ ಕನ್ನಡ ಧ್ವನಿ ಲಭ್ಯವಿಲ್ಲ. ದಯವಿಟ್ಟು ಕೆಳಗಿನ ದೊಡ್ಡ ಅಕ್ಷರಗಳ ಉತ್ತರವನ್ನು ಓದಿ.',
  ta: 'இந்த சாதனத்தில் தமிழ் குரல் இல்லை. கீழே பெரிய எழுத்துகளில் உள்ள பதிலைப் படிக்கவும்.',
  ml: 'ഈ ഉപകരണത്തിൽ മലയാളം ശബ്ദം ലഭ്യമല്ല. താഴെ വലിയ അക്ഷരങ്ങളിലുള്ള ഉത്തരം വായിക്കുക.',
  mr: 'या डिव्हाइसवर मराठी आवाज उपलब्ध नाही. कृपया खाली मोठ्या अक्षरांतील उत्तर वाचा.',
  bn: 'এই ডিভাইসে বাংলা ভয়েস নেই। অনুগ্রহ করে নিচে বড় অক্ষরে উত্তরটি পড়ুন।',
  gu: 'આ ઉપકરણ પર ગુજરાતી અવાજ ઉપલબ્ધ નથી. કૃપા કરીને નીચે મોટા અક્ષરોમાં જવાબ વાંચો.',
  pa: 'ਇਸ ਡਿਵਾਈਸ ਤੇ ਪੰਜਾਬੀ ਆਵਾਜ਼ ਉਪਲਬਧ ਨਹੀਂ ਹੈ। ਕਿਰਪਾ ਕਰਕੇ ਹੇਠਾਂ ਵੱਡੇ ਅੱਖਰਾਂ ਵਿੱਚ ਜਵਾਬ ਪੜ੍ਹੋ।',
  or: 'ଏହି ଡିଭାଇସ୍‌ରେ ଓଡ଼ିଆ ସ୍ୱର ଉପଲବ୍ଧ ନାହିଁ। ଦୟାକରି ତଳେ ବଡ଼ ଅକ୍ଷରରେ ଉତ୍ତର ପଢ଼ନ୍ତୁ।',
  as: 'এই ডিভাইচত অসমীয়া মাত উপলব্ধ নহয়। অনুগ্ৰহ কৰি তলত ডাঙৰ আখৰত উত্তৰ পঢ়ক।',
  ur: 'اس ڈیوائس پر اردو آواز دستیاب نہیں ہے۔ براہ کرم نیچے بڑے حروف میں جواب پڑھیں۔',
  sa: 'अस्मिन् यन्त्रे संस्कृतवाणी न लभ्यते। कृपया अधः बृहत्-अक्षरेषु उत्तरं पठतु।',
  ks: 'یَتھ آلس مَنٛز کٲشُر آواز دٔستِیاب نٔہ چھُ۔ مِہربٲنی کٔرِتھ بۄن بٔڑؠن حَرفَن مَنٛز جَواب پٔرِو۔',
  sd: 'هن ڊيوائس تي سنڌي آواز دستياب ناهي. مهرباني ڪري هيٺ وڏن اکرن ۾ جواب پڙهو.',
  ne: 'यस उपकरणमा नेपाली आवाज उपलब्ध छैन। कृपया तलका ठूला अक्षरमा उत्तर पढ्नुहोस्।',
  kok: 'ह्या उपकरणांत कोंकणी आवाज उपलब्ध ना। उपकार करून सकयल व्हड अक्षरांनी जाप वाचात.',
  mai: 'एहि उपकरण पर मैथिली आवाज उपलब्ध नहि अछि। कृपया नीचाँ पैघ अक्षर मे उत्तर पढ़ू।',
  mni: 'মসিগী দিভাইস অসিদা মৈতৈলোন্‌গী খোল্লাউ ফংদ্রে। চানবিদুনা মখাদা অচৌবা ময়েকশিংদা পাউখুম অদু পাবীয়ু।',
  brx: 'बे डिभाइसाव बर’ रावनि खोनासंनाय मोना। अननानै गाहायाव गेदेर हांखोआव फिननायखौ फराय।',
  doi: 'इस डिवाइस पर डोगरी आवाज उपलब्ध नेईं ऐ। कृपया थल्ले बड्डे अक्खरें च जवाब पढ़ो।',
  sat: 'ᱱᱚᱣᱟ ᱰᱤᱵᱷᱟᱭᱤᱥ ᱨᱮ ᱥᱟᱱᱛᱟᱲᱤ ᱟᱲᱟᱝ ᱵᱟᱹᱱᱩᱜᱼᱟ ᱾ ᱫᱟᱭᱟ ᱠᱟᱛᱷᱟ ᱞᱟᱛᱟᱨ ᱨᱮ ᱢᱟᱨᱟᱝ ᱟᱠᱷᱚᱨ ᱛᱮ ᱚᱞ ᱟᱠᱟᱱ ᱛᱮᱞᱟ ᱯᱟᱲᱦᱟᱣ ᱢᱮ ᱾'
};

function cleanForSpeech(text) {
  return String(text || '')
    .replace(/\*\*/g, '')
    .replace(/^#+\s*/gm, '')
    .replace(/[`*_~]/g, '')
    .replace(/⚠️|🤝|🎙️|🔒|📷|📹|🔑|💳|🚆|🗺️|📋|🔊|🔇|⚠/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

class TTSService {
  constructor() {
    this.currentText = '';
    this.currentLang = 'en';
    this.currentSpeed = 'normal';
    this.synth = typeof window !== 'undefined' ? window.speechSynthesis : null;
    this.activeAudio = null;
    this.audioUrlCache = new Map();
    this.pendingFetches = new Map();
    this.speakSeq = 0;
    this.lastVoiceInfo = { source: null, lang: null };
    this.geminiTtsBlockedUntil = 0;
  }

  isSupported() {
    return Boolean(typeof window !== 'undefined' && (window.Audio || (window.speechSynthesis && window.SpeechSynthesisUtterance)));
  }

  isBrowserSpeechSupported() {
    return Boolean(typeof window !== 'undefined' && window.speechSynthesis && window.SpeechSynthesisUtterance);
  }

  getTargetLocale(langCode = 'en') {
    const base = String(langCode || 'en').toLowerCase().split('-')[0];
    return LANG_LOCALE_MAP[base] || `${base}-IN`;
  }

  findBestVoice(langCode = 'en') {
    if (!this.isBrowserSpeechSupported()) return null;
    const voices = this.synth.getVoices ? this.synth.getVoices() : [];
    if (!voices || voices.length === 0) return null;

    const targetLocale = this.getTargetLocale(langCode).toLowerCase();
    const base = String(langCode || 'en').toLowerCase().split('-')[0];

    const candidates = voices.filter(v => {
      const vl = (v.lang || '').toLowerCase();
      return vl === targetLocale || vl.startsWith(`${base}-`) || vl === base;
    });

    if (candidates.length === 0) return null;

    candidates.sort((a, b) => {
      const score = (v) => {
        let s = 0;
        if ((v.lang || '').toLowerCase() === targetLocale) s += 10;
        if (/google|microsoft|natural|neural/i.test(v.name || '')) s += 5;
        if (v.localService) s += 2;
        return s;
      };
      return score(b) - score(a);
    });

    return candidates[0];
  }

  hasVoiceForLanguage(langCode = 'en') {
    if (!this.isBrowserSpeechSupported()) return { supported: false, voicesLoaded: false, hasVoice: false };
    const voices = this.synth.getVoices ? this.synth.getVoices() : [];
    if (!voices || voices.length === 0) {
      return { supported: true, voicesLoaded: false, hasVoice: true };
    }
    const best = this.findBestVoice(langCode);
    return { supported: true, voicesLoaded: true, hasVoice: Boolean(best) };
  }

  getNoVoiceMessage(langCode = 'en') {
    const base = String(langCode || 'en').toLowerCase().split('-')[0];
    return NO_VOICE_MESSAGES[base] || NO_VOICE_MESSAGES.en;
  }

  getSpeedRate(speed = this.currentSpeed) {
    return speed === 'slow' ? 0.72 : 1.0;
  }

  stop() {
    this.speakSeq += 1;
    if (this.activeAudio) {
      try {
        this.activeAudio.pause();
        this.activeAudio.currentTime = 0;
      } catch {
        // Safe catch
      }
      this.activeAudio = null;
    }
    if (this.synth) {
      try {
        this.synth.cancel();
      } catch {
        // Safe catch
      }
    }
  }

  splitIntoChunks(text, maxLen = 170) {
    const clean = cleanForSpeech(text);
    if (!clean) return [];
    const sentences = clean.split(/(?<=[.!?।॥])\s+|\n+/).filter(Boolean);
    const chunks = [];
    let current = '';
    for (const s of sentences) {
      if ((current + ' ' + s).trim().length <= maxLen) {
        current = (current + ' ' + s).trim();
      } else {
        if (current) chunks.push(current);
        current = s;
      }
    }
    if (current) chunks.push(current);
    return chunks;
  }

  /**
   * Fetch & cache Gemini TTS audio URL for a single sentence (deduped in-flight)
   */
  async fetchSentenceAudioUrl(sentence, langCode) {
    const clean = cleanForSpeech(sentence);
    if (!clean) return null;
    const cacheKey = `${langCode}::${clean}`;

    if (this.audioUrlCache.has(cacheKey)) {
      return { url: this.audioUrlCache.get(cacheKey), source: 'gemini-tts-cache' };
    }
    if (Date.now() < this.geminiTtsBlockedUntil) {
      throw new Error('Gemini TTS temporarily cooling down');
    }
    if (this.pendingFetches.has(cacheKey)) {
      return this.pendingFetches.get(cacheKey);
    }

    const promise = (async () => {
      const res = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: clean, languageCode: langCode })
      });
      if (!res.ok) {
        if (res.status === 429 || res.status === 503) {
          this.geminiTtsBlockedUntil = Date.now() + 60000;
        }
        throw new Error(`TTS HTTP ${res.status}`);
      }
      const source = res.headers.get('X-TTS-Source') || 'gemini-tts';
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      if (this.audioUrlCache.size >= 80) {
        const oldestKey = this.audioUrlCache.keys().next().value;
        const oldestUrl = this.audioUrlCache.get(oldestKey);
        if (oldestUrl) URL.revokeObjectURL(oldestUrl);
        this.audioUrlCache.delete(oldestKey);
      }
      this.audioUrlCache.set(cacheKey, url);
      return { url, source };
    })().finally(() => {
      this.pendingFetches.delete(cacheKey);
    });

    this.pendingFetches.set(cacheKey, promise);
    return promise;
  }

  playBrowserSentence(sentence, langCode, speed, seq) {
    return new Promise((resolve, reject) => {
      if (seq !== this.speakSeq || !this.isBrowserSpeechSupported()) {
        return reject(new Error('cancelled'));
      }
      const bestVoice = this.findBestVoice(langCode);
      const base = String(langCode || 'en').toLowerCase().split('-')[0];
      if (!bestVoice && base !== 'en') {
        return reject(new Error('no_browser_voice'));
      }
      const utterance = new SpeechSynthesisUtterance(cleanForSpeech(sentence));
      utterance.lang = this.getTargetLocale(langCode);
      utterance.rate = speed === 'slow' ? 0.68 : 0.95;
      utterance.pitch = 1.0;
      if (bestVoice) utterance.voice = bestVoice;

      utterance.onend = () => resolve({ source: 'browser-tts', lang: utterance.lang });
      utterance.onerror = () => reject(new Error('browser_tts_error'));
      try {
        this.synth.speak(utterance);
      } catch (e) {
        reject(e);
      }
    });
  }

  playAudioUrl(url, speed, seq) {
    return new Promise((resolve, reject) => {
      if (seq !== this.speakSeq) return reject(new Error('cancelled'));
      const audio = new Audio(url);
      audio.playbackRate = speed === 'slow' ? 0.78 : 1.0;
      this.activeAudio = audio;
      audio.onended = () => {
        if (this.activeAudio === audio) this.activeAudio = null;
        resolve();
      };
      audio.onerror = () => {
        if (this.activeAudio === audio) this.activeAudio = null;
        reject(new Error('audio_play_error'));
      };
      audio.play().catch(reject);
    });
  }

  /**
   * Create a streaming sentence queue for real-time SSE replies.
   * Starts speaking as soon as the first sentence arrives (< 2-3s),
   * and prefetches the next sentence's audio while the current one plays.
   */
  createStreamQueue(initialLangCode = 'en', speed = 'normal', onFirstStart = null, onAllDone = null) {
    this.stop();
    const seq = this.speakSeq;
    let langCode = initialLangCode;
    let buffer = '';
    const queue = [];
    let isFinished = false;
    let isPlaying = false;
    let startedAny = false;
    let fullText = '';

    const processNext = async () => {
      if (seq !== this.speakSeq || isPlaying) return;
      if (queue.length === 0) {
        if (isFinished && onAllDone) {
          onAllDone({ played: startedAny, source: this.lastVoiceInfo.source, lang: this.getTargetLocale(langCode) });
        }
        return;
      }

      isPlaying = true;
      const sentence = queue.shift();
      const hasBrowserVoice = Boolean(this.findBestVoice(langCode));

      // Prefetch next sentence if using server Gemini TTS
      if (!hasBrowserVoice && queue.length > 0) {
        this.fetchSentenceAudioUrl(queue[0], langCode).catch(() => {});
      }

      try {
        if (hasBrowserVoice) {
          this.lastVoiceInfo = { source: 'browser-tts', lang: this.getTargetLocale(langCode) };
          if (!startedAny) {
            startedAny = true;
            if (onFirstStart) onFirstStart({ source: 'browser-tts', lang: this.getTargetLocale(langCode) });
          }
          await this.playBrowserSentence(sentence, langCode, speed, seq);
        } else {
          const audioRes = await this.fetchSentenceAudioUrl(sentence, langCode);
          if (seq !== this.speakSeq) return;
          if (audioRes?.url) {
            this.lastVoiceInfo = { source: audioRes.source, lang: this.getTargetLocale(langCode) };
            if (!startedAny) {
              startedAny = true;
              if (onFirstStart) onFirstStart({ source: audioRes.source, lang: this.getTargetLocale(langCode) });
            }
            // Prefetch next sentence while this one plays
            if (queue.length > 0) {
              this.fetchSentenceAudioUrl(queue[0], langCode).catch(() => {});
            }
            await this.playAudioUrl(audioRes.url, speed, seq);
          }
        }
      } catch {
        // If Gemini TTS failed, try browser fallback only if matching language voice exists
        if (seq === this.speakSeq && this.findBestVoice(langCode)) {
          try {
            if (!startedAny) {
              startedAny = true;
              if (onFirstStart) onFirstStart({ source: 'browser-tts', lang: this.getTargetLocale(langCode) });
            }
            await this.playBrowserSentence(sentence, langCode, speed, seq);
          } catch {
            // Skip failed sentence
          }
        }
      } finally {
        isPlaying = false;
        if (seq === this.speakSeq) {
          processNext();
        }
      }
    };

    const enqueueSentence = (s) => {
      const clean = cleanForSpeech(s);
      if (!clean) return;
      queue.push(clean);
      processNext();
    };

    return {
      setLanguage: (newLang) => {
        if (newLang) langCode = newLang;
      },
      pushChunk: (chunk) => {
        if (seq !== this.speakSeq || !chunk) return;
        fullText += chunk;
        buffer += chunk;

        // Extract complete sentences (and for very first utterance, also split on newline or long clause >= 45 chars)
        while (true) {
          const match = buffer.match(/^([\s\S]*?(?:[.!?।॥]\s+|\n+))/);
          if (match) {
            const sentence = match[1].trim();
            buffer = buffer.slice(match[0].length);
            if (sentence) enqueueSentence(sentence);
          } else if (!startedAny && buffer.length >= 55) {
            const commaIdx = buffer.search(/[,;:]\s+/);
            if (commaIdx > 20) {
              const part = buffer.slice(0, commaIdx + 1).trim();
              buffer = buffer.slice(commaIdx + 1).trimStart();
              if (part) enqueueSentence(part);
              continue;
            }
            break;
          } else {
            break;
          }
        }
      },
      finish: (finalLangCode) => {
        if (seq !== this.speakSeq) return;
        if (finalLangCode) langCode = finalLangCode;
        this.currentText = fullText.trim();
        this.currentLang = langCode;
        this.currentSpeed = speed;
        if (buffer.trim()) {
          enqueueSentence(buffer.trim());
          buffer = '';
        }
        isFinished = true;
        if (!isPlaying && queue.length === 0 && onAllDone) {
          onAllDone({ played: startedAny, source: this.lastVoiceInfo.source, lang: this.getTargetLocale(langCode) });
        }
      }
    };
  }

  /**
   * Speak a complete message fast (sentence-by-sentence with prefetching).
   */
  async speak(text, langCode = 'en', speed = 'normal', onStart = null, onEnd = null) {
    const raw = String(text || '').trim();
    if (!raw) {
      if (onEnd) onEnd({ played: false, reason: 'empty' });
      return false;
    }

    const q = this.createStreamQueue(langCode, speed, onStart, onEnd);
    const chunks = this.splitIntoChunks(raw);
    for (const c of chunks) {
      q.pushChunk(c + ' ');
    }
    q.finish(langCode);
    return true;
  }

  repeat(textOrOnStart = null, langOrOnEnd = null, speed = 'normal', onStart = null, onEnd = null) {
    if (typeof textOrOnStart === 'string') {
      return this.speak(textOrOnStart, langOrOnEnd || this.currentLang, speed || this.currentSpeed, onStart, onEnd);
    }
    if (this.currentText) {
      return this.speak(this.currentText, this.currentLang, this.currentSpeed, textOrOnStart, langOrOnEnd);
    }
    return false;
  }
}

export const ttsService = new TTSService();
export default ttsService;
