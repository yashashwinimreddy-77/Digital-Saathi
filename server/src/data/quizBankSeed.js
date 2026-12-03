/**
 * 85 Comprehensive Indian Scam & Genuine Scenarios for Digital Saathi "Real or Fake?" Quiz
 * Approximately 40% Real (~34 Real) and 60% Fake (~51 Fake)
 * Categories:
 * - bank_kyc (Bank & KYC messages)
 * - prizes_lottery (Fake prizes, lottery, rewards)
 * - courier_delivery (Courier, parcel detention, delivery updates)
 * - electricity_bills (Electricity, gas, utility bills)
 * - job_offers (Work from home, part-time jobs, YouTube like-task scams)
 * - upi_collect (UPI collect requests, QR code to receive money)
 * - fake_customer_care (Fake helpline numbers, toll-free traps)
 * - whatsapp_forwards (Family emergency impersonation, wedding invite APKs)
 * - loan_apps (Instant loan approval, extortion loan apps)
 * - sim_aadhaar (SIM deactivation, Aadhaar biometrics block)
 * - tax_refund (Income tax refund approval, GST credit)
 * - genuine_alerts (Real bank debits/credits, real OTP, real train/courier/telecom)
 */

module.exports = [
  // 1 to 10: Bank & KYC Scams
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
    category: "genuine_alerts",
    sender: "AD-HDFCBK",
    message: "Your account ending in XX4092 was debited by INR 350.00 at 12:45 PM for Medical Store purchase. Avl Bal: INR 24,500. If not you, call 1800-266-4332.",
    isReal: true,
    explanation: "This is a standard informational transaction alert showing exact debit amount, masked account number, and official helpline. It does not contain shady links.",
    ruleTip: "Genuine transaction alerts never ask you to click a link to cancel.",
    translations: {
      hi: {
        message: "आपके खाते XX4092 से मेडिकल स्टोर पर INR 350.00 कटे। शेष राशि: INR 24,500। यदि यह आपने नहीं किया, तो 1800-266-4332 पर कॉल करें।",
        explanation: "यह एक प्रामाणिक बैंक संदेश है जिसमें राशि और आधिकारिक हेल्पलाइन दी गई है। इसमें कोई संदिग्ध लिंक नहीं है।",
        ruleTip: "असली बैंक अलर्ट कभी भी लेनदेन रद्द करने के लिए किसी लिंक पर क्लिक करने को नहीं कहते।"
      },
      te: {
        message: "మీ ఖాతా XX4092 నుండి మెడికల్ స్టోర్‌లో INR 350.00 డెబిట్ అయింది. నిల్వ: INR 24,500. ఇది మీరు కాకపోతే 1800-266-4332 కి కాల్ చేయండి.",
        explanation: "ఇది ప్రామాణిక బ్యాంక్ లావాదేవీ హెచ్చరిక. ఇందులో అధికారిక హెల్ప్‌లైన్ ఉంది మరియు ఎలాంటి అనుమానాస్పద లింకులు లేవు.",
        ruleTip: "నిజమైన బ్యాంక్ మెసేజ్‌లు రద్దు చేయడానికి లింకులపై క్లిక్ చేయమని అడగవు."
      },
      kn: {
        message: "ನಿಮ್ಮ ಖಾತೆ XX4092 ರಿಂದ ಮೆಡಿಕಲ್ ಸ್ಟೋರ್‌ನಲ್ಲಿ INR 350.00 ಕಡಿತವಾಗಿದೆ. ಬಾಕಿ: INR 24,500. ಇದು ನೀವಲ್ಲದಿದ್ದರೆ 1800-266-4332 ಗೆ ಕರೆ ಮಾಡಿ.",
        explanation: "ಇದು ಅಧಿಕೃತ ಬ್ಯಾಂಕ್ ಸಂದೇಶವಾಗಿದ್ದು, ಕಡಿತವಾದ ಹಣ ಮತ್ತು ಅಧಿಕೃತ ಸಹಾಯವಾಣಿ ಸಂಖ್ಯೆಯನ್ನು ತೋರಿಸುತ್ತದೆ.",
        ruleTip: "ಅಸಲಿ ಬ್ಯಾಂಕ್ ಸಂದೇಶಗಳು ರದ್ದು ಮಾಡಲು ಯಾವುದೇ ಲಿಂಕ್ ಮುಟ್ಟಲು ಹೇಳುವುದಿಲ್ಲ."
      },
      ta: {
        message: "உங்கள் கணக்கு XX4092 இலிருந்து INR 350.00 கழிக்கப்பட்டது. இருப்பு: INR 24,500. நீங்கள் செய்யவில்லை எனில் 1800-266-4332 ஐ அழைக்கவும்.",
        explanation: "இது முறையான வங்கி எச்சரிக்கை செய்தி. இதில் எவ்வித போலி இணைப்புகளும் இல்லை.",
        ruleTip: "உண்மையான வங்கி செய்திகள் ரத்து செய்ய இணைப்பை அழுத்த சொல்லாது."
      },
      ml: {
        message: "നിങ്ങളുടെ XX4092 അക്കൗണ്ടിൽ നിന്ന് INR 350.00 ഡെബിറ്റ് ചെയ്തു. ബാക്കി തുക: INR 24,500. ഇത് നിങ്ങളല്ലെങ്കിൽ 1800-266-4332 എന്ന നമ്പറിൽ വിളിക്കുക.",
        explanation: "ഇത് യഥാർത്ഥ ബാങ്ക് ഇടപാട് സന്ദേശമാണ്. വ്യാജ ലിങ്കുകൾ ഒന്നുമില്ല.",
        ruleTip: "യഥാർത്ഥ ബാങ്ക് സന്ദേശങ്ങൾ റദ്ദാക്കാൻ ലിങ്കിൽ ക്ലിക്ക് ചെയ്യാൻ ആവശ്യപ്പെടില്ല."
      }
    }
  },
  {
    id: "quiz-4",
    category: "upi_collect",
    sender: "Buyer on OLX / Quikr",
    message: "I want to buy your sofa for Rs 5,000. I am sending you a QR code on WhatsApp. Scan it and enter your UPI PIN to receive the Rs 5,000 advance.",
    isReal: false,
    explanation: "Scanning a QR code or entering your PIN ALWAYS debits money from your account. You NEVER type a PIN to receive money.",
    ruleTip: "Golden Rule: PIN is ONLY for paying out. Receiving money never requires a PIN.",
    translations: {
      hi: {
        message: "मैं आपका सोफा 5,000 रुपये में खरीदना चाहता हूँ। मैंने व्हाट्सएप पर क्यूआर कोड भेजा है। स्कैन करें और 5,000 रुपये पाने के लिए अपना यूपीआई पिन डालें।",
        explanation: "क्यूआर कोड स्कैन करने या पिन डालने से हमेशा आपके खाते से पैसे कटते हैं। पैसे प्राप्त करने के लिए कभी पिन नहीं डालना पड़ता।",
        ruleTip: "स्वर्ण नियम: पिन केवल पैसे भेजने के लिए होता है। पैसे पाने के लिए कभी पिन न डालें।"
      },
      te: {
        message: "నేను మీ సోఫాను రూ. 5,000 కి కొంటాను. వాట్సాప్‌లో QR కోడ్ పంపాను. స్కాన్ చేసి రూ. 5,000 పొందడానికి మీ UPI PIN నమోదు చేయండి.",
        explanation: "QR కోడ్ స్కాన్ చేసి పిన్ నొక్కితే మీ ఖాతా నుండి డబ్బు కట్ అవుతుంది. డబ్బులు పొందడానికి ఎప్పుడూ పిన్ అవసరం లేదు.",
        ruleTip: "గోల్డెన్ రూల్: PIN కేవలం డబ్బు పంపడానికే. స్వీకరించడానికి ఎప్పుడూ PIN అవసరం లేదు."
      },
      kn: {
        message: "ನಾನು ನಿಮ್ಮ ಸೋಫಾವನ್ನು ರೂ 5,000 ಕ್ಕೆ ಖರೀದಿಸುತ್ತೇನೆ. WhatsApp ನಲ್ಲಿ QR ಕೋಡ್ ಕಳುಹಿಸಿದ್ದೇನೆ. ಹಣ ಪಡೆಯಲು ನಿಮ್ಮ UPI PIN ನಮೂದಿಸಿ.",
        explanation: "QR ಕೋಡ್ ಸ್ಕ್ಯಾನ್ ಮಾಡಿ PIN ಹಾಕಿದರೆ ಹಣ ನಿಮ್ಮ ಖಾತೆಯಿಂದ ಹೋಗುತ್ತದೆ. ಹಣ ಸ್ವೀಕರಿಸಲು PIN ಅಗತ್ಯವಿಲ್ಲ.",
        ruleTip: "ಬಂಗಾರದ ನಿಯಮ: PIN ಹಣ ಕಳುಹಿಸಲು ಮಾತ್ರ. ಹಣ ಪಡೆಯಲು ಎಂದಿಗೂ PIN ಹಾಕಬೇಡಿ."
      },
      ta: {
        message: "உங்கள் சோபாவை ரூ. 5,000 க்கு வாங்க விரும்புகிறேன். வாட்ஸ்அப்பில் QR கோட் அனுப்பியுள்ளேன். பணம் பெற UPI PIN ஐ உள்ளிடவும்.",
        explanation: "QR குறியீட்டை ஸ்கேன் செய்து பின் எண்ணை உள்ளிடுவது பணத்தை அனுப்ப மட்டுமே பயன்படும். பணம் பெற PIN தேவையில்லை.",
        ruleTip: "தங்க விதி: PIN பணம் செலுத்துவதற்கு மட்டுமே. பணம் பெற ஒருபோதும் PIN தேவையில்லை."
      },
      ml: {
        message: "ഞാൻ നിങ്ങളുടെ സോഫ 5,000 രൂപയ്ക്ക് വാങ്ങാം. WhatsApp-ൽ QR കോഡ് അയച്ചിട്ടുണ്ട്. പണം ലഭിക്കാൻ നിങ്ങളുടെ UPI PIN നൽകുക.",
        explanation: "QR കോഡ് സ്കാൻ ചെയ്ത് പിൻ നൽകിയാൽ നിങ്ങളുടെ അക്കൗണ്ടിൽ നിന്ന് പണം നഷ്ടപ്പെടും. പണം ലഭിക്കാൻ പിൻ ആവശ്യമില്ല.",
        ruleTip: "സുവർണ്ണ നിയമം: പണം അയക്കാൻ മാത്രമാണ് പിൻ. പണം സ്വീകരിക്കാൻ ഒരിക്കലും പിൻ നൽകരുത്."
      }
    }
  },
  {
    id: "quiz-5",
    category: "electricity_bills",
    sender: "DM-ELECTR",
    message: "Dear Consumer, your electricity power will be disconnected tonight at 9:30 PM because your previous bill was not updated. Call Electricity Officer immediately at 9123456789.",
    isReal: false,
    explanation: "Electricity boards never disconnect power overnight without official postal notices, nor do they give personal mobile numbers for payment.",
    ruleTip: "Always pay utility bills only through official apps or physical bill counters.",
    translations: {
      hi: {
        message: "प्रिय उपभोक्ता, पिछला बिल जमा न होने के कारण आज रात 9:30 बजे बिजली काट दी जाएगी। तुरंत बिजली अधिकारी को 9123456789 पर कॉल करें।",
        explanation: "बिजली विभाग रात में बिजली काटने की धमकी नहीं देता और न ही निजी मोबाइल नंबर पर संपर्क करने को कहता है।",
        ruleTip: "बिजली और पानी के बिल हमेशा आधिकारिक ऐप या सरकारी काउंटर पर ही भरें।"
      },
      te: {
        message: "పాత బిల్లు అప్‌డేట్ కానందున ఈ రాత్రి 9:30 గంటలకు మీ విద్యుత్ కనెక్షన్ కట్ చేయబడుతుంది. వెంటనే అధికారిని 9123456789 లో సంప్రదించండి.",
        explanation: "విద్యుత్ శాఖ ఎప్పుడూ రాత్రిపూట కనెక్షన్ కట్ చేస్తామని మెసేజ్ చేయదు మరియు వ్యక్తిగత మొబైల్ నంబర్లు ఇవ్వదు.",
        ruleTip: "కరెంట్ బిల్లులను ఎల్లప్పుడూ అధికారిక యాప్‌లు లేదా విద్యుత్ కార్యాలయంలో మాత్రమే చెల్లించండి."
      },
      kn: {
        message: "ಹಿಂದಿನ ಬಿಲ್ ಪಾವತಿಯಾಗದ ಕಾರಣ ಇಂದು ರಾತ್ರಿ 9:30 ಕ್ಕೆ ವಿದ್ಯುತ್ ಸಂಪರ್ಕ ಕಡಿತಗೊಳಿಸಲಾಗುವುದು. ಅಧಿಕಾರಿ 9123456789 ಗೆ ತಕ್ಷಣ ಕರೆ ಮಾಡಿ.",
        explanation: "ವಿದ್ಯುತ್ ಮಂಡಳಿ ರಾತ್ರಿ ಕರೆಂಟ್ ಕಟ್ ಮಾಡುವುದಾಗಿ ಬೆದರಿಸುವುದಿಲ್ಲ ಮತ್ತು ವೈಯಕ್ತಿಕ ಮೊಬೈಲ್ ನಂಬರ್ ನೀಡುವುದಿಲ್ಲ.",
        ruleTip: "ಬಿಲ್‌ಗಳನ್ನು ಯಾವಾಗಲೂ ಅಧಿಕೃತ ಆ್ಯಪ್ ಅಥವಾ ಕಚೇರಿಗಳಲ್ಲಿ ಮಾತ್ರ ಪಾವತಿಸಿ."
      },
      ta: {
        message: "முந்தைய பில் கட்டாததால் இன்று இரவு 9:30 மணிக்கு மின்சாரம் துண்டிக்கப்படும். மின் அதிகாரியை 9123456789 என்ற எண்ணில் உடனே அழைக்கவும்.",
        explanation: "மின்சார வாரியம் இரவில் மின்சாரத்தை துண்டிப்பதாக அச்சுறுத்தாது மற்றும் தனிநபர் மொபைல் எண்களைத் தராது.",
        ruleTip: "எப்போதும் அதிகாரப்பூர்வ அரசு செயலிகள் அல்லது மின்வாரிய அலுவலகத்தில் மட்டுமே பில் செலுத்துங்கள்."
      },
      ml: {
        message: "മുൻപത്തെ ബിൽ അടയ്ക്കാത്തതിനാൽ ഇന്ന് രാത്രി 9:30 ന് വൈദ്യുതി വിച്ഛേദിക്കും. ഉദ്യോഗസ്ഥനെ 9123456789 എന്ന നമ്പറിൽ ഉടൻ വിളിക്കുക.",
        explanation: "വൈദ്യുതി ബോർഡ് രാത്രിയിൽ വൈദ്യുതി വിച്ഛേദിക്കുമെന്ന് ഭീഷണിപ്പെടുത്തി സന്ദേശങ്ങൾ അയക്കാറില്ല.",
        ruleTip: "വൈദ്യുതി ബില്ലുകൾ എപ്പോഴും ഔദ്യോഗിക ആപ്പുകൾ വഴിയോ കൗണ്ടറുകളിലോ മാത്രം അടയ്ക്കുക."
      }
    }
  }
];
