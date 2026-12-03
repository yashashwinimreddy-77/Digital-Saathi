const fs = require('fs');
const path = require('path');

const list = JSON.parse(fs.readFileSync(path.join(__dirname, 'quizQuestions.json'), 'utf8'));

// Update 3 items to be Real
const i1 = list.findIndex(q => q.id === 'quiz-34');
if (i1 !== -1) {
  list[i1] = {
    id: 'quiz-34',
    category: 'electricity_bills',
    sender: 'AD-IGLCNG',
    message: 'Indraprastha Gas Limited: Bill for BP No 90184910 for billing cycle Nov-2026 is Rs 520.00. Due date: 20-Dec-2026. Pay safely at iglonline.net or via authorized BBPS apps.',
    isReal: true,
    explanation: 'Legitimate piped gas utility bill alert showing exact billing period, business partner ID, and authorized BBPS channels without demanding instant transfers.',
    ruleTip: 'Authentic utility bills state a clear due date and direct to official portals or BBPS.',
    translations: {
      hi: {
        message: 'इंद्रप्रस्थ गैस: बीपी नंबर 90184910 का बिल 520 रुपये है। अंतिम तिथि: 20-दिसंबर। iglonline.net या बीबीपीएस से भुगतान करें।',
        explanation: 'यह गैस का वास्तविक बिल है जिसमें सही बिलिंग अवधि और बीबीपीएस का विकल्प दिया गया है।',
        ruleTip: 'असली बिल में अंतिम तिथि और भुगतान के सही तरीके बताए जाते हैं।'
      },
      te: {
        message: 'ఇంద్రప్రస్థ గ్యాస్: నవంబర్ బిల్లు రూ. 520. చెల్లించడానికి ఆఖరు తేదీ డిసెంబర్ 20. iglonline.net లో చెల్లించండి.',
        explanation: 'ఇది నిజమైన గ్యాస్ బిల్లు సమాచారం.',
        ruleTip: 'అధికారిక బిల్లులు స్పష్టమైన గడువు తేదీని ఇస్తాయి.'
      },
      kn: {
        message: 'ಇಂದ್ರಪ್ರಸ್ಥ ಗ್ಯಾಸ್: ನವೆಂಬರ್ ಬಿಲ್ ಮೊತ್ತ ರೂ 520. ಪಾವತಿಸಲು ಕೊನೆಯ ದಿನ 20-ಡಿಸೆಂಬರ್. iglonline.net ನಲ್ಲಿ ಪಾವತಿಸಿ.',
        explanation: 'ಇದು ಅಧಿಕೃತ ಗ್ಯಾಸ್ ಬಿಲ್ ಸಂದೇಶವಾಗಿದೆ.',
        ruleTip: 'ನೈಜ ಬಿಲ್‌ಗಳಲ್ಲಿ ಸ್ಪಷ್ಟ ದಿನಾಂಕವಿರುತ್ತದೆ.'
      },
      ta: {
        message: 'இந்திரபிரஸ்தா கேஸ்: நவம்பர் மாத பில் ரூ. 520. கடைசி தேதி 20-டிசம்பர். iglonline.net இல் செலுத்தவும்.',
        explanation: 'இது முறையான எரிவாயு பில் தகவல்.',
        ruleTip: 'உண்மையான பில்லில் கடைசி தேதி இருக்கும்.'
      },
      ml: {
        message: 'ഇന്ദ്രപ്രസ്ഥ ഗ്യാസ്: നവംബർ ബിൽ 520 രൂപ. അടയ്ക്കാനുള്ള തീയതി 20-ഡിസംബർ. iglonline.net ൽ അടയ്ക്കുക.',
        explanation: 'ഇത് യഥാർത്ഥ ഗ്യാസ് ബിൽ സന്ദേശമാണ്.',
        ruleTip: 'യഥാർത്ഥ ബില്ലുകൾ കൃത്യമായ തീയതി നൽകുന്നു.'
      }
    }
  };
}

