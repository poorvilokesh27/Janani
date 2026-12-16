import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AlertTriangle, ArrowRight, Baby, CalendarDays, Check, Droplets, HeartPulse, MapPin, NotebookPen, ShieldCheck, Stethoscope, Utensils } from 'lucide-react';
import useNearbyFacilities from './hooks/useNearbyFacilities';

const labels = {
  en: {
    intro: 'Choose your current pregnancy month.',
    label: 'Current pregnancy month',
    select: 'Select month',
    month: 'Month',
    save: 'Save month',
    saved: 'Saved',
    journey: 'Your pregnancy journey',
    baby: 'Baby development',
    health: "Mother's health",
    checkIn: 'Monthly check-in',
    nutrition: 'Food and nutrition',
    reminders: 'Care reminders',
    journal: 'Your notes',
    healthTracking: 'Health tracking',
    question: 'Question',
    yes: 'Yes',
    no: 'No',
    notSure: 'Not sure',
    saveCheckIn: 'Save check-in',
    savedCheckIn: 'Check-in saved',
    saveNotes: 'Save health notes',
    notesSaved: 'Health notes saved',
    weight: 'Weight (kg)',
    bp: 'Blood pressure',
    sleep: 'Sleep (hours)',
    water: 'Water (glasses)',
    mood: 'Mood',
    notes: 'Daily health notes',
    answer: 'Your answer',
    warning: 'Important warning signs',
    warningText: 'Bleeding, fluid leakage, severe pain, severe headache, trouble breathing, or reduced baby movements need prompt medical assessment. Do not wait for the next check-in.',
    findHospital: 'Find nearby maternity hospitals',
    findAnganwadi: 'Nearby Anganwadi centres',
    findAnganwadiMap: 'Search Anganwadis on Google Maps',
    findingAnganwadi: 'Searching nearby Anganwadi centres…',
    noAnganwadi: 'No Anganwadi centres were found within 10 km.',
    openAnganwadi: 'Get directions',
    mapPrivacy: 'Coordinates are sent to OpenStreetMap to find nearby centres; listings may be incomplete. Map links open Google Maps.',
    location: 'Get my current location',
    live: 'Start live location',
    stop: 'Stop live location',
    sos: 'Call emergency services (112)',
    locationReady: 'Nearby Anganwadi centres appear below after you share your location.',
    locationError: 'Location permission is unavailable. Please enable it or call 112 for an emergency.',
    report: 'Monthly progress',
    reportText: 'Your answers and measurements are saved on this device for your next conversation with a health worker.',
    reviewTitle: 'Pregnancy details saved',
    reviewText: 'Your answers and health measurements have been recorded. This app cannot confirm whether a baby is healthy or diagnose a condition; a qualified health worker must review your pregnancy.',
    reviewWarning: 'Your answers include a symptom that should be discussed promptly with a health worker.',
    currentLocation: 'Current location',
    coordinates: 'Coordinates',
    accuracy: 'Accuracy',
    updated: 'Updated',
    babyStage: 'Baby growth at this stage',
    stageText: 'Development varies between pregnancies. This illustration is educational, not a medical scan.',
    answerAll: 'Please answer every question before saving.',
    confirmation: 'Pregnancy confirmation',
    notConfirmed: 'Pregnancy is not confirmed yet. Please repeat a pregnancy test as advised or speak with a qualified health worker. This answer does not tell us whether a baby is developing.',
    confirmed: 'Pregnancy confirmed by your answer. The growth illustration below is general education, not a diagnosis or scan.',
    openMap: 'Open map at my current location',
    mapNeedsLocation: 'Get your current location first, then open the map.',
    locationLoading: 'Getting location…',
  },
  kn: {
    intro: 'ನಿಮ್ಮ ಪ್ರಸ್ತುತ ಗರ್ಭಾವಸ್ಥೆಯ ತಿಂಗಳನ್ನು ಆಯ್ಕೆಮಾಡಿ.',
    label: 'ಪ್ರಸ್ತುತ ಗರ್ಭಾವಸ್ಥೆಯ ತಿಂಗಳು',
    select: 'ತಿಂಗಳು ಆಯ್ಕೆಮಾಡಿ',
    month: 'ತಿಂಗಳು',
    save: 'ತಿಂಗಳು ಉಳಿಸಿ',
    saved: 'ಉಳಿಸಲಾಗಿದೆ',
    journey: 'ನಿಮ್ಮ ಗರ್ಭಧಾರಣೆಯ ಪ್ರಯಾಣ',
    baby: 'ಮಗುವಿನ ಬೆಳವಣಿಗೆ',
    health: 'ತಾಯಿಯ ಆರೋಗ್ಯ',
    checkIn: 'ಮಾಸಿಕ ಪರಿಶೀಲನೆ',
    nutrition: 'ಆಹಾರ ಮತ್ತು ಪೋಷಣೆ',
    reminders: 'ಆರೈಕೆ ಜ್ಞಾಪನೆಗಳು',
    journal: 'ನಿಮ್ಮ ಟಿಪ್ಪಣಿಗಳು',
    healthTracking: 'ಆರೋಗ್ಯ ದಾಖಲಾತಿ',
    question: 'ಪ್ರಶ್ನೆ',
    yes: 'ಹೌದು',
    no: 'ಇಲ್ಲ',
    notSure: 'ಖಚಿತವಿಲ್ಲ',
    saveCheckIn: 'ಪರಿಶೀಲನೆ ಉಳಿಸಿ',
    savedCheckIn: 'ಪರಿಶೀಲನೆ ಉಳಿಸಲಾಗಿದೆ',
    saveNotes: 'ಆರೋಗ್ಯ ಟಿಪ್ಪಣಿಗಳನ್ನು ಉಳಿಸಿ',
    notesSaved: 'ಆರೋಗ್ಯ ಟಿಪ್ಪಣಿಗಳು ಉಳಿಸಲಾಗಿದೆ',
    weight: 'ತೂಕ (ಕೆಜಿ)',
    bp: 'ರಕ್ತದೊತ್ತಡ',
    sleep: 'ನಿದ್ರೆ (ಗಂಟೆಗಳು)',
    water: 'ನೀರು (ಲೋಟಗಳು)',
    mood: 'ಮನಸ್ಥಿತಿ',
    notes: 'ದೈನಂದಿನ ಆರೋಗ್ಯ ಟಿಪ್ಪಣಿಗಳು',
    answer: 'ನಿಮ್ಮ ಉತ್ತರ',
    warning: 'ಮುಖ್ಯ ಎಚ್ಚರಿಕೆ ಸೂಚನೆಗಳು',
    warningText: 'ರಕ್ತಸ್ರಾವ, ನೀರು ಸೋರಿಕೆ, ತೀವ್ರ ನೋವು, ತೀವ್ರ ತಲೆನೋವು, ಉಸಿರಾಟದ ತೊಂದರೆ ಅಥವಾ ಮಗುವಿನ ಚಲನೆ ಕಡಿಮೆಯಾಗುವುದು ತಕ್ಷಣ ವೈದ್ಯಕೀಯ ಪರಿಶೀಲನೆ ಅಗತ್ಯವಿರುವ ಸೂಚನೆಗಳು. ಮುಂದಿನ ಪರಿಶೀಲನೆವರೆಗೆ ಕಾಯಬೇಡಿ.',
    findHospital: 'ಹತ್ತಿರದ ಹೆರಿಗೆ ಆಸ್ಪತ್ರೆಗಳನ್ನು ಹುಡುಕಿ',
    findAnganwadi: 'ಹತ್ತಿರದ ಅಂಗನವಾಡಿಗಳು',
    findAnganwadiMap: 'Google Maps ನಲ್ಲಿ ಅಂಗನವಾಡಿಗಳನ್ನು ಹುಡುಕಿ',
    findingAnganwadi: 'ಹತ್ತಿರದ ಅಂಗನವಾಡಿಗಳನ್ನು ಹುಡುಕಲಾಗುತ್ತಿದೆ…',
    noAnganwadi: '10 ಕಿ.ಮೀ. ಒಳಗೆ ಅಂಗನವಾಡಿಗಳು ಕಂಡುಬಂದಿಲ್ಲ.',
    openAnganwadi: 'ದಾರಿ ಪಡೆಯಿರಿ',
    mapPrivacy: 'ಹತ್ತಿರದ ಕೇಂದ್ರಗಳನ್ನು ಹುಡುಕಲು ಸ್ಥಳ ನಿರ್ದೇಶಾಂಕಗಳನ್ನು OpenStreetMap ಗೆ ಕಳುಹಿಸಲಾಗುತ್ತದೆ; ಪಟ್ಟಿ ಅಪೂರ್ಣವಾಗಿರಬಹುದು. ನಕ್ಷೆ ಲಿಂಕ್‌ಗಳು Google Maps ತೆರೆಯುತ್ತವೆ.',
    location: 'ನನ್ನ ಪ್ರಸ್ತುತ ಸ್ಥಳ ಪಡೆಯಿರಿ',
    live: 'ಲೈವ್ ಸ್ಥಳ ಪ್ರಾರಂಭಿಸಿ',
    stop: 'ಲೈವ್ ಸ್ಥಳ ನಿಲ್ಲಿಸಿ',
    sos: 'ತುರ್ತು ಸೇವೆಗಳಿಗೆ ಕರೆ ಮಾಡಿ (112)',
    locationReady: 'ಸ್ಥಳ ಹಂಚಿಕೊಂಡ ನಂತರ ಹತ್ತಿರದ ಅಂಗನವಾಡಿಗಳು ಕೆಳಗೆ ಕಾಣಿಸುತ್ತವೆ.',
    locationError: 'ಸ್ಥಳ ಅನುಮತಿ ಲಭ್ಯವಿಲ್ಲ. ಅದನ್ನು ಸಕ್ರಿಯಗೊಳಿಸಿ ಅಥವಾ ತುರ್ತು ಸಂದರ್ಭದಲ್ಲಿ 112 ಗೆ ಕರೆ ಮಾಡಿ.',
    report: 'ಮಾಸಿಕ ಪ್ರಗತಿ',
    reportText: 'ನಿಮ್ಮ ಉತ್ತರಗಳು ಮತ್ತು ಅಳತೆಗಳನ್ನು ಈ ಸಾಧನದಲ್ಲಿ ಉಳಿಸಲಾಗಿದೆ. ಆರೋಗ್ಯ ಕಾರ್ಯಕರ್ತರೊಂದಿಗೆ ಮಾತನಾಡುವಾಗ ಬಳಸಿ.',
    reviewTitle: 'ಗರ್ಭಧಾರಣೆಯ ವಿವರಗಳನ್ನು ಉಳಿಸಲಾಗಿದೆ',
    reviewText: 'ನಿಮ್ಮ ಉತ್ತರಗಳು ಮತ್ತು ಆರೋಗ್ಯ ಅಳತೆಗಳನ್ನು ದಾಖಲಿಸಲಾಗಿದೆ. ಈ ಆ್ಯಪ್ ಮಗುವಿನ ಆರೋಗ್ಯವನ್ನು ಖಚಿತಪಡಿಸಲು ಅಥವಾ ರೋಗನಿರ್ಣಯ ಮಾಡಲು ಸಾಧ್ಯವಿಲ್ಲ; ಆರೋಗ್ಯ ಕಾರ್ಯಕರ್ತರು ಪರಿಶೀಲಿಸಬೇಕು.',
    reviewWarning: 'ನಿಮ್ಮ ಉತ್ತರಗಳಲ್ಲಿ ಆರೋಗ್ಯ ಕಾರ್ಯಕರ್ತರೊಂದಿಗೆ ಶೀಘ್ರವಾಗಿ ಚರ್ಚಿಸಬೇಕಾದ ಲಕ್ಷಣವಿದೆ.',
    currentLocation: 'ಪ್ರಸ್ತುತ ಸ್ಥಳ',
    coordinates: 'ಸ್ಥಳಾಂಕಗಳು',
    accuracy: 'ನಿಖರತೆ',
    updated: 'ನವೀಕರಿಸಲಾಗಿದೆ',
    babyStage: 'ಈ ಹಂತದಲ್ಲಿ ಮಗುವಿನ ಬೆಳವಣಿಗೆ',
    stageText: 'ಪ್ರತಿ ಗರ್ಭಧಾರಣೆಯ ಬೆಳವಣಿಗೆ ಬದಲಾಗಬಹುದು. ಇದು ಶೈಕ್ಷಣಿಕ ಚಿತ್ರಣ, ವೈದ್ಯಕೀಯ ಸ್ಕ್ಯಾನ್ ಅಲ್ಲ.',
    answerAll: 'ಉಳಿಸುವ ಮೊದಲು ಎಲ್ಲಾ ಪ್ರಶ್ನೆಗಳಿಗೆ ಉತ್ತರಿಸಿ.',
    confirmation: 'ಗರ್ಭಧಾರಣೆ ದೃಢೀಕರಣ',
    notConfirmed: 'ಗರ್ಭಧಾರಣೆ ಇನ್ನೂ ದೃಢಪಟ್ಟಿಲ್ಲ. ಸಲಹೆಯಂತೆ ಪರೀಕ್ಷೆಯನ್ನು ಮತ್ತೆ ಮಾಡಿ ಅಥವಾ ಅರ್ಹ ಆರೋಗ್ಯ ಕಾರ್ಯಕರ್ತರನ್ನು ಭೇಟಿ ಮಾಡಿ. ಈ ಉತ್ತರದಿಂದ ಮಗು ಬೆಳೆಯುತ್ತಿದೆಯೇ ಎಂದು ತಿಳಿಯಲು ಸಾಧ್ಯವಿಲ್ಲ.',
    confirmed: 'ನಿಮ್ಮ ಉತ್ತರದ ಪ್ರಕಾರ ಗರ್ಭಧಾರಣೆ ದೃಢವಾಗಿದೆ. ಕೆಳಗಿನ ಬೆಳವಣಿಗೆ ಚಿತ್ರಣವು ಸಾಮಾನ್ಯ ಮಾಹಿತಿ ಮಾತ್ರ; ಇದು ರೋಗನಿರ್ಣಯ ಅಥವಾ ಸ್ಕ್ಯಾನ್ ಅಲ್ಲ.',
    openMap: 'ನನ್ನ ಪ್ರಸ್ತುತ ಸ್ಥಳದಲ್ಲಿ ನಕ್ಷೆ ತೆರೆಯಿರಿ',
    mapNeedsLocation: 'ಮೊದಲು ನಿಮ್ಮ ಪ್ರಸ್ತುತ ಸ್ಥಳ ಪಡೆಯಿರಿ, ನಂತರ ನಕ್ಷೆ ತೆರೆಯಿರಿ.',
    locationLoading: 'ಸ್ಥಳ ಪಡೆಯಲಾಗುತ್ತಿದೆ…',
  },
  hi: {
    intro: 'अपना वर्तमान गर्भावस्था महीना चुनें।',
    label: 'गर्भावस्था का वर्तमान महीना',
    select: 'महीना चुनें',
    month: 'महीना',
    save: 'महीना सहेजें',
    saved: 'सहेजा गया',
    journey: 'आपकी गर्भावस्था यात्रा',
    baby: 'शिशु का विकास',
    health: 'मां का स्वास्थ्य',
    checkIn: 'मासिक जांच',
    nutrition: 'भोजन और पोषण',
    reminders: 'देखभाल की याद दिलाना',
    journal: 'आपके नोट्स',
    healthTracking: 'स्वास्थ्य रिकॉर्ड',
    question: 'सवाल',
    yes: 'हां',
    no: 'नहीं',
    notSure: 'पक्का नहीं',
    saveCheckIn: 'जांच सहेजें',
    savedCheckIn: 'जांच सहेजी गई',
    saveNotes: 'स्वास्थ्य नोट्स सहेजें',
    notesSaved: 'स्वास्थ्य नोट्स सहेजे गए',
    weight: 'वजन (किग्रा)',
    bp: 'ब्लड प्रेशर',
    sleep: 'नींद (घंटे)',
    water: 'पानी (गिलास)',
    mood: 'मूड',
    notes: 'दैनिक स्वास्थ्य नोट्स',
    answer: 'आपका उत्तर',
    warning: 'महत्वपूर्ण चेतावनी संकेत',
    warningText: 'खून आना, पानी आना, तेज दर्द, तेज सिरदर्द, सांस लेने में परेशानी या शिशु की हलचल कम होना तुरंत चिकित्सा जांच के संकेत हैं। अगली जांच तक इंतजार न करें।',
    findHospital: 'पास के प्रसूति अस्पताल खोजें',
    findAnganwadi: 'पास के आंगनवाड़ी केंद्र',
    findAnganwadiMap: 'Google Maps पर आंगनवाड़ी खोजें',
    findingAnganwadi: 'पास के आंगनवाड़ी केंद्र खोजे जा रहे हैं…',
    noAnganwadi: '10 किमी के भीतर कोई आंगनवाड़ी केंद्र नहीं मिला।',
    openAnganwadi: 'रास्ता देखें',
    mapPrivacy: 'पास के केंद्र खोजने के लिए निर्देशांक OpenStreetMap को भेजे जाते हैं; सूची अधूरी हो सकती है। मैप लिंक Google Maps खोलते हैं।',
    location: 'मेरा वर्तमान स्थान लें',
    live: 'लाइव लोकेशन शुरू करें',
    stop: 'लाइव लोकेशन रोकें',
    sos: 'आपातकालीन सेवा को कॉल करें (112)',
    locationReady: 'लोकेशन साझा करने के बाद पास के आंगनवाड़ी केंद्र नीचे दिखेंगे।',
    locationError: 'लोकेशन की अनुमति उपलब्ध नहीं है। इसे चालू करें या आपातकाल में 112 पर कॉल करें।',
    report: 'मासिक प्रगति',
    reportText: 'आपके जवाब और माप इस डिवाइस पर सेव हैं। स्वास्थ्यकर्मी से बात करते समय इन्हें दिखाएं।',
    reviewTitle: 'गर्भावस्था का विवरण सेव हो गया',
    reviewText: 'आपके जवाब और स्वास्थ्य माप दर्ज हैं। यह ऐप शिशु के स्वस्थ होने की पुष्टि या बीमारी का निदान नहीं कर सकता; स्वास्थ्यकर्मी को समीक्षा करनी होगी.',
    reviewWarning: 'आपके जवाब में ऐसा लक्षण है जिस पर स्वास्थ्यकर्मी से जल्दी बात करनी चाहिए.',
    currentLocation: 'वर्तमान लोकेशन',
    coordinates: 'निर्देशांक',
    accuracy: 'सटीकता',
    updated: 'अपडेट किया गया',
    babyStage: 'इस चरण में शिशु का विकास',
    stageText: 'हर गर्भावस्था का विकास अलग हो सकता है। यह शैक्षिक चित्र है, मेडिकल स्कैन नहीं.',
    answerAll: 'सेव करने से पहले सभी सवालों के जवाब दें.',
    confirmation: 'गर्भावस्था की पुष्टि',
    notConfirmed: 'गर्भावस्था अभी पक्की नहीं है। सलाह के अनुसार गर्भावस्था परीक्षण दोहराएं या स्वास्थ्यकर्मी से बात करें। इस जवाब से यह नहीं पता चलता कि शिशु विकसित हो रहा है या नहीं.',
    confirmed: 'आपके जवाब के अनुसार गर्भावस्था की पुष्टि है। नीचे का विकास चित्र सामान्य जानकारी है, निदान या स्कैन नहीं.',
    openMap: 'मेरी वर्तमान लोकेशन पर मैप खोलें',
    mapNeedsLocation: 'पहले वर्तमान लोकेशन लें, फिर मैप खोलें.',
    locationLoading: 'लोकेशन प्राप्त हो रही है…',
  },
};

