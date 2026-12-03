const fs = require('fs');
const path = require('path');

const file = path.join(__dirname, 'quizQuestions.json');
const qs = JSON.parse(fs.readFileSync(file, 'utf8'));

function sanitizeText(str) {
  if (!str) return str;
  let s = str;
  // Mask any 10-digit mobile-like sequences
  s = s.replace(/\b([6-9]\d)(\d{6})(\d{2})\b/g, '$1XXXXXX$3');
  // Mask longer numeric IDs that look like phone or real accounts (10-12 digits)
  s = s.replace(/\b(\d{3})(\d{5,7})(\d{2})\b/g, '$1XXXXX$3');
  // Replace fake URLs with non-resolving RFC-2606 .example URLs
  s = s.replace(/https?:\/\/bit\.ly\/([a-zA-Z0-9_-]+)/gi, 'http://bit-ly-demo.example/$1');
  s = s.replace(/https?:\/\/bit\.do\/([a-zA-Z0-9_-]+)/gi, 'http://bit-do-demo.example/$1');
  s = s.replace(/wa\.me\/[0-9X]+/gi, 'wa-demo.example/92300XXXXX');
  s = s.replace(/t\.me\/([a-zA-Z0-9_-]+)/gi, 't-me-demo.example/$1');
  s = s.replace(/https?:\/\/([a-zA-Z0-9.-]+)(?!\.example)/gi, (match, hostPath) => {
    // split host and path
    const idx = hostPath.indexOf('/');
    if (idx === -1) return `http://${hostPath}.example`;
    const host = hostPath.slice(0, idx);
    const rest = hostPath.slice(idx);
    if (host.endsWith('.example')) return match;
    return `http://${host}.example${rest}`;
  });
  // Replace specific names
  s = s.replace(/\bRamesh Kumar\b/g, 'Delivery Partner R.K.');
  s = s.replace(/\bPriya\b/g, 'Family Friend P.');
  s = s.replace(/\bDSP Vikram Rathore\b/g, 'Officer V.R.');
  s = s.replace(/\bHR Sneha\b/g, 'HR Team');
  s = s.replace(/\bMaria\b/g, 'Recruiter M.');
  s = s.replace(/\bRamesh Store\b/g, 'Local Kirana Store');
  s = s.replace(/\bरमेश स्टोर\b/g, 'स्थानीय किराना स्टोर');
  s = s.replace(/\bరమేష్ స్టోర్\b/g, 'స్థానిక కిరాణా స్టోర్');
  s = s.replace(/\bರಮೇಶ್ ಸ್ಟೋರ್\b/g, 'ಸ್ಥಳೀಯ ಕಿರಾಣಿ ಅಂಗಡಿ');
  s = s.replace(/\bரமேஷ் ஸ்டோர்\b/g, 'உள்ளூர் மளிகை கடை');
  s = s.replace(/\bരമേഷ് സ്റ്റോർ\b/g, 'ലോക്കൽ പലചരക്ക് കട');
  s = s.replace(/\bप्रिया\b/g, 'रिश्तेदार पी.');
  s = s.replace(/http:\/\/([a-zA-Z0-9.-]+)\.example\.example/gi, 'http://$1.example');
  return s;
}

for (const q of qs) {
  q.sender = sanitizeText(q.sender);
  q.message = sanitizeText(q.message);
  q.explanation = sanitizeText(q.explanation);
  q.ruleTip = sanitizeText(q.ruleTip);
  if (q.translations) {
    for (const lang of Object.keys(q.translations)) {
      const tr = q.translations[lang];
      if (tr.message) tr.message = sanitizeText(tr.message);
      if (tr.explanation) tr.explanation = sanitizeText(tr.explanation);
      if (tr.ruleTip) tr.ruleTip = sanitizeText(tr.ruleTip);
    }
  }
  // Ensure dedicated qr_scams category for QR code scam questions
  if (['quiz-4', 'quiz-35', 'quiz-46', 'quiz-50'].includes(q.id)) {
    q.category = 'qr_scams';
  }
}

fs.writeFileSync(file, JSON.stringify(qs, null, 2), 'utf8');
console.log('Sanitized all', qs.length, 'questions.');