const i2 = list.findIndex(q => q.id === 'quiz-42');
if (i2 !== -1) {
  list[i2] = {
    id: 'quiz-42',
    category: 'job_offers',
    sender: 'AD-NCSGOV',
    message: 'National Career Service (Ministry of Labour): Mega Job Fair for Senior Citizens and Retirees on 15-Dec at National College Grounds. Entry is completely FREE. Details on ncs.gov.in.',
    isReal: true,
    explanation: 'Legitimate Government of India National Career Service (NCS) notice for free public job fair directing to the official government portal ncs.gov.in.',
    ruleTip: 'Notice the official ministry portal ncs.gov.in and explicit mention that entry is completely free.',
    translations: {
      hi: {
        message: 'राष्ट्रीय करियर सेवा: वरिष्ठ नागरिकों हेतु 15 दिसंबर को नेशनल कॉलेज मैदान में रोजगार मेला। प्रवेश बिल्कुल मुफ़्त है। विवरण ncs.gov.in पर देखें।',
        explanation: 'यह भारत सरकार के श्रम मंत्रालय का वास्तविक नोटिस है जो मुफ़्त रोजगार मेले की सूचना दे रहा है।',
        ruleTip: 'सरकारी पोर्टल ncs.gov.in को देखें और यह पूरी तरह निःशुल्क है।'
      },
      te: {
        message: 'నేషనల్ కెరీర్ సర్వీస్: రిటైర్డ్ వ్యక్తుల కోసం డిసెంబర్ 15 న ఉచిత ఉద్యోగ మేళా. వివరాలకు ncs.gov.in చూడండి.',
        explanation: 'ఇది భారత ప్రభుత్వ అధికారిక జాబ్ మేళా సమాచారం.',
        ruleTip: 'ప్రభుత్వ పోర్టల్ ncs.gov.in ని గమనించండి.'
      },
      kn: {
        message: 'ರಾಷ್ಟ್ರೀಯ ವೃತ್ತಿ ಸೇವೆ: ನಿವೃತ್ತರಿಗಾಗಿ ಡಿಸೆಂಬರ್ 15 ರಂದು ಉಚಿತ ಉದ್ಯೋಗ ಮೇಳ. ವಿವರ ncs.gov.in ನಲ್ಲಿದೆ.',
        explanation: 'ಇದು ಭಾರತ ಸರ್ಕಾರದ ಅಧಿಕೃತ ಉದ್ಯೋಗ ಮೇಳ ಸಂದೇಶವಾಗಿದೆ.',
        ruleTip: 'ಅಧಿಕೃತ ಸರ್ಕಾರಿ ವೆಬ್‌ಸೈಟ್ ncs.gov.in ಗಮನಿಸಿ.'
      },
      ta: {
        message: 'தேசிய தொழில் சேவை: ஓய்வு பெற்றவர்களுக்கான இலவச வேலைவாய்ப்பு முகாம் டிசம்பர் 15 அன்று நடக்கிறது. விவரங்கள் ncs.gov.in இல் உள்ளன.',
        explanation: 'இது முறையான அரசு வேலைவாய்ப்பு முகாம் தகவல்.',
        ruleTip: 'அரசு தளம் ncs.gov.in என்பதை கவனிக்கவும்.'
      },
      ml: {
        message: 'നാഷണൽ കരിയർ സർവീസ്: മുതിർന്ന പൗരന്മാർക്കായി ഡിസംബർ 15 ന് സൗജന്യ തൊഴിൽ മേള. ncs.gov.in ൽ വിവരങ്ങൾ കാണുക.',
        explanation: 'ഇത് ഔദ്യോഗിക തൊഴിൽ മേള സന്ദേശമാണ്.',
        ruleTip: 'സർക്കാർ സൈറ്റ് ncs.gov.in ശ്രദ്ധിക്കുക.'
      }
    }
  };
}