const monthContent = {
  en: [
    ['Your pregnancy begins', 'Early embryo, nervous system, heart and placenta begin developing.', ['Have you confirmed your pregnancy?', 'Are you experiencing nausea?', 'Are you taking folic acid as recommended?', 'Have you visited a doctor?'], ['Take folic acid only as advised, eat iron-rich foods, fruits, vegetables and protein, drink safe water and practise food hygiene.', 'Schedule your first antenatal visit, prescribed supplements and recommended tests.']],
    ['Understanding body changes', 'The brain, spinal cord, limbs, face and major organs continue developing.', ['Are you vomiting?', 'Are you feeling dizzy?', 'Are you able to eat regular meals?', 'Are you experiencing unusual abdominal pain?'], ['Small frequent meals may help if nausea makes eating difficult. Choose vitamin-rich, protein-rich and iron-rich foods and safe fluids.', 'Attend your antenatal appointment, take prescribed supplements and discuss persistent vomiting or pain.']],
    ['First trimester completion', 'Fingers, toes, facial features and early movements develop; the embryo is now called a fetus.', ['Have your nausea symptoms changed?', 'Have you experienced any bleeding?', 'Have you completed recommended tests?', 'Have you attended your antenatal appointment?'], ['Continue varied meals and clinician-recommended supplements. Discuss symptoms that continue or new concerns with your health worker.', 'Review your first-trimester progress, test results and next appointment.']],
    ['Second trimester begins', 'Bones, muscles, facial features and body movements continue developing.', ['Are you experiencing back pain?', 'Are you feeling more energetic?', 'Have you noticed unusual swelling?', 'Have you discussed activity with your doctor?'], ['Include protein, iron, calcium, fibre and safe fluids. Only do physical activity approved for your pregnancy.', 'Record weight and blood pressure when measured and attend your scheduled checkup.']],
    ['Baby growth and movement', 'Hearing and brain development continue; movements may become noticeable and bones keep developing.', ['Have you noticed baby movements?', 'Are you experiencing back pain or leg cramps?', 'Have you attended your antenatal appointment?', 'Have you measured your blood pressure recently?'], ['Eat varied meals with protein, iron and calcium. Do not use a fixed kick-count target; notice your usual pattern and report changes promptly.', 'Ask your doctor about the recommended ultrasound and save scan observations.']],
    ['Advanced pregnancy care', 'The brain and lungs continue developing and the baby responds to sounds; movement becomes more noticeable.', ['Have you noticed your baby’s usual movement pattern?', 'Have you noticed a reduction or change in movements?', 'Have you completed blood sugar screening?', 'Are you getting enough rest?'], ['Choose protein-, calcium-, iron- and fibre-rich foods, safe hydration and clean food preparation.', 'Attend antenatal checkups, screening and supplement reviews.']],
    ['Preparing for the third trimester', 'The brain and lungs mature, body fat increases and the baby responds to sounds.', ['Have you noticed reduced baby movements?', 'Have you selected a delivery hospital?', 'Have you saved an emergency contact?', 'Have you discussed your birth plan?'], ['Continue balanced meals and safe fluids. Ask your clinician about any activity, swelling, headache or breathing concern.', 'Arrange transport, hospital contacts and your next checkup.']],
    ['Hospital assistance', 'The brain and lungs continue maturing and the baby may move toward a head-down position.', ['Have you saved the hospital contact number?', 'Have you arranged transportation?', 'Have you discussed delivery preparation with your doctor?', 'Would you like to find nearby maternity care?'], ['Keep regular meals, fluids and clinician-recommended supplements. Prepare identification, reports and a small hospital bag.', 'Keep emergency contacts ready. Use the location tools below for nearby care.']],
    ['Delivery preparation', 'The baby approaches full term while brain and lung maturation continues.', ['Are you experiencing contractions?', 'Have you experienced fluid leakage or bleeding?', 'Have you noticed a change in baby movements?', 'Is your hospital transport ready?'], ['Continue your clinician’s nutrition advice and do not self-medicate. Keep your hospital plan and important reports ready.', 'Discuss your delivery plan and call 112 or go to a hospital for warning signs.']],
  ],
  kn: [
    ['ನಿಮ್ಮ ಗರ್ಭಧಾರಣೆ ಆರಂಭವಾಗಿದೆ', 'ಭ್ರೂಣ, ನರಮಂಡಲ, ಹೃದಯ ಮತ್ತು ಪ್ಲಾಸೆಂಟಾ ಬೆಳೆಯಲು ಆರಂಭವಾಗುತ್ತವೆ.', ['ನಿಮ್ಮ ಗರ್ಭಧಾರಣೆಯನ್ನು ಖಚಿತಪಡಿಸಿದ್ದೀರಾ?', 'ವಾಕರಿಕೆ ಇದೆಯೇ?', 'ವೈದ್ಯರು ಶಿಫಾರಸು ಮಾಡಿದ ಫೋಲಿಕ್ ಆಮ್ಲ ತೆಗೆದುಕೊಳ್ಳುತ್ತಿದ್ದೀರಾ?', 'ವೈದ್ಯರನ್ನು ಭೇಟಿಯಾಗಿದ್ದೀರಾ?'], ['ವೈದ್ಯರ ಸಲಹೆಯಂತೆ ಫೋಲಿಕ್ ಆಮ್ಲ ತೆಗೆದುಕೊಳ್ಳಿ. ಕಬ್ಬಿಣ, ಹಣ್ಣು, ತರಕಾರಿ ಮತ್ತು ಪ್ರೋಟೀನ್ ಇರುವ ಆಹಾರ ಸೇವಿಸಿ; ಸುರಕ್ಷಿತ ನೀರು ಕುಡಿಯಿರಿ.', 'ಮೊದಲ ಗರ್ಭಪೂರ್ವ ಭೇಟಿ, ಪೂರಕಗಳು ಮತ್ತು ಶಿಫಾರಸು ಪರೀಕ್ಷೆಗಳನ್ನು ಯೋಜಿಸಿ.']],
    ['ದೇಹದ ಬದಲಾವಣೆಗಳನ್ನು ಅರ್ಥಮಾಡಿಕೊಳ್ಳಿ', 'ಮೆದುಳು, ಬೆನ್ನುಹುರಿ, ಕೈಕಾಲು, ಮುಖ ಮತ್ತು ಮುಖ್ಯ ಅಂಗಗಳು ಬೆಳೆಯುತ್ತವೆ.', ['ವಾಂತಿ ಆಗುತ್ತಿದೆಯೇ?', 'ತಲೆ ಸುತ್ತುತ್ತಿದೆಯೇ?', 'ನಿಯಮಿತವಾಗಿ ಊಟ ಮಾಡಬಹುದೇ?', 'ಅಸಾಮಾನ್ಯ ಹೊಟ್ಟೆ ನೋವು ಇದೆಯೇ?'], ['ವಾಕರಿಕೆ ಇದ್ದರೆ ಕಡಿಮೆ ಪ್ರಮಾಣದಲ್ಲಿ ಹಲವು ಬಾರಿ ಊಟ ಸಹಾಯ ಮಾಡಬಹುದು. ಪೋಷಕಾಂಶ, ಪ್ರೋಟೀನ್ ಮತ್ತು ಕಬ್ಬಿಣ ಇರುವ ಆಹಾರ ಸೇವಿಸಿ.', 'ತಪಾಸಣೆಗೆ ಹೋಗಿ, ವೈದ್ಯರು ನೀಡಿದ ಪೂರಕಗಳನ್ನು ತೆಗೆದುಕೊಳ್ಳಿ ಮತ್ತು ನಿರಂತರ ವಾಂತಿ ಅಥವಾ ನೋವಿನ ಬಗ್ಗೆ ತಿಳಿಸಿ.']],
    ['ಮೊದಲ ತ್ರೈಮಾಸಿಕದ ಪೂರ್ಣತೆ', 'ಬೆರಳುಗಳು, ಕಾಲ್ಬೆರಳುಗಳು, ಮುಖ ಮತ್ತು ಆರಂಭಿಕ ಚಲನೆಗಳು ಬೆಳೆಯುತ್ತವೆ; ಭ್ರೂಣವನ್ನು ಈಗ ಫೀಟಸ್ ಎಂದು ಕರೆಯಲಾಗುತ್ತದೆ.', ['ವಾಕರಿಕೆ ಬದಲಾಗಿದೆಯೇ?', 'ರಕ್ತಸ್ರಾವವಾಗಿದೆಯೇ?', 'ಶಿಫಾರಸು ಪರೀಕ್ಷೆಗಳನ್ನು ಮಾಡಿಸಿದ್ದೀರಾ?', 'ಗರ್ಭಪೂರ್ವ ಭೇಟಿಗೆ ಹೋಗಿದ್ದೀರಾ?'], ['ವೈವಿಧ್ಯಮಯ ಆಹಾರ ಮತ್ತು ವೈದ್ಯರು ಸೂಚಿಸಿದ ಪೂರಕಗಳನ್ನು ಮುಂದುವರಿಸಿ. ಹೊಸ ಲಕ್ಷಣಗಳನ್ನು ಆರೋಗ್ಯ ಕಾರ್ಯಕರ್ತರಿಗೆ ತಿಳಿಸಿ.', 'ಮೊದಲ ತ್ರೈಮಾಸಿಕದ ಪ್ರಗತಿ, ಪರೀಕ್ಷಾ ಫಲಿತಾಂಶ ಮತ್ತು ಮುಂದಿನ ಭೇಟಿಯನ್ನು ಪರಿಶೀಲಿಸಿ.']],
    ['ಎರಡನೇ ತ್ರೈಮಾಸಿಕ ಆರಂಭ', 'ಎಲುಬು, ಸ್ನಾಯು, ಮುಖ ಮತ್ತು ದೇಹದ ಚಲನೆಗಳು ಬೆಳೆಯುತ್ತವೆ.', ['ಬೆನ್ನು ನೋವು ಇದೆಯೇ?', 'ಹೆಚ್ಚು ಚೈತನ್ಯವಾಗಿದೆಯೇ?', 'ಅಸಾಮಾನ್ಯ ಊತ ಕಂಡಿದೆಯೇ?', 'ವೈದ್ಯರೊಂದಿಗೆ ಚಟುವಟಿಕೆ ಕುರಿತು ಮಾತನಾಡಿದ್ದೀರಾ?'], ['ಪ್ರೋಟೀನ್, ಕಬ್ಬಿಣ, ಕ್ಯಾಲ್ಸಿಯಂ, ನಾರು ಮತ್ತು ಸುರಕ್ಷಿತ ದ್ರವಗಳನ್ನು ಸೇವಿಸಿ. ವೈದ್ಯರು ಅನುಮತಿಸಿದ ಚಟುವಟಿಕೆ ಮಾತ್ರ ಮಾಡಿ.', 'ತೂಕ ಮತ್ತು ರಕ್ತದೊತ್ತಡವನ್ನು ದಾಖಲಿಸಿ, ತಪಾಸಣೆಗೆ ಹೋಗಿ.']],
    ['ಮಗುವಿನ ಬೆಳವಣಿಗೆ ಮತ್ತು ಚಲನೆ', 'ಶ್ರವಣ ಮತ್ತು ಮೆದುಳಿನ ಬೆಳವಣಿಗೆ ಮುಂದುವರಿಯುತ್ತದೆ; ಚಲನೆಗಳು ಗೊತ್ತಾಗಬಹುದು.', ['ಮಗುವಿನ ಚಲನೆ ಗಮನಿಸಿದ್ದೀರಾ?', 'ಬೆನ್ನು ನೋವು ಅಥವಾ ಕಾಲು ಸೆಳೆತ ಇದೆಯೇ?', 'ಗರ್ಭಪೂರ್ವ ಭೇಟಿಗೆ ಹೋಗಿದ್ದೀರಾ?', 'ರಕ್ತದೊತ್ತಡ ಅಳೆದಿದ್ದೀರಾ?'], ['ಪ್ರೋಟೀನ್, ಕಬ್ಬಿಣ ಮತ್ತು ಕ್ಯಾಲ್ಸಿಯಂ ಇರುವ ಆಹಾರ ಸೇವಿಸಿ. ನಿಗದಿತ ಕಿಕ್-ಕೌಂಟ್ ಮಾಡಬೇಡಿ; ಸಾಮಾನ್ಯ ಚಲನೆಯಲ್ಲಿನ ಬದಲಾವಣೆ ತಿಳಿಸಿ.', 'ವೈದ್ಯರೊಂದಿಗೆ ಶಿಫಾರಸು ಸ್ಕ್ಯಾನ್ ಕುರಿತು ಮಾತನಾಡಿ ಮತ್ತು ವರದಿ ಉಳಿಸಿ.']],
    ['ಮುಂದುವರಿದ ಗರ್ಭಧಾರಣೆಯ ಆರೈಕೆ', 'ಮೆದುಳು ಮತ್ತು ಶ್ವಾಸಕೋಶ ಬೆಳೆಯುತ್ತವೆ; ಮಗು ಶಬ್ದಕ್ಕೆ ಪ್ರತಿಕ್ರಿಯಿಸಬಹುದು.', ['ಮಗುವಿನ ಸಾಮಾನ್ಯ ಚಲನೆ ಗೊತ್ತಿದೆಯೇ?', 'ಚಲನೆ ಕಡಿಮೆಯಾಗಿದೆಯೇ ಅಥವಾ ಬದಲಾಗಿದೆಯೇ?', 'ರಕ್ತದ ಸಕ್ಕರೆ ಪರೀಕ್ಷೆ ಮಾಡಿಸಿದ್ದೀರಾ?', 'ಸಾಕಷ್ಟು ವಿಶ್ರಾಂತಿ ಪಡೆಯುತ್ತಿದ್ದೀರಾ?'], ['ಪ್ರೋಟೀನ್, ಕ್ಯಾಲ್ಸಿಯಂ, ಕಬ್ಬಿಣ ಮತ್ತು ನಾರು ಇರುವ ಆಹಾರ, ಸುರಕ್ಷಿತ ನೀರು ಮತ್ತು ಸ್ವಚ್ಛ ಆಹಾರ ತಯಾರಿ ಪಾಲಿಸಿ.', 'ತಪಾಸಣೆ, ಸ್ಕ್ರೀನಿಂಗ್ ಮತ್ತು ಪೂರಕಗಳ ಪರಿಶೀಲನೆಗೆ ಹೋಗಿ.']],
    ['ಮೂರನೇ ತ್ರೈಮಾಸಿಕಕ್ಕೆ ಸಿದ್ಧತೆ', 'ಮೆದುಳು ಮತ್ತು ಶ್ವಾಸಕೋಶ ಬೆಳೆಯುತ್ತವೆ, ದೇಹದ ಕೊಬ್ಬು ಹೆಚ್ಚುತ್ತದೆ.', ['ಮಗುವಿನ ಚಲನೆ ಕಡಿಮೆಯಾಗಿದೆಯೇ?', 'ಹೆರಿಗೆ ಆಸ್ಪತ್ರೆ ಆಯ್ಕೆಮಾಡಿದ್ದೀರಾ?', 'ತುರ್ತು ಸಂಪರ್ಕ ಉಳಿಸಿದ್ದೀರಾ?', 'ಹೆರಿಗೆ ಯೋಜನೆ ಕುರಿತು ವೈದ್ಯರೊಂದಿಗೆ ಮಾತನಾಡಿದ್ದೀರಾ?'], ['ಸಮತೋಲನ ಆಹಾರ ಮತ್ತು ಸುರಕ್ಷಿತ ದ್ರವಗಳನ್ನು ಮುಂದುವರಿಸಿ. ಊತ, ತಲೆನೋವು ಅಥವಾ ಉಸಿರಾಟದ ತೊಂದರೆ ತಿಳಿಸಿ.', 'ಸಾರಿಗೆ, ಆಸ್ಪತ್ರೆ ಸಂಪರ್ಕ ಮತ್ತು ಮುಂದಿನ ತಪಾಸಣೆ ಸಿದ್ಧಪಡಿಸಿ.']],
    ['ಆಸ್ಪತ್ರೆ ಸಹಾಯ', 'ಮೆದುಳು ಮತ್ತು ಶ್ವಾಸಕೋಶ ಬೆಳೆಯುತ್ತವೆ; ಮಗು ತಲೆಯ ಕೆಳಗಿನ ಸ್ಥಾನಕ್ಕೆ ಬರಬಹುದು.', ['ಆಸ್ಪತ್ರೆಯ ಸಂಪರ್ಕ ಸಂಖ್ಯೆ ಉಳಿಸಿದ್ದೀರಾ?', 'ಸಾರಿಗೆ ವ್ಯವಸ್ಥೆ ಮಾಡಿದ್ದೀರಾ?', 'ಹೆರಿಗೆ ಸಿದ್ಧತೆ ಕುರಿತು ವೈದ್ಯರೊಂದಿಗೆ ಮಾತನಾಡಿದ್ದೀರಾ?', 'ಹತ್ತಿರದ ಹೆರಿಗೆ ಆರೈಕೆ ಹುಡುಕಬೇಕೇ?'], ['ನಿಯಮಿತ ಆಹಾರ, ನೀರು ಮತ್ತು ವೈದ್ಯರು ಸೂಚಿಸಿದ ಪೂರಕಗಳನ್ನು ಮುಂದುವರಿಸಿ. ವರದಿಗಳು ಮತ್ತು ಆಸ್ಪತ್ರೆ ಚೀಲ ಸಿದ್ಧವಾಗಿರಲಿ.', 'ತುರ್ತು ಸಂಪರ್ಕ ಸಿದ್ಧವಾಗಿರಲಿ. ಕೆಳಗಿನ ಸ್ಥಳ ಸಾಧನ ಬಳಸಿ.']],
    ['ಹೆರಿಗೆಗೆ ಸಿದ್ಧತೆ', 'ಮಗು ಪೂರ್ಣಾವಧಿಯತ್ತ ಸಾಗುತ್ತದೆ; ಮೆದುಳು ಮತ್ತು ಶ್ವಾಸಕೋಶ ಪಕ್ವವಾಗುತ್ತವೆ.', ['ಕುಗ್ಗುವಿಕೆಗಳು ಆಗುತ್ತಿವೆಯೇ?', 'ನೀರು ಸೋರಿಕೆ ಅಥವಾ ರಕ್ತಸ್ರಾವವಾಗಿದೆಯೇ?', 'ಮಗುವಿನ ಚಲನೆಯಲ್ಲಿ ಬದಲಾವಣೆ ಇದೆಯೇ?', 'ಆಸ್ಪತ್ರೆ ಸಾರಿಗೆ ಸಿದ್ಧವಿದೆಯೇ?'], ['ವೈದ್ಯರ ಆಹಾರ ಸಲಹೆ ಪಾಲಿಸಿ ಮತ್ತು ಸ್ವಯಂ ಔಷಧಿ ತೆಗೆದುಕೊಳ್ಳಬೇಡಿ. ಆಸ್ಪತ್ರೆ ಯೋಜನೆ ಮತ್ತು ವರದಿಗಳನ್ನು ಸಿದ್ಧವಾಗಿಡಿ.', 'ಎಚ್ಚರಿಕೆ ಸೂಚನೆಗಳಲ್ಲಿ 112 ಗೆ ಕರೆ ಮಾಡಿ ಅಥವಾ ಆಸ್ಪತ್ರೆಗೆ ಹೋಗಿ.']],
  ],
  hi: [
    ['आपकी गर्भावस्था शुरू होती है', 'भ्रूण, तंत्रिका तंत्र, हृदय और प्लेसेंटा का विकास शुरू होता है.', ['क्या आपने गर्भावस्था की पुष्टि की है?', 'क्या आपको मतली हो रही है?', 'क्या आप सलाह के अनुसार फोलिक एसिड ले रही हैं?', 'क्या आप डॉक्टर से मिली हैं?'], ['डॉक्टर की सलाह के अनुसार फोलिक एसिड लें। आयरन, फल, सब्जियां और प्रोटीन लें; सुरक्षित पानी पिएं.', 'पहली प्रसवपूर्व जांच, सप्लीमेंट और जरूरी टेस्ट की योजना बनाएं.']],
    ['शरीर में बदलाव समझें', 'मस्तिष्क, रीढ़, हाथ-पैर, चेहरा और प्रमुख अंग विकसित होते हैं.', ['क्या आपको उल्टी हो रही है?', 'क्या चक्कर आ रहे हैं?', 'क्या आप नियमित भोजन कर पा रही हैं?', 'क्या असामान्य पेट दर्द है?'], ['मतली में थोड़ी-थोड़ी मात्रा में बार-बार भोजन मदद कर सकता है। पोषक, प्रोटीन और आयरन वाले भोजन लें.', 'जांच पर जाएं, लिखी दवाएं/सप्लीमेंट लें और लगातार उल्टी या दर्द बताएं.']],
    ['पहली तिमाही पूरी होती है', 'उंगलियां, पैर की उंगलियां, चेहरा और शुरुआती हलचल विकसित होती है; भ्रूण को अब फीटस कहा जाता है.', ['क्या मतली में बदलाव आया है?', 'क्या खून आया है?', 'क्या जरूरी टेस्ट पूरे हुए हैं?', 'क्या आप प्रसवपूर्व जांच पर गई हैं?'], ['विविध भोजन और डॉक्टर के बताए सप्लीमेंट जारी रखें। नए लक्षण स्वास्थ्यकर्मी को बताएं.', 'पहली तिमाही की प्रगति, रिपोर्ट और अगली जांच देखें.']],
    ['दूसरी तिमाही शुरू', 'हड्डियां, मांसपेशियां, चेहरे की बनावट और शरीर की हलचल विकसित होती है.', ['क्या कमर दर्द है?', 'क्या आप अधिक ऊर्जावान महसूस करती हैं?', 'क्या असामान्य सूजन है?', 'क्या आपने डॉक्टर से गतिविधि पर बात की है?'], ['प्रोटीन, आयरन, कैल्शियम, फाइबर और सुरक्षित तरल लें। केवल डॉक्टर की अनुमति वाली गतिविधि करें.', 'वजन और ब्लड प्रेशर रिकॉर्ड करें और जांच पर जाएं.']],
    ['शिशु का विकास और हलचल', 'सुनने और मस्तिष्क का विकास जारी रहता है; हलचल महसूस हो सकती है.', ['क्या आपने शिशु की हलचल महसूस की?', 'क्या कमर दर्द या पैर में ऐंठन है?', 'क्या आप प्रसवपूर्व जांच पर गई हैं?', 'क्या आपने ब्लड प्रेशर मापा है?'], ['प्रोटीन, आयरन और कैल्शियम वाला भोजन लें। तय किक-काउंट न करें; सामान्य हलचल में बदलाव बताएं.', 'अल्ट्रासाउंड के बारे में डॉक्टर से पूछें और रिपोर्ट सुरक्षित रखें.']],
    ['उन्नत गर्भावस्था देखभाल', 'मस्तिष्क और फेफड़े विकसित होते हैं; शिशु आवाजों पर प्रतिक्रिया दे सकता है.', ['क्या आपको शिशु की सामान्य हलचल पता है?', 'क्या हलचल कम या बदली है?', 'क्या ब्लड शुगर जांच हुई है?', 'क्या आपको पर्याप्त आराम मिल रहा है?'], ['प्रोटीन, कैल्शियम, आयरन और फाइबर वाला भोजन, सुरक्षित पानी और साफ भोजन तैयार करना अपनाएं.', 'जांच, स्क्रीनिंग और सप्लीमेंट समीक्षा के लिए जाएं.']],
    ['तीसरी तिमाही की तैयारी', 'मस्तिष्क और फेफड़े विकसित होते हैं और शरीर में वसा बढ़ती है.', ['क्या शिशु की हलचल कम हुई है?', 'क्या आपने प्रसव अस्पताल चुना है?', 'क्या आपने आपातकालीन संपर्क सेव किया है?', 'क्या आपने डॉक्टर से जन्म योजना पर बात की है?'], ['संतुलित भोजन और सुरक्षित तरल जारी रखें। सूजन, सिरदर्द या सांस की परेशानी बताएं.', 'परिवहन, अस्पताल संपर्क और अगली जांच तैयार रखें.']],
    ['अस्पताल सहायता', 'मस्तिष्क और फेफड़े विकसित होते हैं; शिशु सिर नीचे की स्थिति में आ सकता है.', ['क्या अस्पताल का नंबर सेव है?', 'क्या परिवहन की व्यवस्था है?', 'क्या आपने डॉक्टर से प्रसव की तैयारी पर बात की?', 'क्या पास की प्रसूति देखभाल खोजनी है?'], ['नियमित भोजन, पानी और डॉक्टर के बताए सप्लीमेंट जारी रखें। रिपोर्ट और अस्पताल बैग तैयार रखें.', 'आपातकालीन संपर्क तैयार रखें। नीचे लोकेशन टूल का उपयोग करें.']],
    ['प्रसव की तैयारी', 'शिशु पूर्ण अवधि के करीब है और मस्तिष्क व फेफड़े परिपक्व हो रहे हैं.', ['क्या संकुचन हो रहे हैं?', 'क्या पानी या खून आया है?', 'क्या शिशु की हलचल बदली है?', 'क्या अस्पताल का परिवहन तैयार है?'], ['डॉक्टर की पोषण सलाह मानें और खुद से दवा न लें। अस्पताल योजना और रिपोर्ट तैयार रखें.', 'चेतावनी संकेत पर 112 पर कॉल करें या अस्पताल जाएं.']],
  ],
};

