/* cspell:disable */
'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';

export type LangCode = 'en' | 'kn' | 'hi' | 'ta' | 'te';

export const LANGUAGES: Array<{ code: LangCode; label: string; short: string }> = [
  { code: 'en', label: 'English', short: 'EN' },
  { code: 'kn', label: 'ಕನ್ನಡ (Kannada)', short: 'KN' },
  { code: 'hi', label: 'हिन्दी (Hindi)', short: 'HI' },
  { code: 'ta', label: 'தமிழ் (Tamil)', short: 'TA' },
  { code: 'te', label: 'తెలుగు (Telugu)', short: 'TE' },
];

const DICT: Record<LangCode, Record<string, string>> = {
  en: {
    'nav.home': 'Home',
    'nav.analyzer': 'Live Analyzer',
    'nav.about': 'About',
    'nav.features': 'Features',
    'nav.pipeline': 'Pipeline',
    'nav.demoUser': 'Demo User',
    'nav.demoAdmin': 'Demo Admin',
    'nav.login': 'Login',
    'nav.begin': 'Begin Journey',
    'hero.ctaStart': 'Begin Analysis',
    'hero.ctaTry': 'Try Live Analyzer',
    'side.overview': 'Overview',
    'side.newAnalysis': 'New Analysis',
    'side.history': 'Analysis History',
    'side.anomalies': 'Anomaly Explorer',
    'side.chromosome': 'Chromosome Explorer',
    'side.aiLab': 'AI Model Lab',
    'side.copilot': 'AI Copilot',
    'side.experiments': 'Experiments & Audit',
    'side.datasets': 'Dataset Manager',
    'side.admin': 'Admin Console',
    'side.settings': 'Settings',
    'side.adminGroup': 'Admin Governance',
    'side.userGroup': 'Research Workspace',
    'admin.badge': 'Enterprise Governance · RBAC',
    'admin.title': 'Enterprise Admin Console',
    'admin.subtitle': 'Manage researcher accounts, role-based access control, and platform-wide audit telemetry.',
    'admin.totalAccounts': 'Total Accounts',
    'admin.experiments': 'Experiments',
    'admin.bookmarks': 'Bookmarks',
    'admin.recentEvents': 'Recent Events',
    'admin.registeredUsers': 'Registered Accounts & Roles',
    'admin.auditStream': 'Platform Audit Stream',
    'admin.switchToResearcher': 'Switch to Researcher',
    'admin.switchToAdmin': 'Switch to Admin',
    'admin.forbiddenTitle': '403 · Administrator Access Required',
    'admin.forbiddenDesc': 'Your current session has standard Researcher privileges. Sign in via Demo Admin to access organization-wide administration.',
    'dash.researcherMode': 'Researcher Workspace · Genomic Analysis & AI Labs',
    'dash.adminMode': 'Administrator Mode · Full Platform & Governance Access',
  },
  kn: {
    'nav.home': 'ಮುಖಪುಟ',
    'nav.analyzer': 'ಲೈವ್ ವಿಶ್ಲೇಷಕ',
    'nav.about': 'ಬಗ್ಗೆ',
    'nav.features': 'ವೈಶಿಷ್ಟ್ಯಗಳು',
    'nav.pipeline': 'ಪೈಪ್‌ಲೈನ್',
    'nav.demoUser': 'ಡೆಮೊ ಬಳಕೆದಾರ',
    'nav.demoAdmin': 'ಡೆಮೊ ನಿರ್ವಾಹಕ',
    'nav.login': 'ಲಾಗಿನ್',
    'nav.begin': 'ಪ್ರಾರಂಭಿಸಿ',
    'hero.ctaStart': 'ವಿಶ್ಲೇಷಣೆ ಪ್ರಾರಂಭಿಸಿ',
    'hero.ctaTry': 'ಲೈವ್ ವಿಶ್ಲೇಷಕ ನೋಡಿ',
    'side.overview': 'ಅವಲೋಕನ',
    'side.newAnalysis': 'ಹೊಸ ವಿಶ್ಲೇಷಣೆ',
    'side.history': 'ಇತಿಹಾಸ',
    'side.anomalies': 'ಅಸಂಗತತೆ ಶೋಧಕ',
    'side.chromosome': 'ಕ್ರೋಮೋಸೋಮ್ ಶೋಧಕ',
    'side.aiLab': 'AI ಮಾಡೆಲ್ ಲ್ಯಾಬ್',
    'side.copilot': 'AI ಕೋಪೈಲಟ್',
    'side.experiments': 'ಪ್ರಯೋಗಗಳು ಮತ್ತು ಆಡಿಟ್',
    'side.datasets': 'ಡೇಟಾಸೆಟ್ ನಿರ್ವಾಹಕ',
    'side.admin': 'ನಿರ್ವಾಹಕ ಕನ್ಸೋಲ್',
    'side.settings': 'ಸೆಟ್ಟಿಂಗ್‌ಗಳು',
    'side.adminGroup': 'ನಿರ್ವಾಹಕ ಆಡಳಿತ',
    'side.userGroup': 'ಸಂಶೋಧನಾ ಕಾರ್ಯಕ್ಷೇತ್ರ',
    'admin.badge': 'ಎಂಟರ್‌ಪ್ರೈಸ್ ಆಡಳಿತ · RBAC',
    'admin.title': 'ಎಂಟರ್‌ಪ್ರೈಸ್ ನಿರ್ವಾಹಕ ಕನ್ಸೋಲ್',
    'admin.subtitle': 'ಸಂಶೋಧಕರ ಖಾತೆಗಳು, ಪಾತ್ರ ಆಧಾರಿತ ಪ್ರವೇಶ ಮತ್ತು ಪ್ಲಾಟ್‌ಫಾರ್ಮ್ ಆಡಿಟ್ ಅನ್ನು ನಿರ್ವಹಿಸಿ.',
    'admin.totalAccounts': 'ಒಟ್ಟು ಖಾತೆಗಳು',
    'admin.experiments': 'ಪ್ರಯೋಗಗಳು',
    'admin.bookmarks': 'ಬುಕ್‌ಮಾರ್ಕ್‌ಗಳು',
    'admin.recentEvents': 'ಇತ್ತೀಚಿನ ಘಟನೆಗಳು',
    'admin.registeredUsers': 'ನೋಂದಾಯಿತ ಖಾತೆಗಳು ಮತ್ತು ಪಾತ್ರಗಳು',
    'admin.auditStream': 'ಪ್ಲಾಟ್‌ಫಾರ್ಮ್ ಆಡಿಟ್ ಸ್ಟ್ರೀಮ್',
    'admin.switchToResearcher': 'ಸಂಶೋಧಕರಿಗೆ ಬದಲಾಯಿಸಿ',
    'admin.switchToAdmin': 'ನಿರ್ವಾಹಕರಿಗೆ ಬದಲಾಯಿಸಿ',
    'admin.forbiddenTitle': '403 · ನಿರ್ವಾಹಕರ ಪ್ರವೇಶ ಅಗತ್ಯವಿದೆ',
    'admin.forbiddenDesc': 'ನಿಮ್ಮ ಪ್ರಸ್ತುತ ಸೆಷನ್ ಸಂಶೋಧಕರ ಹಕ್ಕುಗಳನ್ನು ಹೊಂದಿದೆ. ಆಡಳಿತಕ್ಕಾಗಿ ಡೆಮೊ ನಿರ್ವಾಹಕರಾಗಿ ಲಾಗಿನ್ ಮಾಡಿ.',
    'dash.researcherMode': 'ಸಂಶೋಧನಾ ಕಾರ್ಯಕ್ಷೇತ್ರ · ಜೀನೋಮಿಕ್ ವಿಶ್ಲೇಷಣೆ ಮತ್ತು AI ಲ್ಯಾಬ್',
    'dash.adminMode': 'ನಿರ್ವಾಹಕ ಮೋಡ್ · ಸಂಪೂರ್ಣ ಪ್ಲಾಟ್‌ಫಾರ್ಮ್ ಮತ್ತು ಆಡಳಿತ ಪ್ರವೇಶ',
  },
  hi: {
    'nav.home': 'होम',
    'nav.analyzer': 'लाइव विश्लेषक',
    'nav.about': 'परिचय',
    'nav.features': 'सुविधाएँ',
    'nav.pipeline': 'पाइपलाइन',
    'nav.demoUser': 'डेमो उपयोगकर्ता',
    'nav.demoAdmin': 'डेमो एडमिन',
    'nav.login': 'लॉगिन',
    'nav.begin': 'शुरू करें',
    'hero.ctaStart': 'विश्लेषण शुरू करें',
    'hero.ctaTry': 'लाइव विश्लेषक देखें',
    'side.overview': 'अवलोकन',
    'side.newAnalysis': 'नया विश्लेषण',
    'side.history': 'इतिहास',
    'side.anomalies': 'विसंगति एक्सप्लोरर',
    'side.chromosome': 'क्रोमोसोम एक्सप्लोरर',
    'side.aiLab': 'AI मॉडल लैब',
    'side.copilot': 'AI कोपायलट',
    'side.experiments': 'प्रयोग और ऑडिट',
    'side.datasets': 'डेटासेट प्रबंधक',
    'side.admin': 'एडमिन कंसोल',
    'side.settings': 'सेटिंग्स',
    'side.adminGroup': 'एडमिन प्रशासन',
    'side.userGroup': 'शोध कार्यक्षेत्र',
    'admin.badge': 'एंटरप्राइज प्रशासन · RBAC',
    'admin.title': 'एंटरप्राइज एडमिन कंसोल',
    'admin.subtitle': 'शोधकर्ता खातों, भूमिका-आधारित एक्सेस और प्लेटफ़ॉर्म ऑडिट को प्रबंधित करें।',
    'admin.totalAccounts': 'कुल खाते',
    'admin.experiments': 'प्रयोग',
    'admin.bookmarks': 'बुकमार्क',
    'admin.recentEvents': 'हाल की घटनाएँ',
    'admin.registeredUsers': 'पंजीकृत खाते और भूमिकाएँ',
    'admin.auditStream': 'प्लेटफ़ॉर्म ऑडिट स्ट्रीम',
    'admin.switchToResearcher': 'शोधकर्ता पर स्विच करें',
    'admin.switchToAdmin': 'एडमिन पर स्विच करें',
    'admin.forbiddenTitle': '403 · एडमिन एक्सेस आवश्यक',
    'admin.forbiddenDesc': 'आपके वर्तमान सत्र में शोधकर्ता अधिकार हैं। प्रशासन के लिए डेमो एडमिन से लॉगिन करें।',
    'dash.researcherMode': 'शोध कार्यक्षेत्र · जीनोमिक विश्लेषण और AI लैब',
    'dash.adminMode': 'एडमिन मोड · पूर्ण प्लेटफ़ॉर्म और प्रशासन एक्सेस',
  },
  ta: {
    'nav.home': 'முகப்பு',
    'nav.analyzer': 'நேரடி பகுப்பாய்வி',
    'nav.about': 'பற்றி',
    'nav.features': 'அம்சங்கள்',
    'nav.pipeline': 'செயல்முறை',
    'nav.demoUser': 'டெமோ பயனர்',
    'nav.demoAdmin': 'டெமோ நிர்வாகி',
    'nav.login': 'உள்நுழைக',
    'nav.begin': 'தொடங்குக',
    'hero.ctaStart': 'பகுப்பாய்வைத் தொடங்கு',
    'hero.ctaTry': 'நேரடி பகுப்பாய்வி',
    'side.overview': 'கண்ணோட்டம்',
    'side.newAnalysis': 'புதிய பகுப்பாய்வு',
    'side.history': 'வரலாறு',
    'side.anomalies': 'முரண்பாடு ஆய்வாளர்',
    'side.chromosome': 'குரோமோசோம் ஆய்வாளர்',
    'side.aiLab': 'AI மாதிரி ஆய்வகம்',
    'side.copilot': 'AI கோபைலட்',
    'side.experiments': 'சோதனைகள் & தணிக்கை',
    'side.datasets': 'தரவுத்தொகுப்பு',
    'side.admin': 'நிர்வாக கன்சோல்',
    'side.settings': 'அமைப்புகள்',
    'side.adminGroup': 'நிர்வாக மேலாண்மை',
    'side.userGroup': 'ஆராய்ச்சி பணியிடம்',
    'admin.badge': 'நிறுவன நிர்வாகம் · RBAC',
    'admin.title': 'நிறுவன நிர்வாக கன்சோல்',
    'admin.subtitle': 'ஆராய்ச்சியாளர் கணக்குகள், பங்கு அடிப்படையிலான அணுகல் மற்றும் தணிக்கை பதிவுகளை நிர்வகிக்கவும்.',
    'admin.totalAccounts': 'மொத்த கணக்குகள்',
    'admin.experiments': 'சோதனைகள்',
    'admin.bookmarks': 'புக்மார்க்குகள்',
    'admin.recentEvents': 'சமீபத்திய நிகழ்வுகள்',
    'admin.registeredUsers': 'பதிவு செய்யப்பட்ட கணக்குகள்',
    'admin.auditStream': 'தணிக்கை ஓட்டம்',
    'admin.switchToResearcher': 'ஆராய்ச்சியாளராக மாற்று',
    'admin.switchToAdmin': 'நிர்வாகியாக மாற்று',
    'admin.forbiddenTitle': '403 · நிர்வாகி அணுகல் தேவை',
    'admin.forbiddenDesc': 'உங்கள் தற்போதைய அமர்வு ஆராய்ச்சியாளர் உரிமைகளைக் கொண்டுள்ளது. நிர்வாகத்திற்கு டெமோ நிர்வாகி மூலம் உள்நுழையவும்.',
    'dash.researcherMode': 'ஆராய்ச்சி பணியிடம் · மரபணு பகுப்பாய்வு & AI ஆய்வகம்',
    'dash.adminMode': 'நிர்வாக முறை · முழு தள மற்றும் நிர்வாக அணுகல்',
  },
  te: {
    'nav.home': 'హోమ్',
    'nav.analyzer': 'లైవ్ విశ్లేషకి',
    'nav.about': 'గురించి',
    'nav.features': 'ఫీచర్లు',
    'nav.pipeline': 'పైప్‌లైన్',
    'nav.demoUser': 'డెమో యూజర్',
    'nav.demoAdmin': 'డెమో అడ్మిన్',
    'nav.login': 'లాగిన్',
    'nav.begin': 'ప్రారంభించండి',
    'hero.ctaStart': 'విశ్లేషణ ప్రారంభించండి',
    'hero.ctaTry': 'లైవ్ విశ్లేషకి చూడండి',
    'side.overview': 'అవలోకనం',
    'side.newAnalysis': 'కొత్త విశ్లేషణ',
    'side.history': 'చరిత్ర',
    'side.anomalies': 'అసంగతి అన్వేషకుడు',
    'side.chromosome': 'క్రోమోజోమ్ అన్వేషకుడు',
    'side.aiLab': 'AI మోడల్ ల్యాబ్',
    'side.copilot': 'AI కోపైలట్',
    'side.experiments': 'ప్రయోగాలు & ఆడిట్',
    'side.datasets': 'డేటాసెట్ మేనేజర్',
    'side.admin': 'అడ్మిన్ కన్సోల్',
    'side.settings': 'సెట్టింగులు',
    'side.adminGroup': 'అడ్మిన్ పాలన',
    'side.userGroup': 'పరిశోధన కార్యక్షేత్రం',
    'admin.badge': 'ఎంటర్‌ప్రైజ్ పాలన · RBAC',
    'admin.title': 'ఎంటర్‌ప్రైజ్ అడ్మిన్ కన్సోల్',
    'admin.subtitle': 'పరిశోధకుల ఖాతాలు, పాత్ర ఆధారిత యాక్సెస్ మరియు ప్లాట్‌ఫారమ్ ఆడిట్‌ను నిర్వహించండి.',
    'admin.totalAccounts': 'మొత్తం ఖాతాలు',
    'admin.experiments': 'ప్రయోగాలు',
    'admin.bookmarks': 'బుక్‌మార్క్‌లు',
    'admin.recentEvents': 'ఇటీవలి సంఘటనలు',
    'admin.registeredUsers': 'నమోదైన ఖాతాలు & పాత్రలు',
    'admin.auditStream': 'ప్లాట్‌ఫారమ్ ఆడిట్ స్ట్రీమ్',
    'admin.switchToResearcher': 'పరిశోధకుడికి మార్చండి',
    'admin.switchToAdmin': 'అడ్మిన్‌కు మార్చండి',
    'admin.forbiddenTitle': '403 · అడ్మిన్ యాక్సెస్ అవసరం',
    'admin.forbiddenDesc': 'మీ ప్రస్తుత సెషన్‌కు పరిశోధకుడి హక్కులు ఉన్నాయి. నిర్వహణ కోసం డెమో అడ్మిన్‌తో లాగిన్ అవ్వండి.',
    'dash.researcherMode': 'పరిశోధన కార్యక్షేత్రం · జన్యు విశ్లేషణ & AI ల్యాబ్',
    'dash.adminMode': 'అడ్మిన్ మోడ్ · పూర్తి ప్లాట్‌ఫారమ్ & పాలన యాక్సెస్',
  },
};

interface LanguageContextType {
  lang: LangCode;
  setLang: (code: LangCode) => void;
  t: (key: string, fallback?: string) => string;
}

const LanguageContext = createContext<LanguageContextType>({
  lang: 'en',
  setLang: () => {},
  t: (key, fallback) => fallback || key,
});

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<LangCode>('en');

  useEffect(() => {
    queueMicrotask(() => {
      try {
        const saved = localStorage.getItem('genome_lang') as LangCode | null;
        if (saved && DICT[saved]) setLangState(saved);
      } catch {}
    });
  }, []);

  const setLang = (code: LangCode) => {
    setLangState(code);
    try {
      localStorage.setItem('genome_lang', code);
    } catch {}
  };

  const t = (key: string, fallback?: string) => {
    return DICT[lang]?.[key] ?? DICT.en[key] ?? fallback ?? key;
  };

  return (
    <LanguageContext.Provider value={{ lang, setLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