const i3 = list.findIndex(q => q.id === 'quiz-69');
if (i3 !== -1) {
  list[i3] = {
    id: 'quiz-69',
    category: 'loan_apps',
    sender: 'AD-SIDBIO',
    message: 'SIDBI: PMMY Mudra loan awareness workshop for small business entrepreneurs at MSME DI Hall, Rajajinagar on 12-Dec. Zero registration fees. Official portal: udyamimitra.in.',
    isReal: true,
    explanation: 'Authentic SIDBI awareness workshop notification mentioning zero registration fees and directing to verified government portal udyamimitra.in.',
    ruleTip: 'Genuine government enterprise workshops never charge registration fees.',
    translations: {
      hi: {
        message: 'सिडबी (SIDBI): छोटे व्यापारियों हेतु 12 दिसंबर को एमएसएमई हॉल में मुद्रा लोन जागरूकता कार्यशाला। कोई पंजीकरण शुल्क नहीं। आधिकारिक पोर्टल: udyamimitra.in।',
        explanation: 'यह सिडबी द्वारा आयोजित निःशुल्क कार्यशाला की वास्तविक सूचना है।',
        ruleTip: 'सरकारी जागरूकता शिविर पूरी तरह निःशुल्क होते हैं।'
      },
      te: {
        message: 'SIDBI: చిన్న వ్యాపారుల కోసం డిసెంబర్ 12న ముద్రా లోన్ వర్క్‌షాప్. ప్రవేశం పూర్తిగా ఉచితం. అధికారిక పోర్టల్: udyamimitra.in.',
        explanation: 'ఇది అధికారిక SIDBI అవగాహన సదస్సు సందేశం.',
        ruleTip: 'ప్రభుత్వ సదస్సులు పూర్తిగా ఉచితంగా నిర్వహించబడతాయి.'
      },
      kn: {
        message: 'SIDBI: ಸಣ್ಣ ಉದ್ಯಮಿಗಳಿಗಾಗಿ ಡಿಸೆಂಬರ್ 12 ರಂದು ಮುದ್ರಾ ಸಾಲ ಮಾಹಿತಿ ಕಾರ್ಯಾಗಾರ. ಯಾವುದೇ ಶುಲ್ಕವಿಲ್ಲ. ಅಧಿಕೃತ ಪೋರ್ಟಲ್: udyamimitra.in.',
        explanation: 'ಇದು ಅಧಿಕೃತ ಸಿಡ್ಬಿ ಮಾಹಿತಿ ಕಾರ್ಯಾಗಾರ ಸಂದೇಶವಾಗಿದೆ.',
        ruleTip: 'ಸರ್ಕಾರಿ ಮಾಹಿತಿ ಕಾರ್ಯಾಗಾರಗಳು ಉಚಿತವಾಗಿರುತ್ತವೆ.'
      },
      ta: {
        message: 'SIDBI: சிறு வணிகர்களுக்கான முத்ரா கடன் விழிப்புணர்வு முகாம் டிசம்பர் 12 அன்று நடக்கிறது. கட்டணம் இல்லை. தளம்: udyamimitra.in.',
        explanation: 'இது முறையான SIDBI தகவல் செய்தி.',
        ruleTip: 'அரசு விழிப்புணர்வு முகாம்கள் முற்றிலும் இலவசம்.'
      },
      ml: {
        message: 'SIDBI: മുദ്ര ലോൺ ബോധവൽക്കരണ ശില്പശാല ഡിസംബർ 12 ന്. രജിസ്ട്രേഷൻ തികച്ചും സൗജന്യം. ഔദ്യോഗിക സൈറ്റ്: udyamimitra.in.',
        explanation: 'ഇത് ഔദ്യോഗിക SIDBI സന്ദേശമാണ്.',
        ruleTip: 'സർക്കാർ ശിൽപ്പശാലകൾ സൗജന്യമാണ്.'
      }
    }
  };
}

fs.writeFileSync(path.join(__dirname, 'quizQuestions.json'), JSON.stringify(list, null, 2), 'utf8');

const r = list.filter(q => q.isReal).length;
const f = list.filter(q => !q.isReal).length;
console.log('Final Total Questions in Bank:', list.length);
console.log(`Real: ${r} (${((r / list.length) * 100).toFixed(1)}%)`);
console.log(`Fake: ${f} (${((f / list.length) * 100).toFixed(1)}%)`);
