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
    'side.aiLab': 'AI Model Lab',
    'side.copilot': 'AI Copilot',
    'side.experiments': 'Experiments & Audit',
    'side.datasets': 'Dataset Manager',
    'side.admin': 'Admin Console',
    'side.settings': 'Settings',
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
    'side.aiLab': 'AI ಮಾಡೆಲ್ ಲ್ಯಾಬ್',
    'side.copilot': 'AI ಕೋಪೈಲಟ್',
    'side.experiments': 'ಪ್ರಯೋಗಗಳು ಮತ್ತು ಆಡಿಟ್',
    'side.datasets': 'ಡೇಟಾಸೆಟ್ ನಿರ್ವಾಹಕ',
    'side.admin': 'ನಿರ್ವಾಹಕ ಕನ್ಸೋಲ್',
    'side.settings': 'ಸೆಟ್ಟಿಂಗ್‌ಗಳು',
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
    'side.aiLab': 'AI मॉडल लैब',
    'side.copilot': 'AI कोपायलट',
    'side.experiments': 'प्रयोग और ऑडिट',
    'side.datasets': 'डेटासेट प्रबंधक',
    'side.admin': 'एडमिन कंसोल',
    'side.settings': 'सेटिंग्स',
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
    'side.aiLab': 'AI மாதிரி ஆய்வகம்',
    'side.copilot': 'AI கோபைலட்',
    'side.experiments': 'சோதனைகள் & தணிக்கை',
    'side.datasets': 'தரவுத்தொகுப்பு',
    'side.admin': 'நிர்வாக கன்சோல்',
    'side.settings': 'அமைப்புகள்',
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
    'side.aiLab': 'AI మోడల్ ల్యాబ్',
    'side.copilot': 'AI కోపైలట్',
    'side.experiments': 'ప్రయోగాలు & ఆడిట్',
    'side.datasets': 'డేటాసెట్ మేనేజర్',
    'side.admin': 'అడ్మిన్ కన్సోల్',
    'side.settings': 'సెట్టింగులు',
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
    try {
      const saved = localStorage.getItem('genome_lang') as LangCode | null;
      if (saved && DICT[saved]) setLangState(saved);
    } catch {}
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
