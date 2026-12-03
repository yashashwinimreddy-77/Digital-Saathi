/**
 * Questions 51 to 85 (35 questions)
 * Needs: 34 - 12 = 22 Real, and 51 - 38 = 13 Fake!
 * 22 Real + 13 Fake = 35 questions!
 * Exactly 85 total! 34 Real (40.0%) and 51 Fake (60.0%)!
 */

const fs = require('fs');
const path = require('path');
const { allQuestions } = require('./quizBankPart5');

const finalBatch = [
  // ==========================================
  // 7. FAKE CUSTOMER CARE & HELPLINES (6: 3 Fake, 3 Real) (quiz-51 to quiz-56)
  // ==========================================
  {
    id: "quiz-51",
    category: "fake_customer_care",
    sender: "Google Search Result snippet",
    message: "Google Pay Customer Care 24x7 Toll-Free Helpline: 09123-XXXXX. Call immediately for lost payments or failed transactions.",
    isReal: false,
    explanation: "Scammers upload fake customer care mobile numbers on Google Maps and search ads to dupe elderly people into installing screen-sharing software.",
    ruleTip: "Never call phone numbers found on Google search. Always use in-app help inside Google Pay or PhonePe.",
    translations: {
      hi: {
        message: "गूगल पे ग्राहक सेवा 24x7 टोल-फ्री हेल्पलाइन: 09123-XXXXX। फंसे हुए पैसे वापस पाने के लिए तुरंत कॉल करें।",
        explanation: "धोखेबाज गूगल सर्च पर फर्जी हेल्पलाइन नंबर डाल देते हैं ताकि फोन करने पर आपका बैंक खाता खाली कर सकें।",
        ruleTip: "गूगल सर्च पर मिले फोन नंबरों पर कभी कॉल न करें। हमेशा ऐप के अंदर दिए गए हेल्प विकल्प का उपयोग करें।"
      },
      te: {
        message: "Google Pay కస్టమర్ కేర్ హెల్ప్‌లైన్: 09123-XXXXX. సమస్యల పరిష్కారం కోసం వెంటనే కాల్ చేయండి.",
        explanation: "గూగుల్ సెర్చ్‌లో వచ్చే చాలా కస్టమర్ కేర్ నంబర్లు మోసగాళ్ళు సృష్టించినవి.",
        ruleTip: "గూగుల్ సెర్చ్‌లో కనిపించే నంబర్లకు ఎప్పుడూ కాల్ చేయవద్దు. యాప్‌లోనే సహాయం తీసుకోండి."
      },
      kn: {
        message: "Google Pay ಸಹಾಯವಾಣಿ ಸಂಖ್ಯೆ: 09123-XXXXX. ಹಣ ಸಿಲುಕಿಕೊಂಡಿದ್ದರೆ ತಕ್ಷಣ ಕರೆ ಮಾಡಿ.",
        explanation: "ಗೂಗಲ್‌ನಲ್ಲಿ ಸಿಗುವ ಬಹುತೇಕ ಗ್ರಾಹಕ ಸೇವಾ ಸಂಖ್ಯೆಗಳು ವಂಚಕರದ್ದಾಗಿರುತ್ತವೆ.",
        ruleTip: "ಗೂಗಲ್‌ನಲ್ಲಿ ಹುಡುಕಿದ ಸಂಖ್ಯೆಗಳಿಗೆ ಕರೆ ಮಾಡಬೇಡಿ. ಆ್ಯಪ್ ಒಳಗಿರುವ ಸಹಾಯ ಆಯ್ಕೆ ಬಳಸಿ."
      },
      ta: {
        message: "Google Pay வாடிக்கையாளர் சேவை எண்: 09123-XXXXX. உடனே அழைக்கவும்.",
        explanation: "கூகுள் தேடலில் வரும் பல எண்கள் மோசடி நபர்களின் எண்கள்.",
        ruleTip: "கூகுளில் தேடும் எண்களை அழைக்காதீர்கள். செயலியின் உள்ளே உள்ள உதவியை நாடுங்கள்."
      },
      ml: {
        message: "ഗൂഗിൾ പേ കസ്റ്റമർ കെയർ നമ്പർ: 09123-XXXXX. പണം തിരികെ ലഭിക്കാൻ ഉടൻ വിളിക്കുക.",
        explanation: "ഗൂഗിളിൽ കാണുന്ന ഇത്തരം നമ്പറുകൾ തട്ടിപ്പുകാരുടേതാണ്.",
        ruleTip: "ഗൂഗിളിൽ നിന്ന് ലഭിക്കുന്ന നമ്പറുകളിൽ വിളിക്കരുത്. ആപ്പിലെ സഹായം ഉപയോഗിക്കുക."
      }
    }
  },
  {
    id: "quiz-52",
    category: "fake_customer_care",
    sender: "AD-SBICRD",
    message: "SBI Card: For lost card reporting or queries, our official 24x7 customer helpline is 1860-180-1290 or 1800-180-1290. Never share your card PIN with our phone representatives.",
    isReal: true,
    explanation: "Authentic customer care helpline advisory from SBI Card listing verified official 1800 toll-free numbers and reiterating safety advice.",
    ruleTip: "Legitimate bank helplines begin with 1800 or 1860, never with personal 10-digit mobile numbers.",
    translations: {
      hi: {
        message: "एसबीआई कार्ड: कार्ड खो जाने पर आधिकारिक 24x7 हेल्पलाइन 1800-180-1290 है। हमारे फोन प्रतिनिधियों को भी अपना कार्ड पिन कभी न बताएं।",
        explanation: "यह एसबीआई कार्ड की वास्तविक आधिकारिक हेल्पलाइन सूचना है।",
        ruleTip: "असली बैंक हेल्पलाइन हमेशा 1800 या 1860 से शुरू होती हैं, किसी 10 अंकों के मोबाइल नंबर से नहीं।"
      },
      te: {
        message: "SBI కార్డ్: కార్డు పోయినట్లయితే అధికారిక హెల్ప్‌లైన్ 1800-180-1290. ఎవరికీ కార్డ్ PIN చెప్పవద్దు.",
        explanation: "ఇది అధికారిక 1800 టోల్-ఫ్రీ నంబర్‌తో కూడిన నిజమైన సందేశం.",
        ruleTip: "అధికారిక బ్యాంక్ హెల్ప్‌లైన్‌లు 1800 తో ప్రారంభమవుతాయి."
      },
      kn: {
        message: "SBI ಕಾರ್ಡ್: ಕಾರ್ಡ್ ಕಳೆದುಹೋದರೆ ಅಧಿಕೃತ ಸಹಾಯವಾಣಿ 1800-180-1290. ಯಾರಿಗೂ PIN ತಿಳಿಸಬೇಡಿ.",
        explanation: "ಇದು ಅಧಿಕೃತ ಬ್ಯಾಂಕ್ ಸಹಾಯವಾಣಿ ಸಂದೇಶವಾಗಿದೆ.",
        ruleTip: "ಅಧಿಕೃತ ಸಹಾಯವಾಣಿಗಳು 1800 ನಿಂದ ಪ್ರಾರಂಭವಾಗುತ್ತವೆ."
      },
      ta: {
        message: "SBI கார்டு: கார்டு தொலைந்தால் அதிகாரப்பூர்வ உதவி எண் 1800-180-1290. யாருக்கும் PIN ஐ கூறாதீர்கள்.",
        explanation: "இது முறையான வங்கி உதவி எண் தகவல்.",
        ruleTip: "அதிகாரப்பூர்வ எண்கள் 1800 இல் தொடங்கும்."
      },
      ml: {
        message: "എസ്ബിഐ കാർഡ്: കാർഡ് നഷ്ടപ്പെട്ടാൽ ഔദ്യോഗിക ഹെൽപ്പ്‌ലൈൻ 1800-180-1290. ആർക്കും പിൻ നൽകരുത്.",
        explanation: "ഇത് ഔദ്യോഗിക ബാങ്ക് ഹെൽപ്പ്‌ലൈൻ സന്ദേശമാണ്.",
        ruleTip: "യഥാർത്ഥ ഹെൽപ്പ്‌ലൈനുകൾ 1800 ൽ ആരംഭിക്കുന്നു."
      }
    }
  },
  {
    id: "quiz-53",
    category: "fake_customer_care",
    sender: "SMS from 91223-XXXXX",
    message: "IRCTC Refund Support: Your train ticket cancellation refund of Rs 1,120 failed. Call refund executive immediately at 9122345678 to receive refund via WhatsApp link.",
    isReal: false,
    explanation: "IRCTC refunds are processed electronically back to the original source bank account within 3 to 5 business days. IRCTC never refunds money via WhatsApp links.",
    ruleTip: "Train ticket refunds always credit directly to your original payment card or UPI ID.",
    translations: {
      hi: {
        message: "आईआरसीटीसी रिफंड: आपका 1,120 रुपये का ट्रेन टिकट रिफंड अटक गया है। व्हाट्सएप लिंक से रिफंड पाने के लिए 9122345678 पर कॉल करें।",
        explanation: "आईआरसीटीसी का रिफंड सीधे उसी खाते में आता है जिससे टिकट बुक हुआ था। वह कभी व्हाट्सएप से रिफंड नहीं भेजता।",
        ruleTip: "ट्रेन का रिफंड सीधे आपके खाते में आता है, इसके लिए किसी नंबर पर बात नहीं करनी होती।"
      },
      te: {
        message: "IRCTC రీఫండ్: మీ రైలు టికెట్ రీఫండ్ రాలేదు. వాట్సాప్ లింక్ ద్వారా రీఫండ్ పొందడానికి 9122345678 కి కాల్ చేయండి.",
        explanation: "IRCTC రీఫండ్‌లు నేరుగా మీ బ్యాంక్ ఖాతాకే వస్తాయి, వాట్సాప్ ద్వారా రావు.",
        ruleTip: "రైలు టికెట్ రీఫండ్ నేరుగా మీ ఖాతాలో జమవుతుంది."
      },
      kn: {
        message: "IRCTC ರೀಫಂಡ್: ರದ್ದಾದ ರೈಲು ಟಿಕೆಟ್ ಹಣ ಪಡೆಯಲು WhatsApp ಲಿಂಕ್‌ಗಾಗಿ 9122345678 ಗೆ ಕರೆ ಮಾಡಿ.",
        explanation: "IRCTC ಹಣ ನೇರವಾಗಿ ಬ್ಯಾಂಕ್ ಖಾತೆಗೆ ಜಮೆಯಾಗುತ್ತದೆ, WhatsApp ಮೂಲಕ ಅಲ್ಲ.",
        ruleTip: "ಟಿಕೆಟ್ ರೀಫಂಡ್ ಹಣ ನೇರವಾಗಿ ಖಾತೆಗೆ ಬರುತ್ತದೆ."
      },
      ta: {
        message: "IRCTC ரீஃபண்ட்: ரயில் டிக்கெட் பணத்தை பெற வாட்ஸ்அப் இணைப்பிற்கு 9122345678 ஐ அழைக்கவும்.",
        explanation: "IRCTC பணம் நேரடியாக உங்கள் வங்கி கணக்கிற்கு மட்டுமே வரும்.",
        ruleTip: "ரயில் டிக்கெட் பணம் தானாகவே கணக்கில் சேரும்."
      },
      ml: {
        message: "IRCTC റീഫണ്ട്: ട്രെയിൻ ടിക്കറ്റ് റീഫണ്ട് ലഭിക്കാൻ WhatsApp ലിങ്കിനായി 9122345678 ൽ വിളിക്കുക.",
        explanation: "ഐആർസിടിസി റീഫണ്ട് നേരിട്ട് അക്കൗണ്ടിലേക്ക് വരും.",
        ruleTip: "റീഫണ്ട് പണം തനിയെ അക്കൗണ്ടിൽ എത്തും."
      }
    }
  },
  {
    id: "quiz-54",
    category: "fake_customer_care",
    sender: "AD-HDFCBK",
    message: "HDFC Bank Alert: For your safety, the official phone banking numbers for senior citizens in your city are available on hdfcbank.com/contact-us. Bank staff will never ask for your NetBanking password.",
    isReal: true,
    explanation: "Authentic informational bulletin from official bank sender pointing directly to verified contact page on hdfcbank.com.",
    ruleTip: "Always bookmark your bank's verified contact webpage for emergency phone numbers.",
    translations: {
      hi: {
        message: "एचडीएफसी बैंक: वरिष्ठ नागरिकों के लिए आधिकारिक फोन बैंकिंग नंबर hdfcbank.com/contact-us पर उपलब्ध हैं। बैंक कर्मचारी कभी पासवर्ड नहीं पूछते।",
        explanation: "यह बैंक का वास्तविक सूचना संदेश है जो सीधे आधिकारिक वेबसाइट पर जाने की सलाह देता है।",
        ruleTip: "आपातकालीन नंबरों के लिए हमेशा अपनी बैंक की असली वेबसाइट देखें।"
      },
      te: {
        message: "HDFC బ్యాంక్: సీనియర్ సిటిజన్ల కోసం అధికారిక నంబర్లు hdfcbank.com/contact-us లో అందుబాటులో ఉన్నాయి.",
        explanation: "ఇది అధికారిక వెబ్‌సైట్ వివరాలతో కూడిన నిజమైన సమాచారం.",
        ruleTip: "అధికారిక వెబ్‌సైట్ నుండి మాత్రమే ఫోన్ నంబర్లను తీసుకోండి."
      },
      kn: {
        message: "HDFC ಬ್ಯಾಂಕ್: ಹಿರಿಯ ನಾಗರಿಕರಿಗಾಗಿ ಅಧಿಕೃತ ಫೋನ್ ಬ್ಯಾಂಕಿಂಗ್ ಸಂಖ್ಯೆಗಳು hdfcbank.com/contact-us ನಲ್ಲಿ ಲಭ್ಯವಿದೆ.",
        explanation: "ಇದು ಅಧಿಕೃತ ವೆಬ್‌ಸೈಟ್ ವಿಳಾಸ ನೀಡುವ ನೈಜ ಸಂದೇಶವಾಗಿದೆ.",
        ruleTip: "ಬ್ಯಾಂಕ್‌ನ ಅಧಿಕೃತ ವೆಬ್‌ಸೈಟ್‌ನಿಂದ ಮಾತ್ರ ಫೋನ್ ನಂಬರ್ ಪಡೆಯಿರಿ."
      },
      ta: {
        message: "HDFC வங்கி: மூத்த குடிமக்களுக்கான அதிகாரப்பூர்வ எண்கள் hdfcbank.com/contact-us இல் உள்ளன.",
        explanation: "இது முறையான தகவல் செய்தி.",
        ruleTip: "வங்கியின் அதிகாரப்பூர்வ இணையதளத்தில் மட்டுமே எண்களைப் பார்க்கவும்."
      },
      ml: {
        message: "HDFC ബാങ്ക്: മുതിർന്ന പൗരന്മാർക്കുള്ള ഔദ്യോഗിക ഫോൺ നമ്പറുകൾ hdfcbank.com/contact-us ൽ ലഭ്യമാണ്.",
        explanation: "ഇത് ഔദ്യോഗിക വിവര സന്ദേശമാണ്.",
        ruleTip: "ഔദ്യോഗിക വെബ്സൈറ്റിൽ നിന്ന് മാത്രം നമ്പറുകൾ എടുക്കുക."
      }
    }
  },
  {
    id: "quiz-55",
    category: "fake_customer_care",
    sender: "Phone Call from +91 94000-XXXXX",
    message: "Hello Ma'am, I am from Swiggy / Zomato support. Your food order could not be delivered. Please download 'RustDesk Remote Control' app so I can refund Rs 420 to your bank account.",
    isReal: false,
    explanation: "Food delivery apps NEVER require customers to download screen-mirroring apps like RustDesk to process refunds.",
    ruleTip: "Food delivery refunds are credited back to your payment mode directly inside the Swiggy/Zomato app.",
    translations: {
      hi: {
        message: "नमस्ते मैम, मैं स्विगी/ज़ोमैटो सपोर्ट से बोल रहा हूँ। आपका खाना नहीं पहुंच सका। 420 रुपये का रिफंड पाने के लिए 'RustDesk' रिमोट ऐप डाउनलोड करें।",
        explanation: "रिफंड देने के लिए कोई भी कंपनी फोन स्क्रीन शेयर करने वाला ऐप (RustDesk) डाउनलोड करने को नहीं कहती।",
        ruleTip: "रिफंड हमेशा सीधे ऐप में आता है, इसके लिए कोई ऐप डाउनलोड न करें।"
      },
      te: {
        message: "స్విగ్గీ సపోర్ట్: మీ ఫుడ్ డెలివరీ కాలేదు. రూ. 420 రీఫండ్ పొందడానికి 'RustDesk' యాప్‌ను డౌన్‌లోడ్ చేయండి.",
        explanation: "రీఫండ్ కోసం స్క్రీన్ షేరింగ్ యాప్‌లను డౌన్‌లోడ్ చేయమని కంపెనీలు అడగవు.",
        ruleTip: "రీఫండ్ నేరుగా మీ యాప్‌లోనే వస్తుంది."
      },
      kn: {
        message: "ಸ್ವಿಗ್ಗಿ ಬೆಂಬಲ: ರೂ 420 ಮರಳಿ ಪಡೆಯಲು 'RustDesk' ಆ್ಯಪ್ ಇನ್‌ಸ್ಟಾಲ್ ಮಾಡಿ.",
        explanation: "ಹಣ ಮರಳಿಸಲು ಯಾವುದೇ ಕಂಪನಿ ಸ್ಕ್ರೀನ್ ಶೇರಿಂಗ್ ಆ್ಯಪ್ ಹಾಕಲು ಹೇಳುವುದಿಲ್ಲ.",
        ruleTip: "ರೀಫಂಡ್ ಹಣ ನೇರವಾಗಿ ಆ್ಯಪ್‌ನಲ್ಲೇ ಬರುತ್ತದೆ."
      },
      ta: {
        message: "ஸ்விகி ஆதரவு: ரூ. 420 திரும்ப பெற 'RustDesk' செயலியை பதிவிறக்கவும்.",
        explanation: "பணத்தை திரும்ப தர எந்த நிறுவனமும் செயலி நிறுவ சொல்லாது.",
        ruleTip: "பணம் தானாகவே உங்கள் கணக்கில் வந்துவிடும்."
      },
      ml: {
        message: "സ്വിഗ്ഗി സപ്പോർട്ട്: 420 രൂപ റീഫണ്ട് ലഭിക്കാൻ 'RustDesk' ആപ്പ് ഡൗൺലോഡ് ചെയ്യുക.",
        explanation: "റീഫണ്ടിനായി സ്ക്രീൻ ഷെയറിംഗ് ആപ്പുകൾ ഇൻസ്റ്റാൾ ചെയ്യരുത്.",
        ruleTip: "റീഫണ്ട് നേരിട്ട് അക്കൗണ്ടിലേക്ക് വരും."
      }
    }
  },
  {
    id: "quiz-56",
    category: "fake_customer_care",
    sender: "AD-AIRTEL",
    message: "Airtel Customer Care: Dial 121 (toll-free from your Airtel SIM) for prepaid balance, plan queries and service requests, or dial 198 for complaints.",
    isReal: true,
    explanation: "Authentic telecom customer service information citing standard national short codes 121 and 198.",
    ruleTip: "National telecom helplines are short 3-digit codes (121, 198) dialed directly from your SIM.",
    translations: {
      hi: {
        message: "एयरटेल ग्राहक सेवा: बैलेंस और प्लान की जानकारी के लिए 121 पर और शिकायतों के लिए 198 पर डायल करें।",
        explanation: "यह एयरटेल का प्रामाणिक संदेश है जो राष्ट्रीय 3-अंकों के हेल्पलाइन नंबर (121, 198) की जानकारी दे रहा है।",
        ruleTip: "दूरसंचार कंपनियों के आधिकारिक हेल्पलाइन नंबर हमेशा 3 अंकों के (121, 198) होते हैं।"
      },
      te: {
        message: "ఎయిర్‌టెల్ కస్టమర్ కేర్: బ్యాలెన్స్ వివరాల కోసం 121, ఫిర్యాదుల కోసం 198 కి డయల్ చేయండి.",
        explanation: "ఇది అధికారిక 3 అంకెల టెలికాం హెల్ప్‌లైన్ సందేశం.",
        ruleTip: "టెలికాం హెల్ప్‌లైన్‌లు ఎల్లప్పుడూ 3 అంకెల కోడ్‌లు (121, 198)."
      },
      kn: {
        message: "ಏರ್‌ಟೆಲ್ ಗ್ರಾಹಕ ಸೇವೆ: ಬ್ಯಾಲೆನ್ಸ್ ವಿಚಾರಣೆಗೆ 121 ಮತ್ತು ದೂರುಗಳಿಗಾಗಿ 198 ಗೆ ಕರೆ ಮಾಡಿ.",
        explanation: "ಇದು ಅಧಿಕೃತ ಟೆಲಿಕಾಂ ಸಹಾಯವಾಣಿ ಸಂದೇಶವಾಗಿದೆ.",
        ruleTip: "ಅಧಿಕೃತ ಟೆಲಿಕಾಂ ಸಂಖ್ಯೆಗಳು 3 ಅಂಕಿಯದ್ದಾಗಿರುತ್ತವೆ (121, 198)."
      },
      ta: {
        message: "ஏர்டெல் வாடிக்கையாளர் சேவை: தகவல்களுக்கு 121 மற்றும் புகார்களுக்கு 198 ஐ அழைக்கவும்.",
        explanation: "இது முறையான தொலைத்தொடர்பு உதவி எண்.",
        ruleTip: "அதிகாரப்பூர்வ தொலைத்தொடர்பு எண்கள் 121, 198 ஆகும்."
      },
      ml: {
        message: "എയർടെൽ കസ്റ്റമർ കെയർ: വിവരങ്ങൾക്ക് 121 ലും പരാതികൾക്ക് 198 ലും വിളിക്കുക.",
        explanation: "ഇത് ഔദ്യോഗിക ടെലികോം സന്ദേശമാണ്.",
        ruleTip: "ടെലികോം ഹെൽപ്പ്‌ലൈനുകൾ 3 അക്ക കോഡുകളാണ്."
      }
    }
  },

  // ==========================================
  // 8. WHATSAPP FORWARDS & APKS (8: 4 Fake, 4 Real) (quiz-57 to quiz-64)
  // ==========================================
  {
    id: "quiz-57",
    category: "whatsapp_forwards",
    sender: "WhatsApp Message from unknown contact",
    message: "Wedding Invitation! My daughter Priya is getting married on 12-Dec. Please bless the couple. Tap to open wedding card: Wedding_Card_Invitation.apk",
    isReal: false,
    explanation: "This is the notorious 'Wedding Invitation APK' malware scam. Wedding cards are PDFs or pictures, NEVER .apk installation files.",
    ruleTip: "Never tap to open files ending in .apk. They install spyware that steals your bank passwords.",
    translations: {
      hi: {
        message: "शादी का निमंत्रण! मेरी बेटी प्रिया का विवाह 12 दिसंबर को तय हुआ है। वर-वधू को आशीर्वाद दें। शादी का कार्ड खोलें: Wedding_Card_Invitation.apk",
        explanation: "यह खतरनाक 'वेडिंग कार्ड वायरस' है। शादी के कार्ड फोटो या पीडीएफ होते हैं, कभी भी .apk फाइल नहीं होते।",
        ruleTip: ".apk फाइल पर कभी क्लिक न करें। यह आपके फोन में जासूसी सॉफ्टवेयर डाल देती है।"
      },
      te: {
        message: "పెళ్లి ఆహ్వానం! నా కూతురు పెళ్లికి రండి. పెళ్లి పత్రికను తెరవడానికి క్లిక్ చేయండి: Wedding_Card_Invitation.apk",
        explanation: "ఇది ప్రమాదకరమైన వైరస్. పెళ్లి పత్రికలు ఎప్పుడూ .apk ఫైళ్లుగా ఉండవు.",
        ruleTip: ".apk తో ముగిసే ఫైళ్లను ఎప్పుడూ తెరవవద్దు."
      },
      kn: {
        message: "ಮದುವೆಯ ಆಮಂತ್ರಣ! ಮದುವೆ ಪತ್ರಿಕೆ ನೋಡಲು ಕ್ಲಿಕ್ ಮಾಡಿ: Wedding_Card_Invitation.apk",
        explanation: "ಇದು ವಂಚನೆಯ ವೈರಸ್. ಮದುವೆ ಪತ್ರಿಕೆಗಳು ಎಂದಿಗೂ .apk ಫೈಲ್ ಆಗಿರುವುದಿಲ್ಲ.",
        ruleTip: ".apk ಫೈಲ್‌ಗಳನ್ನು ಎಂದಿಗೂ ತೆರೆಯಬೇಡಿ."
      },
      ta: {
        message: "திருமண அழைப்பிதழ்! பத்திரிகையை பார்க்க கிளிக் செய்க: Wedding_Card_Invitation.apk",
        explanation: "இது ஆபத்தான வைரஸ். திருமண பத்திரிகைகள் ஒருபோதும் .apk கோப்பாக இருக்காது.",
        ruleTip: ".apk கோப்புகளை ஒருபோதும் திறக்காதீர்கள்."
      },
      ml: {
        message: "വിവാഹ ക്ഷണക്കത്ത്! വിവാഹ കാർഡ് കാണാൻ ക്ലിക്ക് ചെയ്യുക: Wedding_Card_Invitation.apk",
        explanation: "ഇത് അപകടകരമായ വൈറസാണ്. വിവാഹ കാർഡുകൾ ഒരിക്കലും .apk ഫയലുകൾ ആയിരിക്കില്ല.",
        ruleTip: ".apk ഫയലുകളിൽ ക്ലിക്ക് ചെയ്യരുത്."
      }
    }
  },
  {
    id: "quiz-58",
    category: "whatsapp_forwards",
    sender: "Family WhatsApp Group",
    message: "Forwarded Many Times: UNESCO declared Indian National Anthem Jana Gana Mana as best anthem in the world! NASA confirms chanting Om from space cures cancer. Forward to 10 groups to prove your patriotism.",
    isReal: false,
    explanation: "Fake WhatsApp viral forwards fabricate UNESCO or NASA claims to make emotional forwards go viral. UNESCO never awards 'best anthem' titles.",
    ruleTip: "Do not forward unverified medical claims or viral chain forwards.",
    translations: {
      hi: {
        message: "कई बार फॉरवर्ड किया गया: यूनेस्को ने 'जन गण मन' को विश्व का सर्वश्रेष्ठ राष्ट्रगान घोषित किया! नासा ने पुष्टि की। 10 ग्रुप में भेजें।",
        explanation: "यह फर्जी फॉरवर्ड संदेश है। यूनेस्को या नासा ऐसे प्रमाण पत्र कभी जारी नहीं करते।",
        ruleTip: "बिना जांचे-परखे किसी भी फॉरवर्ड किए गए संदेश को आगे न भेजें।"
      },
      te: {
        message: "UNESCO మన జాతీయ గీతాన్ని ప్రపంచంలోనే అత్యుత్తమమైనదిగా ప్రకటించింది! 10 గ్రూపులకు ఫార్వర్డ్ చేయండి.",
        explanation: "ఇది నకిలీ వాట్సాప్ ఫార్వర్డ్ మెసేజ్.",
        ruleTip: "ధృవీకరించని ఫార్వర్డ్ మెసేజ్‌లను ఇతరులకు పంపవద్దు."
      },
      kn: {
        message: "UNESCO ನಮ್ಮ ರಾಷ್ಟ್ರಗೀತೆಯನ್ನು ವಿಶ್ವದಲ್ಲೇ ಅತ್ಯುತ್ತಮ ಎಂದು ಘೋಷಿಸಿದೆ! 10 ಗ್ರೂಪ್‌ಗಳಿಗೆ ಫಾರ್ವರ್ಡ್ ಮಾಡಿ.",
        explanation: "ಇದು ಸುಳ್ಳು ವದಂತಿಗಳನ್ನು ಹರಡುವ ನಕಲಿ ಫಾರ್ವರ್ಡ್ ಸಂದೇಶವಾಗಿದೆ.",
        ruleTip: "ಪರಿಶೀಲಿಸದ ಫಾರ್ವರ್ಡ್ ಸಂದೇಶಗಳನ್ನು ಇತರರಿಗೆ ಕಳುಹಿಸಬೇಡಿ."
      },
      ta: {
        message: "யுனெஸ்கோ நமது தேசிய கீதத்தை உலகின் சிறந்த கீதமாக அறிவித்துள்ளது! 10 குழுக்களுக்கு பகிரவும்.",
        explanation: "இது முற்றிலும் பொய்யான வாட்ஸ்அப் செய்தி.",
        ruleTip: "உறுதிப்படுத்தப்படாத பார்வேர்டு செய்திகளை பகிராதீர்கள்."
      },
      ml: {
        message: "യുനെസ്കോ നമ്മുടെ ദേശീയഗാനത്തെ ലോകത്തെ ഏറ്റവും മികച്ചതായി തിരഞ്ഞെടുത്തു! 10 ഗ്രൂപ്പുകളിലേക്ക് അയക്കുക.",
        explanation: "ഇത് വ്യാജ വാട്ട്‌സ്ആപ്പ് പ്രചാരണമാണ്.",
        ruleTip: "സ്ഥിരീകരിക്കാത്ത സന്ദേശങ്ങൾ ഫോർവേഡ് ചെയ്യരുത്."
      }
    }
  },
  {
    id: "quiz-59",
    category: "whatsapp_forwards",
    sender: "Verified Business: Apollo Pharmacy",
    message: "Apollo Pharmacy: Your medicine order AP90284 has been packed. Total: Rs 480. Invoice attached in official PDF format. View prescription orders in Apollo 24|7 app.",
    isReal: true,
    explanation: "Legitimate WhatsApp message from a green-tick verified business account with official PDF receipt without asking for credentials.",
    ruleTip: "Notice the green verified business badge on WhatsApp for reputed pharmacy and hospital networks.",
    translations: {
      hi: {
        message: "अपोलो फार्मेसी: आपकी दवाएं पैक हो गई हैं। कुल: 480 रुपये। रसीद आधिकारिक पीडीएफ में संलग्न है। अपोलो ऐप में देखें।",
        explanation: "यह ग्रीन-टिक सत्यापित बिजनेस खाते से आया असली संदेश है जिसमें सही बिल पीडीएफ है।",
        ruleTip: "व्हाट्सएप पर प्रतिष्ठित अस्पतालों और कंपनियों के नाम के आगे हरा टिक (वेरिफाइड बैज) देखें।"
      },
      te: {
        message: "అపోలో ఫార్మసీ: మీ మందుల ఆర్డర్ ప్యాక్ చేయబడింది. మొత్తం: రూ. 480. రసీదు PDF రూపంలో జతచేయబడింది.",
        explanation: "ఇది గ్రీన్-టిక్ వెరిఫైడ్ వ్యాపార ఖాతా నుండి వచ్చిన నిజమైన సందేశం.",
        ruleTip: "వాట్సాప్‌లో అధికారిక వ్యాపారాలకు ఉండే గ్రీన్ టిక్ మార్కును గమనించండి."
      },
      kn: {
        message: "ಅಪೊಲೊ ಫಾರ್ಮಸಿ: ನಿಮ್ಮ ಔಷಧಿಯ ಆರ್ಡರ್ ಸಿದ್ಧವಾಗಿದೆ. ಬಿಲ್ PDF ರೂಪದಲ್ಲಿದೆ.",
        explanation: "ಇದು ಅಧಿಕೃತ ಗ್ರೀನ್ ಟಿಕ್ ಹೊಂದಿರುವ ಖಾತೆಯಿಂದ ಬಂದ ನೈಜ ಸಂದೇಶವಾಗಿದೆ.",
        ruleTip: "ವಾಟ್ಸಾಪ್‌ನಲ್ಲಿ ಅಧಿಕೃತ ಸಂಸ್ಥೆಗಳ ಹೆಸರಿನ ಪಕ್ಕದಲ್ಲಿರುವ ಹಸಿರು ಟಿಕ್ ಗುರುತನ್ನು ಗಮನಿಸಿ."
      },
      ta: {
        message: "அப்பல்லோ பார்மசி: உங்கள் மருந்துகள் தயாராக உள்ளன. ரசீது PDF வடிவில் உள்ளது.",
        explanation: "இது சரிபார்க்கப்பட்ட வணிக கணக்கிலிருந்து வந்த முறையான செய்தி.",
        ruleTip: "வாட்ஸ்அப்பில் பச்சை நிற சரிபார்ப்பு குறியீட்டை கவனிக்கவும்."
      },
      ml: {
        message: "അപ്പോളോ ഫാർമസി: നിങ്ങളുടെ മരുന്ന് ഓർഡർ പാക്ക് ചെയ്തു. രസീത് PDF ആയി അയച്ചിരിക്കുന്നു.",
        explanation: "ഇത് ഗ്രീൻ ടിക്ക് ഉള്ള ഔദ്യോഗിക ബിസിനസ്സ് അക്കൗണ്ടിൽ നിന്നുള്ള സന്ദേശമാണ്.",
        ruleTip: "വാട്ട്‌സ്ആപ്പിലെ ഗ്രീൻ ടിക്ക് വെരിഫിക്കേഷൻ ശ്രദ്ധിക്കുക."
      }
    }
  },
  {
    id: "quiz-60",
    category: "whatsapp_forwards",
    sender: "Unknown WhatsApp contact with police DP",
    message: "Mumbai Crime Branch: Your mobile phone number was found involved in 14 illegal hawala transactions. Call DSP Vikram Rathore on WhatsApp video call now or FIR will be registered within 30 minutes.",
    isReal: false,
    explanation: "Police, CBI, or ED never issue arrest threats or summon citizens over WhatsApp video calls.",
    ruleTip: "Police send written summons by physical mail, never video calls on WhatsApp.",
    translations: {
      hi: {
        message: "मुंबई क्राइम ब्रांच: आपका नंबर हवाला लेन-देन में पाया गया है। अभी डीएसपी से व्हाट्सएप वीडियो कॉल पर बात करें अन्यथा 30 मिनट में एफआईआर दर्ज होगी।",
        explanation: "पुलिस या सीबीआई कभी भी व्हाट्सएप वीडियो कॉल पर धमकी नहीं देती और न ही ऐसे अरेस्ट करती है।",
        ruleTip: "पुलिस हमेशा घर पर लिखित नोटिस भेजती है, व्हाट्सएप पर वीडियो कॉल नहीं करती।"
      },
      te: {
        message: "క్రైమ్ బ్రాంచ్: మీ నంబర్ హవాలా కేసులో ఇరుక్కుంది. 30 నిమిషాల్లో వాట్సాప్ వీడియో కాల్‌లో మాట్లాడండి లేదంటే FIR నమోదు చేస్తాం.",
        explanation: "పోలీసులు ఎప్పుడూ వాట్సాప్ వీడియో కాల్స్ ద్వారా సమన్లు ఇవ్వరు.",
        ruleTip: "పోలీసులు నేరుగా లిఖితపూర్వక నోటీసులు ఇస్తారు, వీడియో కాల్స్ చేయరు."
      },
      kn: {
        message: "ಕ್ರೈಮ್ ಬ್ರಾಂಚ್: ನಿಮ್ಮ ನಂಬರ್ ಹವಾಲಾ ದಂಧೆಯಲ್ಲಿ ಭಾಗಿಯಾಗಿದೆ. ತಕ್ಷಣ WhatsApp ವೀಡಿಯೊ ಕಾಲ್ ಮಾಡಿ, ಇಲ್ಲವಾದರೆ FIR ದಾಖಲಿಸಲಾಗುವುದು.",
        explanation: "ಪೊಲೀಸರು ಎಂದಿಗೂ WhatsApp ವೀಡಿಯೊ ಕಾಲ್ ಮೂಲಕ ಬೆದರಿಕೆ ಹಾಕುವುದಿಲ್ಲ.",
        ruleTip: "ಪೊಲೀಸರು ಲಿಖಿತ ನೋಟಿಸ್ ನೀಡುತ್ತಾರೆ, ವೀಡಿಯೊ ಕಾಲ್ ಮಾಡುವುದಿಲ್ಲ."
      },
      ta: {
        message: "குற்றப்பிரிவு காவல்துறை: உங்கள் எண் சட்டவிரோத செயலில் ஈடுபட்டது. 30 நிமிடத்தில் வாட்ஸ்அப் வீடியோ காலில் பேசவும்.",
        explanation: "காவல்துறை வாட்ஸ்அப் வீடியோ கால் மூலம் விசாரிக்காது.",
        ruleTip: "காவல்துறை நேரடி நோட்டீஸ் மட்டுமே அனுப்பும்."
      },
      ml: {
        message: "ക്രൈംബ്രാഞ്ച്: നിങ്ങളുടെ നമ്പർ ഹവാല ഇടപാടിൽ ഉൾപ്പെട്ടു. ഉടൻ WhatsApp വീഡിയോ കോൾ ചെയ്യുക.",
        explanation: "പോലീസ് വീഡിയോ കോളിലൂടെ അറസ്റ്റ് ചെയ്യില്ല.",
        ruleTip: "പോലീസ് രേഖാമൂലമുള്ള നോട്ടീസ് അയക്കും, വീഡിയോ കോൾ ചെയ്യില്ല."
      }
    }
  },
  {
    id: "quiz-61",
    category: "whatsapp_forwards",
    sender: "Verified Business: MakeMyTrip",
    message: "MakeMyTrip: Booking Confirmed for Hotel Royal Orchid Bangalore. Check-in: 10-Dec. View booking voucher, hotel address and directions in MMT app.",
    isReal: true,
    explanation: "Authentic booking confirmation message from a verified green-tick hospitality provider giving factual check-in details without asking for money.",
    ruleTip: "Official travel booking alerts contain confirmed hotel voucher details without demanding additional payments.",
    translations: {
      hi: {
        message: "मेकमाईट्रिप: होटल रॉयल ऑर्किड बैंगलोर में आपकी बुकिंग पक्की हुई। चेक-इन: 10-दिसंबर। होटल का पता ऐप में देखें।",
        explanation: "यह सत्यापित मेकमाईट्रिप खाते से आई वास्तविक होटल बुकिंग सूचना है।",
        ruleTip: "असली बुकिंग संदेश होटल का पता और वाउचर देते हैं, कोई अतिरिक्त पैसा नहीं मांगते।"
      },
      te: {
        message: "MakeMyTrip: హోటల్ బుకింగ్ కన్ఫర్మ్ అయింది. చెక్-ఇన్: 10-డిసెంబర్. వివరాలను యాప్‌లో చూడండి.",
        explanation: "ఇది అధికారిక వ్యాపార ఖాతా నుండి వచ్చిన నిజమైన హోటల్ బుకింగ్ సందేశం.",
        ruleTip: "నిజమైన బుకింగ్ మెసేజ్‌లు ఎలాంటి అదనపు డబ్బులు అడగవు."
      },
      kn: {
        message: "MakeMyTrip: ಹೋಟೆಲ್ ಬುಕಿಂಗ್ ಖಚಿತವಾಗಿದೆ. ಚೆಕ್-ಇನ್: 10-ಡಿಸೆಂಬರ್. ವಿವರಗಳನ್ನು ಆ್ಯಪ್‌ನಲ್ಲಿ ನೋಡಿ.",
        explanation: "ಇದು ಅಧಿಕೃತ ಟ್ರಾವೆಲ್ ಸಂಸ್ಥೆಯಿಂದ ಬಂದ ನೈಜ ಸಂದೇಶವಾಗಿದೆ.",
        ruleTip: "ನೈಜ ಬುಕಿಂಗ್ ಸಂದೇಶಗಳು ಹೆಚ್ಚುವರಿ ಹಣ ಕೇಳುವುದಿಲ್ಲ."
      },
      ta: {
        message: "MakeMyTrip: ஹோட்டல் முன்பதிவு உறுதியானது. விவரங்களை செயலியில் பார்க்கவும்.",
        explanation: "இது முறையான முன்பதிவு தகவல்.",
        ruleTip: "முறையான முன்பதிவு தகவல்கள் கூடுதல் பணம் கேட்காது."
      },
      ml: {
        message: "മേക്മൈട്രിപ്പ്: ഹോട്ടൽ ബുക്കിംഗ് സ്ഥിരീകരിച്ചു. വിവരങ്ങൾ ആപ്പിൽ കാണുക.",
        explanation: "ഇത് യഥാർത്ഥ ഹോട്ടൽ ബുക്കിംഗ് സന്ദേശമാണ്.",
        ruleTip: "യഥാർത്ഥ സന്ദേശങ്ങൾ കൂടുതൽ പണം ആവശ്യപ്പെടില്ല."
      }
    }
  },
  {
    id: "quiz-62",
    category: "whatsapp_forwards",
    sender: "Unknown Number with young child's crying voice note",
    message: "Voice Note attached: 'Dadi please help me! Police caught me in car racing, they are asking for Rs 20,000 to let me go. Don't tell Papa, transfer money now to this number'.",
    isReal: false,
    explanation: "AI voice cloning and panic extortion scams use fake voice notes to terrify grandparents into sending emergency money.",
    ruleTip: "Always hang up and call your grandchild or their parents directly on their known regular phone number.",
    translations: {
      hi: {
        message: "आवाज संदेश: 'दादी मुझे बचा लो! पुलिस ने मुझे पकड़ लिया है और छोड़ने के 20,000 रुपये मांग रहे हैं। पापा को मत बताना, तुरंत पैसे भेजो'।",
        explanation: "यह आवाज की नकल (AI वॉयस क्लोनिंग) करके दादा-दादी से पैसे ठगने वाला फ्रॉड है।",
        ruleTip: "तुरंत अपने पोते/पोती या उनके माता-पिता को उनके असली फोन नंबर पर कॉल करके सच पता करें।"
      },
      te: {
        message: "వాయిస్ మెసేజ్: 'నానమ్మ నన్ను కాపాడు! పోలీసులు నన్ను పట్టుకున్నారు, వదిలేయడానికి రూ. 20,000 అడుగుతున్నారు. నాన్నకి చెప్పకుండా డబ్బులు పంపు'.",
        explanation: "ఇది AI వాయిస్ క్లోనింగ్ ద్వారా భయపెట్టి డబ్బులు గుంజే మోసం.",
        ruleTip: "వెంటనే మీ పిల్లలకు లేదా మనవడికి తెలిసిన అసలు నంబర్‌కు ఫోన్ చేసి నిజం తెలుసుకోండి."
      },
      kn: {
        message: "ಧ್ವನಿ ಸಂದೇಶ: 'ಅಜ್ಜಿ ನನ್ನನ್ನು ಕಾಪಾಡು! ಪೊಲೀಸರು ಹಿಡಿದಿದ್ದಾರೆ, ಬಿಡಲು ರೂ 20,000 ಕೇಳುತ್ತಿದ್ದಾರೆ. ಅಪ್ಪನಿಗೆ ಹೇಳದೆ ಹಣ ಕಳುಹಿಸು'.",
        explanation: "ಇದು ಕೃತಕ ಬುದ್ಧಿಮತ್ತೆ (AI) ಮೂಲಕ ಧ್ವನಿ ಸೃಷ್ಟಿಸಿ ವೃದ್ಧರನ್ನು ಹೆದರಿಸಿ ಹಣ ದೋಚುವ ಕುತಂತ್ರ.",
        ruleTip: "ತಕ್ಷಣ ನಿಮ್ಮ ಕುಟುಂಬದವರ ಸಾಮಾನ್ಯ ಫೋನ್ ನಂಬರ್‌ಗೆ ಕರೆ ಮಾಡಿ ಸತ್ಯಾಸತ್ಯತೆ ಪರಿಶೀಲಿಸಿ."
      },
      ta: {
        message: "குரல் செய்தி: 'பாட்டி என்னை காப்பாற்றுங்கள்! காவல்துறை பிடித்துள்ளது, விடுக்க ரூ. 20,000 கேட்கிறார்கள். அப்பாவிடம் சொல்லாமல் பணம் அனுப்பவும்'.",
        explanation: "இது குரலை போலியாக மாற்றி மிரட்டி பணம் பறிக்கும் நவீன மோசடி.",
        ruleTip: "உடனே உங்கள் பேரக்குழந்தையின் வழக்கமான எண்ணிற்கு அழைத்து உறுதி செய்யுங்கள்."
      },
      ml: {
        message: "വോയ്സ് മെസ്സേജ്: 'മുത്തശ്ശി എന്നെ രക്ഷിക്കൂ! പോലീസ് പിടികൂടി, വിട്ടയക്കാൻ 20,000 രൂപ ചോദിക്കുന്നു. അച്ഛനോട് പറയാതെ പണം അയക്കൂ'.",
        explanation: "ശബ്ദം അനുകരിച്ച് ഭയപ്പെടുത്തി പണം തട്ടുന്ന സംഘമാണിത്.",
        ruleTip: "ഉടൻ തന്നെ അവരുടെ യഥാർത്ഥ ഫോൺ നമ്പറിലേക്ക് തിരിച്ചുവിളിച്ച് ഉറപ്പുവരുത്തുക."
      }
    }
  },
  {
    id: "quiz-63",
    category: "whatsapp_forwards",
    sender: "Verified Business: BookMyShow",
    message: "BookMyShow: Tickets confirmed for Classical Sitar Concert at Chowdiah Memorial Hall, Bangalore on 14-Dec. Seat: Balcony-E12. Booking ID: WXZ9012. Enjoy the performance!",
    isReal: true,
    explanation: "Authentic entertainment booking ticket delivered via verified business WhatsApp containing confirmed seat numbers and venue.",
    ruleTip: "Legitimate ticketing updates show specific hall and seat details without suspicious external payment links.",
    translations: {
      hi: {
        message: "बुकमाईशो: 14 दिसंबर को बैंगलोर में शास्त्रीय सितार संगीत कार्यक्रम के लिए टिकट पक्के हुए। सीट: बालकनी-E12। बुकिंग आईडी: WXZ9012।",
        explanation: "यह सत्यापित बुकमाईशो बिजनेस खाते से आई वास्तविक टिकट सूचना है।",
        ruleTip: "असली टिकट संदेशों में सीट संख्या और हॉल का नाम साफ लिखा होता है।"
      },
      te: {
        message: "BookMyShow: శాస్త్రీయ సంగీత కచేరీకి టికెట్లు కన్ఫర్మ్ అయ్యాయి. సీటు: బాల్కనీ-E12. బుకింగ్ ID: WXZ9012.",
        explanation: "ఇది అధికారిక బుకింగ్ సందేశం.",
        ruleTip: "నిజమైన టికెట్ మెసేజ్‌లలో సీటు మరియు వేదిక వివరాలు స్పష్టంగా ఉంటాయి."
      },
      kn: {
        message: "BookMyShow: ಶಾಸ್ತ್ರೀಯ ಸಂಗೀತ ಕಾರ್ಯಕ್ರಮಕ್ಕೆ ಟಿಕೆಟ್ ಕನ್ಫರ್ಮ್ ಆಗಿದೆ. ಸೀಟು: ಬಾಲ್ಕನಿ-E12. ಬುಕಿಂಗ್ ಐಡಿ: WXZ9012.",
        explanation: "ಇದು ಅಧಿಕೃತ ಸಂಸ್ಥೆಯಿಂದ ಬಂದ ನೈಜ ಟಿಕೆಟ್ ಸಂದೇಶವಾಗಿದೆ.",
        ruleTip: "ನೈಜ ಟಿಕೆಟ್ ಸಂದೇಶಗಳಲ್ಲಿ ನಿಖರವಾದ ಸೀಟು ಸಂಖ್ಯೆ ಇರುತ್ತದೆ."
      },
      ta: {
        message: "BookMyShow: இசை நிகழ்ச்சிக்கு டிக்கெட் உறுதியானது. இருக்கை: பால்கனி-E12.",
        explanation: "இது முறையான டிக்கெட் தகவல்.",
        ruleTip: "உண்மையான செய்திகளில் இருக்கை எண் தெளிவாக இருக்கும்."
      },
      ml: {
        message: "ബുക്ക്മൈഷോ: സംഗീത കച്ചേരിക്ക് ടിക്കറ്റ് ബുക്കിംഗ് സ്ഥിരീകരിച്ചു. സീറ്റ്: ബാൽക്കണി-E12.",
        explanation: "ഇത് യഥാർത്ഥ ടിക്കറ്റ് സന്ദേശമാണ്.",
        ruleTip: "സീറ്റ് നമ്പറും വേദിയും കൃത്യമായി കാണിക്കും."
      }
    }
  },
  {
    id: "quiz-64",
    category: "whatsapp_forwards",
    sender: "Verified Business: Tata Power / DGVCL",
    message: "Tata Power Delhi: Scheduled power maintenance in your sector on 08-Dec from 10:00 AM to 01:00 PM for transformer servicing. We regret the inconvenience.",
    isReal: true,
    explanation: "Authentic informational utility maintenance alert specifying advance date and time without threatening disconnection or soliciting money.",
    ruleTip: "Maintenance notices giving advance hours without asking for payments are genuine public utility notices.",
    translations: {
      hi: {
        message: "टाटा पावर: ट्रांसफार्मर मरम्मत हेतु आपके इलाके में 08 दिसंबर को सुबह 10 से दोपहर 1 बजे तक बिजली बंद रहेगी। असुविधा के लिए खेद है।",
        explanation: "यह बिजली रखरखाव की वास्तविक पूर्व सूचना है जो कोई पैसा नहीं मांग रही।",
        ruleTip: "जो संदेश केवल बिजली बंद रहने का समय बताते हैं और पैसे नहीं मांगते, वे असली होते हैं।"
      },
      te: {
        message: "టాటా పవర్: ట్రాన్స్‌ఫార్మర్ మరమ్మతుల కోసం డిసెంబర్ 8న ఉదయం 10 నుండి మధ్యాహ్నం 1 గంట వరకు విద్యుత్ సరఫరా నిలిపివేయబడుతుంది.",
        explanation: "ఇది నిజమైన ముందస్తు నిర్వహణ సమాచార సందేశం.",
        ruleTip: "డబ్బులు అడగని ముందస్తు నిర్వహణ సమాచారాలు నమ్మదగినవి."
      },
      kn: {
        message: "ಟಾಟಾ ಪವರ್: ರಿಪೇರಿ ಕೆಲಸಕ್ಕಾಗಿ ಡಿಿಸೆಂಬರ್ 8 ರಂದು ಬೆಳಿಗ್ಗೆ 10 ರಿಂದ ಮಧ್ಯಾಹ್ನ 1 ರವರೆಗೆ ವಿದ್ಯುತ್ ಇರುವುದಿಲ್ಲ.",
        explanation: "ಇದು ನೈಜ ಮುನ್ಸೂಚನಾ ಸಂದೇಶವಾಗಿದ್ದು, ಹಣ ಕೇಳುತ್ತಿಲ್ಲ.",
        ruleTip: "ಹಣ ಕೇಳದ ಮುಂಜಾಗ್ರತಾ ಸಂದೇಶಗಳು ನೈಜವಾಗಿರುತ್ತವೆ."
      },
      ta: {
        message: "டாடா பவர்: பராமரிப்பு பணிகளுக்காக டிசம்பர் 8 அன்று காலை 10 முதல் 1 மணி வரை மின்சாரம் இருக்காது.",
        explanation: "இது முறையான பராமரிப்பு அறிவிப்பு.",
        ruleTip: "பணம் கேட்காத முன்னறிவிப்புகள் உண்மையானவை."
      },
      ml: {
        message: "ടാറ്റാ പവർ: അറ്റകുറ്റപ്പണികൾക്കായി ഡിസംബർ 8 ന് രാവിലെ 10 മുതൽ ഉച്ചയ്ക്ക് 1 വരെ വൈദ്യുതി മുടങ്ങും.",
        explanation: "ഇത് മുൻകൂട്ടിയുള്ള യഥാർത്ഥ വിവര സന്ദേശമാണ്.",
        ruleTip: "പണം ചോദിക്കാത്ത അറിയിപ്പുകൾ സുരക്ഷിതമാണ്."
      }
    }
  },

  // ==========================================
  // 9. LOAN APPS (6: 3 Fake, 3 Real) (quiz-65 to quiz-70)
  // ==========================================
  {
    id: "quiz-65",
    category: "loan_apps",
    sender: "SMS from 91029-XXXXX",
    message: "Instant Pre-Approved Personal Loan of Rs 5,00,000! Zero interest for 1 year, no CIBIL check, no documents. Download FastCashLoan.apk to credit money in 5 minutes: http://fast-loan-app.site",
    isReal: false,
    explanation: "Predatory illegal Chinese loan apps install malware via .apk, steal contacts and photos, and then blackmail borrowers with morphed photos.",
    ruleTip: "Never install loan apps from SMS links or outside the Google Play Store.",
    translations: {
      hi: {
        message: "5,00,000 रुपये का तत्काल लोन मंजूर! 1 साल तक शून्य ब्याज, कोई दस्तावेज नहीं। 5 मिनट में पैसे पाने के लिए FastCashLoan.apk डाउनलोड करें: http://fast-loan-app.site",
        explanation: "यह अवैध फर्जी लोन ऐप का जाल है। ये आपके फोन के फोटो और कॉन्टैक्ट चुराकर ब्लैकमेल करते हैं।",
        ruleTip: "एसएमएस लिंक से कभी कोई लोन ऐप डाउनलोड न करें।"
      },
      te: {
        message: "రూ. 5,00,000 తక్షణ లోన్ ఆమోదించబడింది! ఎలాంటి పత్రాలు లేకుండా 5 నిమిషాల్లో డబ్బుల కోసం FastCashLoan.apk ఇన్‌స్టాల్ చేయండి.",
        explanation: "ఇది నకిలీ లోన్ యాప్. ఫోటోలను దొంగిలించి బ్లాక్‌మెయిల్ చేసే ప్రమాదం ఉంది.",
        ruleTip: "SMS లింకుల నుండి లోన్ యాప్‌లను ఎప్పుడూ డౌన్‌లోడ్ చేయవద్దు."
      },
      kn: {
        message: "ರೂ 5,00,000 ತಕ್ಷಣದ ಸಾಲ ಮಂಜೂರಾಗಿದೆ! ದಾಖಲೆಗಳಿಲ್ಲದೆ ಹಣ ಪಡೆಯಲು FastCashLoan.apk ಇನ್‌ಸ್ಟಾಲ್ ಮಾಡಿ.",
        explanation: "ಇದು ಬ್ಲ್ಯಾಕ್‌ಮೇಲ್ ಮಾಡುವ ನಕಲಿ ಲೋನ್ ಆ್ಯಪ್ ಆಗಿದೆ.",
        ruleTip: "SMS ನಲ್ಲಿ ಬರುವ ಲೋನ್ ಆ್ಯಪ್‌ಗಳನ್ನು ಎಂದಿಗೂ ಡೌನ್‌ಲೋಡ್ ಮಾಡಬೇಡಿ."
      },
      ta: {
        message: "ரூ. 5,00,000 உடனடி கடன் ஒப்புதல்! ஆவணங்கள் தேவையில்லை. FastCashLoan.apk செயலியை நிறுவவும்.",
        explanation: "புகைப்படங்களை திருடி மிரட்டும் போலி கடன் செயலி இது.",
        ruleTip: "SMS இணைப்புகளிலிருந்து கடன் செயலிகளை பதிவிறக்கம் செய்யாதீர்கள்."
      },
      ml: {
        message: "രേഖകളില്ലാതെ 5,00,000 രൂപ ലോൺ! 5 മിനിറ്റിൽ പണം ലഭിക്കാൻ FastCashLoan.apk ഇൻസ്റ്റാൾ ചെയ്യുക.",
        explanation: "ഫോട്ടോകൾ ചോർത്തി ബ്ലാക്ക്മെയിൽ ചെയ്യുന്ന വ്യാജ ലോൺ ആപ്പാണിത്.",
        ruleTip: "എസ്എംഎസ് ലിങ്കുകളിൽ നിന്ന് ലോൺ ആപ്പുകൾ ഇൻസ്റ്റാൾ ചെയ്യരുത്."
      }
    }
  },
  {
    id: "quiz-66",
    category: "loan_apps",
    sender: "AD-BAJAJF",
    message: "Bajaj Finserv: EMI of INR 2,150.00 for your consumer durable loan (A/c ending 4901) was successfully debited on 02-Dec via ECS. Statement available on bajajfinserv.in.",
    isReal: true,
    explanation: "Authentic monthly EMI debit confirmation citing masked loan account and directing to the verified official portal bajajfinserv.in.",
    ruleTip: "Official NBFC loan statements direct to registered portals (.in or .com) and cite masked account numbers.",
    translations: {
      hi: {
        message: "बजाज फिनसर्व: आपके लोन खाता 4901 की ईएमआई 2,150.00 रुपये ईसीएस (ECS) द्वारा कट गई है। विवरण bajajfinserv.in पर देखें।",
        explanation: "यह बजाज फिनसर्व का वास्तविक मासिक किस्त (EMI) कटने का आधिकारिक संदेश है।",
        ruleTip: "असली संदेशों में खाता संख्या आधी छिपी होती है और आधिकारिक वेबसाइट दी जाती है।"
      },
      te: {
        message: "బజాజ్ ఫిన్‌సర్వ్: మీ లోన్ ఖాతా 4901 కి సంబంధించిన రూ. 2,150 EMI విజయవంతంగా కట్ అయింది.",
        explanation: "ఇది అధికారిక EMI చెల్లింపు సందేశం.",
        ruleTip: "అధికారిక వెబ్‌సైట్ bajajfinserv.in ని గమనించండి."
      },
      kn: {
        message: "ಬಜಾಜ್ ಫಿನ್‌ಸರ್ವ್: ನಿಮ್ಮ ಸಾಲದ ಖಾತೆ 4901 ರ EMI ರೂ 2,150 ಕಡಿತವಾಗಿದೆ. ವಿವರ bajajfinserv.in ನಲ್ಲಿದೆ.",
        explanation: "ಇದು ಅಧಿಕೃತ ಸಾಲದ ಕಂತು ಪಾವತಿ ಸಂದೇಶವಾಗಿದೆ.",
        ruleTip: "ನೈಜ ಸಂದೇಶದಲ್ಲಿ ಅಧಿಕೃತ ವೆಬ್‌ಸೈಟ್ ಹೆಸರು ಇರುತ್ತದೆ."
      },
      ta: {
        message: "பஜாஜ் ஃபின்சர்வ்: உங்கள் லோன் கணக்கு 4901 க்கான EMI ரூ. 2,150 கழிக்கப்பட்டது.",
        explanation: "இது முறையான EMI தகவல் செய்தி.",
        ruleTip: "அதிகாரப்பூர்வ bajajfinserv.in தளத்தை கவனிக்கவும்."
      },
      ml: {
        message: "ബജാജ് ഫിൻസെർവ്: നിങ്ങളുടെ ലോൺ അക്കൗണ്ട് 4901 ലെ EMI 2,150 രൂപ വിജയകരമായി ഡെബിറ്റ് ചെയ്തു.",
        explanation: "ഇത് യഥാർത്ഥ ലോൺ ഇടപാട് സന്ദേശമാണ്.",
        ruleTip: "ഔദ്യോഗിക വെബ്സൈറ്റ് വിലാസം പരിശോധിക്കുക."
      }
    }
  },
  {
    id: "quiz-67",
    category: "loan_apps",
    sender: "WhatsApp Call (+91 97222-XXXXX)",
    message: "Recovery Agent from Dhani / CashApp: You owe Rs 4,800. If not paid in 1 hour, we will send your Aadhaar photo and phone gallery contacts to your relatives with 'Defaulter' label.",
    isReal: false,
    explanation: "Illegal loan recovery harassment. Scammers use stolen phone contacts to threaten and shame victims.",
    ruleTip: "Report illegal loan harassment immediately to Cyber Crime helpline 1930 and national police portal cybercrime.gov.in.",
    translations: {
      hi: {
        message: "लोन रिकवरी एजेंट: आपका 4,800 रुपये बकाया है। 1 घंटे में न चुकाने पर आपके आधार और फोन की फोटो आपके सभी रिश्तेदारों को भेजकर बदनाम करेंगे।",
        explanation: "यह फर्जी लोन ऐप वालों की अवैध धमकी है। वे चोरी किए गए कॉन्टैक्ट्स का इस्तेमाल करके डराते हैं।",
        ruleTip: "ऐसी धमकियों से न डरें। तुरंत 1930 साइबर हेल्पलाइन और पुलिस को शिकायत करें।"
      },
      te: {
        message: "లోన్ రికవరీ ఏజెంట్: రూ. 4,800 గంటలో చెల్లించకపోతే మీ ఆధార్ ఫోటోను బంధువులకు పంపి పరువు తీస్తాం.",
        explanation: "నకిలీ లోన్ యాప్‌ల వేధింపులివి. భయపడవద్దు.",
        ruleTip: "వెంటనే సైబర్ క్రైమ్ హెల్ప్‌లైన్ 1930 కి ఫిర్యాదు చేయండి."
      },
      kn: {
        message: "ಲೋನ್ ರಿಕವರಿ ಏಜೆಂಟ್: 1 ಗಂಟೆಯಲ್ಲಿ ರೂ 4,800 ಕಟ್ಟದಿದ್ದರೆ ನಿಮ್ಮ ಫೋಟೋಗಳನ್ನು ಸಂಬಂಧಿಕರಿಗೆ ಕಳುಹಿಸಿ ಮಾನ ಹರಾಜು ಹಾಕುತ್ತೇವೆ.",
        explanation: "ಇದು ನಕಲಿ ಲೋನ್ ಆ್ಯಪ್‌ಗಳ ಅಕ್ರಮ ಬೆದರಿಕೆ.",
        ruleTip: "ಹೆದರಬೇಡಿ. ತಕ್ಷಣ ಸೈಬರ್ ಪೊಲೀಸ್ 1930 ಗೆ ದೂರು ನೀಡಿ."
      },
      ta: {
        message: "கடன் வசூலிப்பாளர்: 1 மணி நேரத்தில் ரூ. 4,800 கட்டாவிட்டால் உங்கள் புகைப்படங்களை உறவினர்களுக்கு அனுப்பி அவமானப்படுத்துவோம்.",
        explanation: "போலி கடன் செயலிகளின் அச்சுறுத்தல் இது.",
        ruleTip: "உடனே 1930 சைபர் க்ரைம் உதவி எண்ணை அழைத்து புகாரளிக்கவும்."
      },
      ml: {
        message: "ലോൺ റിക്കവറി ഏജന്റ്: 1 മണിക്കൂറിനുള്ളിൽ 4,800 രൂപ അടച്ചില്ലെങ്കിൽ ഫോട്ടോകൾ ബന്ധുക്കൾക്ക് അയക്കും.",
        explanation: "വ്യാജ ലോൺ ആപ്പുകളുടെ ഭീഷണിയാണിത്.",
        ruleTip: "1930 എന്ന സൈബർ ക്രൈം നമ്പറിൽ ഉടൻ പരാതിപ്പെടുക."
      }
    }
  },
  {
    id: "quiz-68",
    category: "loan_apps",
    sender: "AD-SBIHLN",
    message: "State Bank of India: Your Home Loan Account ending 8912 interest certificate for FY 2025-26 is ready. Download from onlinesbi.sbi or SBI YONO app for tax filing.",
    isReal: true,
    explanation: "Legitimate home loan provisional tax interest certificate notice directing to official banking portal onlinesbi.sbi.",
    ruleTip: "Tax and loan certificates are securely downloaded inside official banking portals.",
    translations: {
      hi: {
        message: "एसबीआई: आपके होम लोन खाता 8912 का ब्याज प्रमाण पत्र तैयार है। टैक्स छूट हेतु onlinesbi.sbi या योनो (YONO) ऐप से डाउनलोड करें।",
        explanation: "यह एसबीआई का प्रामाणिक गृह ऋण ब्याज प्रमाण पत्र संदेश है।",
        ruleTip: "लोन और टैक्स प्रमाण पत्र हमेशा आधिकारिक ऐप या बैंक की वेबसाइट से ही निकालें।"
      },
      te: {
        message: "SBI: మీ హోమ్ లోన్ ఖాతా 8912 వడ్డీ సర్టిఫికెట్ సిద్ధంగా ఉంది. onlinesbi.sbi నుండి డౌన్‌లోడ్ చేసుకోండి.",
        explanation: "ఇది నిజమైన బ్యాంక్ సమాచార సందేశం.",
        ruleTip: "సర్టిఫికెట్లను అధికారిక బ్యాంక్ పోర్టల్ నుండి మాత్రమే పొందండి."
      },
      kn: {
        message: "SBI: ನಿಮ್ಮ ಗೃಹ ಸಾಲದ ಬಡ್ಡಿ ಪ್ರಮಾಣಪತ್ರ ಸಿದ್ಧವಾಗಿದೆ. onlinesbi.sbi ನಿಂದ ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ.",
        explanation: "ಇದು ಅಧಿಕೃತ ಬ್ಯಾಂಕ್ ಸಾಲದ ಮಾಹಿತಿ ಸಂದೇಶವಾಗಿದೆ.",
        ruleTip: "ಅಧಿಕೃತ ಬ್ಯಾಂಕ್ ಪೋರ್ಟಲ್‌ನಲ್ಲಿ ಮಾತ್ರ ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ."
      },
      ta: {
        message: "SBI: உங்கள் வீட்டுக் கடன் வட்டி சான்றிதழ் தயாராக உள்ளது. onlinesbi.sbi இல் பதிவிறக்கவும்.",
        explanation: "இது முறையான வங்கி தகவல் செய்தி.",
        ruleTip: "அதிகாரப்பூர்வ தளத்திலிருந்து மட்டுமே சான்றிதழ்களை பெறவும்."
      },
      ml: {
        message: "എസ്ബിഐ: നിങ്ങളുടെ ഭവന വായ്പ പലിശ സർട്ടിഫിക്കറ്റ് തയ്യാറാണ്. onlinesbi.sbi ൽ നിന്ന് ഡൗൺലോഡ് ചെയ്യുക.",
        explanation: "ഇത് യഥാർത്ഥ ബാങ്ക് അറിയിപ്പാണ്.",
        ruleTip: "ഔദ്യോഗിക ബാങ്കിംഗ് പോർട്ടലുകൾ മാത്രം ഉപയോഗിക്കുക."
      }
    }
  },
  {
    id: "quiz-69",
    category: "loan_apps",
    sender: "SMS from VM-MUDRA",
    message: "PM Mudra Loan Scheme 2026: Approved subsidy loan Rs 10,00,000 for senior citizen small business. Pay approval file fee Rs 4,500 to SBI Account 9182940182 to dispatch loan sanction letter.",
    isReal: false,
    explanation: "Government Mudra loans NEVER charge 'file approval fees' or require deposits into private bank accounts. Mudra loans are applied for at bank branches.",
    ruleTip: "Never pay an upfront 'file fee' to receive a government loan sanction.",
    translations: {
      hi: {
        message: "पीएम मुद्रा लोन 2026: वरिष्ठ नागरिकों के लिए 10,00,000 रुपये का मुद्रा लोन मंजूर। स्वीकृति पत्र पाने के लिए 4,500 रुपये फाइल शुल्क इस खाते में जमा करें।",
        explanation: "सरकारी मुद्रा लोन के लिए कभी कोई फाइल शुल्क नहीं लिया जाता। मुद्रा लोन केवल बैंक शाखा से ही मिलता है।",
        ruleTip: "सरकारी लोन मंजूर करवाने के नाम पर कभी किसी को फाइल चार्ज न दें।"
      },
      te: {
        message: "పిఎం ముద్రా లోన్ 2026: రూ. 10,00,000 లోన్ ఆమోదించబడింది. శాంక్షన్ లెటర్ కోసం రూ. 4,500 ఫైల్ ఫీజు చెల్లించండి.",
        explanation: "ముద్రా లోన్లకు ఎవరూ ముందుగా ఫైల్ ఫీజులు తీసుకోరు. ఇది మోసం.",
        ruleTip: "ప్రభుత్వ లోన్ల కోసం ఎవరికీ ముందస్తు ఫీజులు చెల్లించవద్దు."
      },
      kn: {
        message: "ಪಿಎಂ ಮುದ್ರಾ ಸಾಲ: ರೂ 10,00,000 ಮಂಜೂರಾಗಿದೆ. ಮಂಜೂರಾತಿ ಪತ್ರಕ್ಕಾಗಿ ರೂ 4,500 ಫೈಲ್ ಶುಲ್ಕ ಪಾವತಿಸಿ.",
        explanation: "ಮುದ್ರಾ ಸಾಲಕ್ಕೆ ಯಾವುದೇ ಮುಂಗಡ ಫೈಲ್ ಶುಲ್ಕ ಇರುವುದಿಲ್ಲ.",
        ruleTip: "ಸರ್ಕಾರಿ ಸಾಲ ಪಡೆಯಲು ಯಾರಿಗೂ ಮುಂಗಡ ಹಣ ನೀಡಬೇಡಿ."
      },
      ta: {
        message: "பிரதமர் முத்ரா கடன்: ரூ. 10,00,000 ஒப்புதல். அனுமதி கடிதத்திற்கு ரூ. 4,500 கட்டணம் செலுத்தவும்.",
        explanation: "முத்ரா கடன்களுக்கு முன்பணமாக எந்த கட்டணமும் இல்லை.",
        ruleTip: "அரசு கடன்களுக்காக முன்பணம் செலுத்தாதீர்கள்."
      },
      ml: {
        message: "പിഎം മുദ്ര ലോൺ: 10,00,000 രൂപ അനുവദിച്ചു. അനുമതി പത്രത്തിനായി 4,500 രൂപ ഫയൽ ഫീസ് അടയ്ക്കുക.",
        explanation: "മുദ്ര ലോണുകൾക്ക് മുൻകൂറായി ഫയൽ ഫീസ് ആവശ്യമില്ല.",
        ruleTip: "ലോൺ ലഭിക്കാൻ മുൻകൂറായി പണം നൽകരുത്."
      }
    }
  },
  {
    id: "quiz-70",
    category: "loan_apps",
    sender: "AD-CIBILC",
    message: "TransUnion CIBIL: Your monthly credit score is 782 (Good). 0 new enquiries in past 30 days. Access full credit report securely on official portal cibil.com.",
    isReal: true,
    explanation: "Authentic monthly CIBIL score update directing directly to verified credit bureau domain cibil.com without phishing links.",
    ruleTip: "Official credit score updates point to cibil.com or experian.in.",
    translations: {
      hi: {
        message: "सिबिल (CIBIL): आपका क्रेडिट स्कोर 782 (अच्छा) है। पिछले 30 दिनों में कोई नई पूछताछ नहीं। पूरी रिपोर्ट cibil.com पर देखें।",
        explanation: "यह सिबिल ब्यूरो की वास्तविक मासिक सूचना है जो आधिकारिक वेबसाइट cibil.com पर जाने को कह रही है।",
        ruleTip: "असली क्रेडिट स्कोर संदेश हमेशा cibil.com का उल्लेख करते हैं।"
      },
      te: {
        message: "CIBIL: మీ క్రెడిట్ స్కోరు 782. పూర్తి నివేదిక కోసం అధికారిక పోర్టల్ cibil.com ని సందర్శించండి.",
        explanation: "ఇది నిజమైన క్రెడిట్ స్కోరు సమాచారం.",
        ruleTip: "అధికారిక CIBIL వెబ్‌సైట్ cibil.com మాత్రమే."
      },
      kn: {
        message: "CIBIL: ನಿಮ್ಮ ಕ್ರೆಡಿಟ್ ಸ್ಕೋರ್ 782 ಆಗಿದೆ. ಸಂಪೂರ್ಣ ವರದಿಗಾಗಿ cibil.com ಗೆ ಭೇಟಿ ನೀಡಿ.",
        explanation: "ಇದು ಅಧಿಕೃತ ಕ್ರೆಡಿಟ್ ಸ್ಕೋರ್ ಮಾಹಿತಿ ಸಂದೇಶವಾಗಿದೆ.",
        ruleTip: "ಅಧಿಕೃತ cibil.com ವೆಬ್‌ಸೈಟ್ ಮಾತ್ರ ಬಳಸಿ."
      },
      ta: {
        message: "CIBIL: உங்கள் கிரெடிட் ஸ்கோர் 782. முழு அறிக்கையை cibil.com இல் பார்க்கவும்.",
        explanation: "இது முறையான CIBIL தகவல் செய்தி.",
        ruleTip: "அதிகாரப்பூர்வ தளம் cibil.com மட்டுமே."
      },
      ml: {
        message: "സിബിൽ: നിങ്ങളുടെ ക്രെഡിറ്റ് സ്കോർ 782. പൂർണ്ണ റിപ്പോർട്ടിനായി cibil.com സന്ദർശിക്കുക.",
        explanation: "ഇത് യഥാർത്ഥ ക്രെഡിറ്റ് സ്കോർ വിവരമാണ്.",
        ruleTip: "ഔദ്യോഗിക സിബിൽ പോർട്ടൽ cibil.com മാത്രം."
      }
    }
  },

  // ==========================================
  // 10. SIM & AADHAAR SCAMS (7: 3 Fake, 4 Real) (quiz-71 to quiz-77)
  // ==========================================
  {
    id: "quiz-71",
    category: "sim_aadhaar",
    sender: "SMS from +91 96111-XXXXX",
    message: "Airtel SIM Verification Notice: Your SIM card will be deactivated within 24 hours as your Aadhaar biometric e-KYC has expired. Call Telecom Officer immediately at 9611122334 to verify.",
    isReal: false,
    explanation: "Telecom providers NEVER disconnect SIM cards within 24 hours based on an SMS to a personal mobile number.",
    ruleTip: "SIM verification is done in person at company stores (Airtel Store, Jio Store), never over the phone.",
    translations: {
      hi: {
        message: "एयरटेल सिम नोटिस: आधार बायोमेट्रिक खत्म होने के कारण आपकी सिम 24 घंटे में बंद हो जाएगी। तुरंत टेलीकॉम अधिकारी 9611122334 पर कॉल करें।",
        explanation: "टेलीकॉम कंपनियां कभी भी 24 घंटे में सिम बंद करने की धमकी नहीं देतीं। यह सिम स्वैप फ्रॉड का प्रयास है।",
        ruleTip: "सिम सत्यापन हमेशा कंपनी के आधिकारिक स्टोर पर जाकर होता है, कभी फोन कॉल पर नहीं।"
      },
      te: {
        message: "ఎయిర్‌టెల్ సిమ్ నోటీసు: ఆధార్ KYC ముగిసినందున మీ సిమ్ 24 గంటల్లో నిలిపివేయబడుతుంది. వెంటనే 9611122334 కి కాల్ చేయండి.",
        explanation: "టెలికాం సంస్థలు ఫోన్ కాల్స్‌లో సిమ్ వెరిఫికేషన్ చేయవు.",
        ruleTip: "సిమ్ ధృవీకరణ ఎల్లప్పుడూ అధికారిక దుకాణాలలో నేరుగా జరుగుతుంది."
      },
      kn: {
        message: "ಏರ್‌ಟೆಲ್ ಸಿಮ್ ಎಚ್ಚರಿಕೆ: ಆಧಾರ್ ಲಿಂಕ್ ಆಗದ ಕಾರಣ 24 ಗಂಟೆಯಲ್ಲಿ ಸಿಮ್ ಬಂದ್ ಆಗುತ್ತದೆ. ಅಧಿಕಾರಿ 9611122334 ಗೆ ತಕ್ಷಣ ಕರೆ ಮಾಡಿ.",
        explanation: "ಯಾವುದೇ ಕಂಪನಿ ಫೋನ್ ಕರೆಯಲ್ಲಿ ಸಿಮ್ ಪರಿಶೀಲನೆ ಮಾಡುವುದಿಲ್ಲ.",
        ruleTip: "ಸಿಮ್ ಪರಿಶೀಲನೆಗಾಗಿ ನೇರವಾಗಿ ಏರ್‌ಟೆಲ್ ಕೇಂದ್ರಕ್ಕೆ ಭೇಟಿ ನೀಡಿ."
      },
      ta: {
        message: "ஏர்டெல் சிம் அறிவிப்பு: ஆதார் முடிவடைந்ததால் 24 மணி நேரத்தில் சிம் துண்டிக்கப்படும். உடனே 9611122334 ஐ அழைக்கவும்.",
        explanation: "தொலைத்தொடர்பு நிறுவனங்கள் போனில் சிம் சரிபார்ப்பு செய்வதில்லை.",
        ruleTip: "சிம் சரிபார்ப்பிற்கு நிறுவனத்தின் கடைக்கு நேரில் செல்லவும்."
      },
      ml: {
        message: "എയർടെൽ സിം നോട്ടീസ്: 24 മണിക്കൂറിനുള്ളിൽ നിങ്ങളുടെ സിം കാർഡ് ബ്ലോക്ക് ചെയ്യപ്പെടും. ഉദ്യോഗസ്ഥനെ 9611122334 ൽ വിളിക്കുക.",
        explanation: "ടെലികോം കമ്പനികൾ ഫോണിലൂടെ സിം വെരിഫിക്കേഷൻ നടത്തില്ല.",
        ruleTip: "സിം വെരിഫിക്കേഷൻ നേരിട്ട് സ്റ്റോറുകളിൽ മാത്രം ചെയ്യുക."
      }
    }
  },
  {
    id: "quiz-72",
    category: "sim_aadhaar",
    sender: "AD-UIDAIG",
    message: "Aadhaar: OTP for authentication of Aadhaar ending with 4019 is 891048. Valid for 10 minutes. If not requested by you, lock your biometrics at resident.uidai.gov.in or mAadhaar app.",
    isReal: true,
    explanation: "Authentic UIDAI Aadhaar authentication OTP citing official government portal resident.uidai.gov.in and reminding how to lock biometrics.",
    ruleTip: "Notice the official sender header AD-UIDAIG and government domain resident.uidai.gov.in.",
    translations: {
      hi: {
        message: "आधार: आधार 4019 के सत्यापन हेतु ओटीपी 891048 है। यदि आपने यह नहीं मांगा, तो resident.uidai.gov.in या एमआधार ऐप पर बायोमेट्रिक्स लॉक करें।",
        explanation: "यह यूआईडीएआई (UIDAI) का वास्तविक आधार प्रमाणीकरण ओटीपी संदेश है।",
        ruleTip: "सरकारी यूआईडीएआई का आधिकारिक डोमेन हमेशा resident.uidai.gov.in होता है।"
      },
      te: {
        message: "ఆధార్: ఆధార్ 4019 ధృవీకరణ కోసం OTP 891048. ఇది మీరు కాకపోతే resident.uidai.gov.in లో బయోమెట్రిక్స్‌ను లాక్ చేయండి.",
        explanation: "ఇది అధికారిక UIDAI నుండి వచ్చిన నిజమైన OTP హెచ్చరిక.",
        ruleTip: "అధికారిక ప్రభుత్వ డొమైన్ resident.uidai.gov.in ని గమనించండి."
      },
      kn: {
        message: "ಆಧಾರ್: ಆಧಾರ್ 4019 ಪರಿಶೀಲನೆಗೆ OTP 891048. ನೀವಲ್ಲದಿದ್ದರೆ resident.uidai.gov.in ನಲ್ಲಿ ಬಯೋಮೆಟ್ರಿಕ್ಸ್ ಲಾಕ್ ಮಾಡಿ.",
        explanation: "ಇದು ಅಧಿಕೃತ UIDAI ಸಂಸ್ಥೆಯಿಂದ ಬಂದ ನೈಜ OTP ಸಂದೇಶವಾಗಿದೆ.",
        ruleTip: "ಅಧಿಕೃತ ಸರ್ಕಾರಿ ವೆಬ್‌ಸೈಟ್ resident.uidai.gov.in ಮಾತ್ರ."
      },
      ta: {
        message: "ஆதார்: ஆதார் 4019 சரிபார்ப்பிற்கான OTP 891048. நீங்கள் செய்யவில்லை எனில் resident.uidai.gov.in இல் பூட்டவும்.",
        explanation: "இது முறையான UIDAI ஆதார் OTP செய்தி.",
        ruleTip: "அரசு தளம் resident.uidai.gov.in என்பதை கவனிக்கவும்."
      },
      ml: {
        message: "ആധാർ: ആധാർ 4019 സ്ഥിരീകരണത്തിനുള്ള ഒടിപി 891048. നിങ്ങളല്ലെങ്കിൽ resident.uidai.gov.in ൽ ബയോമെട്രിക്സ് ലോക്ക് ചെയ്യുക.",
        explanation: "ഇത് യഥാർത്ഥ യുഐഡിഎഐ ആധാർ ഒടിപി സന്ദേശമാണ്.",
        ruleTip: "ഔദ്യോഗിക പോർട്ടൽ resident.uidai.gov.in ശ്രദ്ധിക്കുക."
      }
    }
  },
  {
    id: "quiz-73",
    category: "sim_aadhaar",
    sender: "SMS from 98200-XXXXX",
    message: "Aadhaar Card Alert: Your Aadhaar card has been locked by UIDAI due to suspicious international activity. Click http://uidai-unlock-biometric.com to pay Rs 50 unlock fee.",
    isReal: false,
    explanation: "UIDAI never charges Rs 50 'unlock fees' via third-party .com domains. Aadhaar lock and unlock is 100% free on uidai.gov.in or mAadhaar.",
    ruleTip: "Aadhaar biometrics are unlocked completely free on uidai.gov.in, never on .com sites.",
    translations: {
      hi: {
        message: "आधार अलर्ट: संदिग्ध गतिविधियों के कारण आपका आधार लॉक कर दिया गया है। 50 रुपये अनलॉक फीस देकर चालू करने के लिए http://uidai-unlock-biometric.com पर क्लिक करें।",
        explanation: "आधार को अनलॉक करने के लिए सरकार कभी 50 रुपये फीस नहीं लेती। यह फर्जी वेबसाइट है।",
        ruleTip: "आधार बायोमेट्रिक uidai.gov.in पर बिल्कुल मुफ्त लॉक और अनलॉक होता है।"
      },
      te: {
        message: "ఆధార్ అలర్ట్: మీ ఆధార్ లాక్ చేయబడింది. రూ. 50 ఫీజు చెల్లించి అన్‌లాక్ చేయడానికి http://uidai-unlock-biometric.com పై క్లిక్ చేయండి.",
        explanation: "ఆధార్ అన్‌లాక్ చేయడానికి ప్రభుత్వం ఎలాంటి ఫీజు తీసుకోదు.",
        ruleTip: "ఆధార్ అన్‌లాక్ ఎల్లప్పుడూ uidai.gov.in లో పూర్తిగా ఉచితం."
      },
      kn: {
        message: "ಆಧಾರ್ ಎಚ್ಚರಿಕೆ: ನಿಮ್ಮ ಆಧಾರ್ ಲಾಕ್ ಆಗಿದೆ. ರೂ 50 ಶುಲ್ಕ ಪಾವತಿಸಿ ಅನ್‌ಲಾಕ್ ಮಾಡಲು http://uidai-unlock-biometric.com ಕ್ಲಿಕ್ ಮಾಡಿ.",
        explanation: "ಆಧಾರ್ ಅನ್‌ಲಾಕ್ ಮಾಡಲು ಸರ್ಕಾರ ಯಾವುದೇ ಶುಲ್ಕ ಪಡೆಯುವುದಿಲ್ಲ. ಇದು ಸಂಪೂರ್ಣ ಉಚಿತ.",
        ruleTip: "ಆಧಾರ್ ಅನ್‌ಲಾಕ್ ಸೇವೆ uidai.gov.in ನಲ್ಲಿ ಸಂಪೂರ್ಣ ಉಚಿತ."
      },
      ta: {
        message: "ஆதார் எச்சரிக்கை: உங்கள் ஆதார் முடக்கப்பட்டது. அன்லாக் செய்ய ரூ. 50 கட்டணம் செலுத்த கிளிக் செய்க: http://uidai-unlock-biometric.com",
        explanation: "ஆதாரை அன்லாக் செய்ய அரசு எந்த கட்டணமும் வசூலிப்பதில்லை.",
        ruleTip: "ஆதார் சேவைகள் uidai.gov.in தளத்தில் முற்றிலும் இலவசம்."
      },
      ml: {
        message: "ആധാർ അലർട്ട്: നിങ്ങളുടെ ആധാർ ലോക്കായി. 50 രൂപ അടച്ച് അൺലോക്ക് ചെയ്യാൻ http://uidai-unlock-biometric.com സന്ദർശിക്കുക.",
        explanation: "ആധാർ അൺലോക്ക് ചെയ്യാൻ സർക്കാർ പണം ഈടാക്കില്ല.",
        ruleTip: "ആധാർ സേവനങ്ങൾ uidai.gov.in ൽ തികച്ചും സൗജന്യമാണ്."
      }
    }
  },
  {
    id: "quiz-74",
    category: "sim_aadhaar",
    sender: "AD-JIOINF",
    message: "Jio Alert: International Roaming service has been deactivated on your Jio SIM 98450XXXXX as requested. To reactivate, visit MyJio app or jio.com.",
    isReal: true,
    explanation: "Standard telecom service confirmation for roaming deactivation directing to official jio.com.",
    ruleTip: "Legitimate telecom service updates direct to official provider apps without asking for passwords.",
    translations: {
      hi: {
        message: "जियो अलर्ट: आपके अनुरोध पर अंतरराष्ट्रीय रोमिंग सेवा बंद कर दी गई है। पुनः चालू करने के लिए MyJio ऐप या jio.com पर जाएं।",
        explanation: "यह जियो का वास्तविक सेवा सूचना संदेश है जो आधिकारिक ऐप या वेबसाइट पर जाने को कह रहा है।",
        ruleTip: "असली संदेश कभी भी पासवर्ड या पिन नहीं मांगते।"
      },
      te: {
        message: "జియో అలర్ట్: మీ విజ్ఞప్తి మేరకు అంతర్జాతీయ రోమింగ్ నిలిపివేయబడింది. వివరాలకు MyJio యాప్ చూడండి.",
        explanation: "ఇది నిజమైన టెలికాం సేవా సందేశం.",
        ruleTip: "అధికారిక టెలికాం మెసేజ్‌లు MyJio యాప్‌ను మాత్రమే సూచిస్తాయి."
      },
      kn: {
        message: "ಜಿಯೋ ಎಚ್ಚರಿಕೆ: ನಿಮ್ಮ ಕೋರಿಕೆಯಂತೆ ಅಂತರರಾಷ್ಟ್ರೀಯ ರೋಮಿಂಗ್ ರದ್ದುಗೊಳಿಸಲಾಗಿದೆ. ವಿವರಗಳಿಗೆ MyJio ಆ್ಯಪ್ ನೋಡಿ.",
        explanation: "ಇದು ಅಧಿಕೃತ ಜಿಯೋ ಸೇವಾ ಸಂದೇಶವಾಗಿದೆ.",
        ruleTip: "ನೈಜ ಸಂದೇಶಗಳು ಅಧಿಕೃತ ಆ್ಯಪ್ ಅನ್ನು ಮಾತ್ರ ಸೂಚಿಸುತ್ತವೆ."
      },
      ta: {
        message: "ஜியோ எச்சரிக்கை: உங்கள் கோரிக்கையின்படி சர்வதேச ரோமிங் முடக்கப்பட்டது. MyJio செயலியை பார்க்கவும்.",
        explanation: "இது முறையான சேவை தகவல் செய்தி.",
        ruleTip: "அதிகாரப்பூர்வ MyJio செயலியை மட்டுமே பயன்படுத்தவும்."
      },
      ml: {
        message: "ജിയോ അലർട്ട്: അന്താരാഷ്ട്ര റോമിംഗ് സേവനം നിർജ്ജീവമാക്കി. വിവരങ്ങൾക്ക് MyJio ആപ്പ് കാണുക.",
        explanation: "ഇത് യഥാർത്ഥ സേവന സന്ദേശമാണ്.",
        ruleTip: "ഔദ്യോഗിക MyJio ആപ്പ് മാത്രം ഉപയോഗിക്കുക."
      }
    }
  },
  {
    id: "quiz-75",
    category: "sim_aadhaar",
    sender: "SMS from +91 91100-XXXXX",
    message: "DOT Telecom Warning: Your mobile number is involved in bulk spam SMS and will be blocked today by Department of Telecommunications. Contact DOT Verification Officer at 9110011223.",
    isReal: false,
    explanation: "Scammers pose as Department of Telecommunications (DOT) officials to frighten people into paying 'clearance penalties'. Real DOT notices are sent officially via carrier channels.",
    ruleTip: "Department of Telecommunications (DOT) never asks citizens to call personal mobile numbers.",
    translations: {
      hi: {
        message: "दूरसंचार विभाग (DOT) चेतावनी: आपका नंबर स्पैम संदेशों में शामिल है और आज बंद कर दिया जाएगा। तुरंत जांच अधिकारी 9110011223 पर बात करें।",
        explanation: "धोखेबाज दूरसंचार विभाग का अधिकारी बनकर डराते हैं ताकि पैसे वसूल सकें।",
        ruleTip: "दूरसंचार विभाग कभी किसी व्यक्तिगत फोन नंबर पर बात करने को नहीं कहता।"
      },
      te: {
        message: "DOT టెలికాం హెచ్చరిక: మీ నంబర్ స్పామ్ మెసేజ్‌లలో ఉన్నందున ఈరోజే బ్లాక్ చేయబడుతుంది. వెంటనే అధికారిని 9110011223 లో సంప్రదించండి.",
        explanation: "టెలికాం శాఖ పేరుతో భయపెట్టి డబ్బులు గుంజే మోసం.",
        ruleTip: "DOT అధికారులు ఎప్పుడూ వ్యక్తిగత మొబైల్ నంబర్లకు ఫోన్ చేయమని చెప్పరు."
      },
      kn: {
        message: "ಟೆಲಿಕಾಂ ಇಲಾಖೆ ಎಚ್ಚರಿಕೆ: ನಿಮ್ಮ ನಂಬರ್ ಬ್ಲಾಕ್ ಮಾಡಲಾಗುವುದು. ತಕ್ಷಣ ತನಿಖಾಧಿಕಾರಿ 9110011223 ಗೆ ಕರೆ ಮಾಡಿ.",
        explanation: "ಸರ್ಕಾರದ ಹೆಸರು ದುರುಪಯೋಗಪಡಿಸಿಕೊಂಡು ಹೆದರಿಸಿ ಹಣ ದೋಚುವ ಕುತಂತ್ರ.",
        ruleTip: "ಸರ್ಕಾರಿ ಇಲಾಖೆ ಎಂದಿಗೂ ವೈಯಕ್ತಿಕ ನಂಬರ್‌ಗೆ ಕರೆ ಮಾಡಲು ಹೇಳುವುದಿಲ್ಲ."
      },
      ta: {
        message: "தொலைத்தொடர்பு துறை எச்சரிக்கை: உங்கள் எண் முடக்கப்பட உள்ளது. உடனே அதிகாரி 9110011223 ஐ அழைக்கவும்.",
        explanation: "அரசு துறையின் பெயரை பயன்படுத்தி மிரட்டும் மோசடி.",
        ruleTip: "தொலைத்தொடர்பு துறை தனிநபர் எண்களை தர மாட்டாது."
      },
      ml: {
        message: "ടെലികോം വകുപ്പ് മുന്നറിയിപ്പ്: നിങ്ങളുടെ നമ്പർ ബ്ലോക്ക് ചെയ്യും. ഉടൻ ഉദ്യോഗസ്ഥനെ 9110011223 ൽ വിളിക്കുക.",
        explanation: "ഭയപ്പെടുത്തി പണം തട്ടാനുള്ള വ്യാജ സന്ദേശമാണിത്.",
        ruleTip: "ടെലികോം വകുപ്പ് വ്യക്തിഗത നമ്പറുകളിൽ വിളിക്കാൻ ആവശ്യപ്പെടില്ല."
      }
    }
  },
  {
    id: "quiz-76",
    category: "sim_aadhaar",
    sender: "AD-BSNLIN",
    message: "BSNL Mobile: Dear Customer, your prepaid plan of Rs 397 (Validity: 150 Days) will expire on 15-Dec-2026. Recharge on bsnl.co.in or visit customer service center to stay connected.",
    isReal: true,
    explanation: "Authentic plan expiry reminder from government-owned BSNL pointing to its official portal bsnl.co.in.",
    ruleTip: "Notice the official telecom domain bsnl.co.in.",
    translations: {
      hi: {
        message: "बीएसएनएल: प्रिय ग्राहक, आपका 397 रुपये का प्लान 15-दिसंबर को समाप्त होगा। bsnl.co.in पर या सेवा केंद्र जाकर रिचार्ज करें।",
        explanation: "यह बीएसएनएल का प्रामाणिक प्लान समाप्ति संदेश है जो आधिकारिक वेबसाइट bsnl.co.in पर जाने को कह रहा है।",
        ruleTip: "सरकारी बीएसएनएल का आधिकारिक पता हमेशा bsnl.co.in होता है।"
      },
      te: {
        message: "BSNL: మీ రూ. 397 ప్లాన్ డిసెంబర్ 15 న ముగుస్తుంది. bsnl.co.in లో రీఛార్జ్ చేసుకోండి.",
        explanation: "ఇది అధికారిక BSNL ప్లాన్ సమాచార సందేశం.",
        ruleTip: "అధికారిక BSNL వెబ్‌సైట్ bsnl.co.in మాత్రమే."
      },
      kn: {
        message: "BSNL: ನಿಮ್ಮ ರೂ 397 ಪ್ಲಾನ್ ಡಿಸೆಂಬರ್ 15 ಕ್ಕೆ ಮುಕ್ತಾಯವಾಗಲಿದೆ. bsnl.co.in ನಲ್ಲಿ ರೀಚಾರ್ಜ್ ಮಾಡಿ.",
        explanation: "ಇದು ಅಧಿಕೃತ BSNL ಸೇವಾ ಸಂದೇಶವಾಗಿದೆ.",
        ruleTip: "ಅಧಿಕೃತ ವೆಬ್‌ಸೈಟ್ bsnl.co.in ಮಾತ್ರ ಬಳಸಿ."
      },
      ta: {
        message: "BSNL: உங்கள் ரூ. 397 திட்டம் டிசம்பர் 15 இல் முடிவடைகிறது. bsnl.co.in இல் ரீசார்ஜ் செய்யவும்.",
        explanation: "இது முறையான BSNL எச்சரிக்கை செய்தி.",
        ruleTip: "அதிகாரப்பூர்வ தளம் bsnl.co.in மட்டுமே."
      },
      ml: {
        message: "ബിഎസ്എൻഎൽ: നിങ്ങളുടെ 397 രൂപ പ്ലാൻ ഡിസംബർ 15 ന് അവസാനിക്കും. bsnl.co.in ൽ റീച്ചാർജ് ചെയ്യുക.",
        explanation: "ഇത് യഥാർത്ഥ ബിഎസ്എൻഎൽ സന്ദേശമാണ്.",
        ruleTip: "ഔദ്യോഗിക പോർട്ടൽ bsnl.co.in ശ്രദ്ധിക്കുക."
      }
    }
  },
  {
    id: "quiz-77",
    category: "sim_aadhaar",
    sender: "AD-VIINFO",
    message: "Vi Alert: Your Vi GIGAnet 4G SIM is active. Free data usage alerts: You have consumed 50% of your 2 GB daily pack today. Dial *199# for balance details.",
    isReal: true,
    explanation: "Authentic telecom USSD status notification citing standard *199# balance inquiry code.",
    ruleTip: "Standard USSD short codes (*199#, *121#) are free, safe ways to check balance without clicking links.",
    translations: {
      hi: {
        message: "वी (Vi) अलर्ट: आपकी 4G सिम सक्रिय है। आज के 2 जीबी पैक का 50% डेटा समाप्त हुआ। बैलेंस जानने के लिए *199# डायल करें।",
        explanation: "यह वोडाफोन आइडिया का प्रामाणिक डेटा उपयोग संदेश है।",
        ruleTip: "यूएसएसडी कोड (*199#) बैलेंस जांचने का सबसे सुरक्षित और मुफ्त तरीका है।"
      },
      te: {
        message: "Vi అలర్ట్: మీ 2 GB రోజువారీ డేటాలో 50% పూర్తయింది. బ్యాలెన్స్ కోసం *199# డయల్ చేయండి.",
        explanation: "ఇది నిజమైన టెలికాం డేటా సమాచారం.",
        ruleTip: "*199# వంటి USSD కోడ్‌లు బ్యాలెన్స్ చూడటానికి అత్యంత సురక్షితమైనవి."
      },
      kn: {
        message: "Vi ಎಚ್ಚರಿಕೆ: ಇಂದಿನ 2 GB ಡೇಟಾದಲ್ಲಿ 50% ಬಳಕೆಯಾಗಿದೆ. ಬ್ಯಾಲೆನ್ಸ್‌ಗಾಗಿ *199# ಡಯಲ್ ಮಾಡಿ.",
        explanation: "ಇದು ಅಧಿಕೃತ ಡೇಟಾ ಬಳಕೆ ಸಂದೇಶವಾಗಿದೆ.",
        ruleTip: "ಬ್ಯಾಲೆನ್ಸ್ ನೋಡಲು *199# ಕೋಡ್ ಸುರಕ್ಷಿತ ವಿಧಾನವಾಗಿದೆ."
      },
      ta: {
        message: "Vi எச்சரிக்கை: இன்றைய 2 GB டேட்டாவில் 50% முடிந்தது. இருப்பு அறிய *199# ஐ அழுத்தவும்.",
        explanation: "இது முறையான தொலைத்தொடர்பு செய்தி.",
        ruleTip: "*199# போன்ற குறியீடுகள் இருப்பை அறிய பாதுகாப்பான வழி."
      },
      ml: {
        message: "Vi അലർട്ട്: ഇന്നത്തെ 2 GB ഡാറ്റയിൽ 50% കഴിഞ്ഞു. ബാലൻസ് അറിയാൻ *199# ഡയൽ ചെയ്യുക.",
        explanation: "ഇത് യഥാർത്ഥ ഡാറ്റ അറിയിപ്പാണ്.",
        ruleTip: "*199# പോലുള്ള USSD കോഡുകൾ സുരക്ഷിതമാണ്."
      }
    }
  },

  // ==========================================
  // 11. TAX REFUND & SCHEMES (8: 4 Fake, 4 Real) (quiz-78 to quiz-85)
  // ==========================================
  {
    id: "quiz-78",
    category: "tax_refund",
    sender: "SMS from BZ-INCOMETAX",
    message: "Income Tax Refund of Rs 18,450 has been approved. Submit your bank account and debit card ATM PIN to credit refund immediately: http://it-refund-portal.org",
    isReal: false,
    explanation: "Income Tax Department never asks for your ATM PIN or debit card details to issue refunds. Refunds are credited automatically via ECS to your verified PAN-linked bank account.",
    ruleTip: "No legitimate organization ever asks for your ATM PIN.",
    translations: {
      hi: {
        message: "आयकर रिफंड 18,450 रुपये मंजूर हुआ। तुरंत खाते में पैसे पाने के लिए अपना बैंक खाता और एटीएम पिन (ATM PIN) दर्ज करें: http://it-refund-portal.org",
        explanation: "आयकर विभाग कभी भी रिफंड देने के लिए आपका एटीएम पिन या कार्ड नंबर नहीं मांगता। रिफंड सीधे आपके पैन-लिंक्ड बैंक खाते में आता है।",
        ruleTip: "कोई भी असली सरकारी संस्था कभी आपका एटीएम पिन नहीं मांगती।"
      },
      te: {
        message: "ఆదాయపు పన్ను రీఫండ్ రూ. 18,450 ఆమోదించబడింది. వెంటనే పొందడానికి మీ బ్యాంక్ ఖాతా మరియు ATM PIN నమోదు చేయండి: http://it-refund-portal.org",
        explanation: "ఆదాయపు పన్ను శాఖ ఎప్పుడూ ATM PIN అడగదు. రీఫండ్ నేరుగా మీ లింక్ చేయబడిన బ్యాంక్ ఖాతాలో జమ అవుతుంది.",
        ruleTip: "ఏ నిజమైన సంస్థ కూడా మీ ATM PIN ని అడగదు."
      },
      kn: {
        message: "ಆದಾಯ ತೆರಿಗೆ ರೀಫಂಡ್ ರೂ 18,450 ಮಂಜೂರಾಗಿದೆ. ಹಣ ಪಡೆಯಲು ನಿಮ್ಮ ಬ್ಯಾಂಕ್ ಖಾತೆ ಮತ್ತು ATM PIN ನೀಡಿ: http://it-refund-portal.org",
        explanation: "ಆದಾಯ ತೆರಿಗೆ ಇಲಾಖೆ ಎಂದಿಗೂ ನಿಮ್ಮ ATM PIN ಕೇಳುವುದಿಲ್ಲ. ಹಣ ನೇರವಾಗಿ ಖಾತೆಗೆ ಜಮೆಯಾಗುತ್ತದೆ.",
        ruleTip: "ಯಾವುದೇ ಕಾರಣಕ್ಕೂ ನಿಮ್ಮ ATM PIN ಯಾರಿಗೂ ನೀಡಬೇಡಿ."
      },
      ta: {
        message: "வருமான வரி ரீஃபண்ட் ரூ. 18,450 ஒப்புதல். பணத்தை பெற உங்கள் வங்கி கணக்கு மற்றும் ATM PIN ஐ உள்ளிடவும்: http://it-refund-portal.org",
        explanation: "வருமான வரித்துறை ஒருபோதும் ATM PIN ஐ கேட்காது.",
        ruleTip: "எந்தவொரு அமைப்பும் உங்கள் ATM PIN ஐ கேட்கக் கூடாது."
      },
      ml: {
        message: "ആദായനികുതി റീഫണ്ട് 18,450 രൂപ അനുവദിച്ചു. പണം ലഭിക്കാൻ ബാങ്ക് അക്കൗണ്ടും ATM PIN ഉം നൽകുക: http://it-refund-portal.org",
        explanation: "ആദായനികുതി വകുപ്പ് ഒരിക്കലും എടിഎം പിൻ ചോദിക്കില്ല.",
        ruleTip: "ഒരു യഥാർത്ഥ സ്ഥാപനവും എടിഎം പിൻ ചോദിക്കില്ല."
      }
    }
  },
  {
    id: "quiz-79",
    category: "tax_refund",
    sender: "AD-ITDEPT",
    message: "Income Tax Department: ITR for AY 2025-26 filed on 24-Jul successfully processed under section 143(1). Intimation order sent to registered email. View status on incometax.gov.in.",
    isReal: true,
    explanation: "Authentic Income Tax processing alert citing Section 143(1) and pointing to the official government tax portal incometax.gov.in.",
    ruleTip: "Official income tax communications point exclusively to incometax.gov.in.",
    translations: {
      hi: {
        message: "आयकर विभाग: निर्धारण वर्ष 2025-26 का आईटीआर सफलतापूर्वक संसाधित हुआ। सूचना आदेश ईमेल पर भेजा गया। incometax.gov.in पर स्थिति देखें।",
        explanation: "यह आयकर विभाग की वास्तविक सूचना है जो आधिकारिक सरकारी वेबसाइट incometax.gov.in का उल्लेख करती है।",
        ruleTip: "आयकर विभाग की आधिकारिक वेबसाइट केवल incometax.gov.in है।"
      },
      te: {
        message: "ఆదాయపు పన్ను శాఖ: మీ ITR విజయవంతంగా ప్రాసెస్ చేయబడింది. incometax.gov.in లో స్థితిని చూడండి.",
        explanation: "ఇది అధికారిక ప్రభుత్వ പോർട്ടల్ incometax.gov.in నుండి వచ్చిన నిజమైన సందేశం.",
        ruleTip: "అధికారిక ఆదాయపు పన్ను సైట్ incometax.gov.in మాత్రమే."
      },
      kn: {
        message: "ಆದಾಯ ತೆರಿಗೆ ಇಲಾಖೆ: ನಿಮ್ಮ ITR ಯಶಸ್ವಿಯಾಗಿ ಪ್ರಕ್ರಿಯೆಗೊಂಡಿದೆ. ಸ್ಥಿತಿಗತಿಯನ್ನು incometax.gov.in ನಲ್ಲಿ ನೋಡಿ.",
        explanation: "ಇದು ಅಧಿಕೃತ ಆದಾಯ ತೆರಿಗೆ ಇಲಾಖೆಯ ನೈಜ ಸಂದೇಶವಾಗಿದೆ.",
        ruleTip: "ಅಧಿಕೃತ ವೆಬ್‌ಸೈಟ್ incometax.gov.in ಮಾತ್ರ."
      },
      ta: {
        message: "வருமான வரித்துறை: உங்கள் ITR வெற்றிகரமாக பரிசீலிக்கப்பட்டது. நிலவரத்தை incometax.gov.in இல் பார்க்கவும்.",
        explanation: "இது முறையான அரசு தகவல் செய்தி.",
        ruleTip: "அதிகாரப்பூர்வ தளம் incometax.gov.in மட்டுமே."
      },
      ml: {
        message: "ആദായനികുതി വകുപ്പ്: നിങ്ങളുടെ ITR വിജയകരമായി പ്രോസസ്സ് ചെയ്തു. incometax.gov.in ൽ പരിശോധിക്കുക.",
        explanation: "ഇത് ഔദ്യോഗിക ഗവൺമെന്റ് സന്ദേശമാണ്.",
        ruleTip: "ഔദ്യോഗിക സൈറ്റ് incometax.gov.in മാത്രം."
      }
    }
  },
  {
    id: "quiz-80",
    category: "tax_refund",
    sender: "SMS from 98711-XXXXX",
    message: "GST Compliance Notice: You have pending tax penalty of Rs 14,200. Settle penalty at 50% discount (Rs 7,100) before 5 PM today or face freezing of bank accounts: http://gst-dispute-settle.live",
    isReal: false,
    explanation: "Tax authorities never offer '50% discount settlements' over SMS links ending in .live with same-day threats.",
    ruleTip: "Tax authorities send legal notices through registered post and your official tax portal dashboard.",
    translations: {
      hi: {
        message: "जीएसटी नोटिस: आप पर 14,200 रुपये का टैक्स जुर्माना है। खाता फ्रीज होने से बचाने के लिए आज शाम 5 बजे से पहले 50% छूट (7,100 रुपये) में निपटाएं: http://gst-dispute-settle.live",
        explanation: "टैक्स विभाग कभी भी एसएमएस पर '50% छूट में जुर्माना भरने' का ऑफर नहीं देता। यह ठगों का जाल है।",
        ruleTip: "सरकारी टैक्स नोटिस हमेशा डाक या आधिकारिक पोर्टल पर ही आते हैं।"
      },
      te: {
        message: "GST నోటీసు: మీకు రూ. 14,200 పెనాల్టీ ఉంది. 50% తగ్గింపుతో రూ. 7,100 చెల్లించి పరిష్కరించుకోండి: http://gst-dispute-settle.live",
        explanation: "పన్ను అధికారులు ఎప్పుడూ 50% డిస్కౌంట్‌తో పెనాల్టీలు కట్టమని SMS లు పంపరు.",
        ruleTip: "చట్టపరమైన నోటీసులు ఎల్లప్పుడూ అధికారిక పోర్టల్ డాష్‌బోర్డ్‌లో మాత్రమే ఉంటాయి."
      },
      kn: {
        message: "GST ನೋಟಿಸ್: ರೂ 14,200 ತೆರಿಗೆ ದಂಡ ಬಾಕಿ ಇದೆ. 50% ರಿಯಾಯಿತಿಯಲ್ಲಿ ರೂ 7,100 ಪಾವತಿಸಿ: http://gst-dispute-settle.live",
        explanation: "ತೆರಿಗೆ ಇಲಾಖೆ SMS ನಲ್ಲಿ ದಂಡಕ್ಕೆ ಡಿಸ್ಕೌಂಟ್ ಆಫರ್ ನೀಡುವುದಿಲ್ಲ.",
        ruleTip: "ಅಧಿಕೃತ ನೋಟಿಸ್‌ಗಳು ಸರ್ಕಾರಿ ಪೋರ್ಟಲ್‌ನಲ್ಲಿ ಮಾತ್ರ ಬರುತ್ತವೆ."
      },
      ta: {
        message: "GST அறிவிப்பு: உங்களுக்கு ரூ. 14,200 வரி அபராதம் உள்ளது. 50% தள்ளுபடியில் ரூ. 7,100 செலுத்தவும்: http://gst-dispute-settle.live",
        explanation: "வரித்துறை ஒருபோதும் தள்ளுபடி சலுகை தந்து அபராதம் வசூலிப்பதில்லை.",
        ruleTip: "சட்டப்பூர்வ அறிவிப்புகள் அரசு தளத்தில் மட்டுமே வரும்."
      },
      ml: {
        message: "GST നോട്ടീസ്: 14,200 രൂപ നികുതി പിഴയുണ്ട്. 50% ഡിസ്കൗണ്ടിൽ 7,100 രൂപ അടയ്ക്കുക: http://gst-dispute-settle.live",
        explanation: "നികുതി വകുപ്പ് ഡിസ്കൗണ്ട് നൽകി പിഴ ഈടാക്കില്ല.",
        ruleTip: "ഔദ്യോഗിക അറിയിപ്പുകൾ സർക്കാർ പോർട്ടലിൽ മാത്രം വരുന്നു."
      }
    }
  },
  {
    id: "quiz-81",
    category: "tax_refund",
    sender: "AD-EPFOHO",
    message: "EPFO: Pension credit of Rs 3,450 for month of Nov-2026 under EPS-95 has been credited to your bank account ending in 1092 on 01-Dec. Passbook available on epfindia.gov.in or UMANG app.",
    isReal: true,
    explanation: "Authentic pension credit notification from Employees' Provident Fund Organisation (EPFO) referencing EPS-95, masked account, and official epfindia.gov.in portal.",
    ruleTip: "Genuine government pensions cite official portals (epfindia.gov.in, umang.gov.in) without phishing links.",
    translations: {
      hi: {
        message: "ईपीएफओ: ईपीएस-95 के तहत नवंबर-2026 की पेंशन 3,450 रुपये आपके खाता 1092 में जमा कर दी गई है। पासबुक epfindia.gov.in या उमंग ऐप पर देखें।",
        explanation: "यह ईपीएफओ की वास्तविक पेंशन जमा होने की सूचना है जो आधिकारिक वेबसाइट epfindia.gov.in पर देखने को कह रही है।",
        ruleTip: "सरकारी पेंशन संदेश हमेशा epfindia.gov.in या उमंग ऐप का उल्लेख करते हैं।"
      },
      te: {
        message: "EPFO: నవంబర్ పెన్షన్ రూ. 3,450 మీ ఖాతా 1092 లో జమ చేయబడింది. వివరాలు epfindia.gov.in లో చూడండి.",
        explanation: "ఇది అధికారిక EPFO పెన్షన్ క్రెడిట్ సందేశం.",
        ruleTip: "అధికారిక ప్రభుత్వ పోర్టల్ epfindia.gov.in ని గమనించండి."
      },
      kn: {
        message: "EPFO: ನವೆಂಬರ್ ತಿಂಗಳ ಪಿಂಚಣಿ ರೂ 3,450 ನಿಮ್ಮ ಖಾತೆ 1092 ಗೆ ಜಮೆಯಾಗಿದೆ. ಪಾಸ್‌ಬುಕ್ epfindia.gov.in ನಲ್ಲಿ ನೋಡಿ.",
        explanation: "ಇದು ಅಧಿಕೃತ ಇಪಿಎಫ್‌ಒ ಪಿಂಚಣಿ ಜಮೆ ಸಂದೇಶವಾಗಿದೆ.",
        ruleTip: "ಅಧಿಕೃತ ಸರ್ಕಾರಿ ವೆಬ್‌ಸೈಟ್ epfindia.gov.in ಮಾತ್ರ."
      },
      ta: {
        message: "EPFO: நவம்பர் மாத ஓய்வூதியம் ரூ. 3,450 உங்கள் கணக்கு 1092 இல் வரவு வைக்கப்பட்டது. விவரங்கள் epfindia.gov.in இல் உள்ளன.",
        explanation: "இது முறையான EPFO ஓய்வூதிய தகவல் செய்தி.",
        ruleTip: "அரசு தளம் epfindia.gov.in என்பதை கவனிக்கவும்."
      },
      ml: {
        message: "EPFO: നവംബർ മാസത്തെ പെൻഷൻ തുക 3,450 രൂപ അക്കൗണ്ട് 1092 ൽ ക്രെഡിറ്റ് ചെയ്തു. epfindia.gov.in ൽ പരിശോധിക്കുക.",
        explanation: "ഇത് യഥാർത്ഥ EPFO പെൻഷൻ സന്ദേശമാണ്.",
        ruleTip: "ഔദ്യോഗിക പോർട്ടൽ epfindia.gov.in ശ്രദ്ധിക്കുക."
      }
    }
  },
  {
    id: "quiz-82",
    category: "tax_refund",
    sender: "SMS from 93100-XXXXX",
    message: "PM Awas Yojana Gramin: Your housing grant of Rs 2,50,000 has been released by Central Government. Deposit document clearance fee of Rs 3,500 to Account 9812491028 to dispatch sanction certificate.",
    isReal: false,
    explanation: "Government housing schemes never demand 'clearance fees' to personal bank accounts to release subsidy funds.",
    ruleTip: "Government welfare housing grants are disbursed directly with zero file fees.",
    translations: {
      hi: {
        message: "पीएम आवास योजना: केंद्र सरकार द्वारा आपके मकान हेतु 2,50,000 रुपये का अनुदान जारी। स्वीकृति पत्र पाने के लिए 3,500 रुपये इस खाते में जमा करें।",
        explanation: "सरकारी आवास योजना का पैसा पाने के लिए कभी कोई फाइल फीस नहीं देनी होती। यह धोखाधड़ी है।",
        ruleTip: "सरकारी आवास योजना की सहायता राशि के लिए कभी किसी को पैसे न दें।"
      },
      te: {
        message: "పిఎం ఆవాస్ యోజన: మీ ఇంటి కోసం రూ. 2,50,000 మంజూరైంది. డాక్యుమెంట్ ఫీజు రూ. 3,500 ఈ ఖాతాలో చెల్లించండి.",
        explanation: "ప్రభుత్వ గృహ నిర్మాణ పథకాలకు ఎలాంటి ముందస్తు ఫీజులు ఉండవు.",
        ruleTip: "ప్రభుత్వ సంక్షేమ పథకాల కోసం ఎవరికీ డబ్బులు చెల్లించవద్దు."
      },
      kn: {
        message: "ಪಿಎಂ ಆವಾಸ್ ಯೋಜನೆ: ನಿಮ್ಮ ಮನೆಗಾಗಿ ರೂ 2,50,000 ಬಿಡುಗಡೆಯಾಗಿದೆ. ದಾಖಲೆ ಶುಲ್ಕವಾಗಿ ರೂ 3,500 ಪಾವತಿಸಿ.",
        explanation: "ಸರ್ಕಾರಿ ಮನೆ ಯೋಜನೆಗೆ ಯಾವುದೇ ಮುಂಗಡ ಶುಲ್ಕ ಇರುವುದಿಲ್ಲ.",
        ruleTip: "ಸರ್ಕಾರಿ ಯೋಜನೆಗಳ ಹಣ ಪಡೆಯಲು ಎಂದಿಗೂ ಹಣ ನೀಡಬೇಡಿ."
      },
      ta: {
        message: "பிரதமர் ஆவாஸ் திட்டம்: உங்கள் வீட்டிற்கு ரூ. 2,50,000 நிதி விடுவிக்கப்பட்டது. ஆவண கட்டணமாக ரூ. 3,500 செலுத்தவும்.",
        explanation: "அரசு வீட்டு வசதி திட்டங்களுக்கு முன்பணம் தேவையில்லை.",
        ruleTip: "அரசு மானியங்களுக்காக ஒருபோதும் பணம் செலுத்தாதீர்கள்."
      },
      ml: {
        message: "പിഎം ആവാസ് യോജന: ഭവന നിർമ്മാണത്തിനായി 2,50,000 രൂപ അനുവദിച്ചു. ഡോക്യുമെന്റ് ഫീസായി 3,500 രൂപ അടയ്ക്കുക.",
        explanation: "സർക്കാർ ഭവന പദ്ധതികൾക്ക് മുൻകൂറായി ഫീസ് ആവശ്യമില്ല.",
        ruleTip: "സർക്കാർ സഹായങ്ങൾക്കായി പണം നൽകരുത്."
      }
    }
  },
  {
    id: "quiz-83",
    category: "tax_refund",
    sender: "AD-BBMPTX",
    message: "BBMP Property Tax: Payment of Rs 1,840.00 received for SAS 2026-27 for Property PID 092-W0192-29 on 03-Dec. Download receipt from bbmptax.karnataka.gov.in. Thank you.",
    isReal: true,
    explanation: "Authentic municipal property tax receipt confirmation specifying Property Identification Number (PID) and directing to verified municipal government domain bbmptax.karnataka.gov.in.",
    ruleTip: "Notice the official state municipal domain ending in karnataka.gov.in.",
    translations: {
      hi: {
        message: "बीबीएमपी संपत्ति कर: संपत्ति संख्या 092-W0192-29 हेतु 1,840 रुपये का कर भुगतान प्राप्त हुआ। रसीद bbmptax.karnataka.gov.in से डाउनलोड करें।",
        explanation: "यह नगर निगम संपत्ति कर की वास्तविक रसीद सूचना है जो आधिकारिक सरकारी पोर्टल karnataka.gov.in का उपयोग करती है।",
        ruleTip: "सरकारी नगर निगम रसीदों में हमेशा .gov.in डोमेन होता है।"
      },
      te: {
        message: "BBMP ప్రాపర్టీ టాక్స్: మీ ఆస్తి పన్ను రూ. 1,840 చెల్లింపు అందింది. రసీదును bbmptax.karnataka.gov.in నుండి డౌన్‌లోడ్ చేసుకోండి.",
        explanation: "ఇది అధికారిక ఆస్తి పన్ను రసీదు సందేశం.",
        ruleTip: "అధికారిక మునిసిపల్ డొమైన్ karnataka.gov.in ని గమనించండి."
      },
      kn: {
        message: "BBMP ಆಸ್ತಿ ತೆರಿಗೆ: ಆಸ್ತಿ PID 092-W0192-29 ಗೆ ರೂ 1,840 ತೆರಿಗೆ ಪಾವತಿಯಾಗಿದೆ. ರಸೀದಿಯನ್ನು bbmptax.karnataka.gov.in ನಿಂದ ಪಡೆಯಿರಿ.",
        explanation: "ಇದು ಅಧಿಕೃತ ಪಾಲಿಕೆ ಆಸ್ತಿ ತೆರಿಗೆ ಪಾವತಿ ಸಂದೇಶವಾಗಿದೆ.",
        ruleTip: "ಅಧಿಕೃತ ಸರ್ಕಾರಿ ವೆಬ್‌ಸೈಟ್‌ಗಳು .gov.in ನಿಂದ ಕೊನೆಗೊಳ್ಳುತ್ತವೆ."
      },
      ta: {
        message: "BBMP சொத்து வரி: ரூ. 1,840 வரி செலுத்தப்பட்டது. ரசீதை bbmptax.karnataka.gov.in இல் பதிவிறக்கவும்.",
        explanation: "இது முறையான நகராட்சி வரி ரசீது தகவல்.",
        ruleTip: "அரசு தளம் karnataka.gov.in என்பதை கவனிக்கவும்."
      },
      ml: {
        message: "BBMP വസ്തു നികുതി: 1,840 രൂപ നികുതി ലഭിച്ചു. രസീത് bbmptax.karnataka.gov.in ൽ നിന്ന് ഡൗൺലോഡ് ചെയ്യുക.",
        explanation: "ഇത് ഔദ്യോഗിക വസ്തു നികുതി രസീത് സന്ദേശമാണ്.",
        ruleTip: ".gov.in ഡൊമെയ്‌നുകൾ ഔദ്യോഗികമാണ്."
      }
    }
  },
  {
    id: "quiz-84",
    category: "tax_refund",
    sender: "AX-IRCTC",
    message: "IRCTC: Train 12628 / Karnataka Express (PNR 4523910842) is running on time today. Your coach S2-34 (Lower Berth). Charting completed. Dial 139 for railway enquiry.",
    isReal: true,
    explanation: "Authentic Indian Railways train journey status SMS providing PNR, coach, berth preference, and official national railway enquiry number 139.",
    ruleTip: "139 is the official, verified Indian Railways customer helpline number.",
    translations: {
      hi: {
        message: "आईआरसीटीसी: ट्रेन 12628 / कर्नाटक एक्सप्रेस (पीएनआर 4523910842) आज समय पर चल रही है। आपका कोच S2-34 (लोअर बर्थ)। रेलवे पूछताछ के लिए 139 डायल करें।",
        explanation: "यह भारतीय रेलवे का वास्तविक यात्रा स्थिति संदेश है जिसमें सही पीएनआर और आधिकारिक 139 नंबर दिया गया है।",
        ruleTip: "139 भारतीय रेलवे की आधिकारिक हेल्पलाइन है।"
      },
      te: {
        message: "IRCTC: రైలు 12628 సమయానికి నడుస్తోంది. మీ కోచ్ S2-34 (దిగువ బెర్త్). రైల్వే విచారణ కోసం 139 కి డయల్ చేయండి.",
        explanation: "ఇది అధికారిక రైల్వే ప్రయాణ సమాచార సందేశం.",
        ruleTip: "139 భారతీయ రైల్వే అధికారిక హెల్ప్‌లైన్ నంబర్."
      },
      kn: {
        message: "IRCTC: ರೈಲು 12628 ಸರಿಯಾದ ಸಮಯಕ್ಕೆ ಚಲಿಸುತ್ತಿದೆ. ನಿಮ್ಮ ಸೀಟು S2-34 (ಕೆಳಗಿನ ಬರ್ತ್). ವಿಚಾರಣೆಗೆ 139 ಡಯಲ್ ಮಾಡಿ.",
        explanation: "ಇದು ಅಧಿಕೃತ ಭಾರತೀಯ ರೈಲ್ವೆ ಮಾಹಿತಿ ಸಂದೇಶವಾಗಿದೆ.",
        ruleTip: "139 ಅಧಿಕೃತ ರೈಲ್ವೆ ವಿಚಾರಣಾ ಸಂಖ್ಯೆಯಾಗಿದೆ."
      },
      ta: {
        message: "IRCTC: ரயில் 12628 சரியான நேரத்தில் செல்கிறது. உங்கள் பெட்டி S2-34 (கீழ் படுக்கை). தகவலுக்கு 139 ஐ அழைக்கவும்.",
        explanation: "இது முறையான ரயில்வே பயண தகவல் செய்தி.",
        ruleTip: "139 அதிகாரப்பூர்வ ரயில்வே உதவி எண்."
      },
      ml: {
        message: "IRCTC: ട്രെയിൻ 12628 കൃത്യസമയത്ത് ഓടുന്നു. നിങ്ങളുടെ കോച്ച് S2-34 (ലോവർ ബെർത്ത്). റെയിൽവേ വിവരങ്ങൾക്ക് 139 ഡയൽ ചെയ്യുക.",
        explanation: "ഇത് യഥാർത്ഥ റെയിൽവേ യാത്രാ സന്ദേശമാണ്.",
        ruleTip: "139 ഔദ്യോഗിക റെയിൽവേ ഹെൽപ്പ്‌ലൈൻ നമ്പറാണ്."
      }
    }
  },
  {
    id: "quiz-85",
    category: "tax_refund",
    sender: "AD-COWINV",
    message: "CoWIN: Dear Citizen, your Digital Covid-19 Precaution Dose Vaccination Certificate (Dose 3) is generated. Download official digital copy securely at cowin.gov.in using OTP.",
    isReal: true,
    explanation: "Authentic CoWIN health certificate alert pointing directly to the official government portal cowin.gov.in without asking for passwords or payment.",
    ruleTip: "Government vaccine certificates are downloaded securely on cowin.gov.in without paying fees.",
    translations: {
      hi: {
        message: "कोविन (CoWIN): आपका डिजिटल टीकाकरण प्रमाण पत्र तैयार है। आधिकारिक प्रति सुरक्षित रूप से cowin.gov.in से डाउनलोड करें।",
        explanation: "यह कोविन का वास्तविक सरकारी स्वास्थ्य संदेश है जो केवल आधिकारिक पोर्टल cowin.gov.in का उपयोग करता है।",
        ruleTip: "सरकारी स्वास्थ्य प्रमाण पत्र हमेशा cowin.gov.in पर मुफ्त मिलते हैं।"
      },
      te: {
        message: "CoWIN: మీ డిజిటల్ టీకా సర్టిఫికెట్ సిద్ధంగా ఉంది. cowin.gov.in నుండి డౌన్‌లోడ్ చేసుకోండి.",
        explanation: "ఇది అధికారిక ప్రభుత్వ ఆరోగ్య సమాచార సందేశం.",
        ruleTip: "ప్రభుత్వ సర్టిఫికెట్లు cowin.gov.in లో ఉచితంగా లభిస్తాయి."
      },
      kn: {
        message: "CoWIN: ನಿಮ್ಮ ಲಸಿಕೆ ಪ್ರಮಾಣಪತ್ರ ಸಿದ್ಧವಾಗಿದೆ. cowin.gov.in ನಿಂದ ಉಚಿತವಾಗಿ ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ.",
        explanation: "ಇದು ಅಧಿಕೃತ ಸರ್ಕಾರಿ ಆರೋಗ್ಯ ಸೇವಾ ಸಂದೇಶವಾಗಿದೆ.",
        ruleTip: "ಸರ್ಕಾರಿ ಪ್ರಮಾಣಪತ್ರಗಳು cowin.gov.in ನಲ್ಲಿ ಉಚಿತವಾಗಿ ದೊರೆಯುತ್ತವೆ."
      },
      ta: {
        message: "CoWIN: உங்கள் தடுப்பூசி சான்றிதழ் தயாராக உள்ளது. cowin.gov.in இல் பதிவிறக்கவும்.",
        explanation: "இது முறையான அரசு சுகாதார தகவல்.",
        ruleTip: "அரசு சான்றிதழ்களை cowin.gov.in இல் இலவசமாக பெறலாம்."
      },
      ml: {
        message: "കോവിൻ: നിങ്ങളുടെ വാക്സിനേഷൻ സർട്ടിഫിക്കറ്റ് തയ്യാറാണ്. cowin.gov.in ൽ നിന്ന് ഡൗൺലോഡ് ചെയ്യുക.",
        explanation: "ഇത് ഔദ്യോഗിക ആരോഗ്യ സന്ദേശമാണ്.",
        ruleTip: "സർക്കാർ സർട്ടിഫിക്കറ്റുകൾ cowin.gov.in ൽ ലഭ്യമാണ്."
      }
    }
  }
];

allQuestions.push(...finalBatch);

console.log('Final Total Questions in Bank:', allQuestions.length);
const realCount = allQuestions.filter(q => q.isReal).length;
const fakeCount = allQuestions.filter(q => !q.isReal).length;
console.log(`Real: ${realCount} (${((realCount / allQuestions.length) * 100).toFixed(1)}%)`);
console.log(`Fake: ${fakeCount} (${((fakeCount / allQuestions.length) * 100).toFixed(1)}%)`);

// Save to quizQuestions.json
const targetPath = path.join(__dirname, 'quizQuestions.json');
fs.writeFileSync(targetPath, JSON.stringify(allQuestions, null, 2), 'utf-8');
console.log('[SUCCESS] Successfully wrote 85 questions to quizQuestions.json');