const assessmentQuestions = [
  ['Have you confirmed your pregnancy through a medical test?', 'Have you consulted a gynecologist?', 'Are you experiencing nausea?', 'Are you experiencing vomiting?', 'Are you feeling unusually tired?', 'Are you experiencing breast tenderness?', 'Are you experiencing frequent urination?', 'Are you taking folic acid as recommended?', 'Are you experiencing abdominal pain?', 'Have you experienced vaginal bleeding?'],
  ['Are you experiencing morning sickness?', 'Are you experiencing frequent vomiting?', 'Are you experiencing dizziness?', 'Are you experiencing headaches?', 'Are you feeling tired?', 'Are you experiencing food aversions?', 'Are you drinking enough fluids?', 'Are you taking prescribed supplements?', 'Have you attended your antenatal appointment?', 'Have you experienced bleeding?'],
  ['Has your nausea reduced?', 'Are you experiencing headaches?', 'Are you experiencing constipation?', 'Are you experiencing abdominal discomfort?', 'Are you feeling unusually tired?', 'Are you taking prescribed supplements?', 'Have you attended your antenatal appointment?', 'Have you completed recommended blood tests?', 'Have you discussed first-trimester screening with your doctor?', 'Have you experienced bleeding?'],
  ['Are you experiencing back pain?', 'Are you experiencing heartburn?', 'Are you experiencing constipation?', 'Are you experiencing leg cramps?', 'Are you experiencing headaches?', 'Are you experiencing unusual swelling?', 'Are you sleeping comfortably?', 'Have you attended your scheduled checkup?', 'Are you following your nutrition plan?', 'Have you experienced bleeding or fluid leakage?'],
  ['Have you noticed baby movements?', 'Are you experiencing back pain?', 'Are you experiencing leg cramps?', 'Are you experiencing heartburn?', 'Are you experiencing swelling?', 'Are you sleeping comfortably?', 'Have you attended your antenatal appointment?', 'Have you completed your anomaly scan?', 'Have you recorded your current weight?', 'Have you experienced bleeding or fluid leakage?'],
  ['Have you noticed your baby’s usual movement pattern?', 'Have you noticed a reduction in movements?', 'Are you experiencing back pain?', 'Are you experiencing leg cramps?', 'Are you experiencing swelling?', 'Are you experiencing headaches?', 'Are you sleeping comfortably?', 'Have you attended your antenatal checkup?', 'Have you completed blood sugar screening?', 'Have you experienced bleeding or fluid leakage?'],
  ['Have you noticed your baby’s usual movement pattern?', 'Have you noticed reduced or changed movements?', 'Are you experiencing back pain?', 'Are you experiencing swelling?', 'Are you experiencing headaches?', 'Are you experiencing breathing difficulties?', 'Are you experiencing sleeping difficulties?', 'Have you attended your antenatal appointment?', 'Have you selected your delivery hospital?', 'Have you arranged transportation?', 'Have you experienced contractions?', 'Have you experienced bleeding or fluid leakage?'],
  ['Have you attended your latest antenatal appointment?', 'Have you noticed your baby’s usual movement pattern?', 'Have you noticed reduced movements?', 'Are you experiencing contractions?', 'Are you experiencing unusual swelling?', 'Are you experiencing headaches or visual changes?', 'Have you experienced fluid leakage?', 'Have you experienced bleeding?', 'Have you finalized your delivery hospital?', 'Have you prepared your hospital bag?'],
  ['Have you attended your latest doctor appointment?', 'Have you noticed your baby’s usual movements?', 'Have you noticed reduced movements?', 'Are you experiencing regular contractions?', 'Have you experienced fluid leakage?', 'Have you experienced bleeding?', 'Have you finalized your hospital?', 'Is your transportation ready?', 'Have you saved your Anganwadi contact?', 'Is your hospital bag ready?'],
];

