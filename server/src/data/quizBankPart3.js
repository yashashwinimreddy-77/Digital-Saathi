/**
 * Complete Data for Questions 21 to 40 (Courier, Electricity, Job Offers)
 */

module.exports = [
  // ==========================================
  // 3. COURIER & DELIVERY (8 questions: 4 Fake, 4 Real)
  // ==========================================
  {
    id: "quiz-21",
    category: "courier_delivery",
    sender: "Automated IVR Call (+91 88000-XXXXX)",
    message: "This is FedEx Courier. A parcel in your name containing illegal passports, foreign currency, and narcotics has been intercepted by Customs. Press 9 to connect to Mumbai Cyber Crime branch.",
    isReal: false,
    explanation: "This is the infamous 'Digital Arrest' scam. Law enforcement or courier companies NEVER detain or arrest people via Skype or WhatsApp video calls.",
    ruleTip: "Cut the phone call immediately. Indian police never arrest people through online video calls.",
    translations: {
      hi: {
        message: "यह फेडेक्स (FedEx) कूरियर है। आपके नाम का एक पार्सल जिसमें जाली पासपोर्ट और नशीले पदार्थ हैं, सीमा शुल्क विभाग ने पकड़ा है। साइबर पुलिस से जुड़ने के लिए 9 दबाएं।",
        explanation: "यह कुख्यात 'डिजिटल अरेस्ट' फ्रॉड है। पुलिस या कूरियर कभी भी वीडियो कॉल या फोन पर गिरफ्तारी नहीं करते।",
        ruleTip: "तुरंत फोन काट दें। भारत में वीडियो कॉल पर गिरफ्तारी जैसा कोई कानून नहीं है।"
      },
      te: {
        message: "ఇది FedEx కొరియర్. మీ పేరు మీద చట్టవిరుద్ధమైన పాస్‌పోర్ట్‌లు ఉన్న పార్శిల్‌ను పోలీసులు పట్టుకున్నారు. పోలీసులకు కనెక్ట్ అవ్వడానికి 9 నొక్కండి.",
        explanation: "ఇది 'డిజిటల్ అరెస్ట్' మోసం. పోలీసులు ఎప్పుడూ వీడియో కాల్స్‌లో అరెస్టులు చేయరు.",
        ruleTip: "వెంటనే ఫోన్ కాల్ కట్ చేయండి. ఆన్‌లైన్ అరెస్టులు అనేవి లేవు."
      },
      kn: {
        message: "ಇದು FedEx ಕೊರಿಯರ್. ನಿಮ್ಮ ಹೆಸರಿನಲ್ಲಿ ಮಾದಕ ವಸ್ತುಗಳಿರುವ ಪಾರ್ಸಲ್ ಪತ್ತೆಯಾಗಿದೆ. ಸೈಬರ್ ಪೊಲೀಸರಿಗೆ ಸಂಪರ್ಕಿಸಲು 9 ಒತ್ತಿ.",
        explanation: "ಇದು 'ಡಿಜಿಟಲ್ ಅರೆಸ್ಟ್' ವಂಚನೆ. ಪೊಲೀಸರು ಎಂದಿಗೂ ವೀಡಿಯೊ ಕಾಲ್‌ನಲ್ಲಿ ಬಂಧಿಸುವುದಿಲ್ಲ.",
        ruleTip: "ತಕ್ಷಣ ಕರೆ ಕಟ್ ಮಾಡಿ. ವೀಡಿಯೊ ಕಾಲ್ ಮೂಲಕ ಯಾರೂ ಬಂಧಿಸಲು ಸಾಧ್ಯವಿಲ್ಲ."
      },
      ta: {
        message: "இது FedEx கூரியர். உங்கள் பெயரில் போதைப்பொருள் உள்ள பார்சல் பிடிபட்டுள்ளது. காவல்துறையிடம் பேச 9 ஐ அழுத்தவும்.",
        explanation: "இது 'டிஜிட்டல் அரெஸ்ட்' மோசடி. காவல்துறை ஒருபோதும் வீடியோ காலில் கைது செய்யாது.",
        ruleTip: "உடனே அழைப்பை துண்டிக்கவும். ஆன்லைன் கைது என்பது இந்தியாவில் கிடையாது."
      },
      ml: {
        message: "ഇത് ഫെഡെക്സ് കൊറിയർ. നിങ്ങളുടെ പേരിലുള്ള പാഴ്സലിൽ മയക്കുമരുന്ന് കണ്ടെത്തി. പോലീസിനെ ബന്ധപ്പെടാൻ 9 അമർത്തുക.",
        explanation: "ഇത് 'ഡിജിറ്റൽ അറസ്റ്റ്' തട്ടിപ്പാണ്. പോലീസ് വീഡിയോ കോളിൽ ആരെയും അറസ്റ്റ് ചെയ്യില്ല.",
        ruleTip: "ഉടൻ കോൾ കട്ട് ചെയ്യുക. ഓൺലൈൻ അറസ്റ്റ് നിയമവിരുദ്ധമാണ്."
      }
    }
  },
  {
    id: "quiz-22",
    category: "courier_delivery",
    sender: "SMS from AX-INDPOST",
    message: "India Post: Your package IND90429184 cannot be delivered due to incomplete house address. Update your address & pay Rs 25 re-delivery fee at: http://indiapost-redelivery.top",
    isReal: false,
    explanation: "India Post never uses .top domains and never charges Rs 25 re-delivery fees via SMS links. This steals your card details.",
    ruleTip: "Official India Post tracking is strictly on indiapost.gov.in.",
    translations: {
      hi: {
        message: "इंडिया पोस्ट: अधूरा पता होने के कारण आपका पार्सल नहीं पहुंच सका। पता सुधारने और 25 रुपये दोबारा डिलीवरी शुल्क देने के लिए http://indiapost-redelivery.top पर जाएं।",
        explanation: "इंडिया पोस्ट कभी भी .top वेबसाइट का इस्तेमाल नहीं करता और न ही एसएमएस से 25 रुपये मांगता है।",
        ruleTip: "डाक विभाग की आधिकारिक वेबसाइट केवल indiapost.gov.in है।"
      },
      te: {
        message: "ఇండియా పోస్ట్: చిరునామా సరిగ్గా లేనందున పార్శిల్ డెలివరీ కాలేదు. చిరునామా అప్‌డేట్ చేసి రూ. 25 చెల్లించండి: http://indiapost-redelivery.top",
        explanation: "ఇండియా పోస్ట్ .top సైట్లను వాడదు మరియు SMS లో రూ. 25 అడగదు.",
        ruleTip: "ఇండియా పోస్ట్ అధికారిక సైట్ indiapost.gov.in మాత్రమే."
      },
      kn: {
        message: "ಇಂಡಿಯಾ ಪೋಸ್ಟ್: ವಿಳಾಸ ಅಪೂರ್ಣವಾಗಿರುವ ಕಾರಣ ಪಾರ್ಸಲ್ ಬಂದಿಲ್ಲ. ವಿಳಾಸ ಬದಲಿಸಲು ಮತ್ತು ರೂ 25 ಶುಲ್ಕ ನೀಡಲು http://indiapost-redelivery.top ಕ್ಲಿಕ್ ಮಾಡಿ.",
        explanation: "ಅಂಚೆ ಇಲಾಖೆ ಎಂದಿಗೂ .top ಡೊಮೇನ್ ಬಳಸುವುದಿಲ್ಲ ಮತ್ತು SMS ಲಿಂಕ್‌ನಲ್ಲಿ 25 ರೂ ಕೇಳುವುದಿಲ್ಲ.",
        ruleTip: "ಅಧಿಕೃತ ಅಂಚೆ ಇಲಾಖೆ ವೆಬ್‌ಸೈಟ್ indiapost.gov.in ಮಾತ್ರ."
      },
      ta: {
        message: "இந்தியா போஸ்ட்: முகவரி தவறு என்பதால் பார்சல் திரும்பியது. முகவரியை மாற்றி ரூ. 25 செலுத்த கிளிக் செய்க: http://indiapost-redelivery.top",
        explanation: "தபால் துறை ஒருபோதும் .top தளங்களை பயன்படுத்துவதில்லை.",
        ruleTip: "அதிகாரப்பூர்வ தபால் தளம் indiapost.gov.in மட்டுமே."
      },
      ml: {
        message: "ഇന്ത്യ പോസ്റ്റ്: വിലാസം അപൂർണ്ണമായതിനാൽ പാഴ്സൽ ഡെലിവറി ചെയ്യാനായില്ല. വിലാസം മാറ്റാൻ 25 രൂപ അടയ്ക്കുക: http://indiapost-redelivery.top",
        explanation: "ഇന്ത്യ പോസ്റ്റ് ഒരിക്കലും .top സൈറ്റുകൾ ഉപയോഗിക്കാറില്ല.",
        ruleTip: "ഔദ്യോഗിക സൈറ്റ് indiapost.gov.in മാത്രം."
      }
    }
  },
  {
    id: "quiz-23",
    category: "courier_delivery",
    sender: "AD-BLUDART",
    message: "Blue Dart AWB 4920194821: Your shipment from Apollo Pharmacy has been dispatched. Expected delivery by 05-Dec. Track status on bluedart.com.",
    isReal: true,
    explanation: "Legitimate courier update with valid tracking AWB number directing to the verified official bluedart.com website without asking for payment.",
    ruleTip: "Genuine delivery alerts provide an AWB number and direct you to the official courier domain.",
    translations: {
      hi: {
        message: "ब्लू डार्ट AWB 4920194821: अपोलो फार्मेसी से आपका पार्सल भेज दिया गया है। 05-दिसंबर तक पहुंचने की उम्मीद है। bluedart.com पर ट्रैक करें।",
        explanation: "यह एक वास्तविक कूरियर सूचना है जिसमें सही ट्रैकिंग नंबर है और आधिकारिक वेबसाइट bluedart.com दी गई है।",
        ruleTip: "असली कूरियर संदेश ट्रैकिंग नंबर देते हैं और पैसे नहीं मांगते।"
      },
      te: {
        message: "బ్లూ డార్ట్ AWB 4920194821: అపోలో ఫార్మసీ నుండి మీ ఆర్డర్ బయలుదేరింది. డిసెంబర్ 5 నాటికి డెలివరీ అవుతుంది. bluedart.com లో ట్రాక్ చేయండి.",
        explanation: "ఇది అధికారిక కొరియర్ మెసేజ్. ఇందులో ఎలాంటి మోసం లేదు.",
        ruleTip: "నిజమైన కొరియర్ మెసేజ్‌లు అధికారిక వెబ్‌సైట్‌ను మాత్రమే సూచిస్తాయి."
      },
      kn: {
        message: "ಬ್ಲೂ ಡಾರ್ಟ್ AWB 4920194821: ಅಪೊಲೊ ಫಾರ್ಮಸಿಯಿಂದ ನಿಮ್ಮ ಪಾರ್ಸಲ್ ರವಾನೆಯಾಗಿದೆ. bluedart.com ನಲ್ಲಿ ಟ್ರ್ಯಾಕ್ ಮಾಡಿ.",
        explanation: "ಇದು ಅಧಿಕೃತ ಕೊರಿಯರ್ ಸಂದೇಶವಾಗಿದ್ದು, ಹಣವನ್ನು ಕೇಳುತ್ತಿಲ್ಲ.",
        ruleTip: "ನೈಜ ಕೊರಿಯರ್ ಸಂದೇಶಗಳಲ್ಲಿ ಅಧಿಕೃತ ಟ್ರ್ಯಾಕಿಂಗ್ ಸಂಖ್ಯೆ ಇರುತ್ತದೆ."
      },
      ta: {
        message: "ப்ளூ டார்ட் AWB 4920194821: உங்கள் பார்சல் அனுப்பப்பட்டுள்ளது. bluedart.com இல் கண்காணிக்கவும்.",
        explanation: "இது முறையான கூரியர் தகவல். இதில் பணம் கேட்கப்படவில்லை.",
        ruleTip: "முறையான கூரியர் தகவல்கள் AWB எண்ணை மட்டுமே தரும்."
      },
      ml: {
        message: "ബ്ലൂ ഡാർട്ട് AWB 4920194821: നിങ്ങളുടെ പാർസൽ അയച്ചിട്ടുണ്ട്. bluedart.com ൽ ട്രാക്ക് ചെയ്യുക.",
        explanation: "ഇത് യഥാർത്ഥ കൊറിയർ സന്ദേശമാണ്.",
        ruleTip: "യഥാർത്ഥ സന്ദേശങ്ങൾ ഔദ്യോഗിക വെബ്‌സൈറ്റ് മാത്രം നൽകുന്നു."
      }
    }
  },
  {
    id: "quiz-24",
    category: "courier_delivery",
    sender: "AX-AMZNIN",
    message: "Amazon: Your package with Blood Pressure Monitor is out for delivery today with associate Ramesh Kumar (OTP: 4182). Share OTP with delivery associate upon receiving package.",
    isReal: true,
    explanation: "This is a genuine delivery OTP meant to be shared only in person with the delivery agent when the box is placed in your hands.",
    ruleTip: "Delivery OTPs are for in-person handovers only. Never give delivery OTP over the phone to anyone.",
    translations: {
      hi: {
        message: "अमेज़न: बीपी मॉनिटर का आपका पार्सल आज डिलीवरी के लिए निकला है (ओटीपी: 4182)। पार्सल हाथ में मिलने पर डिलीवरी एजेंट को यह ओटीपी बताएं।",
        explanation: "यह वास्तविक डिलीवरी ओटीपी है जो सामान हाथ में मिलने पर ही एजेंट को आमने-सामने दिया जाता है।",
        ruleTip: "डिलीवरी ओटीपी केवल पार्सल मिलने पर दें। फोन पर किसी को डिलीवरी ओटीपी न बताएं।"
      },
      te: {
        message: "అమెజాన్: మీ బీపీ మానిటర్ పార్శిల్ ఈరోజు డెలివరీకి వచ్చింది (OTP: 4182). పార్శిల్ చేతికి అందిన తర్వాత మాత్రమే ఈ OTP ని డెలివరీ బాయ్‌కి చెప్పండి.",
        explanation: "ఇది నిజమైన డెలివరీ OTP. పార్శిల్ చేతికి వచ్చిన తర్వాత మాత్రమే దీన్ని ఇవ్వాలి.",
        ruleTip: "డెలివరీ OTP ని ఎప్పుడూ ఫోన్‌లో ఎవరికీ చెప్పవద్దు. చేతికి పార్శిల్ వచ్చినప్పుడే ఇవ్వండి."
      },
      kn: {
        message: "ಅಮೆಜಾನ್: ನಿಮ್ಮ ಬಿಪಿ ಮಾನಿಟರ್ ಪಾರ್ಸಲ್ ಡೆಲಿವರಿಗೆ ಬಂದಿದೆ (OTP: 4182). ಪಾರ್ಸಲ್ ಕೈಗೆ ತಲುಪಿದ ನಂತರ ಡೆಲಿವರಿ ಹುಡುಗನಿಗೆ ಈ OTP ನೀಡಿ.",
        explanation: "ಇದು ನೈಜ ಡೆಲಿವರಿ OTP ಆಗಿದ್ದು, ಸಾಮಗ್ರಿ ಕೈಗೆ ಬಂದ ಮೇಲಷ್ಟೇ ನೀಡಬೇಕು.",
        ruleTip: "ಡೆಲಿವರಿ OTP ಅನ್ನು ಫೋನ್‌ನಲ್ಲಿ ಯಾರಿಗೂ ತಿಳಿಸಬೇಡಿ, ನೇರವಾಗಿ ಮಾತ್ರ ನೀಡಿ."
      },
      ta: {
        message: "அமேசான்: உங்கள் பார்சல் இன்று விநியோகிக்கப்பட உள்ளது (OTP: 4182). பார்சலை பெற்றவுடன் டெலிவரி நபரிடம் இந்த OTP ஐ கூறவும்.",
        explanation: "இது முறையான டெலிவரி OTP. பார்சல் கையில் கிடைத்த பின்பே தர வேண்டும்.",
        ruleTip: "டெலிவரி OTP ஐ போனில் யாருக்கும் சொல்லாதீர்கள்."
      },
      ml: {
        message: "ആമസോൺ: നിങ്ങളുടെ പാഴ്സൽ ഇന്ന് ഡെലിവറി ചെയ്യും (OTP: 4182). പാഴ്സൽ ലഭിച്ച ശേഷം ഡെലിവറി ബോയിക്ക് ഈ OTP നൽകുക.",
        explanation: "ഇത് യഥാർത്ഥ ഡെലിവറി OTP ആണ്. സാധനം കയ്യിൽ കിട്ടിയ ശേഷം മാത്രം നൽകുക.",
        ruleTip: "ഡെലിവറി OTP ഫോണിലൂടെ ആർക്കും നൽകരുത്."
      }
    }
  },
  {
    id: "quiz-25",
    category: "courier_delivery",
    sender: "SMS from +91 97000-XXXXX",
    message: "DHL Express: Delivery driver was unable to reach your doorbell. Pay Rs 10 rescheduling charge or package will be destroyed in 24 hours: http://dhl-urgent-redeliver.info",
    isReal: false,
    explanation: "Courier services never threaten to destroy packages within 24 hours or ask for Rs 10 via suspicious .info links. This steals credit card CVVs.",
    ruleTip: "Reputable couriers attempt delivery 3 times without charging rescheduling fees via random links.",
    translations: {
      hi: {
        message: "डीएचएल एक्सप्रेस: डिलीवरी एजेंट आपके घर की घंटी नहीं बजा सका। 10 रुपये रीशेड्यूल चार्ज भरें अन्यथा 24 घंटे में पार्सल नष्ट कर दिया जाएगा: http://dhl-urgent-redeliver.info",
        explanation: "कूरियर कंपनियां कभी 24 घंटे में सामान नष्ट करने की धमकी नहीं देतीं और न ही .info लिंक पर 10 रुपये मांगती हैं।",
        ruleTip: "कूरियर 3 बार मुफ्त डिलीवरी का प्रयास करते हैं। ऐसे लिंक से बचें।"
      },
      te: {
        message: "DHL ఎక్స్‌ప్రెస్: డెలివరీ బాయ్ మీ ఇంటిని చేరుకోలేకపోయాడు. రూ. 10 ఫీజు చెల్లించండి లేదంటే 24 గంటల్లో పార్శిల్ నాశనం చేయబడుతుంది: http://dhl-urgent-redeliver.info",
        explanation: "కొరియర్ సంస్థలు పార్శిల్‌ను నాశనం చేస్తామని బెదిరించవు.",
        ruleTip: "అనుమానాస్పద .info లింకులను ఎప్పుడూ నమ్మవద్దు."
      },
      kn: {
        message: "DHL ಎಕ್ಸ್‌ಪ್ರೆಸ್: ಡೋರ್‌ಬೆಲ್ ತಲುಪಲು ಸಾಧ್ಯವಾಗಿಲ್ಲ. ರೂ 10 ಮರು-ವೇಳಾಪಟ್ಟಿ ಶುಲ್ಕ ಪಾವತಿಸಿ, ಇಲ್ಲವಾದರೆ 24 ಗಂಟೆಯಲ್ಲಿ ಪಾರ್ಸಲ್ ನಾಶಪಡಿಸಲಾಗುವುದು: http://dhl-urgent-redeliver.info",
        explanation: "ಕೊರಿಯರ್ ಸಂಸ್ಥೆಗಳು ಪಾರ್ಸಲ್ ನಾಶಪಡಿಸುವುದಾಗಿ ಬೆದರಿಸುವುದಿಲ್ಲ.",
        ruleTip: "ಇಂತಹ ಬೆದರಿಕೆ ಲಿಂಕ್‌ಗಳನ್ನು ಕ್ಲಿಕ್ ಮಾಡಬೇಡಿ."
      },
      ta: {
        message: "DHL எக்ஸ்பிரஸ்: உங்கள் வீட்டை அடைய முடியவில்லை. ரூ. 10 கட்டணம் செலுத்தாவிட்டால் 24 மணி நேரத்தில் பார்சல் அழிக்கப்படும்: http://dhl-urgent-redeliver.info",
        explanation: "கூரியர் நிறுவனங்கள் பார்சலை அழிப்பதாக மிரட்டாது.",
        ruleTip: "இத்தகைய போலி .info இணைப்புகளை தொடாதீர்கள்."
      },
      ml: {
        message: "ഡിഎച്ച്എൽ എക്സ്പ്രസ്സ്: പാഴ്സൽ എത്തിക്കാൻ കഴിഞ്ഞില്ല. 10 രൂപ അടയ്ക്കാതിരുന്നാൽ 24 മണിക്കൂറിനുള്ളിൽ പാഴ്സൽ നശിപ്പിക്കും: http://dhl-urgent-redeliver.info",
        explanation: "പാഴ്സൽ നശിപ്പിക്കുമെന്ന് കൊറിയർ കമ്പനികൾ ഭീഷണിപ്പെടുത്തില്ല.",
        ruleTip: "വ്യാജ ലിങ്കുകളിൽ പണം അടയ്ക്കരുത്."
      }
    }
  },
  {
    id: "quiz-26",
    category: "courier_delivery",
    sender: "AD-DELHIV",
    message: "Delhivery: Shipment 7891238491 for your order from BigBasket has arrived at local hub Bangalore-South. Expected delivery today by 6 PM.",
    isReal: true,
    explanation: "Genuine status alert from verified Delhivery sender providing merchant name (BigBasket) and tracking ID without phishing links.",
    ruleTip: "Notice the trusted sender header AD-DELHIV matching the courier company name.",
    translations: {
      hi: {
        message: "डेल्हीवरी: बिगबास्केट से आपके ऑर्डर का पार्सल 7891238491 स्थानीय केंद्र पर पहुंच गया है। आज शाम 6 बजे तक डिलीवरी की उम्मीद है।",
        explanation: "यह डेल्हीवरी का वास्तविक संदेश है जिसमें दुकानदार का नाम और सही ट्रैकिंग आईडी है।",
        ruleTip: "असली संदेशों में भेजने वाले का नाम (हेडर) और मर्चेंट का नाम सही होता है।"
      },
      te: {
        message: "Delhivery: బిగ్‌బాస్కెట్ నుండి మీ ఆర్డర్ పార్శిల్ 7891238491 స్థానిక కేంద్రానికి చేరుకుంది. ఈరోజు సాయంత్రం 6 గంటలకు డెలివరీ అవుతుంది.",
        explanation: "ఇది నిజమైన డెలివరీ సమాచారం.",
        ruleTip: "అధికారిక హెడర్ AD-DELHIV ని గమనించండి."
      },
      kn: {
        message: "Delhivery: ಬಿಗ್‌ಬಾಸ್ಕೆಟ್‌ನಿಂದ ನಿಮ್ಮ ಆರ್ಡರ್ ಸ್ಥಳೀಯ ಹಬ್ ತಲುಪಿದೆ. ಇಂದು ಸಂಜೆ 6 ಗಂಟೆಗೆ ಡೆಲಿವರಿ ನಿರೀಕ್ಷಿಸಲಾಗಿದೆ.",
        explanation: "ಇದು ಅಧಿಕೃತ ಕೊರಿಯರ್ ಸಂದೇಶವಾಗಿದೆ.",
        ruleTip: "ನೈಜ ಸಂದೇಶದಲ್ಲಿ ವಿಶ್ವಾಸಾರ್ಹ ವಿವರಗಳಿರುತ್ತವೆ."
      },
      ta: {
        message: "Delhivery: பிக்பாஸ்கெட் ஆர்டர் உள்ளூர் மையத்தை வந்தடைந்தது. இன்று மாலை 6 மணிக்குள் டெலிவரி செய்யப்படும்.",
        explanation: "இது முறையான டெலிவரி தகவல்.",
        ruleTip: "நம்பகமான நிறுவனத்தின் பெயரை கவனியுங்கள்."
      },
      ml: {
        message: "ഡെൽഹിവെറി: ബിഗ്ബാസ്കറ്റ് ഓർഡർ ലോക്കൽ ഹബ്ബിൽ എത്തി. ഇന്ന് വൈകുന്നേരം 6 മണിക്ക് മുൻപ് ലഭിക്കും.",
        explanation: "ഇത് യഥാർത്ഥ ഡെലിവറി സന്ദേശമാണ്.",
        ruleTip: "ഔദ്യോഗിക അറിയിപ്പുകളെ തിരിച്ചറിയുക."
      }
    }
  },
  {
    id: "quiz-27",
    category: "courier_delivery",
    sender: "SMS from 98450-XXXXX",
    message: "Customs Clearance Notice: International gift box sent from London is held at Delhi Airport. Pay Customs Duty Rs 3,450 to Google Pay number 9845012345 to clear customs.",
    isReal: false,
    explanation: "Indian Customs never demands duty payments to personal Google Pay numbers. This is the classic romance/gift parcel scam.",
    ruleTip: "Customs duty is never paid to individual phone numbers on Google Pay or PhonePe.",
    translations: {
      hi: {
        message: "सीमा शुल्क विभाग: लंदन से आया आपका उपहार पार्सल दिल्ली एयरपोर्ट पर रुका है। इसे छुड़ाने के लिए 3,450 रुपये कस्टम ड्यूटी इस गूगल पे नंबर 9845012345 पर भेजें।",
        explanation: "कस्टम विभाग कभी किसी व्यक्तिगत फोन नंबर पर गूगल पे से टैक्स नहीं मांगता। यह प्रसिद्ध गिफ्ट पार्सल फ्रॉड है।",
        ruleTip: "कस्टम ड्यूटी कभी भी किसी फोन नंबर पर यूपीआई या गूगल पे से नहीं भरी जाती।"
      },
      te: {
        message: "కస్టమ్స్ నోటీసు: లండన్ నుండి వచ్చిన గిఫ్ట్ బాక్స్ ఢిల్లీ విమానాశ్రయంలో ఆగింది. కస్టమ్స్ డ్యూటీ రూ. 3,450 ఈ Google Pay నంబర్ 9845012345 కి పంపండి.",
        explanation: "కస్టమ్స్ అధికారులు వ్యక్తిగత Google Pay నంబర్లకు పన్నులు కట్టమని ఎప్పుడూ అడగరు.",
        ruleTip: "కస్టమ్స్ డ్యూటీని ఎవరికీ ఫోన్ నంబర్లపై చెల్లించవద్దు."
      },
      kn: {
        message: "ಕಸ್ಟಮ್ಸ್ ನೋಟಿಸ್: ಲಂಡನ್‌ನಿಂದ ಬಂದ ಉಡುಗೊರೆ ಪಾರ್ಸಲ್ ದೆಹಲಿ ವಿಮಾನ ನಿಲ್ದಾಣದಲ್ಲಿದೆ. ರೂ 3,450 ಕಸ್ಟಮ್ಸ್ ತೆರಿಗೆಯನ್ನು Google Pay ನಂಬರ್ 9845012345 ಗೆ ಹಾಕಿ.",
        explanation: "ಕಸ್ಟಮ್ಸ್ ಇಲಾಖೆ ವೈಯಕ್ತಿಕ Google Pay ನಂಬರ್‌ಗೆ ತೆರಿಗೆ ಕಟ್ಟಲು ಎಂದಿಗೂ ಹೇಳುವುದಿಲ್ಲ.",
        ruleTip: "ಯಾವುದೇ ಪಾರ್ಸಲ್‌ಗೆ ವೈಯಕ್ತಿಕ ನಂಬರ್‌ಗೆ ತೆರಿಗೆ ನೀಡಬೇಡಿ."
      },
      ta: {
        message: "சுங்கத்துறை அறிவிப்பு: லண்டனிலிருந்து வந்த பரிசு பார்சல் டெல்லி விமான நிலையத்தில் உள்ளது. சுங்க வரி ரூ. 3,450 ஐ Google Pay 9845012345 க்கு செலுத்தவும்.",
        explanation: "சுங்கத்துறை ஒருபோதும் தனிநபர் Google Pay எண்களுக்கு வரி கேட்காது.",
        ruleTip: "தனிநபர் எண்களுக்கு சுங்க வரி செலுத்தாதீர்கள்."
      },
      ml: {
        message: "കസ്റ്റംസ് നോട്ടീസ്: ലണ്ടനിൽ നിന്നുള്ള ഗിഫ്റ്റ് ബോക്സ് ഡൽഹി എയർപോർട്ടിൽ തടഞ്ഞുവെച്ചിരിക്കുന്നു. കസ്റ്റംസ് ഡ്യൂട്ടി 3,450 രൂപ ഗൂഗിൾ പേ 9845012345 ലേക്ക് അയക്കുക.",
        explanation: "കസ്റ്റംസ് നികുതി വ്യക്തിഗത ഫോൺ നമ്പറുകളിലേക്ക് ചോദിക്കാറില്ല.",
        ruleTip: "കസ്റ്റംസ് ഡ്യൂട്ടി വ്യക്തികൾക്ക് അയച്ചു കൊടുക്കരുത്."
      }
    }
  },
  {
    id: "quiz-28",
    category: "courier_delivery",
    sender: "AX-DTDCIN",
    message: "DTDC Courier: Consignment B89104829 successfully delivered to Security Guard / Gate on 04-Dec at 02:30 PM. Thank you for choosing DTDC.",
    isReal: true,
    explanation: "Standard post-delivery confirmation notice stating time, consignment number, and recipient drop location without soliciting money or personal data.",
    ruleTip: "Informational post-delivery confirmations that ask for nothing are genuine.",
    translations: {
      hi: {
        message: "डीटीडीसी कूरियर: पार्सल B89104829 आज 02:30 बजे सुरक्षा गार्ड/गेट पर सफलतापूर्वक डिलीवर कर दिया गया है। धन्यवाद।",
        explanation: "यह वास्तविक डिलीवरी पुष्टि संदेश है जो सिर्फ सूचना दे रहा है और कोई पैसा या लिंक नहीं मांग रहा।",
        ruleTip: "जो संदेश केवल सामान पहुंचने की सूचना देते हैं और कुछ नहीं मांगते, वे असली होते हैं।"
      },
      te: {
        message: "DTDC కొరియర్: పార్శిల్ B89104829 సెక్యూరిటీ గార్డు వద్ద విజయవంతంగా డెలివరీ చేయబడింది. ధన్యవాదాలు.",
        explanation: "ఇది నిజమైన డెలివరీ కన్ఫర్మేషన్ సందేశం.",
        ruleTip: "ఎలాంటి డబ్బులు లేదా లింకులు అడగని సమాచార సందేశాలు సురక్షితమైనవి."
      },
      kn: {
        message: "DTDC ಕೊರಿಯರ್: ನಿಮ್ಮ ಪಾರ್ಸಲ್ B89104829 ಅನ್ನು ಗೇಟ್ ಸೆಕ್ಯುರಿಟಿ ಗಾರ್ಡ್ ಬಳಿ ತಲುಪಿಸಲಾಗಿದೆ. ಧನ್ಯವಾದಗಳು.",
        explanation: "ಇದು ಅಧಿಕೃತ ಡೆಲಿವರಿ ದೃಢೀಕರಣ ಸಂದೇಶವಾಗಿದೆ.",
        ruleTip: "ಯಾವುದೇ ಲಿಂಕ್ ಅಥವಾ ಹಣ ಕೇಳದ ಮಾಹಿತಿ ಸಂದೇಶಗಳು ನೈಜವಾಗಿರುತ್ತವೆ."
      },
      ta: {
        message: "DTDC கூரியர்: பார்சல் B89104829 பாதுகாப்பு காவலரிடம் ஒப்படைக்கப்பட்டது. நன்றி.",
        explanation: "இது முறையான தகவல் செய்தி.",
        ruleTip: "பணம் எதுவும் கேட்காத தகவல்கள் பாதுகாப்பானவை."
      },
      ml: {
        message: "ഡിടിഡിസി കൊറിയർ: പാഴ്സൽ B89104829 സെക്യൂരിറ്റി ഗാർഡിന് കൈമാറി. നന്ദി.",
        explanation: "ഇത് യഥാർത്ഥ ഡെലിവറി സ്ഥിരീകരണ സന്ദേശമാണ്.",
        ruleTip: "പണം ചോദിക്കാത്ത വിവര സന്ദേശങ്ങൾ സുരക്ഷിതമാണ്."
      }
    }
  }
];
