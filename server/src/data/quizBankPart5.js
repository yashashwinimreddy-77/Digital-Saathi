/**
 * Generates batches 5 to 12 (questions 36 to 85)
 * Brings total to 85 questions: Exactly 34 Real (40.0%) and 51 Fake (60.0%)
 */

const fs = require('fs');
const path = require('path');

const { allQuestions } = require('./quizBankPart4');

const remainingQuestions = [
  // ==========================================
  // 5. FAKE JOB OFFERS (7 questions: 7 Fake) (quiz-36 to quiz-42)
  // ==========================================
  {
    id: "quiz-36",
    category: "job_offers",
    sender: "Telegram Message from HR Sneha",
    message: "Work from Home Part-Time Job: Earn Rs 3,000 to Rs 8,000 daily simply by liking YouTube videos and rating hotels on Google Maps. No experience needed. Join Telegram channel: t.me/easy-earn-india",
    isReal: false,
    explanation: "This is the classic 'Task Scam'. Scammers pay small sums (Rs 150) at first to gain your trust, then demand thousands in 'prepaid investment tasks' before stealing everything.",
    ruleTip: "No legitimate company pays Rs 5,000 a day to click 'Like' on YouTube videos.",
    translations: {
      hi: {
        message: "वर्क फ्रॉम होम: यूट्यूब वीडियो लाइक करके और होटल को रेटिंग देकर रोजाना 3,000 से 8,000 रुपये कमाएं। किसी अनुभव की जरूरत नहीं। टेलीग्राम से जुड़ें।",
        explanation: "यह प्रसिद्ध 'टास्क स्कैम' है। पहले विश्वास जीतने के लिए 100-200 रुपये देते हैं, फिर टास्क के नाम पर हजारों रुपये ऐंठ लेते हैं।",
        ruleTip: "यूट्यूब वीडियो लाइक करने के लिए कोई भी असली कंपनी 5,000 रुपये रोज नहीं देती।"
      },
      te: {
        message: "వర్క్ ఫ్రమ్ హోమ్: యూట్యూబ్ వీడియోలను లైక్ చేయడం ద్వారా రోజుకు రూ. 3,000 నుండి రూ. 8,000 సంపాదించండి. టెలిగ్రామ్ ఛానెల్‌లో చేరండి.",
        explanation: "ఇది 'టాస్క్ స్కామ్'. మొదట్లో చిన్న మొత్తం ఇచ్చి, తర్వాత వేలాది రూపాయలు పెట్టుబడి పెట్టించి మోసం చేస్తారు.",
        ruleTip: "వీడియోలను లైక్ చేసినందుకు ఎవరూ రోజుకు వేల రూపాయలు ఇవ్వరు."
      },
      kn: {
        message: "ಮನೆಯಿಂದಲೇ ಕೆಲಸ: ಯೂಟ್ಯೂಬ್ ವೀಡಿಯೊ ಲೈಕ್ ಮಾಡುವ ಮೂಲಕ ದಿನಕ್ಕೆ ರೂ 3,000 ರಿಂದ 8,000 ಗಳಿಸಿ. ಟೆಲಿಗ್ರಾಂ ಚಾನೆಲ್ ಸೇರಿ.",
        explanation: "ಇದು ಕುಖ್ಯಾತ 'ಟಾಸ್ಕ್ ಸ್ಕ್ಯಾಮ್'. ಮೊದಲು ಸ್ವಲ್ಪ ಹಣ ಕೊಟ್ಟು ಆಮಿಷವೊಡ್ಡಿ ನಂತರ ಲಕ್ಷಾಂತರ ರೂಪಾಯಿ ಲೂಟಿ ಮಾಡುತ್ತಾರೆ.",
        ruleTip: "ವೀಡಿಯೊ ಲೈಕ್ ಮಾಡಲು ಯಾರೂ ದಿನಕ್ಕೆ ಸಾವಿರಾರು ರೂಪಾಯಿ ನೀಡುವುದಿಲ್ಲ."
      },
      ta: {
        message: "வீட்டிலிருந்தே வேலை: யூடியூப் வீடியோக்களை லைக் செய்து தினமும் ரூ. 3,000 முதல் 8,000 வரை சம்பாதிக்கலாம். டெலிகிராமில் இணையவும்.",
        explanation: "இது 'டாஸ்க் மோசடி'. முதலில் சிறு தொகை தந்து ஏமாற்றி, பின்னர் பெரும் தொகையை பறித்து விடுவார்கள்.",
        ruleTip: "வீடியோ லைக் செய்வதற்கு யாரும் இவ்வளவு பணம் தர மாட்டார்கள்."
      },
      ml: {
        message: "വർക്ക് ഫ്രം ഹോം: യൂട്യൂബ് വീഡിയോകൾ ലൈക്ക് ചെയ്ത് ദിവസവും 3,000 മുതൽ 8,000 രൂപ വരെ നേടൂ. ടെലിഗ്രാമിൽ ചേരൂ.",
        explanation: "ഇത് ടാസ്ക് തട്ടിപ്പാണ്. തുടക്കത്തിൽ ചെറിയ തുക തന്ന് വിശ്വസിപ്പിച്ച് പിന്നീട് പണം തട്ടും.",
        ruleTip: "വീഡിയോ ലൈക്ക് ചെയ്യാൻ ആരും ഇത്രയും പണം നൽകില്ല."
      }
    }
  },
  {
    id: "quiz-37",
    category: "job_offers",
    sender: "SMS from VK-AIRIND",
    message: "Air India Recruitment: Selected for Ground Staff Supervisor post (Salary: Rs 45,000/month). Deposit Rs 2,800 for uniform & medical verification to proceed: http://airindia-careers.site",
    isReal: false,
    explanation: "Airlines and reputed companies never charge candidates money for uniforms or medical exams via random SMS links.",
    ruleTip: "Real job recruiters NEVER ask candidates to pay money for interviews or uniforms.",
    translations: {
      hi: {
        message: "एयर इंडिया भर्ती: ग्राउंड स्टाफ पद हेतु चयन हुआ (वेतन: 45,000 रुपये/माह)। वर्दी और मेडिकल जांच के लिए 2,800 रुपये जमा करें: http://airindia-careers.site",
        explanation: "एयर इंडिया कभी भी वर्दी या मेडिकल जांच के नाम पर किसी से पैसे नहीं मांगती। यह नौकरी का झांसा है।",
        ruleTip: "सच्ची कंपनियां नौकरी या इंटरव्यू के लिए कभी भी पैसे नहीं मांगतीं।"
      },
      te: {
        message: "ఎయిర్ ఇండియా రిక్రూట్‌మెంట్: గ్రౌండ్ స్టాఫ్ ఉద్యోగానికి ఎంపికయ్యారు (జీతం: రూ. 45,000). యూనిఫాం కోసం రూ. 2,800 చెల్లించండి.",
        explanation: "ఎయిర్‌లైన్స్ ఎప్పుడూ యూనిఫాం లేదా మెడికల్ పేరుతో డబ్బులు అడగవు.",
        ruleTip: "నిజమైన ఉద్యోగాలకు ఎప్పుడూ ముందుగా డబ్బులు కట్టాల్సిన అవసరం లేదు."
      },
      kn: {
        message: "ಏರ್ ಇಂಡಿಯಾ ಉದ್ಯೋಗ: ಗ್ರೌಂಡ್ ಸ್ಟಾಫ್ ಕೆಲಸಕ್ಕೆ ಆಯ್ಕೆಯಾಗಿದ್ದೀರಿ (ವೇತನ: ರೂ 45,000). ಸಮವಸ್ತ್ರಕ್ಕಾಗಿ ರೂ 2,800 ಪಾವತಿಸಿ.",
        explanation: "ಯಾವುದೇ ವಿಮಾನಯಾನ ಸಂಸ್ಥೆ ಯೂನಿಫಾರ್ಮ್‌ಗಾಗಿ ಹಣ ಕೇಳುವುದಿಲ್ಲ.",
        ruleTip: "ನೈಜ ಉದ್ಯೋಗ ನೀಡುವವರು ಅಭ್ಯರ್ಥಿಗಳಿಂದ ಎಂದಿಗೂ ಹಣ ಪಡೆಯುವುದಿಲ್ಲ."
      },
      ta: {
        message: "ஏர் இந்தியா வேலைவாய்ப்பு: தரைப்படை மேற்பார்வையாளர் பணிக்கு தேர்வு (சம்பளம்: ரூ. 45,000). சீருடைக்காக ரூ. 2,800 செலுத்தவும்.",
        explanation: "விமான நிறுவனங்கள் ஒருபோதும் சீருடைக்கு பணம் கேட்காது.",
        ruleTip: "உண்மையான நிறுவனங்கள் வேலைக்கு பணம் கேட்பதில்லை."
      },
      ml: {
        message: "എയർ ഇന്ത്യ റിക്രൂട്ട്മെന്റ്: ജോലിക്ക് തിരഞ്ഞെടുക്കപ്പെട്ടു (ശമ്പളം: 45,000 രൂപ). യൂണിഫോമിനായി 2,800 രൂപ അടയ്ക്കുക.",
        explanation: "യഥാർത്ഥ കമ്പനികൾ ജോലിക്ക് മുൻകൂറായി പണം ചോദിക്കില്ല.",
        ruleTip: "ജോലിക്കായി പണം നൽകരുത്."
      }
    }
  },
  {
    id: "quiz-38",
    category: "job_offers",
    sender: "WhatsApp (+91 99000-XXXXX)",
    message: "Hello dear, I am Maria from Amazon Global HR. We have opening for data typing. Daily 2 hours typing work on your phone pays Rs 15,000 weekly. Pay registration deposit Rs 499 to start.",
    isReal: false,
    explanation: "Data entry and typing scams collect 'registration deposits' from thousands of victims before vanishing without providing any work.",
    ruleTip: "Never pay a 'registration deposit' or 'security deposit' to get freelance work.",
    translations: {
      hi: {
        message: "अमेज़न एचआर: डेटा टाइपिंग का काम। फोन पर रोजाना 2 घंटे टाइपिंग करके हर हफ्ते 15,000 रुपये कमाएं। शुरू करने के लिए 499 रुपये रजिस्ट्रेशन फीस दें।",
        explanation: "टाइपिंग और डेटा एंट्री के नाम पर 500 रुपये रजिस्ट्रेशन फीस लेकर ठग गायब हो जाते हैं।",
        ruleTip: "कोई भी काम शुरू करने के लिए कभी 'रजिस्ट्रेशन फीस' या सिक्योरिटी डिपॉजिट न दें।"
      },
      te: {
        message: "అమెజాన్ హెచ్ఆర్: డేటా టైపింగ్ పని. రోజుకు 2 గంటలు పని చేసి వారానికి రూ. 15,000 సంపాదించండి. రూ. 499 రిజిస్ట్రేషన్ ఫీజు చెల్లించండి.",
        explanation: "రిజిస్ట్రేషన్ ఫీజు పేరుతో డబ్బులు వసూలు చేసి మోసం చేస్తారు.",
        ruleTip: "పని పొందడానికి ఎప్పుడూ రిజిస్ట్రేషన్ డిపాజిట్ చెల్లించవద్దు."
      },
      kn: {
        message: "ಡೇಟಾ ಟೈಪಿಂಗ್ ಕೆಲಸ: ದಿನಕ್ಕೆ 2 ಗಂಟೆ ಕೆಲಸ ಮಾಡಿ ವಾರಕ್ಕೆ ರೂ 15,000 ಗಳಿಸಿ. ಪ್ರಾರಂಭಿಸಲು ರೂ 499 ನೋಂದಣಿ ಶುಲ್ಕ ಪಾವತಿಸಿ.",
        explanation: "ನೋಂದಣಿ ಶುಲ್ಕ ಪಡೆದು ವಂಚಿಸುವ ನಕಲಿ ಕೆಲಸದ ಜಾಲವಿದು.",
        ruleTip: "ಕೆಲಸ ಪಡೆಯಲು ಎಂದಿಗೂ ನೋಂದಣಿ ಠೇವಣಿ ನೀಡಬೇಡಿ."
      },
      ta: {
        message: "டேட்டா டைப்பிங் வேலை: வாரத்திற்கு ரூ. 15,000 சம்பாதிக்கலாம். தொடங்க ரூ. 499 பதிவு கட்டணம் செலுத்தவும்.",
        explanation: "பதிவுக் கட்டணம் வசூலித்து ஏமாற்றும் போலி வேலை வாய்ப்பு.",
        ruleTip: "வேலைக்காக முன்பணம் செலுத்தாதீர்கள்."
      },
      ml: {
        message: "ഡാറ്റാ ടൈപ്പിംഗ് ജോലി: ആഴ്ചയിൽ 15,000 രൂപ നേടാം. തുടങ്ങാൻ 499 രൂപ രജിസ്ട്രേഷൻ ഫീസ് അടയ്ക്കുക.",
        explanation: "രജിസ്ട്രേഷൻ ഫീസ് വാങ്ങി പറ്റിക്കുന്ന തട്ടിപ്പാണിത്.",
        ruleTip: "ജോലി ലഭിക്കാൻ രജിസ്ട്രേഷൻ ഫീസ് നൽകരുത്."
      }
    }
  },
  {
    id: "quiz-39",
    category: "job_offers",
    sender: "SMS from VM-INDPOST",
    message: "Indian Postal Department GDS Bharti 2026: Direct selection based on 10th marks. No exam required. Download joining letter & pay Rs 1,150 stamp duty: http://indiapost-bharti.site",
    isReal: false,
    explanation: "Government jobs are never issued through direct SMS links with instant joining letters requiring 'stamp duty' payment.",
    ruleTip: "Official postal vacancies are hosted only on indiapost.gov.in.",
    translations: {
      hi: {
        message: "भारतीय डाक विभाग जीडीएस भर्ती 2026: 10वीं के अंकों के आधार पर सीधा चयन। कोई परीक्षा नहीं। जॉइनिंग लेटर डाउनलोड करें और 1,150 रुपये स्टांप शुल्क भरें: http://indiapost-bharti.site",
        explanation: "सरकारी नौकरी कभी भी सीधे एसएमएस लिंक पर स्टांप शुल्क मांगकर नहीं दी जाती।",
        ruleTip: "डाक विभाग की सभी भर्तियां केवल indiapost.gov.in पर आती हैं।"
      },
      te: {
        message: "తపాలా శాఖలో ఉద్యోగం: పరీక్ష లేకుండా నేరుగా ఎంపిక. జాయినింగ్ లెటర్ కోసం రూ. 1,150 స్టాంప్ డ్యూటీ చెల్లించండి.",
        explanation: "ప్రభుత్వ ఉద్యోగాలను ఎవరూ SMS లింకులలో డబ్బులు తీసుకుని ఇవ్వరు.",
        ruleTip: "అధికారిక రిక్రూట్‌మెంట్ indiapost.gov.in లో మాత్రమే ఉంటుంది."
      },
      kn: {
        message: "ಅಂಚೆ ಇಲಾಖೆ ನೇರ ನೇಮಕಾತಿ: ಪರೀಕ್ಷೆ ಇಲ್ಲದೆ ಆಯ್ಕೆ. ಜಾಯಿನಿಂಗ್ ಲೆಟರ್‌ಗಾಗಿ ರೂ 1,150 ಸ್ಟ್ಯಾಂಪ್ ಡ್ಯೂಟಿ ಪಾವತಿಸಿ.",
        explanation: "ಸರ್ಕಾರಿ ಉದ್ಯೋಗ ನೀಡಲು SMS ನಲ್ಲಿ ಹಣ ಕೇಳುವುದು ವಂಚನೆ.",
        ruleTip: "ಅಧಿಕೃತ ವೆಬ್‌ಸೈಟ್ indiapost.gov.in ನಲ್ಲಿ ಮಾತ್ರ ಉದ್ಯೋಗ ಮಾಹಿತಿ ನೋಡಿ."
      },
      ta: {
        message: "அஞ்சல் துறை வேலை: தேர்வு இல்லாமல் நேரடி நியமனம். உத்தரவு கடிதத்திற்கு ரூ. 1,150 முத்திரை வரி செலுத்தவும்.",
        explanation: "அரசு வேலைகளை SMS இணைப்புகள் மூலம் பணத்திற்கு விற்க முடியாது.",
        ruleTip: "அதிகாரப்பூர்வ indiapost.gov.in தளத்தை மட்டுமே நம்புங்கள்."
      },
      ml: {
        message: "പോസ്റ്റൽ വകുപ്പ് ജോലി: പരീക്ഷയില്ലാതെ നേരിട്ടുള്ള നിയമനം. അപ്പോയിന്റ്മെന്റ് ലെറ്ററിനായി 1,150 രൂപ അടയ്ക്കുക.",
        explanation: "സർക്കാർ ജോലികൾ എസ്എംഎസ് വഴി പണം വാങ്ങി നൽകില്ല.",
        ruleTip: "ഔദ്യോഗിക സൈറ്റ് indiapost.gov.in മാത്രം ഉപയോഗിക്കുക."
      }
    }
  },
  {
    id: "quiz-40",
    category: "job_offers",
    sender: "Telegram Message from Forex Crypto Trader",
    message: "Earn 200% daily returns! Invest Rs 5,000 today and receive Rs 15,000 by 6 PM using automated algorithmic trading. Guaranteed by government-registered company.",
    isReal: false,
    explanation: "Guaranteed doubling or tripling of money in hours is the hallmark of Ponzi investment fraud. No legitimate investment can guarantee 200% daily returns.",
    ruleTip: "Any scheme promising to double your money in hours is a 100% scam.",
    translations: {
      hi: {
        message: "रोजाना 200% मुनाफा! आज 5,000 रुपये लगाएं और शाम 6 बजे तक 15,000 रुपये पाएं। सरकार द्वारा मान्यता प्राप्त कंपनी।",
        explanation: "चंद घंटों में पैसे दोगुने या तीन गुने करने का वादा करने वाली सभी योजनाएं पोंजी फ्रॉड होती हैं।",
        ruleTip: "पैसे दोगुने करने का झांसा देने वाली हर स्कीम धोखा होती है।"
      },
      te: {
        message: "రోజూ 200% రాబడి! ఈరోజు రూ. 5,000 పెడితే సాయంత్రానికి రూ. 15,000 పొందండి. ప్రభుత్వ గుర్తింపు పొందిన సంస్థ.",
        explanation: "కొన్ని గంటల్లో డబ్బును రెట్టింపు చేస్తామని చెప్పే పథకాలు మోసపూరితమైనవి.",
        ruleTip: "డబ్బును రెట్టింపు చేస్తామనే ఏ పథకాన్నీ నమ్మవద్దు."
      },
      kn: {
        message: "ದಿನಕ್ಕೆ 200% ಲಾಭ! ಇಂದು ರೂ 5,000 ಹೂಡಿಕೆ ಮಾಡಿ ಸಂಜೆಗೆ ರೂ 15,000 ಪಡೆಯಿರಿ. ಸರ್ಕಾರದ ಮಾನ್ಯತೆ ಪಡೆದ ಸಂಸ್ಥೆ.",
        explanation: "ಕೆಲವೇ ಗಂಟೆಗಳಲ್ಲಿ ಹಣ ದ್ವಿಗುಣಗೊಳಿಸುವ ಆಮಿಷಗಳು ಸಂಪೂರ್ಣ ಸುಳ್ಳು.",
        ruleTip: "ಹಣ ದ್ವಿಗುಣಗೊಳಿಸುವ ಯೋಜನೆಗಳು ಯಾವಾಗಲೂ ವಂಚನೆಯಾಗಿರುತ್ತವೆ."
      },
      ta: {
        message: "தினசரி 200% லாபம்! இன்று ரூ. 5,000 முதலீடு செய்து மாலையில் ரூ. 15,000 பெறுங்கள்.",
        explanation: "சில மணி நேரத்தில் பணத்தை இரட்டிப்பாக்கும் திட்டங்கள் மோசடியானவை.",
        ruleTip: "பணத்தை இரட்டிப்பாக்கும் எந்த திட்டத்தையும் நம்பாதீர்கள்."
      },
      ml: {
        message: "ദിവസവും 200% ലാഭം! 5,000 രൂപ നിക്ഷേപിച്ച് വൈകുന്നേരം 15,000 രൂപ നേടൂ.",
        explanation: "മണിക്കൂറുകൾക്കുള്ളിൽ പണം ഇരട്ടിയാക്കുമെന്ന വാഗ്ദാനം തട്ടിപ്പാണ്.",
        ruleTip: "പണം ഇരട്ടിയാക്കൽ പദ്ധതികളിൽ വീഴരുത്."
      }
    }
  },
  {
    id: "quiz-41",
    category: "job_offers",
    sender: "WhatsApp Message from unknown sender",
    message: "Tata Consultancy Services (TCS) Walk-in Interview: Offer Letter attached. Pay Rs 3,500 gate pass and laptop clearance charge to Account 918294019.",
    isReal: false,
    explanation: "TCS, Infosys, and major IT companies never issue offer letters over WhatsApp or demand 'gate pass' fees before joining.",
    ruleTip: "IT companies have strict zero-fee recruitment policies.",
    translations: {
      hi: {
        message: "टीसीएस (TCS) नौकरी: ऑफर लेटर संलग्न है। गेट पास और लैपटॉप सुरक्षा शुल्क के रूप में 3,500 रुपये जमा करें।",
        explanation: "टीसीएस या इंफोसिस कभी भी व्हाट्सएप पर ऑफर लेटर नहीं भेजते और न ही गेट पास के पैसे मांगते हैं।",
        ruleTip: "बड़ी कंपनियां नौकरी के लिए कभी भी एक रुपया भी नहीं लेतीं।"
      },
      te: {
        message: "TCS ఇంటర్వ్యూ: ఆఫర్ లెటర్ వచ్చింది. గేట్ పాస్ మరియు ల్యాప్‌టాప్ క్లియరెన్స్ కోసం రూ. 3,500 చెల్లించండి.",
        explanation: "TCS వంటి కంపెనీలు వాట్సాప్‌లో ఆఫర్ లెటర్లు పంపి డబ్బులు అడగవు.",
        ruleTip: "ప్రముఖ ఐటీ కంపెనీలు ఉద్యోగాల కోసం ఎప్పుడూ డబ్బులు వసూలు చేయవు."
      },
      kn: {
        message: "TCS ಉದ್ಯೋಗ: ಆಫರ್ ಲೆಟರ್ ಕಳುಹಿಸಲಾಗಿದೆ. ಗೇಟ್ ಪಾಸ್ ಶುಲ್ಕವಾಗಿ ರೂ 3,500 ಪಾವತಿಸಿ.",
        explanation: "TCS ಕಂಪನಿ ಎಂದಿಗೂ WhatsApp ನಲ್ಲಿ ಹಣ ಕೇಳುವುದಿಲ್ಲ.",
        ruleTip: "ದೊಡ್ಡ ಕಂಪನಿಗಳು ಕೆಲಸಕ್ಕಾಗಿ ಹಣ ಪಡೆಯುವುದಿಲ್ಲ."
      },
      ta: {
        message: "TCS பணி நியமனம்: ஆஃபர் லெட்டர் இணைக்கப்பட்டுள்ளது. கேட் பாஸ் கட்டணமாக ரூ. 3,500 செலுத்தவும்.",
        explanation: "TCS போன்ற நிறுவனங்கள் வாட்ஸ்அப்பில் பணம் கேட்காது.",
        ruleTip: "ஐடி நிறுவனங்கள் வேலைக்காக பணம் வாங்குவதில்லை."
      },
      ml: {
        message: "ടിസിഎസ് ജോലി: ഓഫർ ലെറ്റർ അയച്ചിട്ടുണ്ട്. ഗേറ്റ് പാസ് ഫീസായി 3,500 രൂപ അടയ്ക്കുക.",
        explanation: "പ്രമുഖ കമ്പനികൾ പണം ആവശ്യപ്പെട്ട് ഓഫർ ലെറ്റർ അയക്കില്ല.",
        ruleTip: "ജോലിക്കായി പണം ചോദിക്കുന്നത് തട്ടിപ്പാണ്."
      }
    }
  },
  {
    id: "quiz-42",
    category: "job_offers",
    sender: "SMS from 92341-XXXXX",
    message: "Earn Rs 1,000 per hour from home assembling ballpoint pens and packaging envelopes. Material delivered free. Send security deposit Rs 750 to confirm address.",
    isReal: false,
    explanation: "Pen assembly and envelope stuffing are classic advance-fee scams that take your security deposit and never send materials.",
    ruleTip: "Home packaging and assembly jobs asking for advance deposits are scams.",
    translations: {
      hi: {
        message: "घर बैठे पेन असेंबल करने और लिफाफे पैक करने का काम। हर घंटे 1,000 रुपये कमाएं। सामान भेजने के लिए 750 रुपये सिक्योरिटी डिपॉजिट भेजें।",
        explanation: "पेन पैकिंग के नाम पर 750 रुपये लेकर ठग गायब हो जाते हैं और कोई सामान नहीं भेजते।",
        ruleTip: "सामान पैक करने के नाम पर अग्रिम राशि मांगने वाला हर काम फर्जी होता है।"
      },
      te: {
        message: "ఇంట్లోనే పెన్నులు ప్యాకింగ్ చేసే పని. గంటకు రూ. 1,000 సంపాదించండి. మెటీరియల్ కోసం రూ. 750 సెక్యూరిటీ డిపాజిట్ పంపండి.",
        explanation: "డిపాజిట్ తీసుకుని మోసం చేసే ప్యాకింగ్ ఉద్యోగాల స్కామ్ ఇది.",
        ruleTip: "ప్యాకింగ్ పనుల కోసం ఎవరికీ ముందస్తు డిపాజిట్ ఇవ్వవద్దు."
      },
      kn: {
        message: "ಮನೆಯಲ್ಲೇ ಪೆನ್ ಪ್ಯಾಕಿಂಗ್ ಕೆಲಸ. ಗಂಟೆಗೆ ರೂ 1,000 ಗಳಿಸಿ. ಸಾಮಗ್ರಿಗಾಗಿ ರೂ 750 ಠೇವಣಿ ಕಳುಹಿಸಿ.",
        explanation: "ಠೇವಣಿ ಪಡೆದು ಮೋಸ ಮಾಡುವ ನಕಲಿ ಪ್ಯಾಕಿಂಗ್ ಕೆಲಸ.",
        ruleTip: "ಯಾವುದೇ ಪ್ಯಾಕಿಂಗ್ ಕೆಲಸಕ್ಕೆ ಮುಂಗಡ ಹಣ ನೀಡಬೇಡಿ."
      },
      ta: {
        message: "வீட்டிலிருந்தே பேனா பேக்கிங் வேலை. மணிக்கு ரூ. 1,000 சம்பாதிக்கலாம். முன்பணமாக ரூ. 750 அனுப்பவும்.",
        explanation: "முன்பணம் பெற்றுக்கொண்டு ஏமாற்றும் போலி வேலை.",
        ruleTip: "பேக்கிங் வேலைகளுக்கு முன்பணம் தராதீர்கள்."
      },
      ml: {
        message: "വീട്ടിലിരുന്ന് പേന പാക്കിംഗ് ജോലി. മണിക്കൂറിൽ 1,000 രൂപ. സാധനങ്ങൾക്കായി 750 രൂപ ഡെപ്പോസിറ്റ് ചെയ്യുക.",
        explanation: "ഡെപ്പോസിറ്റ് വാങ്ങി പറ്റിക്കുന്ന തട്ടിപ്പാണിത്.",
        ruleTip: "പാക്കിംഗ് ജോലികൾക്കായി പണം നൽകരുത്."
      }
    }
  },

  // ==========================================
  // 6. UPI COLLECT & QR TRAPS (8: 5 Fake, 3 Real) (quiz-43 to quiz-50)
  // ==========================================
  {
    id: "quiz-43",
    category: "upi_collect",
    sender: "PhonePe Notification",
    message: "Ramesh Store requested Rs 1,800 from you. Tap 'Pay' and enter your 6-digit UPI PIN to approve payment for your grocery order.",
    isReal: true,
    explanation: "This is a legitimate UPI collect request initiated by a merchant you ordered from. Entering your PIN approves payment to the merchant.",
    ruleTip: "Always verify the merchant name and amount before entering your PIN on collect requests.",
    translations: {
      hi: {
        message: "फोनपे: रमेश स्टोर ने आपसे 1,800 रुपये का अनुरोध किया है। किराने के सामान का भुगतान करने के लिए 'पे' दबाएं और अपना यूपीआई पिन डालें।",
        explanation: "यह आपके द्वारा ऑर्डर किए गए सामान के लिए दुकानदार द्वारा भेजा गया वास्तविक भुगतान अनुरोध है।",
        ruleTip: "यूपीआई पिन डालने से पहले हमेशा दुकानदार का नाम और राशि की जांच करें।"
      },
      te: {
        message: "PhonePe: రమేష్ స్టోర్ మీ నుండి రూ. 1,800 అభ్యర్థించింది. చెల్లించడానికి 'Pay' నొక్కి మీ UPI PIN నమోదు చేయండి.",
        explanation: "ఇది మీరు ఆర్డర్ చేసిన వస్తువుల కోసం వ్యాపారి పంపిన నిజమైన అభ్యర్థన.",
        ruleTip: "PIN నమోదు చేసే ముందు వ్యాపారి పేరు మరియు మొత్తాన్ని సరిచూసుకోండి."
      },
      kn: {
        message: "PhonePe: ರಮೇಶ್ ಸ್ಟೋರ್ ನಿಮ್ಮಿಂದ ರೂ 1,800 ಪಾವತಿ ಕೋರಿದೆ. 'Pay' ಒತ್ತಿ ನಿಮ್ಮ UPI PIN ನಮೂದಿಸಿ.",
        explanation: "ಇದು ವ್ಯಾಪಾರಿಯಿಂದ ಬಂದ ಅಧಿಕೃತ ಪಾವತಿ ವಿನಂತಿಯಾಗಿದೆ.",
        ruleTip: "PIN ನಮೂದಿಸುವ ಮುನ್ನ ಅಂಗಡಿಯ ಹೆಸರು ಮತ್ತು ಮೊತ್ತವನ್ನು ಖಚಿತಪಡಿಸಿಕೊಳ್ಳಿ."
      },
      ta: {
        message: "PhonePe: ரமேஷ் ஸ்டோர் உங்களிடம் ரூ. 1,800 கோரியுள்ளது. செலுத்த 'Pay' ஐ அழுத்தி UPI PIN ஐ உள்ளிடவும்.",
        explanation: "இது வணிகரிடமிருந்து வந்த முறையான கட்டணக் கோரிக்கை.",
        ruleTip: "PIN எண்ணை உள்ளிடுவதற்கு முன் கடையின் பெயரை சரிபார்க்கவும்."
      },
      ml: {
        message: "ഫോൺപേ: രമേഷ് സ്റ്റോർ 1,800 രൂപ ആവശ്യപ്പെട്ടു. പണമടയ്ക്കാൻ 'Pay' അമർത്തി UPI PIN നൽകുക.",
        explanation: "ഇത് കടയുടമയിൽ നിന്നുള്ള യഥാർത്ഥ പേയ്‌മെന്റ് അഭ്യർത്ഥനയാണ്.",
        ruleTip: "പിൻ നൽകുന്നതിന് മുൻപ് തുകയും കടയുടെ പേരും പരിശോധിക്കുക."
      }
    }
  },
  {
    id: "quiz-44",
    category: "upi_collect",
    sender: "Unknown Buyer on OLX",
    message: "Sir I want to send you Rs 3,000 for your old cooler. I sent a collect request on PhonePe. Click 'Accept' and enter your PIN so Rs 3,000 will be added to your account.",
    isReal: false,
    explanation: "A collect request takes money FROM you. Entering your PIN approves debit from your account, never a credit.",
    ruleTip: "You NEVER enter your UPI PIN to receive money.",
    translations: {
      hi: {
        message: "सर, मैं कूलर के 3,000 रुपये भेजना चाहता हूँ। मैंने फोनपे पर रिक्वेस्ट भेजी है। 'एक्सेप्ट' दबाकर पिन डालें ताकि 3,000 रुपये आपके खाते में आ जाएं।",
        explanation: "कलेक्ट रिक्वेस्ट आपके खाते से पैसे काटती है। पिन डालने से हमेशा आपके पैसे कटेंगे, कभी मिलेंगे नहीं।",
        ruleTip: "पैसे पाने के लिए कभी भी अपना यूपीआई पिन न डालें।"
      },
      te: {
        message: "మీ కూలర్ కోసం రూ. 3,000 పంపడానికి రిక్వెస్ట్ పంపాను. మీ ఖాతాలో డబ్బులు చేరడానికి PIN నమోదు చేయండి.",
        explanation: "కలెక్ట్ రిక్వెస్ట్ మీ ఖాతా నుండి డబ్బును కట్ చేస్తుంది. డబ్బులు పొందడానికి ఎప్పుడూ పిన్ అవసరం లేదు.",
        ruleTip: "డబ్బులు అందుకోవడానికి ఎప్పుడూ UPI PIN నమోదు చేయవద్దు."
      },
      kn: {
        message: "ರೂ 3,000 ನಿಮ್ಮ ಖಾತೆಗೆ ಬರಲು PhonePe ನಲ್ಲಿ ರಿಕ್ವೆಸ್ಟ್ ಒಪ್ಪಿ ನಿಮ್ಮ PIN ಹಾಕಿ.",
        explanation: "ಕಲೆಕ್ಟ್ ರಿಕ್ವೆಸ್ಟ್ ನಿಮ್ಮ ಖಾತೆಯಿಂದ ಹಣ ಕಡಿತಗೊಳಿಸುತ್ತದೆ. ಹಣ ಸ್ವೀಕರಿಸಲು PIN ಅಗತ್ಯವಿಲ್ಲ.",
        ruleTip: "ಹಣ ಪಡೆಯಲು ಎಂದಿಗೂ PIN ನಮೂದಿಸಬೇಡಿ."
      },
      ta: {
        message: "ரூ. 3,000 உங்கள் கணக்கில் சேர PhonePe கோரிக்கையை ஏற்று உங்கள் PIN ஐ உள்ளிடவும்.",
        explanation: "PIN எண்ணை உள்ளிட்டால் உங்கள் கணக்கிலிருந்து பணம் எடுக்கப்படும்.",
        ruleTip: "பணம் பெற ஒருபோதும் PIN எண்ணை உள்ளிடாதீர்கள்."
      },
      ml: {
        message: "3,000 രൂപ അക്കൗണ്ടിൽ വരാൻ PhonePe റിക്വസ്റ്റ് സ്വീകരിച്ച് പിൻ നൽകുക.",
        explanation: "പിൻ നൽകിയാൽ നിങ്ങളുടെ പണം നഷ്ടപ്പെടും. പണം വരാൻ പിൻ ആവശ്യമില്ല.",
        ruleTip: "പണം സ്വീകരിക്കാൻ പിൻ നൽകരുത്."
      }
    }
  },
  {
    id: "quiz-45",
    category: "upi_collect",
    sender: "AD-GOOGLEPAY",
    message: "Google Pay: You paid INR 45.00 to Chai Point via UPI (Txn ID: 902849102849). Bank Ref: 489102849102. Available balance in SBI A/c XX1092: INR 18,240.",
    isReal: true,
    explanation: "Authentic Google Pay transaction confirmation for a tea stall payment detailing transaction ID, bank reference, and updated balance.",
    ruleTip: "Legitimate payment receipts provide complete bank reference numbers and merchant identity.",
    translations: {
      hi: {
        message: "गूगल पे: आपने चाय पॉइंट को यूपीआई द्वारा 45 रुपये का भुगतान किया। लेन-देन आईडी: 902849102849। शेष राशि: 18,240 रुपये।",
        explanation: "यह गूगल पे द्वारा चाय के भुगतान की प्रामाणिक रसीद है जिसमें सही बैंक संदर्भ संख्या दी गई है।",
        ruleTip: "असली रसीदों में लेनदेन आईडी और मर्चेंट का नाम साफ दिखाई देता है।"
      },
      te: {
        message: "Google Pay: మీరు చాయ్ పాయింట్‌కి రూ. 45 చెల్లించారు. లావాదేవీ విజయవంతమైంది. నిల్వ: రూ. 18,240.",
        explanation: "ఇది నిజమైన చెల్లింపు రసీదు సందేశం.",
        ruleTip: "అధికారిక రసీదులు పూర్తి లావాదేవీ వివరాలను కలిగి ఉంటాయి."
      },
      kn: {
        message: "Google Pay: ನೀವು ಚಾಯ್ ಪಾಯಿಂಟ್‌ಗೆ ರೂ 45 ಪಾವತಿಸಿದ್ದೀರಿ. ಬ್ಯಾಂಕ್ ಉಲ್ಲೇಖ: 489102849102. ಬಾಕಿ: ರೂ 18,240.",
        explanation: "ಇದು ಅಧಿಕೃತ ಪಾವತಿ ರಸೀದಿ ಸಂದೇಶವಾಗಿದೆ.",
        ruleTip: "ಅಧಿಕೃತ ರಸೀದಿಯಲ್ಲಿ ಬ್ಯಾಂಕ್ ರೆಫರೆನ್ಸ್ ಸಂಖ್ಯೆ ಇರುತ್ತದೆ."
      },
      ta: {
        message: "Google Pay: சாய் பாயிண்டிற்கு ரூ. 45 செலுத்தப்பட்டது. இருப்பு: ரூ. 18,240.",
        explanation: "இது முறையான கட்டண ரசீது.",
        ruleTip: "அதிகாரப்பூர்வ ரசீதுகளில் முழு விவரங்களும் இருக்கும்."
      },
      ml: {
        message: "ഗൂഗിൾ പേ: ചായ് പോയിന്റിന് 45 രൂപ നൽകി. അക്കൗണ്ട് ബാലൻസ്: 18,240 രൂപ.",
        explanation: "ഇത് യഥാർത്ഥ പേയ്‌മെന്റ് രസീതാണ്.",
        ruleTip: "ഔദ്യോഗിക രസീതുകൾ കൃത്യമായ വിവരങ്ങൾ നൽകുന്നു."
      }
    }
  },
  {
    id: "quiz-46",
    category: "upi_collect",
    sender: "Unknown WhatsApp message with barcode image",
    message: "Army Officer posting: I am transferred to your city. I want to buy your wooden bed. Scan this Indian Army Canteen QR code to receive Rs 12,000 instantly into your bank account.",
    isReal: false,
    explanation: "This is the prevalent 'Fake Army Officer' QR code scam. Scammers impersonate military personnel to build trust and trick you into scanning debit QR codes.",
    ruleTip: "No one (including army canteen) sends a QR code to credit money to you.",
    translations: {
      hi: {
        message: "सेना अधिकारी: मेरा आपके शहर में तबादला हुआ है। मुझे आपका पलंग खरीदना है। अपने खाते में 12,000 रुपये पाने के लिए यह सेना कैंटीन का क्यूआर कोड स्कैन करें।",
        explanation: "यह फर्जी सेना अधिकारी बनकर ठगने वाला फ्रॉड है। पैसे लेने के लिए कभी क्यूआर कोड स्कैन नहीं किया जाता।",
        ruleTip: "कोई भी व्यक्ति (सेना सहित) आपको पैसे भेजने के लिए क्यूआर कोड नहीं भेजता।"
      },
      te: {
        message: "ఆర్మీ ఆఫీసర్: మీ మంచం కొనాలనుకుంటున్నాను. మీ ఖాతాలో రూ. 12,000 జమ కావడానికి ఈ మిలిటరీ QR కోడ్‌ను స్కాన్ చేయండి.",
        explanation: "ఆర్మీ పేరుతో నమ్మించి మోసం చేసే ముఠా ఇది. డబ్బులు పొందడానికి ఎప్పుడూ QR కోడ్ స్కాన్ చేయకూడదు.",
        ruleTip: "డబ్బులు పంపడానికి మాత్రమే QR కోడ్ వాడతారు, అందుకోవడానికి కాదు."
      },
      kn: {
        message: "ಆರ್ಮಿ ಅಧಿಕಾರಿ: ನಿಮ್ಮ ಮಂಚ ಖರೀದಿಸಲು ರೂ 12,000 ಪಡೆಯಲು ಈ ಮಿಲಿಟರಿ QR ಕೋಡ್ ಸ್ಕ್ಯಾನ್ ಮಾಡಿ.",
        explanation: "ಸೈನ್ಯದ ಅಧಿಕಾರಿಗಳಂತೆ ನಟಿಸಿ QR ಕೋಡ್ ಮೂಲಕ ಹಣ ದೋಚುವ ವಂಚನೆ.",
        ruleTip: "ಹಣ ಪಡೆಯಲು ಯಾರೂ QR ಕೋಡ್ ಕಳುಹಿಸುವುದಿಲ್ಲ."
      },
      ta: {
        message: "இராணுவ அதிகாரி: உங்கள் கட்டிலை வாங்க ரூ. 12,000 பெற இந்த ராணுவ QR குறியீட்டை ஸ்கேன் செய்யவும்.",
        explanation: "ராணுவ அதிகாரி போல் நடித்து ஏமாற்றும் கும்பல்.",
        ruleTip: "பணம் பெற QR குறியீட்டை ஸ்கேன் செய்யக் கூடாது."
      },
      ml: {
        message: "ആർമി ഓഫീസർ: കട്ടിൽ വാങ്ങാൻ 12,000 രൂപ ലഭിക്കാൻ ഈ മിലിട്ടറി QR കോഡ് സ്കാൻ ചെയ്യുക.",
        explanation: "പട്ടാളക്കാരുടെ പേരിൽ നടത്തുന്ന തട്ടിപ്പാണിത്.",
        ruleTip: "പണം ലഭിക്കാൻ QR കോഡ് സ്കാൻ ചെയ്യരുത്."
      }
    }
  },
  {
    id: "quiz-47",
    category: "upi_collect",
    sender: "PhonePe Collect Request from 'Govt_Tax_Refund_Dept'",
    message: "Pay Rs 2,999 to Govt_Tax_Refund_Dept. Note attached: 'Enter PIN to approve incoming refund of Rs 25,000 into your account'.",
    isReal: false,
    explanation: "Fraudsters set their VPA username as 'Govt_Tax_Refund' and put misleading notes to trick elderly users into entering their PIN on a debit request.",
    ruleTip: "Read the top banner: if it says 'Pay' or 'Requested from you', money is leaving your account.",
    translations: {
      hi: {
        message: "Govt_Tax_Refund_Dept को 2,999 रुपये का भुगतान करें। नोट: '25,000 रुपये का रिफंड पाने के लिए पिन डालें'।",
        explanation: "धोखेबाज अपना नाम 'टैक्स रिफंड विभाग' रखकर पैसे काटने की रिक्वेस्ट भेजते हैं ताकि बुजुर्ग धोखे से पिन डाल दें।",
        ruleTip: "हमेशा देखें: अगर स्क्रीन पर 'Pay' लिखा है तो पैसा आपके खाते से कटेगा।"
      },
      te: {
        message: "Govt_Tax_Refund_Dept కి రూ. 2,999 చెల్లించండి. నోట్: 'రూ. 25,000 రీఫండ్ పొందడానికి PIN నమోదు చేయండి'.",
        explanation: "ప్రభుత్వ విభాగం పేరుతో మోసగాళ్ళు పంపిన పేమెంట్ రిక్వెస్ట్ ఇది.",
        ruleTip: "'Pay' అని ఉంటే మీ ఖాతా నుండి డబ్బులు కట్ అవుతాయని అర్థం."
      },
      kn: {
        message: "Govt_Tax_Refund_Dept ಗೆ ರೂ 2,999 ಪಾವತಿಸಿ. ರೂ 25,000 ಮರಳಿ ಪಡೆಯಲು PIN ಹಾಕಿ.",
        explanation: "ಸರ್ಕಾರದ ಹೆಸರು ದುರುಪಯೋಗಪಡಿಸಿಕೊಂಡು ಹಣ ಕದಿಯುವ ತಂತ್ರ.",
        ruleTip: "'Pay' ಎಂದಿದ್ದರೆ ಹಣ ನಿಮ್ಮ ಖಾತೆಯಿಂದ ಹೋಗುತ್ತದೆ."
      },
      ta: {
        message: "Govt_Tax_Refund_Dept க்கு ரூ. 2,999 செலுத்தவும். ரூ. 25,000 திரும்ப பெற PIN உள்ளிடவும்.",
        explanation: "அரசு துறையின் பெயரை பயன்படுத்தி பணம் பறிக்கும் ஏமாற்று வேலை.",
        ruleTip: "'Pay' என்று இருந்தால் உங்கள் பணம் எடுக்கப்படும் என்று அர்த்தம்."
      },
      ml: {
        message: "Govt_Tax_Refund_Dept ന് 2,999 രൂപ നൽകുക. 25,000 രൂപ റീഫണ്ട് ലഭിക്കാൻ പിൻ നൽകുക.",
        explanation: "സർക്കാർ വകുപ്പിന്റെ വ്യാജ പേരിൽ അയച്ച പണം തട്ടൽ റിക്വസ്റ്റാണിത്.",
        ruleTip: "'Pay' എന്ന് കണ്ടാൽ നിങ്ങളുടെ പണം പോകുമെന്നറിയുക."
      }
    }
  },
  {
    id: "quiz-48",
    category: "upi_collect",
    sender: "AD-NPCIUP",
    message: "NPCI UPI Alert: Device registration initiated for UPI on your number. If this was not requested by you, immediately disable UPI via your bank branch or helpline 1930.",
    isReal: true,
    explanation: "Real National Payments Corporation of India (NPCI) security notification alerting user of new device registration without asking for PIN or links.",
    ruleTip: "If you receive unexpected device registration alerts, inform your bank immediately.",
    translations: {
      hi: {
        message: "एनपीसीआई यूपीआई अलर्ट: आपके नंबर पर यूपीआई डिवाइस पंजीकरण शुरू हुआ। यदि यह आपने नहीं किया, तो तुरंत अपनी शाखा या 1930 पर संपर्क करें।",
        explanation: "यह एनपीसीआई का वास्तविक सुरक्षा संदेश है जो नए फोन पर यूपीआई चालू होने पर सतर्क करता है।",
        ruleTip: "यदि आपने नया फोन नहीं लिया और यह संदेश आए, तो तुरंत बैंक और 1930 को बताएं।"
      },
      te: {
        message: "NPCI UPI అలర్ట్: మీ నంబర్‌పై కొత్త పరికరంలో UPI నమోదు ప్రారంభమైంది. ఇది మీరు కాకపోతే వెంటనే 1930 కి కాల్ చేయండి.",
        explanation: "ఇది NPCI నుండి వచ్చిన నిజమైన భద్రతా హెచ్చరిక.",
        ruleTip: "మీరు చేయని రిజిస్ట్రేషన్ అలర్ట్ వస్తే వెంటనే బ్యాంకును సంప్రదించండి."
      },
      kn: {
        message: "NPCI UPI ಎಚ್ಚರಿಕೆ: ನಿಮ್ಮ ನಂಬರ್‌ನಲ್ಲಿ ಹೊಸ ಸಾಧನದಲ್ಲಿ UPI ನೋಂದಣಿ ಆರಂಭವಾಗಿದೆ. ನೀವಲ್ಲದಿದ್ದರೆ ತಕ್ಷಣ 1930 ಗೆ ಕರೆ ಮಾಡಿ.",
        explanation: "ಇದು NPCI ನಿಂದ ಬಂದ ಅಧಿಕೃತ ಭದ್ರತಾ ಸಂದೇಶವಾಗಿದೆ.",
        ruleTip: "ಅಪರಿಚಿತ ಸಾಧನ ನೋಂದಣಿ ಕಂಡುಬಂದರೆ ತಕ್ಷಣ ಬ್ಯಾಂಕ್ ಸಂಪರ್ಕಿಸಿ."
      },
      ta: {
        message: "NPCI UPI எச்சரிக்கை: புதிய சாதனத்தில் UPI பதிவு தொடங்கியுள்ளது. நீங்கள் செய்யவில்லை எனில் உடனே 1930 ஐ அழைக்கவும்.",
        explanation: "இது முறையான பாதுகாப்பு எச்சரிக்கை செய்தி.",
        ruleTip: "தெரியாத சாதன பதிவு எச்சரிக்கை வந்தால் உடனே வங்கிக்கு தெரிவிக்கவும்."
      },
      ml: {
        message: "NPCI UPI സുരക്ഷാ മുന്നറിയിപ്പ്: പുതിയ ഡിവൈസിൽ UPI രജിസ്ട്രേഷൻ ആരംഭിച്ചു. നിങ്ങളല്ലെങ്കിൽ 1930 ൽ വിളിക്കുക.",
        explanation: "ഇത് ഔദ്യോഗിക സുരക്ഷാ മുന്നറിയിപ്പാണ്.",
        ruleTip: "അറിയാത്ത രജിസ്ട്രേഷൻ ശ്രദ്ധയിൽപ്പെട്ടാൽ ഉടൻ ബാങ്കിൽ അറിയിക്കുക."
      }
    }
  },
  {
    id: "quiz-49",
    category: "upi_collect",
    sender: "SMS from 98111-XXXXX",
    message: "You have won a scratch reward in Google Pay! To claim Rs 1,999 directly into your bank, click http://gpay-rewards-claim.net and choose your bank.",
    isReal: false,
    explanation: "Google Pay rewards appear ONLY inside the official Google Pay application. GPay never sends external web links ending in .net to claim rewards.",
    ruleTip: "Claim rewards only inside your genuine Google Pay app, never on websites.",
    translations: {
      hi: {
        message: "आपने गूगल पे में स्क्रैच इनाम जीता है! 1,999 रुपये सीधे खाते में पाने के लिए http://gpay-rewards-claim.net पर क्लिक करें और बैंक चुनें।",
        explanation: "गूगल पे के इनाम केवल गूगल पे ऐप के अंदर ही दिखते हैं। वह कभी बाहरी वेबसाइट का लिंक नहीं भेजता।",
        ruleTip: "इनाम हमेशा सीधे ऐप में देखें, किसी वेबसाइट पर नहीं।"
      },
      te: {
        message: "మీరు Google Pay లో బహుమతి గెలుచుకున్నారు! రూ. 1,999 పొందడానికి http://gpay-rewards-claim.net పై క్లిక్ చేయండి.",
        explanation: "Google Pay రివార్డులు యాప్ లోపల మాత్రమే ఉంటాయి, బయటి వెబ్‌సైట్లలో ఉండవు.",
        ruleTip: "అధికారిక యాప్‌లో మాత్రమే రివార్డులను చూడండి."
      },
      kn: {
        message: "ನೀವು Google Pay ನಲ್ಲಿ ಬಹುಮಾನ ಗೆದ್ದಿದ್ದೀರಿ! ಹಣ ಪಡೆಯಲು http://gpay-rewards-claim.net ಕ್ಲಿಕ್ ಮಾಡಿ.",
        explanation: "Google Pay ಬಹುಮಾನಗಳು ಆ್ಯಪ್ ಒಳಗಷ್ಟೇ ಸಿಗುತ್ತವೆ, ವೆಬ್‌ಸೈಟ್‌ಗಳಲ್ಲಿ ಅಲ್ಲ.",
        ruleTip: "ಅಧಿಕೃತ ಆ್ಯಪ್‌ನಲ್ಲಿ ಮಾತ್ರ ಬಹುಮಾನ ಪರಿಶೀಲಿಸಿ."
      },
      ta: {
        message: "Google Pay இல் நீங்கள் பரிசு வென்றுள்ளீர்கள்! ரூ. 1,999 பெற http://gpay-rewards-claim.net ஐ அழுத்தவும்.",
        explanation: "Google Pay பரிசுகள் செயலியின் உள்ளே மட்டுமே இருக்கும்.",
        ruleTip: "செயலியின் உள்ளே மட்டுமே பரிசுகளை பார்க்கவும்."
      },
      ml: {
        message: "ഗൂഗിൾ പേയിൽ സമ്മാനം ലഭിച്ചു! 1,999 രൂപ ലഭിക്കാൻ http://gpay-rewards-claim.net സന്ദർശിക്കുക.",
        explanation: "ഗൂഗിൾ പേ സമ്മാനങ്ങൾ ആപ്പിൽ മാത്രമേ കാണിക്കൂ.",
        ruleTip: "ഔദ്യോഗിക ആപ്പിൽ മാത്രം റിവാർഡുകൾ പരിശോധിക്കുക."
      }
    }
  },
  {
    id: "quiz-50",
    category: "upi_collect",
    sender: "Phone Call from unknown caller",
    message: "Sir, I sent Rs 5,000 to your number by mistake instead of my father. I will send you a QR code now. Scan it and enter PIN 5000 so the money is sent back to me.",
    isReal: false,
    explanation: "Entering PIN 5000 will NOT 'refund' money; it will debit Rs 5,000 from YOUR account and transfer it to the scammer.",
    ruleTip: "Never scan a QR code or type a PIN based on someone claiming 'wrong transfer'. Check your passbook first.",
    translations: {
      hi: {
        message: "सर, मैंने गलती से आपके नंबर पर 5,000 रुपये भेज दिए। मैं क्यूआर कोड भेज रहा हूँ। उसे स्कैन करके पिन 5000 डालें ताकि पैसे वापस आ जाएं।",
        explanation: "पिन डालने से आपके खाते से 5,000 रुपये कट जाएंगे। यह पैसे चुराने का पुराना हथकंडा है।",
        ruleTip: "गलती से पैसे आने का दावा करने वाले के कहने पर कभी क्यूआर स्कैन न करें या पिन न डालें। पहले बैंक पासबुक जांचें।"
      },
      te: {
        message: "సర్, పొరపాటున మీ నంబర్‌కు రూ. 5,000 పంపాను. నేను పంపే QR కోడ్ స్కాన్ చేసి PIN నమోదు చేయండి.",
        explanation: "పిన్ నొక్కితే మీ ఖాతా నుండి డబ్బు పోతుంది. ఇది పచ్చి మోసం.",
        ruleTip: "తప్పుగా డబ్బులు పంపామనే వారి మాటలు నమ్మి QR కోడ్ స్కాన్ చేయవద్దు."
      },
      kn: {
        message: "ತಪ್ಪಾಗಿ ನಿಮ್ಮ ನಂಬರ್‌ಗೆ ರೂ 5,000 ಕಳುಹಿಸಿದ್ದೇನೆ. ಮರಳಿ ಕಳುಹಿಸಲು ನಾನು ಕಳುಹಿಸುವ QR ಕೋಡ್ ಸ್ಕ್ಯಾನ್ ಮಾಡಿ PIN ಹಾಕಿ.",
        explanation: "PIN ಹಾಕಿದರೆ ನಿಮ್ಮ ಖಾತೆಯಿಂದಲೇ ಹಣ ಹೋಗುತ್ತದೆ. ಇದು ಮೋಸದ ಜಾಲ.",
        ruleTip: "ತಪ್ಪಾಗಿ ಹಣ ಬಂದಿದೆ ಎಂದವರ ಮಾತನ್ನು ನಂಬಿ QR ಸ್ಕ್ಯಾನ್ ಮಾಡಬೇಡಿ."
      },
      ta: {
        message: "தவறுதலாக உங்கள் எண்ணிற்கு ரூ. 5,000 அனுப்பிவிட்டேன். திரும்ப அனுப்ப நான் தரும் QR குறியீட்டை ஸ்கேன் செய்து PIN போடவும்.",
        explanation: "PIN போட்டால் உங்கள் பணமே திருடப்படும்.",
        ruleTip: "தவறாக பணம் அனுப்பிவிட்டதாக கூறுபவர்களின் QR குறியீட்டை ஸ்கேன் செய்யாதீர்கள்."
      },
      ml: {
        message: "തെറ്റായി നിങ്ങളുടെ നമ്പറിലേക്ക് 5,000 രൂപ അയച്ചു. തിരികെ അയക്കാൻ QR കോഡ് സ്കാൻ ചെയ്ത് പിൻ അടിക്കുക.",
        explanation: "പിൻ നൽകിയാൽ നിങ്ങളുടെ പണം നഷ്ടപ്പെടും.",
        ruleTip: "തെറ്റായി പണം അയച്ചെന്ന കോളുകൾ വിശ്വസിച്ച് QR കോഡ് സ്കാൻ ചെയ്യരുത്."
      }
    }
  }
];

allQuestions.push(...remainingQuestions);
console.log('Total questions after batch 6:', allQuestions.length);

module.exports = { allQuestions };