const sonographyQuestions = [
  ['Have you undergone an ultrasound scan?', 'Scan date', 'Gestational age in report', 'Was a gestational sac identified?', 'Was a yolk sac identified?', 'Was an embryo identified?', 'Was cardiac activity reported?', 'Doctor’s observations'],
  ['Have you undergone the recommended ultrasound?', 'Gestational age in report', 'Was the embryo visible?', 'Was cardiac activity reported?', 'Crown-rump length (CRL)', 'Doctor’s observations'],
  ['Have you undergone the recommended first-trimester scan?', 'Gestational age', 'CRL', 'Was fetal cardiac activity reported?', 'Nuchal translucency (NT), if applicable', 'Nasal bone assessment, if applicable', 'Doctor’s conclusion'],
  ['Have you undergone an ultrasound this month?', 'Fetal heart rate', 'Gestational age', 'Was fetal growth assessed?', 'Placenta location', 'Was an anomaly scan recommended?'],
  ['Have you completed the anomaly scan?', 'Estimated fetal weight', 'Fetal heart rate', 'Placenta location', 'Amniotic fluid assessment', 'Was the baby’s anatomy assessed?', 'Doctor’s observations'],
  ['Have you undergone a recommended growth scan?', 'Estimated fetal weight', 'Fetal heart rate', 'Baby presentation, if reported', 'Placenta location', 'Amniotic fluid assessment', 'Doctor’s observations'],
  ['Have you undergone a growth scan?', 'Estimated fetal weight', 'Fetal heart rate', 'Fetal presentation', 'Placenta location', 'Amniotic fluid assessment', 'Doctor’s observations'],
  ['Estimated fetal weight', 'Fetal presentation', 'Fetal heart rate', 'Placenta location', 'Amniotic fluid assessment', 'Doctor’s observations'],
  ['Estimated fetal weight', 'Fetal presentation', 'Fetal heart rate', 'Placenta location', 'Amniotic fluid assessment', 'Doctor’s conclusion'],
];

