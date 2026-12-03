const fs = require('fs');
const path = require('path');

const b1 = require('./quizBankBuilder').bank; // 1 to 12
const b2 = require('./quizBankPart2');        // 13 to 20
const b3 = require('./quizBankPart3');        // 21 to 28

const allQuestions = [...b1, ...b2, ...b3];

const extraScenarios = [
  // ==========================================
  // 4. ELECTRICITY & GAS BILLS (7: 5 Fake, 2 Real)
  // ==========================================
  {
    id: "quiz-29",
    category: "electricity_bills",
    sender: "DM-BESCOM",
    message: "Dear Consumer, your electricity power will be disconnected tonight at 9:30 PM because your previous bill was not updated. Call Electricity Officer immediately at 9123456789.",
    isReal: false,
    explanation: "Electricity boards never disconnect power overnight without official postal notices, nor do they give personal mobile numbers for payment.",
    ruleTip: "Always pay utility bills only through official apps or physical bill counters.",
    translations: {
      hi: {
        message: "प्रिय उपभोक्ता, पिछला बिल जमा न होने के कारण आज रात 9:30 बजे बिजली काट दी जाएगी। तुरंत बिजली अधिकारी 9123456789 पर कॉल करें।",
        explanation: "बिजली विभाग रात में बिजली काटने की धमकी नहीं देता और न ही निजी मोबाइल नंबर देता है।",
        ruleTip: "बिजली बिल हमेशा आधिकारिक ऐप या सरकारी काउंटर पर ही भरें।"
      },
      te: {
        message: "పాత బిల్లు అప్‌డేట్ కానందున ఈ రాత్రి 9:30 గంటలకు మీ విద్యుత్ కనెక్షన్ కట్ చేయబడుతుంది. వెంటనే అధికారిని 9123456789 లో సంప్రదించండి.",
        explanation: "విద్యుత్ శాఖ ఎప్పుడూ రాత్రిపూట కనెక్షన్ కట్ చేస్తామని మెసేజ్ చేయదు.",
        ruleTip: "కరెంట్ బిల్లులను ఎల్లప్పుడూ అధికారిక యాప్‌లలో మాత్రమే చెల్లించండి."
      },
      kn: {
        message: "ಹಿಂದಿನ ಬಿಲ್ ಪಾವತಿಯಾಗದ ಕಾರಣ ಇಂದು ರಾತ್ರಿ 9:30 ಕ್ಕೆ ವಿದ್ಯುತ್ ಕಡಿತಗೊಳಿಸಲಾಗುವುದು. ಅಧಿಕಾರಿ 9123456789 ಗೆ ತಕ್ಷಣ ಕರೆ ಮಾಡಿ.",
        explanation: "ವಿದ್ಯುತ್ ಮಂಡಳಿ ರಾತ್ರಿ ಕರೆಂಟ್ ಕಟ್ ಮಾಡುವುದಾಗಿ ಬೆದರಿಸುವುದಿಲ್ಲ.",
        ruleTip: "ಬಿಲ್‌ಗಳನ್ನು ಯಾವಾಗಲೂ ಅಧಿಕೃತ ಆ್ಯಪ್ ಅಥವಾ ಕಚೇರಿಗಳಲ್ಲಿ ಮಾತ್ರ ಪಾವತಿಸಿ."
      },
      ta: {
        message: "முந்தைய பில் கட்டாததால் இன்று இரவு 9:30 மணிக்கு மின்சாரம் துண்டிக்கப்படும். மின் அதிகாரியை 9123456789 என்ற எண்ணில் உடனே அழைக்கவும்.",
        explanation: "மின்சார வாரியம் இரவில் மின்சாரத்தை துண்டிப்பதாக அச்சுறுத்தாது.",
        ruleTip: "எப்போதும் அதிகாரப்பூர்வ அரசு செயலிகளில் மட்டுமே பில் செலுத்துங்கள்."
      },
      ml: {
        message: "മുൻപത്തെ ബിൽ അടയ്ക്കാത്തതിനാൽ ഇന്ന് രാത്രി 9:30 ന് വൈദ്യുതി വിച്ഛേദിക്കും. ഉദ്യോഗസ്ഥനെ 9123456789 എന്ന നമ്പറിൽ ഉടൻ വിളിക്കുക.",
        explanation: "വൈദ്യുതി ബോർഡ് രാത്രിയിൽ വൈദ്യുതി വിച്ഛേദിക്കുമെന്ന് ഭീഷണിപ്പെടുത്തില്ല.",
        ruleTip: "വൈദ്യുതി ബില്ലുകൾ എപ്പോഴും ഔദ്യോഗിക ആപ്പുകൾ വഴി മാത്രം അടയ്ക്കുക."
      }
    }
  },
  {
    id: "quiz-30",
    category: "electricity_bills",
    sender: "SMS from 99887-XXXXX",
    message: "Indane Gas: Your LPG cylinder subsidy will be terminated due to non-KYC. Download and install IndaneKYC.apk from http://indane-lpg-update.live to link Aadhaar.",
    isReal: false,
    explanation: "Downloading .apk files from SMS links installs dangerous Trojan malware on Android phones that intercepts your SMS OTPs.",
    ruleTip: "NEVER download or install .apk files received via SMS or WhatsApp.",
    translations: {
      hi: {
        message: "इंडेन गैस: ई-केवाईसी न होने पर आपकी गैस सब्सिडी बंद हो जाएगी। आधार लिंक करने के लिए http://indane-lpg-update.live से IndaneKYC.apk डाउनलोड करें।",
        explanation: "एसएमएस से .apk फाइल डाउनलोड करने से फोन में खतरनाक वायरस आ जाता है जो आपके बैंक ओटीपी चुराता है।",
        ruleTip: "एसएमएस या व्हाट्सएप पर आई .apk फाइल को कभी भी इंस्टॉल न करें।"
      },
      te: {
        message: "ఇండేన్ గ్యాస్: KYC లేనందున గ్యాస్ సబ్సిడీ నిలిపివేయబడుతుంది. ఆధార్ లింక్ చేయడానికి IndaneKYC.apk ని ఇన్‌స్టాల్ చేయండి.",
        explanation: ".apk ఫైల్స్ డౌన్‌లోడ్ చేస్తే మీ ఫోన్‌లో వైరస్ వచ్చి బ్యాంక్ OTP లు దొంగిలించబడతాయి.",
        ruleTip: "SMS లేదా వాట్సాప్‌లో వచ్చే .apk ఫైళ్లను ఎప్పుడూ ఇన్‌స్టాల్ చేయవద్దు."
      },
      kn: {
        message: "ಇಂಡೇನ್ ಗ್ಯಾಸ್: ಸಬ್ಸಿಡಿ ರದ್ದಾಗುವುದನ್ನು ತಪ್ಪಿಸಲು IndaneKYC.apk ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ ಆಧಾರ್ ಲಿಂಕ್ ಮಾಡಿ.",
        explanation: ".apk ಫೈಲ್‌ಗಳನ್ನು ಡೌನ್‌ಲೋಡ್ ಮಾಡಿದರೆ ಫೋನ್‌ಗೆ ವೈರಸ್ ಬರುತ್ತದೆ ಮತ್ತು OTP ಕದಿಯಲ್ಪಡುತ್ತದೆ.",
        ruleTip: "SMS ಅಥವಾ WhatsApp ನಲ್ಲಿ ಬರುವ .apk ಫೈಲ್‌ಗಳನ್ನು ಎಂದಿಗೂ ಇನ್‌ಸ್ಟಾಲ್ ಮಾಡಬೇಡಿ."
      },
      ta: {
        message: "இண்டேன் கேஸ்: மானியம் ரத்தாகாமல் இருக்க IndaneKYC.apk செயலியை பதிவிறக்கம் செய்து ஆதார் இணைக்கவும்.",
        explanation: ".apk கோப்புகள் உங்கள் வங்கி OTP ஐ திருடும் வைரஸ்களைக் கொண்டுள்ளன.",
        ruleTip: "SMS மூலம் வரும் .apk செயலிகளை ஒருபோதும் நிறுவ வேண்டாம்."
      },
      ml: {
        message: "ഇൻഡെയ്ൻ ഗ്യാസ്: സബ്‌സിഡി മുടങ്ങാതിരിക്കാൻ IndaneKYC.apk ഇൻസ്റ്റാൾ ചെയ്ത് ആധാർ ലിങ്ക് ചെയ്യുക.",
        explanation: ".apk ഫയലുകൾ ഫോണിൽ വൈറസ് കയറ്റി ബാങ്ക് ഒടിപി ചോർത്താൻ ഇടയാക്കും.",
        ruleTip: "എസ്എംഎസ് വഴി വരുന്ന .apk ഫയലുകൾ ഒരിക്കലും ഇൻസ്റ്റാൾ ചെയ്യരുത്."
      }
    }
  },
  {
    id: "quiz-31",
    category: "electricity_bills",
    sender: "AD-BESCOM",
    message: "BESCOM: Bill generated for Account ID 84920194 for Nov-2026. Bill Amt: Rs 640.00. Due Date: 18-Dec-2026. Pay online at bescom.karnataka.gov.in or BangaloreOne counters.",
    isReal: true,
    explanation: "This is a legitimate utility bill generation notification specifying account ID, due date, and directing to the official government portal karnataka.gov.in.",
    ruleTip: "Look for official government domains ending with .gov.in for state utilities.",
    translations: {
      hi: {
        message: "बेसकॉम: खाता 84920194 हेतु नवंबर-2026 का बिल जारी हुआ। राशि: 640 रुपये। अंतिम तिथि: 18-दिसंबर। bescom.karnataka.gov.in पर भुगतान करें।",
        explanation: "यह बिजली विभाग का प्रामाणिक बिल संदेश है जो आधिकारिक सरकारी पोर्टल karnataka.gov.in पर जाने को कह रहा है।",
        ruleTip: "सरकारी बिजली बोर्ड हमेशा .gov.in पते का उपयोग करते हैं।"
      },
      te: {
        message: "BESCOM: ఖాతా 84920194 కి రూ. 640 బిల్లు వచ్చింది. చెల్లించడానికి ఆఖరు తేదీ 18-డిసెంబర్. bescom.karnataka.gov.in లో చెల్లించండి.",
        explanation: "ఇది అధికారిక ప్రభుత్వ పోర్టల్ karnataka.gov.in తో కూడిన నిజమైన బిల్లు హెచ్చరిక.",
        ruleTip: "రాష్ట్ర ప్రభుత్వ యుటిలిటీల కోసం .gov.in డొమైన్‌లను గమనించండి."
      },
      kn: {
        message: "ಬೆಸ್ಕಾಂ: ಖಾತೆ 84920194 ಗೆ ನವೆಂಬರ್ ಬಿಲ್ ರೂ 640 ಬಂದಿದೆ. ಪಾವತಿಸಲು ಕೊನೆ ದಿನ 18-ಡಿಸೆಂಬರ್. bescom.karnataka.gov.in ನಲ್ಲಿ ಪಾವತಿಸಿ.",
        explanation: "ಇದು ಅಧಿಕೃತ ಸರ್ಕಾರಿ ವೆಬ್‌ಸೈಟ್ karnataka.gov.in ಒಳಗೊಂಡಿರುವ ನೈಜ ವಿದ್ಯುತ್ ಬಿಲ್ ಸಂದೇಶ.",
        ruleTip: "ಅಧಿಕೃತ ಸರ್ಕಾರಿ ವೆಬ್‌ಸೈಟ್‌ಗಳು .gov.in ನಿಂದ ಕೊನೆಗೊಳ್ಳುತ್ತವೆ."
      },
      ta: {
        message: "BESCOM: கணக்கு 84920194 க்கான மின்கட்டணம் ரூ. 640. கடைசி தேதி 18-டிசம்பர். bescom.karnataka.gov.in இல் செலுத்தவும்.",
        explanation: "இது முறையான மின்வாரிய தகவல் செய்தி.",
        ruleTip: "அரசு இணையதளங்கள் எப்போதும் .gov.in என்ற முகவரியைக் கொண்டிருக்கும்."
      },
      ml: {
        message: "ബെസ്കോം: അക്കൗണ്ട് 84920194 ലെ കറന്റ് ബിൽ 640 രൂപ. അടയ്ക്കാനുള്ള തീയതി 18-ഡിസംബർ. bescom.karnataka.gov.in ൽ അടയ്ക്കുക.",
        explanation: "ഇത് ഔദ്യോഗിക ഗവൺമെന്റ് പോർട്ടൽ ലിങ്കുള്ള യഥാർത്ഥ ബിൽ സന്ദേശമാണ്.",
        ruleTip: ".gov.in ഡൊമെയ്‌നുകൾ ഔദ്യോഗികമാണ്."
      }
    }
  },
  {
    id: "quiz-32",
    category: "electricity_bills",
    sender: "SMS from 93411-XXXXX",
    message: "Electricity bill paid successfully Rs 1,450. However Rs 1,450 was charged twice by server error. To claim refund of duplicate payment tap: http://bijli-bill-refund.site",
    isReal: false,
    explanation: "Duplicate payment refund links are traps to drain your bank account. Real duplicate electricity payments are automatically adjusted as advance credit in your next month's bill.",
    ruleTip: "Duplicate utility payments are always adjusted in the next bill automatically.",
    translations: {
      hi: {
        message: "बिजली बिल भुगतान 1,450 रुपये सफल। तकनीकी खराबी से 1,450 रुपये दो बार कट गए। अतिरिक्त पैसे वापस पाने के लिए टैप करें: http://bijli-bill-refund.site",
        explanation: "दोबारा पैसे कटने पर रिफंड का झांसा देकर बैंक खाली किया जाता है। असलियत में अतिरिक्त पैसे अगले महीने के बिल में अपने आप जुड़ जाते हैं।",
        ruleTip: "बिजली के अतिरिक्त पैसे अगले महीने के बिल में खुद ही कम हो जाते हैं।"
      },
      te: {
        message: "కరెంట్ బిల్లు రెండుసార్లు కట్ అయింది. అదనపు డబ్బును రీఫండ్ పొందడానికి http://bijli-bill-refund.site పై క్లిక్ చేయండి.",
        explanation: "రీఫండ్ పేరుతో వచ్చే లింకులు ఖాతాలోని డబ్బును కాజేయడానికి ఉద్దేశించినవి.",
        ruleTip: "అదనంగా కట్టిన కరెంట్ బిల్లు ఎప్పుడూ వచ్చే నెల బిల్లులో సర్దుబాటు చేయబడుతుంది."
      },
      kn: {
        message: "ವಿದ್ಯುತ್ ಬಿಲ್ ಎರಡು ಬಾರಿ ಕಡಿತವಾಗಿದೆ. ಹೆಚ್ಚುವರಿ ಹಣ ಮರಳಿ ಪಡೆಯಲು http://bijli-bill-refund.site ಒತ್ತಿ.",
        explanation: "ರೀಫಂಡ್ ಲಿಂಕ್‌ಗಳು ಖಾತೆಯ ಹಣ ಕದಿಯುವ ಬಲೆಗಳಾಗಿವೆ.",
        ruleTip: "ಹೆಚ್ಚುವರಿ ಪಾವತಿಸಿದ ಬಿಲ್ ಮುಂದಿನ ತಿಂಗಳ ಬಿಲ್‌ನಲ್ಲಿ ತಾನಾಗಿಯೇ ಹೊಂದಾಣಿಕೆಯಾಗುತ್ತದೆ."
      },
      ta: {
        message: "மின்கட்டணம் தவறுதலாக இரண்டு முறை எடுக்கப்பட்டது. பணத்தை திரும்ப பெற http://bijli-bill-refund.site ஐ அழுத்தவும்.",
        explanation: "ரீஃபண்ட் என்ற பெயரில் வரும் போலி வலைத்தளம்.",
        ruleTip: "கூடுதலாக செலுத்திய தொகை அடுத்த மாத பில்லில் தானாக சரிசெய்யப்படும்."
      },
      ml: {
        message: "വൈദ്യുതി ബിൽ രണ്ടുതവണ അടയ്ക്കപ്പെട്ടു. പണം തിരികെ ലഭിക്കാൻ http://bijli-bill-refund.site സന്ദർശിക്കുക.",
        explanation: "റീഫണ്ട് തട്ടിപ്പാണിത്.",
        ruleTip: "അധികമായി അടച്ച തുക അടുത്ത മാസത്തെ ബില്ലിൽ തനിയെ കുറവു ചെയ്യും."
      }
    }
  },
  {
    id: "quiz-33",
    category: "electricity_bills",
    sender: "AD-MAHADIS",
    message: "MSEDCL: Receipt for Consumer No 0192849102. Payment of INR 890.00 received on 02-Dec via BBPS. Transaction ID: BBPS90184910. Thank you.",
    isReal: true,
    explanation: "Authentic receipt confirmation for a bill paid via Bharat Bill Payment System (BBPS) showing payment amount, consumer number, and transaction reference.",
    ruleTip: "BBPS transaction receipts confirming completed payments are safe informational notices.",
    translations: {
      hi: {
        message: "एमएसईडीसीएल: उपभोक्ता संख्या 0192849102 हेतु बीबीपीएस (BBPS) से 890.00 रुपये का भुगतान प्राप्त हुआ। लेनदेन आईडी: BBPS90184910। धन्यवाद।",
        explanation: "यह बीबीपीएस द्वारा बिल भुगतान की प्रामाणिक रसीद सूचना है।",
        ruleTip: "सफल भुगतान की पुष्टि करने वाले रसीद संदेश सुरक्षित होते हैं।"
      },
      te: {
        message: "MSEDCL: వినియోగదారు నంబర్ 0192849102 కి BBPS ద్వారా రూ. 890 చెల్లింపు అందింది. ధన్యవాదాలు.",
        explanation: "ఇది అధికారిక బిల్లు రసీదు సందేశం.",
        ruleTip: "BBPS లావాదేవీ రసీదులు సురక్షితమైనవి."
      },
      kn: {
        message: "MSEDCL: BBPS ಮೂಲಕ ರೂ 890 ಪಾವತಿಯಾಗಿದೆ. ರಸೀದಿ ಸಂಖ್ಯೆ BBPS90184910. ಧನ್ಯವಾದಗಳು.",
        explanation: "ಇದು ಅಧಿಕೃತ ಬಿಲ್ ಪಾವತಿ ರಸೀದಿ ಸಂದೇಶವಾಗಿದೆ.",
        ruleTip: "ಬಿಲ್ ಪಾವತಿಯ ದೃಢೀಕರಣ ಸಂದೇಶಗಳು ಸುರಕ್ಷಿತವಾಗಿರುತ್ತವೆ."
      },
      ta: {
        message: "MSEDCL: BBPS மூலம் ரூ. 890 பில் தொகை பெறப்பட்டது. நன்றி.",
        explanation: "இது முறையான பில் ரசீது தகவல்.",
        ruleTip: "பணம் செலுத்தியதை உறுதிப்படுத்தும் ரசீதுகள் பாதுகாப்பானவை."
      },
      ml: {
        message: "MSEDCL: BBPS വഴി 890 രൂപ ബിൽ തുക ലഭിച്ചു. നന്ദി.",
        explanation: "ഇത് യഥാർത്ഥ ബിൽ രസീത് സന്ദേശമാണ്.",
        ruleTip: "പേയ്‌മെന്റ് രസീത് സന്ദേശങ്ങൾ സുരക്ഷിതമാണ്."
      }
    }
  },
  {
    id: "quiz-34",
    category: "electricity_bills",
    sender: "SMS from 87654-XXXXX",
    message: "PIPED NATURAL GAS NOTICE: Your Mahanagar Gas PNG meter connection has expired safety certification. Transfer Rs 499 inspection fee to GPay 8765412345 to avoid disconnection tomorrow.",
    isReal: false,
    explanation: "City gas distribution companies do not disconnect domestic gas lines over GPay transfers to mobile numbers.",
    ruleTip: "Never pay utility inspection charges to personal mobile numbers.",
    translations: {
      hi: {
        message: "महानगर गैस: आपके पीएनजी गैस मीटर का सुरक्षा प्रमाण पत्र समाप्त हो गया है। कल गैस कटने से बचाने के लिए 499 रुपये इस जीपे 8765412345 पर भेजें।",
        explanation: "गैस कंपनियां किसी निजी मोबाइल नंबर पर गूगल पे से पैसे नहीं मांगतीं।",
        ruleTip: "गैस या बिजली जांच के नाम पर किसी फोन नंबर पर कभी पैसे न भेजें।"
      },
      te: {
        message: "గ్యాస్ కనెక్షన్ నోటీసు: రేపు గ్యాస్ కట్ కాకుండా ఉండాలంటే రూ. 499 తనిఖీ ఫీజును ఈ GPay 8765412345 కి పంపండి.",
        explanation: "గ్యాస్ కంపెనీలు వ్యక్తిగత మొబైల్ నంబర్లకు డబ్బులు అడగవు.",
        ruleTip: "యుటిలిటీ తనిఖీల కోసం ఎవరికీ Google Pay లో డబ్బులు పంపవద్దు."
      },
      kn: {
        message: "ಗ್ಯಾಸ್ ಮೀಟರ್ ತಪಾಸಣೆ ಶುಲ್ಕ ರೂ 499 ಅನ್ನು GPay 8765412345 ಗೆ ಕಳುಹಿಸಿ, ಇಲ್ಲವಾದರೆ ನಾಳೆ ಗ್ಯಾಸ್ ಸಂಪರ್ಕ ಕಡಿತಗೊಳ್ಳುತ್ತದೆ.",
        explanation: "ಗ್ಯಾಸ್ ಕಂಪನಿಗಳು ವೈಯಕ್ತಿಕ ನಂಬರ್‌ಗೆ ಹಣ ಕಳುಹಿಸಲು ಹೇಳುವುದಿಲ್ಲ.",
        ruleTip: "ಯಾವುದೇ ತಪಾಸಣೆ ಶುಲ್ಕವನ್ನು ವೈಯಕ್ತಿಕ ನಂಬರ್‌ಗೆ ಪಾವತಿಸಬೇಡಿ."
      },
      ta: {
        message: "எரிவாயு இணைப்பு துண்டிக்கப்படாமல் இருக்க ரூ. 499 கட்டணத்தை GPay 8765412345 க்கு உடனே அனுப்பவும்.",
        explanation: "எரிவாயு நிறுவனங்கள் தனிநபர் எண்களுக்கு பணம் கேட்காது.",
        ruleTip: "தனிநபர் எண்களுக்கு பரிசோதனை கட்டணம் செலுத்தாதீர்கள்."
      },
      ml: {
        message: "നാളെ ഗ്യാസ് വിച്ഛേദിക്കാതിരിക്കാൻ 499 രൂപ പരിശോധനാ ഫീസ് GPay 8765412345 ലേക്ക് അയക്കുക.",
        explanation: "ഗ്യാസ് ഏജൻസികൾ വ്യക്തിഗത നമ്പറുകളിലേക്ക് പണം ആവശ്യപ്പെടില്ല.",
        ruleTip: "വ്യക്തിഗത നമ്പറുകളിലേക്ക് പണം അയക്കരുത്."
      }
    }
  },
  {
    id: "quiz-35",
    category: "electricity_bills",
    sender: "WhatsApp Call from unknown profile with State Emblem",
    message: "Officer from State Electricity Board: Sir, your smart meter has faulty software. Open your Google Pay app and scan our QR code so we can recalibrate your meter online.",
    isReal: false,
    explanation: "Smart meters are physical hardware devices. They are NEVER calibrated by scanning QR codes in Google Pay or PhonePe.",
    ruleTip: "Scanning a QR code on PhonePe or GPay only does ONE thing: sends out your money.",
    translations: {
      hi: {
        message: "बिजली बोर्ड अधिकारी: सर, आपके स्मार्ट मीटर का सॉफ्टवेयर खराब है। ऑनलाइन सुधारने के लिए गूगल पे खोलें और हमारा क्यूआर कोड स्कैन करें।",
        explanation: "मीटर बिजली का उपकरण है, वह गूगल पे में क्यूआर कोड स्कैन करने से कभी ठीक नहीं होता। यह पैसे चुराने की चाल है।",
        ruleTip: "गूगल पे या फोनपे पर क्यूआर कोड स्कैन करने से सिर्फ आपके खाते से पैसे कटते हैं।"
      },
      te: {
        message: "కరెంట్ ఆఫీసర్: మీ స్మార్ట్ మీటర్ సాఫ్ట్‌వేర్ పాడైంది. ఆన్‌లైన్‌లో సరిచేయడానికి Google Pay లో QR కోడ్ స్కాన్ చేయండి.",
        explanation: "QR కోడ్ స్కాన్ చేస్తే మీ ఖాతా నుండి డబ్బు పోతుంది తప్ప మీటర్ బాగుపడదు.",
        ruleTip: "QR కోడ్ స్కాన్ చేయడం అంటే ఎల్లప్పుడూ డబ్బు పంపడమే."
      },
      kn: {
        message: "ವಿದ್ಯುತ್ ಅಧಿಕಾರಿ: ನಿಮ್ಮ ಸ್ಮಾರ್ಟ್ ಮೀಟರ್ ಸರಿಪಡಿಸಲು Google Pay ತೆರೆದು ನಮ್ಮ QR ಕೋಡ್ ಸ್ಕ್ಯಾನ್ ಮಾಡಿ.",
        explanation: "ಮೀಟರ್ ಸರಿಪಡಿಸಲು QR ಕೋಡ್ ಸ್ಕ್ಯಾನ್ ಮಾಡುವ ಅವಶ್ಯಕತೆ ಇಲ್ಲ. ಇದು ಹಣ ಕದಿಯುವ ತಂತ್ರ.",
        ruleTip: "QR ಕೋಡ್ ಸ್ಕ್ಯಾನ್ ಮಾಡಿದರೆ ನಿಮ್ಮ ಖಾತೆಯಿಂದ ಹಣ ಹೋಗುತ್ತದೆ."
      },
      ta: {
        message: "மின் அதிகாரி: உங்கள் ஸ்மார்ட் மீட்டரை சரிசெய்ய Google Pay இல் எங்கள் QR குறியீட்டை ஸ்கேன் செய்யவும்.",
        explanation: "QR குறியீட்டை ஸ்கேன் செய்வது உங்கள் பணத்தை பறிக்கும் சூழ்ச்சி.",
        ruleTip: "QR குறியீட்டை ஸ்கேன் செய்வது பணத்தை அனுப்ப மட்டுமே."
      },
      ml: {
        message: "സ്മാർട്ട് മീറ്റർ ശരിയാക്കാൻ Google Pay തുറന്ന് ഞങ്ങളുടെ QR കോഡ് സ്കാൻ ചെയ്യുക.",
        explanation: "QR കോഡ് സ്കാൻ ചെയ്താൽ പണം നഷ്ടപ്പെടും.",
        ruleTip: "QR കോഡ് സ്കാൻ ചെയ്യുന്നത് പണം അയക്കാൻ മാത്രമാണ്."
      }
    }
  }
];

allQuestions.push(...extraScenarios);
console.log('Total questions after batch 4:', allQuestions.length);

module.exports = { allQuestions };
