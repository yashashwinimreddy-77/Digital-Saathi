/**
 * Generates 85 High-Quality Indian Scam & Genuine Quiz Questions
 * 34 Real (40%) and 51 Fake (60%)
 * Includes rich localized translations for English, Hindi, Telugu, Kannada, Tamil, Malayalam.
 */

const fs = require('fs');
const path = require('path');

const RAW_QUESTIONS = [
  // --- BANK & KYC (12 items: 8 fake, 4 real) ---
  {
    id: "quiz-1",
    category: "bank_kyc",
    sender: "VK-SBIINB",
    message: "Dear Customer, Your SBI account will be blocked today due to pending KYC. Click immediately to update: http://bit.ly/sbi-kyc-update",
    isReal: false,
    explanation: "Banks NEVER send bit.ly short links or threaten to block accounts within hours. Real bank websites end with sbi.co.in.",
    ruleTip: "Never click SMS links regarding KYC update. Always visit your home branch in person.",
    translations: {
      hi: {
        message: "प्रिय ग्राहक, लंबित केवाईसी के कारण आपका एसबीआई खाता आज ब्लॉक कर दिया जाएगा। तुरंत अपडेट करने के लिए क्लिक करें: http://bit.ly/sbi-kyc-update",
        explanation: "बैंक कभी भी bit.ly जैसे छोटे लिंक नहीं भेजते और न ही कुछ ही घंटों में खाता बंद करने की धमकी देते हैं।",
        ruleTip: "केवाईसी से जुड़े किसी भी एसएमएस लिंक पर कभी क्लिक न करें। हमेशा अपनी बैंक शाखा में जाएं।"
      },
      te: {
        message: "డియర్ కస్టమర్, పెండింగ్ KYC కారణంగా మీ SBI ఖాతా ఈరోజే బ్లాక్ చేయబడుతుంది. వెంటనే అప్‌డేట్ చేయడానికి క్లిక్ చేయండి: http://bit.ly/sbi-kyc-update",
        explanation: "బ్యాంకులు ఎప్పుడూ bit.ly లింకులను పంపవు లేదా కొన్ని గంటల్లో ఖాతా బ్లాక్ చేస్తామని బెదిరించవు.",
        ruleTip: "KYC అప్‌డేట్ SMS లింకులపై ఎప్పుడూ క్లిక్ చేయవద్దు. ఎల్లప్పుడూ మీ బ్యాంక్ బ్రాంచ్‌కు వెళ్లండి."
      },
      kn: {
        message: "ಗ್ರಾಹಕರೇ, ಬಾಕಿ ಇರುವ KYC ಕಾರಣ ನಿಮ್ಮ SBI ಖಾತೆಯನ್ನು ಇಂದು ನಿರ್ಬಂಧಿಸಲಾಗುತ್ತದೆ. ನವೀಕರಿಸಲು ತಕ್ಷಣ ಕ್ಲಿಕ್ ಮಾಡಿ: http://bit.ly/sbi-kyc-update",
        explanation: "ಬ್ಯಾಂಕ್‌ಗಳು ಎಂದಿಗೂ bit.ly ಲಿಂಕ್‌ಗಳನ್ನು ಕಳುಹಿಸುವುದಿಲ್ಲ ಮತ್ತು ಖಾತೆ ಸ್ಥಗಿತಗೊಳಿಸುವುದಾಗಿ ಬೆದರಿಸುವುದಿಲ್ಲ.",
        ruleTip: "KYC ಗಾಗಿ ಬರುವ SMS ಲಿಂಕ್‌ಗಳನ್ನು ಮುಟ್ಟಬೇಡಿ. ನೇರವಾಗಿ ನಿಮ್ಮ ಬ್ಯಾಂಕ್ ಶಾಖೆಗೆ ಭೇಟಿ ನೀಡಿ."
      },
      ta: {
        message: "அன்புள்ள வாடிக்கையாளரே, KYC நிலுவையில் உள்ளதால் உங்கள் SBI கணக்கு இன்று முடக்கப்படும். உடனே புதுப்பிக்க கிளிக் செய்யவும்: http://bit.ly/sbi-kyc-update",
        explanation: "வங்கிகள் ஒருபோதும் bit.ly போன்ற போலி இணைப்புகளை அனுப்பாது அல்லது உடனடியாக கணக்கு முடங்கும் என மிரட்டாது.",
        ruleTip: "KYC SMS இணைப்புகளை ஒருபோதும் கிளிக் செய்யாதீர்கள். எப்போதும் வங்கி கிளைக்கு நேரில் செல்லுங்கள்."
      },
      ml: {
        message: "പ്രിയ ഉപഭോക്താവേ, KYC തീർപ്പുകൽപ്പിക്കാത്തതിനാൽ നിങ്ങളുടെ SBI അക്കൗണ്ട് ഇന്ന് ബ്ലോക്ക് ചെയ്യപ്പെടും. അപ്‌ഡേറ്റ് ചെയ്യാൻ ഉടൻ ക്ലിക്ക് ചെയ്യുക: http://bit.ly/sbi-kyc-update",
        explanation: "ബാങ്കുകൾ ഒരിക്കലും ഇത്തരം അപരിചിത ലിങ്കുകൾ അയക്കുകയോ അക്കൗണ്ട് ഉടൻ പൂട്ടുമെന്ന് ഭീഷണിപ്പെടുത്തുകയോ ഇല്ല.",
        ruleTip: "KYC സന്ദേശങ്ങളിലെ ലിങ്കുകളിൽ ഒരിക്കലും ക്ലിക്ക് ചെയ്യരുത്. ബാങ്ക് ശാഖ നേരിട്ട് സന്ദർശിക്കുക."
      }
    }
  },
  {
    id: "quiz-2",
    category: "bank_kyc",
    sender: "Unknown Caller (+91 98210-XXXXX)",
    message: "Hello Sir, I am calling from RBI head office. We are testing your pension credit. Please read out the 6-digit OTP you just received.",
    isReal: false,
    explanation: "RBI officials never call individuals to verify pensions, and NO bank employee is ever authorized to ask for your OTP.",
    ruleTip: "Any caller asking for an OTP is a fraudster. Cut the phone call immediately.",
    translations: {
      hi: {
        message: "नमस्ते सर, मैं आरबीआई मुख्य कार्यालय से बोल रहा हूँ। हम आपकी पेंशन जांच रहे हैं। कृपया आया हुआ 6 अंकों का ओटीपी बताएं।",
        explanation: "आरबीआई कभी किसी को पेंशन जांच के लिए फोन नहीं करता, और कोई भी कर्मचारी ओटीपी नहीं मांग सकता।",
        ruleTip: "ओटीपी मांगने वाला हर व्यक्ति धोखेबाज है। तुरंत फोन काट दें।"
      },
      te: {
        message: "హలో సార్, నేను RBI ప్రధాన కార్యాలయం నుండి మాట్లాడుతున్నాను. మీ పెన్షన్‌ను పరీక్షిస్తున్నాము. దయచేసి వచ్చిన 6 అంకెల OTP చెప్పండి.",
        explanation: "RBI అధికారులు ఎవరికీ ఫోన్ చేయరు, మరియు ఏ బ్యాంక్ ఉద్యోగి కూడా మీ OTP అడగకూడదు.",
        ruleTip: "OTP అడిగే ఎవరైనా మోసగాళ్లే. వెంటనే ఫోన్ కాల్ కట్ చేయండి."
      },
      kn: {
        message: "ನಮಸ್ಕಾರ, ನಾನು RBI ಮುಖ್ಯ ಕಚೇರಿಯಿಂದ ಕರೆ ಮಾಡುತ್ತಿದ್ದೇನೆ. ನಿಮ್ಮ ಪಿಂಚಣಿ ಜಮೆಯಾಗಲು ಬಂದಿರುವ 6-ಅಂಕಿಯ OTP ತಿಳಿಸಿ.",
        explanation: "RBI ಅಧಿಕಾರಿಗಳು ಎಂದಿಗೂ ವೈಯಕ್ತಿಕವಾಗಿ ಕರೆ ಮಾಡುವುದಿಲ್ಲ ಮತ್ತು ಯಾರೂ ನಿಮ್ಮ OTP ಕೇಳಬಾರದು.",
        ruleTip: "OTP ಕೇಳುವ ಯಾವುದೇ ಕರೆ ವಂಚನೆಯಾಗಿದೆ. ತಕ್ಷಣ ಕರೆಯನ್ನು ಕಟ್ ಮಾಡಿ."
      },
      ta: {
        message: "வணக்கம், நான் RBI தலைமை அலுவலகத்திலிருந்து அழைக்கிறேன். உங்கள் ஓய்வூதியத்தை சரிபார்க்க வந்த 6 இலக்க OTP-யைக் கூறுங்கள்.",
        explanation: "RBI அதிகாரிகள் ஒருபோதும் தனிநபர்களை அழைக்க மாட்டார்கள். வங்கி ஊழியர்கள் யாரும் OTP கேட்க முடியாது.",
        ruleTip: "OTP கேட்கும் எவரும் மோசடி செய்பவரே. உடனே இணைப்பைத் துண்டிக்கவும்."
      },
      ml: {
        message: "ഹലോ, ഞാൻ ആർബിഐ ഹെഡ് ഓഫീസിൽ നിന്നാണ് വിളിക്കുന്നത്. നിങ്ങളുടെ പെൻഷൻ ക്രെഡിറ്റ് പരിശോധിക്കാൻ വന്ന 6 അക്ക OTP പറയൂ.",
        explanation: "ആർബിഐ വ്യക്തികളെ വിളിക്കാറില്ല, ഒരു ബാങ്ക് ജീവനക്കാരനും നിങ്ങളുടെ ഒടിപി ചോദിക്കാൻ അനുവാദമില്ല.",
        ruleTip: "OTP ചോദിക്കുന്ന ആരും തട്ടിപ്പുകാരാണ്. ഉടൻ ഫോൺ കട്ട് ചെയ്യുക."
      }
    }
  },
  {
    id: "quiz-3",
    category: "bank_kyc",
    sender: "AX-PNBNK",
    message: "Your PNB NetBanking has been deactivated. Tap http://pnb-online-security.xyz to submit Aadhaar and Pan card photos to reactivate.",
    isReal: false,
    explanation: "Banks never host portals on .xyz domains or ask you to upload sensitive identity card photos via random web forms.",
    ruleTip: "Always look at the domain name. Official national banks end in .in or .co.in.",
    translations: {
      hi: {
        message: "आपकी पीएनबी नेटबैंकिंग बंद कर दी गई है। आधार और पैन कार्ड फोटो अपलोड करके पुनः चालू करने के लिए http://pnb-online-security.xyz पर टैप करें।",
        explanation: "बैंक कभी भी .xyz डोमेन का उपयोग नहीं करते और न ही वेब फॉर्म पर आधार व पैन कार्ड अपलोड करने को कहते हैं।",
        ruleTip: "हमेशा वेबसाइट का पता देखें। असली सरकारी व राष्ट्रीय बैंक .in या .co.in पर खत्म होते हैं।"
      },
      te: {
        message: "మీ PNB నెట్‌బ్యాంకింగ్ నిష్క్రియం చేయబడింది. పునరుద్ధరించడానికి ఆధార్ మరియు పాన్ ఫోటోలు అప్‌లోడ్ చేయడానికి http://pnb-online-security.xyz పై నొక్కండి.",
        explanation: "బ్యాంకులు .xyz డొమైన్‌లను ఉపయోగించవు మరియు గుర్తుతెలియని ఫారమ్‌లలో కార్డుల ఫోటోలను అడగవు.",
        ruleTip: "ఎల్లప్పుడూ వెబ్‌సైట్ పేరును చూడండి. అధికారిక భారతీయ బ్యాంకులు .in లేదా .co.in తో ముగుస్తాయి."
      },
      kn: {
        message: "ನಿಮ್ಮ PNB ನೆಟ್‌ಬ್ಯಾಂಕಿಂಗ್ ನಿಷ್ಕ್ರಿಯಗೊಂಡಿದೆ. ಮರುಪ್ರಾರಂಭಿಸಲು ಆಧಾರ್ ಮತ್ತು ಪ್ಯಾನ್ ಫೋಟೋ ಅಪ್‌ಲೋಡ್ ಮಾಡಲು http://pnb-online-security.xyz ಒತ್ತಿ.",
        explanation: "ಬ್ಯಾಂಕ್‌ಗಳು ಎಂದಿಗೂ .xyz ಡೊಮೇನ್ ಬಳಸುವುದಿಲ್ಲ ಮತ್ತು ದಾಖಲೆಗಳ ಫೋಟೋಗಳನ್ನು ವೆಬ್ ಲಿಂಕ್‌ನಲ್ಲಿ ಕೇಳುವುದಿಲ್ಲ.",
        ruleTip: "ಅಧಿಕೃತ ಬ್ಯಾಂಕ್ ವೆಬ್‌ಸೈಟ್‌ಗಳು .in ಅಥವಾ .co.in ನಿಂದ ಕೊನೆಗೊಳ್ಳುತ್ತವೆ."
      },
      ta: {
        message: "உங்கள் PNB நெட்பேங்கிங் முடக்கப்பட்டது. மீண்டும் தொடங்க ஆதார் மற்றும் பான் புகைப்படங்களை பதிவேற்ற http://pnb-online-security.xyz ஐ அழுத்தவும்.",
        explanation: "வங்கிகள் ஒருபோதும் .xyz தளங்களை பயன்படுத்தாது மற்றும் இணையத்தில் அடையாள அட்டை புகைப்படங்களை கேட்காது.",
        ruleTip: "அதிகாரப்பூர்வ வங்கிகள் எப்போதும் .in அல்லது .co.in என்ற முகவரியைக் கொண்டிருக்கும்."
      },
      ml: {
        message: "നിങ്ങളുടെ PNB നെറ്റ്ബാങ്കിംഗ് നിർജ്ജീവമാക്കി. ആധാർ, പാൻ ഫോട്ടോകൾ അപ്‌ലോഡ് ചെയ്യാൻ http://pnb-online-security.xyz സന്ദർശിക്കുക.",
        explanation: "ബാങ്കുകൾ ഒരിക്കലും .xyz ഡൊമെയ്‌നുകൾ ഉപയോഗിക്കാറില്ല.",
        ruleTip: "ബാങ്ക് വെബ്‌സൈറ്റ് വിലാസം പരിശോധിക്കുക. ഔദ്യോഗിക വിലാസങ്ങൾ .in അല്ലെങ്കിൽ .co.in ആയിരിക്കും."
      }
    }
  },
  {
    id: "quiz-4",
    category: "bank_kyc",
    sender: "BZ-BOBANK",
    message: "Bank of Baroda: Dear user, reward points worth Rs 4,500 expiring today. Redeem to cash in your savings account immediately: http://bit.do/bob-points",
    isReal: false,
    explanation: "Reward points expire notices with urgent cash conversion links are phishing traps designed to steal your NetBanking password and OTP.",
    ruleTip: "Check reward points only inside your official mobile banking app.",
    translations: {
      hi: {
        message: "बैंक ऑफ बड़ौदा: प्रिय ग्राहक, 4,500 रुपये के रिवॉर्ड पॉइंट आज समाप्त हो रहे हैं। बचत खाते में नकद पाने के लिए तुरंत रिडीम करें: http://bit.do/bob-points",
        explanation: "रिवॉर्ड पॉइंट नकद में बदलने वाले लिंक धोखाधड़ी होते हैं जिनका उद्देश्य आपका पासवर्ड चुराना होता है।",
        ruleTip: "रिवॉर्ड पॉइंट केवल बैंक के आधिकारिक मोबाइल ऐप के भीतर ही देखें।"
      },
      te: {
        message: "బ్యాంక్ ఆఫ్ బరోడా: ప్రియమైన వినియోగదారు, రూ. 4,500 రివార్డ్ పాయింట్లు ఈరోజే గడువు ముగుస్తాయి. వెంటనే నగదుగా మార్చుకోండి: http://bit.do/bob-points",
        explanation: "రివార్డ్ పాయింట్లను నగదుగా మార్చడానికి వచ్చే లింకులు పాస్‌వర్డ్ మరియు OTP దొంగిలించే ఉచ్చులు.",
        ruleTip: "మీ అధికారిక బ్యాంక్ యాప్‌లో మాత్రమే రివార్డ్ పాయింట్లను తనిఖీ చేయండి."
      },
      kn: {
        message: "ಬ್ಯಾಂಕ್ ಆಫ್ ಬರೋಡಾ: ರೂ 4,500 ರಿವಾರ್ಡ್ ಪಾಯಿಂಟ್‌ಗಳ ಅವಧಿ ಇಂದು ಮುಗಿಯುತ್ತದೆ. ತಕ್ಷಣ ಖಾತೆಗೆ ನಗದಾಗಿ ಪಡೆಯಿರಿ: http://bit.do/bob-points",
        explanation: "ರಿವಾರ್ಡ್ ಪಾಯಿಂಟ್ ನಗದೀಕರಣ ಲಿಂಕ್‌ಗಳು ಪಾಸ್‌ವರ್ಡ್ ಕದಿಯುವ ಸೈಬರ್ ಬಲೆಗಳಾಗಿವೆ.",
        ruleTip: "ಅಧಿಕೃತ ಬ್ಯಾಂಕ್ ಆ್ಯಪ್‌ನಲ್ಲಿ ಮಾತ್ರ ರಿವಾರ್ಡ್ ಪಾಯಿಂಟ್ ಪರಿಶೀಲಿಸಿ."
      },
      ta: {
        message: "பேங்க் ஆஃப் பரோடா: ரூ. 4,500 ரிவார்டு புள்ளிகள் இன்று காலாவதியாகிறது. உடனே பணமாக மாற்ற கிளிக் செய்க: http://bit.do/bob-points",
        explanation: "ரிவார்டு புள்ளிகளை பணமாக்கும் இணைப்புகள் உங்கள் கடவுச்சொல்லை திருடும் மோசடி வலைகள்.",
        ruleTip: "வங்கியின் அதிகாரப்பூர்வ செயலியில் மட்டுமே புள்ளிகளை சரிபார்க்கவும்."
      },
      ml: {
        message: "ബാങ്ക് ഓഫ് ബറോഡ: 4,500 രൂപയുടെ റിവാർഡ് പോയിന്റുകൾ ഇന്ന് അവസാനിക്കും. ഉടൻ പണമാക്കാൻ ക്ലിക്ക് ചെയ്യുക: http://bit.do/bob-points",
        explanation: "റിവാർഡ് പോയിന്റ് പണമാക്കാനുള്ള ലിങ്കുകൾ തട്ടിപ്പാണ്.",
        ruleTip: "ഔദ്യോഗിക ബാങ്കിംഗ് ആപ്പിൽ മാത്രം റിവാർഡ് പോയിന്റുകൾ പരിശോധിക്കുക."
      }
    }
  },
  {
    id: "quiz-5",
    category: "bank_kyc",
    sender: "VM-CANBNK",
    message: "Canara Bank Alert: Your Debit Card ending in 4122 will be blocked for international transactions. To keep active, send your card number and CVV to 9876543210.",
    isReal: false,
    explanation: "Banks never ask customers to SMS their 16-digit debit card number or 3-digit CVV to any mobile number.",
    ruleTip: "Never share CVV or card expiry with anyone via SMS or WhatsApp.",
    translations: {
      hi: {
        message: "केनरा बैंक: आपका डेबिट कार्ड 4122 अंतरराष्ट्रीय उपयोग के लिए बंद किया जा रहा है। चालू रखने के लिए कार्ड नंबर और सीवीवी 9876543210 पर भेजें।",
        explanation: "बैंक कभी भी ग्राहक से डेबिट कार्ड नंबर या 3 अंकों का सीवीवी किसी फोन नंबर पर भेजने को नहीं कहते।",
        ruleTip: "कार्ड का सीवीवी (CVV) या समाप्ति तिथि कभी किसी को एसएमएस पर न भेजें।"
      },
      te: {
        message: "కెనరా బ్యాంక్: మీ డెబిట్ కార్డ్ 4122 అంతర్జాతీయ లావాదేవీల కోసం బ్లాక్ చేయబడుతుంది. కొనసాగించడానికి కార్డ్ నంబర్, CVV ని 9876543210 కి పంపండి.",
        explanation: "డెబిట్ కార్డ్ నంబర్ లేదా 3 అంకెల CVV ని ఎవరికీ SMS ద్వారా పంపమని బ్యాంకులు అడగవు.",
        ruleTip: "CVV లేదా కార్డ్ గడువు తేదీని ఎవరితోనూ SMS లో పంచుకోవద్దు."
      },
      kn: {
        message: "ಕೆನರಾ ಬ್ಯಾಂಕ್: ನಿಮ್ಮ ಡೆಬಿಟ್ ಕಾರ್ಡ್ 4122 ನಿರ್ಬಂಧಿಸಲಾಗುತ್ತಿದೆ. ಸಕ್ರಿಯವಾಗಿಡಲು ಕಾರ್ಡ್ ಸಂಖ್ಯೆ ಮತ್ತು CVV ಅನ್ನು 9876543210 ಗೆ ಕಳುಹಿಸಿ.",
        explanation: "ಯಾವುದೇ ಬ್ಯಾಂಕ್ ನಿಮ್ಮ ಡೆಬಿಟ್ ಕಾರ್ಡ್ ಸಂಖ್ಯೆ ಅಥವಾ CVV ಅನ್ನು ಮೊಬೈಲ್ ಸಂಖ್ಯೆಗೆ ಕಳುಹಿಸಲು ಹೇಳುವುದಿಲ್ಲ.",
        ruleTip: "ಕಾರ್ಡ್‌ನ ಹಿಂದಿನ 3-ಅಂಕಿಯ CVV ಅನ್ನು ಯಾರೊಂದಿಗೂ ಹಂಚಿಕೊಳ್ಳಬೇಡಿ."
      },
      ta: {
        message: "கனரா வங்கி: உங்கள் டெபிட் கார்டு 4122 முடக்கப்படுகிறது. தொடர்ந்து இயங்க கார்டு எண் மற்றும் CVV ஐ 9876543210 என்ற எண்ணிற்கு அனுப்பவும்.",
        explanation: "வங்கிகள் ஒருபோதும் டெபிட் கார்டு எண் அல்லது CVV ஐ SMS மூலம் கேட்காது.",
        ruleTip: "CVV அல்லது கார்டு விவரங்களை யாரிடமும் பகிராதீர்கள்."
      },
      ml: {
        message: "കാനറ ബാങ്ക്: നിങ്ങളുടെ ഡെബിറ്റ് കാർഡ് 4122 ബ്ലോക്ക് ചെയ്യപ്പെടും. സജീവമാക്കാൻ കാർഡ് നമ്പറും CVV യും 9876543210 ലേക്ക് അയക്കുക.",
        explanation: "ബാങ്കുകൾ ഒരിക്കലും സിവിവി നമ്പറുകൾ എസ്എംഎസ് വഴി ആവശ്യപ്പെടില്ല.",
        ruleTip: "സിവിവി നമ്പറോ കാർഡ് വിവരങ്ങളോ ഒരിക്കലും ആർക്കും പങ്കുവെക്കരുത്."
      }
    }
  },
  {
    id: "quiz-6",
    category: "bank_kyc",
    sender: "AX-KOTAKB",
    message: "Kotak Alert: Rs 15,000 debited from account XX8901. If this was not you, tap http://kotak-fraud-dispute.online/cancel immediately to freeze.",
    isReal: false,
    explanation: "Scammers send fake debit alerts with urgent dispute links ending in .online to capture your banking credentials.",
    ruleTip: "If you get a suspicious debit alert, open your real bank app or check your passbook, never click SMS links.",
    translations: {
      hi: {
        message: "कोटक अलर्ट: खाते XX8901 से 15,000 रुपये कटे। यदि यह आपने नहीं किया, तो रोकने के लिए तुरंत http://kotak-fraud-dispute.online/cancel पर टैप करें।",
        explanation: "धोखेबाज फर्जी संदेश भेजकर .online जैसी लिंक पर क्लिक करवाते हैं ताकि आपका लॉगिन पासवर्ड चुरा सकें।",
        ruleTip: "यदि पैसे कटने का संदेश आए तो आधिकारिक बैंक ऐप खोलकर जांचें, कभी लिंक पर क्लिक न करें।"
      },
      te: {
        message: "కోటక్ అలర్ట్: మీ ఖాతా XX8901 నుండి రూ. 15,000 డెబిట్ అయింది. ఇది మీరు కాకపోతే ఆపడానికి http://kotak-fraud-dispute.online/cancel పై క్లిక్ చేయండి.",
        explanation: "ఖాతా వివరాలు దొంగిలించడానికి మోసగాళ్ళు నకిలీ డెబిట్ మెసేజ్‌లు మరియు .online లింకులను పంపుతారు.",
        ruleTip: "అనుమానాస్పద లావాదేవీ జరిగితే అధికారిక యాప్‌లో బ్యాలెన్స్ చూసుకోండి, లింకులపై క్లిక్ చేయవద్దు."
      },
      kn: {
        message: "ಕೋಟಕ್ ಅಲರ್ಟ್: ನಿಮ್ಮ ಖಾತೆ XX8901 ನಿಂದ ರೂ 15,000 ಕಡಿತವಾಗಿದೆ. ಇದನ್ನು ರದ್ದುಮಾಡಲು http://kotak-fraud-dispute.online/cancel ತಕ್ಷಣ ಕ್ಲಿಕ್ ಮಾಡಿ.",
        explanation: "ವಂಚಕರು ನಕಲಿ ಕಡಿತ ಸಂದೇಶಗಳನ್ನು ಕಳುಹಿಸಿ ಪಾಸ್‌ವರ್ಡ್ ಕದಿಯಲು .online ಲಿಂಕ್ ಬಳಸುತ್ತಾರೆ.",
        ruleTip: "ಅಧಿಕೃತ ಬ್ಯಾಂಕ್ ಆ್ಯಪ್ ತೆರೆದು ಪರಿಶೀಲಿಸಿ, ಇಂತಹ ಲಿಂಕ್‌ಗಳನ್ನು ಮುಟ್ಟಬೇಡಿ."
      },
      ta: {
        message: "கோடக் எச்சரிக்கை: கணக்கு XX8901 இலிருந்து ரூ. 15,000 கழிக்கப்பட்டது. நீங்கள் செய்யவில்லை எனில் உடனே http://kotak-fraud-dispute.online/cancel ஐ அழுத்தவும்.",
        explanation: "போலி டெபிட் எச்சரிக்கைகளை அனுப்பி வாடிக்கையாளர் கடவுச்சொல்லை திருட முயல்கிறார்கள்.",
        ruleTip: "அதிகாரப்பூர்வ வங்கி செயலியை திறந்து மட்டுமே உங்கள் கணக்கு இருப்பை சரிபார்க்கவும்."
      },
      ml: {
        message: "കൊട്ടക് അലർട്ട്: നിങ്ങളുടെ XX8901 അക്കൗണ്ടിൽ നിന്ന് 15,000 രൂപ ഡെബിറ്റ് ചെയ്തു. റദ്ദാക്കാൻ http://kotak-fraud-dispute.online/cancel സന്ദർശിക്കുക.",
        explanation: "ബാങ്കിംഗ് വിവരങ്ങൾ ചോർത്താൻ അയച്ച വ്യാജ മെസ്സേജാണിത്.",
        ruleTip: "ഔദ്യോഗിക ബാങ്ക് ആപ്പ് തുറന്ന് മാത്രം ബാലൻസ് പരിശോധിക്കുക."
      }
    }
  },
  {
    id: "quiz-7",
    category: "bank_kyc",
    sender: "AD-SBIINB",
    message: "Dear Customer, Mandate of Rs 850.00 created for Tata Power Electricity Bill for A/c ending 1092 via e-NACH on 04-Dec. To view details login to onlinesbi.sbi.",
    isReal: true,
    explanation: "This is a legitimate bank mandate confirmation from official SBI pointing to their verified domain onlinesbi.sbi without suspicious urgency or bit.ly links.",
    ruleTip: "Notice the official domain name onlinesbi.sbi - genuine bank communications use their registered domains.",
    translations: {
      hi: {
        message: "प्रिय ग्राहक, खाता 1092 से टाटा पावर बिजली बिल हेतु ई-एनएसीएच के माध्यम से 850 रुपये का मैंडेट बनाया गया। विवरण हेतु onlinesbi.sbi पर लॉगिन करें।",
        explanation: "यह एसबीआई का वास्तविक आधिकारिक संदेश है जो सीधे आधिकारिक वेबसाइट onlinesbi.sbi पर जाने को कहता है।",
        ruleTip: "वेबसाइट का नाम देखें: onlinesbi.sbi। असली बैंक हमेशा अपने पंजीकृत डोमेन का ही उल्लेख करते हैं।"
      },
      te: {
        message: "డియర్ కస్టమర్, మీ ఖాతా 1092 నుండి టాటా పవర్ బిల్లు కోసం రూ. 850 ఇ-మ్యాండేట్ సృష్టించబడింది. వివరాల కోసం onlinesbi.sbi లో లాగిన్ అవ్వండి.",
        explanation: "ఇది అధికారిక SBI నుండి వచ్చిన నిజమైన సందేశం. ఇందులో ఎలాంటి మోసపూరిత లింకులు లేవు.",
        ruleTip: "అధికారిక డొమైన్ onlinesbi.sbi ని గమనించండి. నిజమైన బ్యాంకులు తమ రిజిస్టర్డ్ సైట్‌ను మాత్రమే పేర్కొంటాయి."
      },
      kn: {
        message: "ಗ್ರಾಹಕರೇ, ನಿಮ್ಮ ಖಾತೆ 1092 ನಿಂದ ವಿದ್ಯುತ್ ಬಿಲ್‌ಗಾಗಿ ರೂ 850 ಮ್ಯಾಂಡೇಟ್ ರಚಿಸಲಾಗಿದೆ. ವಿವರಗಳಿಗಾಗಿ onlinesbi.sbi ಲಾಗಿನ್ ಮಾಡಿ.",
        explanation: "ಇದು ಅಧಿಕೃತ SBI ನಿಂದ ಬಂದ ನೈಜ ಸಂದೇಶವಾಗಿದ್ದು, ಅಧಿಕೃತ ವೆಬ್‌ಸೈಟ್ onlinesbi.sbi ಅನ್ನು ಮಾತ್ರ ನೀಡಿದೆ.",
        ruleTip: "ಅಧಿಕೃತ ವೆಬ್‌ಸೈಟ್ ಹೆಸರು onlinesbi.sbi ಗಮನಿಸಿ. ಇದು ನೈಜ ಸಂದೇಶವಾಗಿದೆ."
      },
      ta: {
        message: "அன்புள்ள வாடிக்கையாளரே, கணக்கு 1092 இலிருந்து மின் கட்டணத்திற்காக ரூ. 850 e-NACH ஆணை உருவாக்கப்பட்டது. விவரங்களுக்கு onlinesbi.sbi இல் உள்நுழையவும்.",
        explanation: "இது வங்கியின் முறையான தகவல் பகிர்வு. இதில் எந்தவொரு போலி இணைப்புகளும் இல்லை.",
        ruleTip: "அதிகாரப்பூர்வ முகவரி onlinesbi.sbi இருப்பதை கவனிக்கவும்."
      },
      ml: {
        message: "പ്രിയ ഉപഭോക്താവേ, അക്കൗണ്ട് 1092 ൽ നിന്ന് 850 രൂപയുടെ ഇ-മാൻഡേറ്റ് സൃഷ്ടിച്ചു. വിവരങ്ങൾക്ക് onlinesbi.sbi ലോഗിൻ ചെയ്യുക.",
        explanation: "ഇത് ഔദ്യോഗിക എസ്ബിഐ അറിയിപ്പാണ്.",
        ruleTip: "ഔദ്യോഗിക ഡൊമെയ്ൻ onlinesbi.sbi ശ്രദ്ധിക്കുക."
      }
    }
  },
  {
    id: "quiz-8",
    category: "bank_kyc",
    sender: "VK-ICICIB",
    message: "Dear ICICI Customer, your credit card annual fee waiver has been approved. Submit credit card CVV and OTP to activate lifetime free card: http://icici-fee-waiver.cc",
    isReal: false,
    explanation: "Banks never ask for your card CVV or OTP to waive annual fees. Lifetime free conversion is automatic or managed inside iMobile.",
    ruleTip: "Never enter CVV or OTP on external web links to claim free offers.",
    translations: {
      hi: {
        message: "प्रिय आईसीआईसीआई ग्राहक, आपके क्रेडिट कार्ड का वार्षिक शुल्क माफ कर दिया गया है। लाइफटाइम फ्री कार्ड सक्रिय करने के लिए सीवीवी और ओटीपी दर्ज करें: http://icici-fee-waiver.cc",
        explanation: "वार्षिक शुल्क माफ करने के लिए बैंक कभी भी आपका सीवीवी या ओटीपी नहीं मांगते।",
        ruleTip: "मुफ्त ऑफर पाने के लिए कभी भी किसी बाहरी लिंक पर अपना सीवीवी या ओटीपी न डालें।"
      },
      te: {
        message: "డియర్ ICICI కస్టమర్, మీ క్రెడిట్ కార్డ్ వార్షిక రుసుము మినహాయింపు ఆమోదించబడింది. ఉచిత కార్డు పొందడానికి CVV మరియు OTP నమోదు చేయండి: http://icici-fee-waiver.cc",
        explanation: "వార్షిక రుసుము రద్దు చేయడానికి బ్యాంకులు ఎప్పుడూ CVV లేదా OTP అడగవు.",
        ruleTip: "ఉచిత ఆఫర్ల కోసం వెబ్‌సైట్లలో మీ CVV లేదా OTP ని ఎప్పుడూ ఇవ్వవద్దు."
      },
      kn: {
        message: "ಗ್ರಾಹಕರೇ, ನಿಮ್ಮ ಕ್ರೆಡಿಟ್ ಕಾರ್ಡ್ ಶುಲ್ಕ ಮನ್ನಾ ಮಾಡಲಾಗಿದೆ. ಜೀವಮಾನ ಉಚಿತ ಕಾರ್ಡ್ ಪಡೆಯಲು CVV ಮತ್ತು OTP ನಮೂದಿಸಿ: http://icici-fee-waiver.cc",
        explanation: "ವಾರ್ಷಿಕ ಶುಲ್ಕ ಮನ್ನಾ ಮಾಡಲು ಬ್ಯಾಂಕ್ ಎಂದಿಗೂ CVV ಅಥವಾ OTP ಕೇಳುವುದಿಲ್ಲ.",
        ruleTip: "ಉಚಿತ ಕೊಡುಗೆಗಳಿಗಾಗಿ ಅಪರಿಚಿತ ವೆಬ್‌ಸೈಟ್‌ಗಳಲ್ಲಿ CVV ಅಥವಾ OTP ನೀಡಬೇಡಿ."
      },
      ta: {
        message: "அன்புள்ள ICICI வாடிக்கையாளரே, உங்கள் கிரெடிட் கார்டு கட்டணம் தள்ளுபடி செய்யப்பட்டுள்ளது. இலவச கார்டை பெற CVV மற்றும் OTP ஐ உள்ளிடவும்: http://icici-fee-waiver.cc",
        explanation: "கட்டணத்தை தள்ளுபடி செய்ய வங்கிகள் ஒருபோதும் CVV அல்லது OTP ஐ கேட்காது.",
        ruleTip: "இலவச சலுகைகளுக்காக இணையதளங்களில் CVV அல்லது OTP ஐ உள்ளிடாதீர்கள்."
      },
      ml: {
        message: "പ്രിയ ഉപഭോക്താവേ, നിങ്ങളുടെ ക്രെഡിറ്റ് കാർഡ് വാർഷിക ഫീസ് ഒഴിവാക്കി. സജീവമാക്കാൻ CVV യും OTP യും നൽകുക: http://icici-fee-waiver.cc",
        explanation: "ഫീസ് ഒഴിവാക്കാൻ ബാങ്കുകൾ ഒരിക്കലും സിവിവിയോ ഒടിപിയോ ചോദിക്കാറില്ല.",
        ruleTip: "സൗജന്യ ഓഫറുകൾക്കായി സിവിവിയോ ഒടിപിയോ വെബ്‌സൈറ്റുകളിൽ നൽകരുത്."
      }
    }
  },
  {
    id: "quiz-9",
    category: "bank_kyc",
    sender: "AD-AXISBK",
    message: "Axis Bank Alert: 489201 is your OTP for NetBanking login at 03:15 PM. Do NOT share this OTP with anyone, including bank staff. Axis Bank never calls to ask for OTP.",
    isReal: true,
    explanation: "This is a real OTP security message containing explicit fraud warnings reminding you that bank staff will never ask for your OTP.",
    ruleTip: "Notice the golden warning built into real OTPs: 'Do not share with anyone including bank staff'.",
    translations: {
      hi: {
        message: "एक्सिस बैंक: नेटबैंकिंग लॉगिन हेतु आपका ओटीपी 489201 है। यह ओटीपी बैंक कर्मचारियों सहित किसी के साथ साझा न करें। बैंक कभी ओटीपी नहीं मांगता।",
        explanation: "यह एक वास्तविक ओटीपी संदेश है जिसमें स्पष्ट चेतावनी दी गई है कि बैंक कर्मचारी भी कभी ओटीपी नहीं मांगते।",
        ruleTip: "असली ओटीपी संदेशों में हमेशा लिखा होता है: 'इसे बैंक कर्मचारियों सहित किसी को न बताएं'।"
      },
      te: {
        message: "యాక్సిస్ బ్యాంక్: నెట్‌బ్యాంకింగ్ లాగిన్ కోసం మీ OTP 489201. బ్యాంక్ సిబ్బందితో సహా ఎవరితోనూ ఈ OTP ని పంచుకోవద్దు. బ్యాంక్ ఎప్పుడూ OTP అడగదు.",
        explanation: "ఇది నిజమైన OTP హెచ్చరిక. బ్యాంక్ సిబ్బందికి కూడా OTP చెప్పవద్దని ఇందులో స్పష్టంగా హెచ్చరిస్తారు.",
        ruleTip: "నిజమైన OTPలలో ఎల్లప్పుడూ హెచ్చరిక ఉంటుంది: 'ఎవరికీ OTP చెప్పవద్దు'."
      },
      kn: {
        message: "ಆಕ್ಸಿಸ್ ಬ್ಯಾಂಕ್: ನೆಟ್‌ಬ್ಯಾಂಕಿಂಗ್ ಲಾಗಿನ್‌ಗಾಗಿ ನಿಮ್ಮ OTP 489201. ಬ್ಯಾಂಕ್ ಸಿಬ್ಬಂದಿ ಸೇರಿದಂತೆ ಯಾರಿಗೂ ಈ OTP ಹಂಚಿಕೊಳ್ಳಬೇಡಿ.",
        explanation: "ಇದು ನೈಜ OTP ಸಂದೇಶವಾಗಿದ್ದು, ಬ್ಯಾಂಕ್ ಸಿಬ್ಬಂದಿಗೂ ತಿಳಿಸಬೇಡಿ ಎಂಬ ಸ್ಪಷ್ಟ ಎಚ್ಚರಿಕೆಯನ್ನು ಒಳಗೊಂಡಿದೆ.",
        ruleTip: "ಅಸಲಿ OTP ಸಂದೇಶಗಳಲ್ಲಿ 'ಯಾರಿಗೂ ತಿಳಿಸಬೇಡಿ' ಎಂಬ ಸ್ಪಷ್ಟ ಎಚ್ಚರಿಕೆ ಇರುತ್ತದೆ."
      },
      ta: {
        message: "ஆக்சிஸ் வங்கி: நெட்பேங்கிங் உள்நுழைவிற்கான உங்கள் OTP 489201. வங்கி ஊழியர்கள் உட்பட யாரிடமும் இந்த OTP ஐ பகிர வேண்டாம்.",
        explanation: "இது முறையான OTP செய்தி. வங்கி ஊழியர்களிடமும் சொல்லக்கூடாது என்ற பாதுகாப்பு எச்சரிக்கையைக் கொண்டுள்ளது.",
        ruleTip: "உண்மையான OTP செய்திகளில் 'யாரிடமும் பகிராதீர்கள்' என்ற எச்சரிக்கை இருக்கும்."
      },
      ml: {
        message: "ആക്സിസ് ബാങ്ക്: നെറ്റ്ബാങ്കിംഗ് ലോഗിൻ ചെയ്യാനുള്ള നിങ്ങളുടെ OTP 489201. ബാങ്ക് ജീവനക്കാർ ഉൾപ്പെടെ ആരുമായും ഈ OTP പങ്കിടരുത്.",
        explanation: "ഇത് യഥാർത്ഥ ബാങ്ക് ഒടിപി സന്ദേശമാണ്.",
        ruleTip: "യഥാർത്ഥ OTP സന്ദേശങ്ങളിൽ ജീവനക്കാർക്ക് പോലും നൽകരുതെന്ന മുന്നറിയിപ്പ് കാണാം."
      }
    }
  },
  {
    id: "quiz-10",
    category: "bank_kyc",
    sender: "VK-UNIONB",
    message: "Union Bank of India: Your account has received Rs 1,20,000 subsidy funds under PM Welfare Scheme. Pay processing fee of Rs 999 to release funds: http://ubi-subsidy-claim.org",
    isReal: false,
    explanation: "Direct Benefit Transfer (DBT) subsidies never require beneficiaries to pay advance 'processing fees' to receive money.",
    ruleTip: "Never pay money to receive money or government welfare benefits.",
    translations: {
      hi: {
        message: "यूनियन बैंक: पीएम कल्याण योजना के तहत आपके खाते में 1,20,000 रुपये की सब्सिडी आई है। राशि जारी कराने के लिए 999 रुपये प्रोसेसिंग फीस भरें: http://ubi-subsidy-claim.org",
        explanation: "सरकारी सब्सिडी या डीबीटी लाभ प्राप्त करने के लिए कभी भी अग्रिम प्रोसेसिंग फीस नहीं देनी पड़ती।",
        ruleTip: "पैसे पाने या सरकारी योजना का लाभ लेने के लिए कभी पैसे न दें।"
      },
      te: {
        message: "యూనియన్ బ్యాంక్: పిఎం సంక్షేమ పథకం కింద మీ ఖాతాకు రూ. 1,20,000 సబ్సిడీ వచ్చింది. నిధులను పొందడానికి రూ. 999 ప్రాసెసింగ్ ఫీజు చెల్లించండి: http://ubi-subsidy-claim.org",
        explanation: "ప్రభుత్వ సబ్సిడీలను పొందడానికి ముందుగా ఎలాంటి ప్రాసెసింగ్ ఫీజు చెల్లించాల్సిన అవసరం లేదు.",
        ruleTip: "డబ్బులు లేదా సంక్షేమ నిధులు పొందడానికి ఎప్పుడూ ముందుగా డబ్బులు కట్టవద్దు."
      },
      kn: {
        message: "ಯೂನಿಯನ್ ಬ್ಯಾಂಕ್: ಸರ್ಕಾರಿ ಸಬ್ಸಿಡಿ ಅಡಿಯಲ್ಲಿ ನಿಮ್ಮ ಖಾತೆಗೆ ರೂ 1,20,000 ಬಂದಿದೆ. ಹಣ ಪಡೆಯಲು ರೂ 999 ಪ್ರೊಸೆಸಿಂಗ್ ಶುಲ್ಕ ಪಾವತಿಸಿ: http://ubi-subsidy-claim.org",
        explanation: "ಸರ್ಕಾರದ ಸಬ್ಸಿಡಿ ಪಡೆಯಲು ಮುಂಗಡವಾಗಿ ಯಾವುದೇ ಶುಲ್ಕ ನೀಡಬೇಕಾಗಿಲ್ಲ. ಇದು ವಂಚನೆ.",
        ruleTip: "ಹಣ ಪಡೆಯಲು ಎಂದಿಗೂ ಮುಂಗಡ ಶುಲ್ಕ ಪಾವತಿಸಬೇಡಿ."
      },
      ta: {
        message: "யூனியன் வங்கி: அரசு திட்டத்தின் கீழ் உங்கள் கணக்கிற்கு ரூ. 1,20,000 மானியம் வந்துள்ளது. நிதியை பெற ரூ. 999 கட்டணம் செலுத்தவும்: http://ubi-subsidy-claim.org",
        explanation: "அரசு மானியத்தை பெற முன்பணமாக எந்த கட்டணமும் செலுத்த வேண்டியதில்லை.",
        ruleTip: "பணம் பெறுவதற்காக ஒருபோதும் முன்பணம் செலுத்தாதீர்கள்."
      },
      ml: {
        message: "യൂണിയൻ ബാങ്ക്: സർക്കാർ സബ്‌സിഡി ഫണ്ടായി 1,20,000 രൂപ അനുവദിച്ചു. പണം ലഭിക്കാൻ 999 രൂപ പ്രോസസ്സിംഗ് ഫീസ് അടയ്ക്കുക: http://ubi-subsidy-claim.org",
        explanation: "സബ്‌സിഡി ലഭിക്കാൻ മുൻകൂറായി ഫീസ് അടക്കേണ്ടതില്ല.",
        ruleTip: "പണം ലഭിക്കാൻ ഒരിക്കലും മുൻകൂറായി പണം നൽകരുത്."
      }
    }
  },
  {
    id: "quiz-11",
    category: "bank_kyc",
    sender: "AD-INDUSB",
    message: "IndusInd Bank: As per RBI mandate, submission of Annual Life Certificate (Jeevan Pramaan) for pensioners is open till Dec 31. Visit your branch or use Jeevan Pramaan Face App.",
    isReal: true,
    explanation: "This is a standard informational notice for senior citizen pensioners pointing to the official Government Jeevan Pramaan system without asking for money, passwords, or links.",
    ruleTip: "Genuine pension advisories encourage you to visit your branch or use official government portals.",
    translations: {
      hi: {
        message: "इंडसइंड बैंक: पेंशनभोगियों के लिए वार्षिक जीवन प्रमाण पत्र जमा करने की अंतिम तिथि 31 दिसंबर है। अपनी शाखा जाएं या जीवन प्रमाण फेस ऐप का उपयोग करें।",
        explanation: "यह वरिष्ठ नागरिकों के लिए प्रामाणिक सूचना है जो आधिकारिक सरकारी जीवन प्रमाण प्रणाली का उपयोग करने की सलाह देती है।",
        ruleTip: "असली बैंक सूचनाएं आपको अपनी शाखा जाने या आधिकारिक सरकारी ऐप उपयोग करने की सलाह देती हैं।"
      },
      te: {
        message: "ఇండస్ఇండ్ బ్యాంక్: పెన్షనర్ల కోసం వార్షిక జీవిత ధృవీకరణ పత్రం (జీవన్ ప్రమాణ్) సమర్పించడానికి డిసెంబర్ 31 ఆఖరు తేదీ. మీ బ్రాంచ్‌ను సందర్శించండి లేదా జీవన్ ప్రమాణ్ యాప్ వాడండి.",
        explanation: "ఇది సీనియర్ సిటిజన్లకు అధికారిక సమాచార సందేశం. ఇందులో ఎలాంటి మోసపూరిత లింకులు లేవు.",
        ruleTip: "నిజమైన సందేశాలు బ్రాంచ్‌కు వెళ్లమని లేదా అధికారిక ప్రభుత్వ యాప్‌లను వాడమని సూచిస్తాయి."
      },
      kn: {
        message: "ಇಂಡಸ್‌ಇಂಡ್ ಬ್ಯಾಂಕ್: ಪಿಂಚಣಿದಾರರಿಗೆ ವಾರ್ಷಿಕ ಜೀವನ್ ಪ್ರಮಾಣ ಪತ್ರ ಸಲ್ಲಿಸಲು ಡಿಸೆಂಬರ್ 31 ಕೊನೆಯ ದಿನ. ನಿಮ್ಮ ಶಾಖೆಗೆ ಭೇಟಿ ನೀಡಿ ಅಥವಾ ಜೀವನ್ ಪ್ರಮಾಣ್ ಆ್ಯಪ್ ಬಳಸಿ.",
        explanation: "ಇದು ಹಿರಿಯ ನಾಗರಿಕರಿಗೆ ಅಧಿಕೃತ ಮಾಹಿತಿ ನೀಡುವ ನೈಜ ಸಂದೇಶವಾಗಿದೆ.",
        ruleTip: "ನೈಜ ಸಂದೇಶಗಳು ಶಾಖೆಗೆ ಭೇಟಿ ನೀಡಲು ಅಥವಾ ಅಧಿಕೃತ ಸರ್ಕಾರಿ ವ್ಯವಸ್ಥೆ ಬಳಸಲು ತಿಳಿಸುತ್ತವೆ."
      },
      ta: {
        message: "இண்டஸ்இண்ட் வங்கி: ஓய்வூதியதாரர்களுக்கான ஜீவன் பிரமாண் வாழ்நாள் சான்றிதழ் சமர்ப்பிக்க டிசம்பர் 31 கடைசி நாள். உங்கள் கிளையை அணுகவும்.",
        explanation: "இது மூத்த குடிமக்களுக்கான முறையான தகவல் பகிர்வு.",
        ruleTip: "முறையான வங்கி செய்திகள் வங்கி கிளைக்கு நேரில் செல்ல வழிகாட்டுகின்றன."
      },
      ml: {
        message: "ഇൻഡസ്ഇൻഡ് ബാങ്ക്: പെൻഷൻകാർക്ക് ജീവൻ പ്രമാൺ പത്രം സമർപ്പിക്കാനുള്ള അവസാന തീയതി ഡിസംബർ 31. ബാങ്ക് ശാഖ സന്ദർശിക്കുക.",
        explanation: "ഇത് പെൻഷൻകാർക്കുള്ള യഥാർത്ഥ വിവര സന്ദേശമാണ്.",
        ruleTip: "ഔദ്യോഗിക അറിയിപ്പുകൾ ബ്രാഞ്ച് സന്ദർശിക്കാൻ നിർദ്ദേശിക്കുന്നു."
      }
    }
  },
  {
    id: "quiz-12",
    category: "bank_kyc",
    sender: "Unknown WhatsApp (+1 234-XXX-XXXX)",
    message: "SBI Customer Support: Your pension account has been locked. Download and install this AnyDesk/TeamViewer remote support app so our agent can unlock your phone screen.",
    isReal: false,
    explanation: "Scammers ask you to install screen-sharing apps like AnyDesk, TeamViewer, or RustDesk to see your screen and steal your OTP and banking passwords live.",
    ruleTip: "NEVER install AnyDesk, TeamViewer, or QuickSupport on instructions from any caller or message.",
    translations: {
      hi: {
        message: "एसबीआई सहायता: आपका पेंशन खाता लॉक हो गया है। हमारी टीम द्वारा स्क्रीन अनलॉक करने के लिए एनीडेस्क (AnyDesk) ऐप डाउनलोड और इंस्टॉल करें।",
        explanation: "धोखेबाज एनीडेस्क या टीमव्यूअर जैसे ऐप इंस्टॉल करवाते हैं ताकि आपकी मोबाइल स्क्रीन देखकर लाइव ओटीपी और पासवर्ड चुरा सकें।",
        ruleTip: "किसी के कहने पर कभी भी एनीडेस्क (AnyDesk) या टीमव्यूअर (TeamViewer) ऐप इंस्टॉल न करें।"
      },
      te: {
        message: "SBI కస్టమర్ సపోర్ట్: మీ పెన్షన్ ఖాతా లాక్ చేయబడింది. మా ఏజెంట్ స్క్రీన్ అన్‌లాక్ చేయడానికి AnyDesk యాప్‌ను ఇన్‌స్టాల్ చేయండి.",
        explanation: "మోసగాళ్ళు AnyDesk వంటి స్క్రీన్-షేరింగ్ యాప్‌లను ఇన్‌స్టాల్ చేయించి మీ స్క్రీన్‌పై వచ్చే OTP లను దొంగిలిస్తారు.",
        ruleTip: "ఎవరి ఆదేశాల మేరకూ AnyDesk లేదా TeamViewer యాప్‌లను మీ ఫోన్‌లో ఇన్‌స్టాల్ చేయవద్దు."
      },
      kn: {
        message: "SBI ಸಹಾಯ: ನಿಮ್ಮ ಪಿಂಚಣಿ ಖಾತೆ ಸ್ಥಗಿತಗೊಂಡಿದೆ. ನಮ್ಮ ಪ್ರತಿನಿಧಿ ಸರಿಪಡಿಸಲು AnyDesk ಆ್ಯಪ್ ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ ಇನ್‌ಸ್ಟಾಲ್ ಮಾಡಿ.",
        explanation: "AnyDesk ನಂತಹ ಆ್ಯಪ್‌ಗಳನ್ನು ಹಾಕಿಸಿ ನಿಮ್ಮ ಸ್ಕ್ರೀನ್ ನೋಡುವ ಮೂಲಕ ವಂಚಕರು OTP ಮತ್ತು ಪಾಸ್‌ವರ್ಡ್ ಕದಿಯುತ್ತಾರೆ.",
        ruleTip: "ಅಪರಿಚಿತರ ಮಾತನ್ನು ಕೇಳಿ ಎಂದಿಗೂ AnyDesk ಅಥವಾ TeamViewer ಆ್ಯಪ್ ಡೌನ್‌ಲೋಡ್ ಮಾಡಬೇಡಿ."
      },
      ta: {
        message: "SBI ஆதரவு: உங்கள் ஓய்வூதிய கணக்கு முடக்கப்பட்டுள்ளது. சரிசெய்ய AnyDesk செயலியை பதிவிறக்கம் செய்து நிறுவவும்.",
        explanation: "AnyDesk போன்ற செயலிகள் உங்கள் செல்போன் திரையை அடுத்தவருக்கு காட்டி OTP ஐ திருட உதவும்.",
        ruleTip: "யார் கூறினாலும் AnyDesk அல்லது TeamViewer செயலிகளை பதிவிறக்கம் செய்யாதீர்கள்."
      },
      ml: {
        message: "എസ്ബിഐ സപ്പോർട്ട്: നിങ്ങളുടെ പെൻഷൻ അക്കൗണ്ട് ലോക്കായി. അൺലോക്ക് ചെയ്യാൻ AnyDesk ആപ്പ് ഇൻസ്റ്റാൾ ചെയ്യുക.",
        explanation: "സ്ക്രീൻ ഷെയറിംഗ് ആപ്പുകൾ ഇൻസ്റ്റാൾ ചെയ്ത് ഒടിപിയും പാസ്‌വേഡും തട്ടിയെടുക്കാനാണ് ഈ ശ്രമം.",
        ruleTip: "ആര് പറഞ്ഞാലും AnyDesk അല്ലെങ്കിൽ TeamViewer പോലുള്ള ആപ്പുകൾ ഇൻസ്റ്റാൾ ചെയ്യരുത്."
      }
    }
  }
];

console.log('Writing seed questions batch...');
fs.writeFileSync(path.join(__dirname, 'seedQuizScenarios.json'), JSON.stringify(RAW_QUESTIONS, null, 2));