function storageKey(month) {
  const user = JSON.parse(window.localStorage.getItem('janani_user') || '{}');
  return `janani_pregnancy_tracker_${user.id || user.mobile || user.email || 'local'}_${month}`;
}

export default function PregnancyTracker({ language, onSave }) {
  const text = labels[language] || labels.en;
  const content = monthContent[language] || monthContent.en;
  const [month, setMonth] = useState('');
  const [monthSaved, setMonthSaved] = useState(false);
  const [saved, setSaved] = useState(false);
  const [answers, setAnswers] = useState({});
  const [sonography, setSonography] = useState({});
  const [reportName, setReportName] = useState('');
  const [health, setHealth] = useState({ weight: '', bp: '', sleep: '', water: '', mood: '', notes: '' });
  const [checkInSaved, setCheckInSaved] = useState(false);
  const [healthSaved, setHealthSaved] = useState(false);
  const [checkInError, setCheckInError] = useState('');
  const [location, setLocation] = useState(null);
  const [tracking, setTracking] = useState(false);
  const [locationError, setLocationError] = useState('');
  const [locationBusy, setLocationBusy] = useState(false);
  const watchIdRef = useRef(null);
  const {
    facilities,
    loading: anganwadiLoading,
    error: anganwadiError,
    hasSearched: anganwadiSearched,
    refresh: refreshNearbyAnganwadis,
  } = useNearbyFacilities(location);
  const nearbyAnganwadis = facilities.filter((facility) => facility.type === 'anganwadi');

  const selected = useMemo(() => month ? content[Number(month) - 1] : null, [content, month]);

  useEffect(() => {
    if (!month) return;
    const stored = JSON.parse(window.localStorage.getItem(storageKey(month)) || '{}');
    setAnswers(stored.answers || {});
    setSonography(stored.sonography || {});
    setReportName(stored.reportName || '');
    setHealth(stored.health || { weight: '', bp: '', sleep: '', water: '', mood: '', notes: '' });
    setCheckInSaved(Boolean(stored.checkInSaved));
    setHealthSaved(Boolean(stored.healthSaved));
    setCheckInError('');
  }, [month]);

  const saveMonth = async (event) => {
    event.preventDefault();
    await onSave(month);
    setSaved(true);
    setMonthSaved(true);
  };

  const persist = (nextAnswers = answers, nextHealth = health, nextCheckInSaved = checkInSaved, nextHealthSaved = healthSaved, nextSonography = sonography, nextReportName = reportName) => {
    window.localStorage.setItem(storageKey(month), JSON.stringify({ answers: nextAnswers, health: nextHealth, sonography: nextSonography, reportName: nextReportName, checkInSaved: nextCheckInSaved, healthSaved: nextHealthSaved, updatedAt: new Date().toISOString() }));
  };

  const saveCheckIn = (event) => {
    event.preventDefault();
    if (Object.keys(answers).length < questions.length) {
      setCheckInError(text.answerAll);
      return;
    }
    setCheckInError('');
    const nextSaved = true;
    persist(answers, health, nextSaved, healthSaved, sonography, reportName);
    setCheckInSaved(true);
  };

  const saveHealth = (event) => {
    event.preventDefault();
    const nextSaved = true;
    persist(answers, health, checkInSaved, nextSaved, sonography, reportName);
    setHealthSaved(true);
  };

  const updateSonography = (key, value) => {
    const next = { ...sonography, [key]: value };
    setSonography(next);
    persist(answers, health, checkInSaved, healthSaved, next, reportName);
  };

  const getLocation = () => {
    setLocationError('');
    setLocation(null);
    if (!navigator.geolocation) {
      setLocationError(text.locationError);
      return;
    }
    setLocationBusy(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocation({ ...position.coords, recordedAt: new Date().toISOString() });
        refreshNearbyAnganwadis();
        setLocationBusy(false);
      },
      () => {
        setLocationError(text.locationError);
        setLocationBusy(false);
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
    );
  };

  const toggleTracking = () => {
    if (!navigator.geolocation) {
      setLocationError(text.locationError);
      return;
    }
    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
      setTracking(false);
      return;
    }
    setLocationError('');
    watchIdRef.current = navigator.geolocation.watchPosition((position) => {
      setLocation({ ...position.coords, recordedAt: new Date().toISOString() });
      setTracking(true);
    }, () => {
      if (watchIdRef.current !== null) navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
      setTracking(false);
      setLocationError(text.locationError);
    }, { enableHighAccuracy: true, timeout: 15000, maximumAge: 5000 });
    setTracking(true);
  };

  useEffect(() => () => {
    if (watchIdRef.current !== null) navigator.geolocation?.clearWatch(watchIdRef.current);
  }, []);

  const questions = assessmentQuestions[Number(month) - 1] || selected?.[2] || [];
  const scans = sonographyQuestions[Number(month) - 1] || [];
  const hasConcerningAnswer = questions.some((question, index) => {
    const lower = question.toLowerCase();
    return answers[index] === text.yes && /bleed|bleeding|fluid|pain|reduction|reduced|contraction|रक्त|खून|पानी|दर्द|कम|ಸ್ರಾವ|ರಕ್ತ|ನೀರು|ನೋವು|ಕಡಿಮ/.test(lower);
  });
  const pregnancyConfirmed = Object.values(answers).some((answer, index) => questions[index]?.toLowerCase().includes('confirm') && answer === text.yes);
 const openCurrentMap = () => {
  if (!location) {
    setLocationError(text.mapNeedsLocation);
    return;
  }

  window.open(
    `https://www.google.com/maps?q=${location.latitude},${location.longitude}`,
    '_blank',
    'noopener,noreferrer'
  );
};

  return <div className="pregnancy-tracker">
    <p>{text.intro}</p>
    <form className="pregnancy-month-form" onSubmit={saveMonth}>
      <label>{text.label}<select value={month} onChange={(event) => { setMonth(event.target.value); setSaved(false); setMonthSaved(false); }} required><option value="">{text.select}</option>{Array.from({ length: 9 }, (_, index) => <option key={index + 1} value={index + 1}>{text.month} {index + 1}</option>)}</select></label>
      <button className="primary-button" type="submit">{saved ? text.saved : text.save} <ArrowRight size={17} /></button>
    </form>
    {selected && monthSaved && <div className="pregnancy-dashboard">
      <div className="pregnancy-dashboard-heading"><span className="pregnancy-month-chip">{text.month} {month}</span><span className="section-kicker">{text.journey}</span><h3>{selected[0]}</h3><p>{selected[1]}</p></div>
      <section className="pregnancy-info-grid">
        <article className="pregnancy-info-card"><Baby size={20} /><h4>{text.baby}</h4><p>{selected[1]}</p><img className={`baby-growth-image growth-month-${month}`} src="/images/pregnancy/baby-growth.svg" alt={text.baby} /></article>
        <article className="pregnancy-info-card"><HeartPulse size={20} /><h4>{text.health}</h4><p>{text.checkIn}</p><ul>{questions.slice(0, 5).map((item) => <li key={item}>{item}</li>)}</ul></article>
        <article className="pregnancy-info-card"><Utensils size={20} /><h4>{text.nutrition}</h4><p>{selected[3][0]}</p></article>
        <article className="pregnancy-info-card"><CalendarDays size={20} /><h4>{text.reminders}</h4><p>{selected[3][1]}</p></article>
      </section>
      <form className="pregnancy-checkin" onSubmit={saveCheckIn}><div className="pregnancy-section-title"><Stethoscope size={19} /><h4>{text.checkIn}</h4></div>{questions.map((question, index) => <fieldset key={question}><legend>{index + 1}. {question}</legend><div className="pregnancy-answer-row">{[text.yes, text.no, text.notSure].map((answer) => <label key={answer}><input type="radio" name={`question-${index}`} value={answer} checked={answers[index] === answer} onChange={() => { const next = { ...answers, [index]: answer }; setAnswers(next); setCheckInSaved(false); setCheckInError(''); persist(next, health, false, healthSaved, sonography, reportName); }} />{answer}</label>)}</div></fieldset>)}{checkInError && <p className="form-error" role="alert">{checkInError}</p>}<button className="outline-button" type="submit"><Check size={16} />{checkInSaved ? text.savedCheckIn : text.saveCheckIn}</button></form>
      <section className="pregnancy-sonography"><div className="pregnancy-section-title"><NotebookPen size={19} /><h4>Sonography &amp; medical reports</h4></div><p className="optional-note">Enter only what your report or doctor has provided. Findings that are not visible early in pregnancy do not by themselves prove a problem.</p>{scans.map((field, index) => <label key={field}>{field}{index === 0 && field.toLowerCase().startsWith('have') ? <select value={sonography[index] || ''} onChange={(event) => updateSonography(index, event.target.value)}><option value="">Not answered</option><option>Yes</option><option>No</option><option>Not yet performed</option><option>Not applicable</option></select> : <input value={sonography[index] || ''} onChange={(event) => updateSonography(index, event.target.value)} placeholder="Not applicable / Not known" />}</label>)}<label>Upload ultrasound or medical report<input type="file" accept=".pdf,image/*" onChange={(event) => { const name = event.target.files?.[0]?.name || ''; setReportName(name); persist(answers, health, checkInSaved, healthSaved, sonography, name); }} /></label>{reportName && <small className="report-file-name">{reportName}</small>}</section>
      <form className="pregnancy-health-form" onSubmit={saveHealth}><div className="pregnancy-section-title"><Droplets size={19} /><h4>{text.healthTracking}</h4></div><div className="pregnancy-health-grid">{[['weight', text.weight, 'number'], ['bp', text.bp, 'text'], ['sleep', text.sleep, 'number'], ['water', text.water, 'number'], ['mood', text.mood, 'text']].map(([key, label, type]) => <label key={key}>{label}<input type={type} value={health[key]} onChange={(event) => { setHealth({ ...health, [key]: event.target.value }); setHealthSaved(false); }} /></label>)}</div><label>{text.notes}<textarea value={health.notes} onChange={(event) => { setHealth({ ...health, notes: event.target.value }); setHealthSaved(false); }} maxLength={1000} /></label><button className="outline-button" type="submit"><NotebookPen size={16} />{healthSaved ? text.notesSaved : text.saveNotes}</button></form>
      {checkInSaved && healthSaved && <section className="pregnancy-review"><Baby size={23} /><div><h4>{text.reviewTitle}</h4><p>{text.reviewText}</p>{hasConcerningAnswer && <strong>{text.reviewWarning}</strong>}<h4>{text.confirmation}</h4><p className={pregnancyConfirmed ? 'review-confirmed' : 'review-not-confirmed'}>{pregnancyConfirmed ? text.confirmed : text.notConfirmed}</p><h4>{text.babyStage}</h4><div className="baby-growth-illustration" aria-label={`${text.month} ${month} ${text.baby}`}><Baby size={52} /><span>{text.month} {month}</span></div><small>{text.stageText}</small></div></section>}
      <section className="pregnancy-warning"><AlertTriangle size={20} /><div><h4>{text.warning}</h4><p>{text.warningText}</p></div></section>
      <section className="pregnancy-location">
        <div className="pregnancy-section-title"><MapPin size={19} /><h4>{text.findHospital}</h4></div>
        <p>{text.locationReady}</p>
        <p className="nearby-location-note">{text.mapPrivacy}</p>
        <div className="pregnancy-location-actions">
          <button className="outline-button" type="button" onClick={getLocation} disabled={locationBusy}>
            {locationBusy ? text.locationLoading : text.location}
          </button>
          <button className="outline-button" type="button" onClick={toggleTracking}>
            {tracking ? text.stop : text.live}
          </button>
          <button className="primary-button" type="button" onClick={() => {
            if (location) {
              window.open(`https://www.google.com/maps/search/?api=1&query=${location.latitude},${location.longitude}+maternity+hospital`, '_blank', 'noopener,noreferrer');
            } else {
              getLocation();
            }
          }}>
            {text.findHospital}
          </button>
          <a
            className="outline-button"
            href={location
              ? `https://www.google.com/maps/search/?api=1&query=${location.latitude},${location.longitude}+Anganwadi`
              : 'https://www.google.com/maps/search/?api=1&query=Anganwadi+near+me'}
            target="_blank"
            rel="noopener noreferrer"
          >
            {text.findAnganwadiMap}
          </a>
          {location && <button className="outline-button" type="button" onClick={openCurrentMap}>{text.openMap}</button>}
        </div>
        {location && (
          <div className="location-details" role="status">
            <strong>{text.currentLocation}</strong>
            <span>{text.coordinates}: {location.latitude.toFixed(6)}, {location.longitude.toFixed(6)}</span>
            <span>{text.accuracy}: {Math.round(location.accuracy)} m</span>
            <span>{text.updated}: {new Date(location.recordedAt).toLocaleTimeString()}</span>
          </div>
        )}
        {tracking && <p role="status">{text.live} {text.currentLocation.toLowerCase()}.</p>}
        {locationError && <p className="form-error" role="alert">{locationError}</p>}
        <section className="nearby-facility-group">
          <h4>{text.findAnganwadi}</h4>
          {anganwadiLoading && <p role="status">{text.findingAnganwadi}</p>}
          {anganwadiError && <p className="form-error" role="alert">{anganwadiError}</p>}
          {location && anganwadiSearched && !anganwadiLoading && !anganwadiError && nearbyAnganwadis.length === 0 && <p>{text.noAnganwadi}</p>}
          {nearbyAnganwadis.length > 0 && (
            <div className="care-list">
              {nearbyAnganwadis.map((facility) => (
                <div key={facility.id}>
                  <strong>{facility.name}</strong>
                  {facility.address && <small>{facility.address}</small>}
                  <small>{facility.distanceKm < 1 ? `${Math.round(facility.distanceKm * 1000)} m` : `${facility.distanceKm.toFixed(1)} km`} away</small>
                  <a
                    className="outline-button"
                    href={`https://www.google.com/maps/dir/?api=1&destination=${facility.latitude},${facility.longitude}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {text.openAnganwadi}
                  </a>
                </div>
              ))}
            </div>
          )}
          <small className="nearby-location-note"><a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">© OpenStreetMap contributors</a>.</small>
        </section>
      </section>
      <section className="pregnancy-report"><ShieldCheck size={19} /><div><h4>{text.report}</h4><p>{text.reportText}</p></div></section>
    </div>}
  </div>;
}
