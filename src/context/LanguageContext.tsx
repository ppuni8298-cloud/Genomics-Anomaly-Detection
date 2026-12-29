'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';

export type LangCode = 'en' | 'es' | 'fr' | 'hi';

export const LANGUAGES: Array<{ code: LangCode; label: string; short: string }> = [
  { code: 'en', label: 'English', short: 'EN' },
  { code: 'es', label: 'Español', short: 'ES' },
  { code: 'fr', label: 'Français', short: 'FR' },
  { code: 'hi', label: 'हिन्दी', short: 'HI' },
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
  es: {
    'nav.home': 'Inicio',
    'nav.analyzer': 'Analizador',
    'nav.about': 'Acerca',
    'nav.features': 'Funciones',
    'nav.pipeline': 'Pipeline',
    'nav.demoUser': 'Usuario Demo',
    'nav.demoAdmin': 'Admin Demo',
    'nav.login': 'Entrar',
    'nav.begin': 'Comenzar',
    'hero.ctaStart': 'Iniciar Análisis',
    'hero.ctaTry': 'Probar Analizador',
    'side.overview': 'Resumen',
    'side.newAnalysis': 'Nuevo Análisis',
    'side.history': 'Historial',
    'side.anomalies': 'Explorador Anomalías',
    'side.aiLab': 'Laboratorio IA',
    'side.copilot': 'Copiloto IA',
    'side.experiments': 'Experimentos',
    'side.datasets': 'Conjuntos de Datos',
    'side.admin': 'Consola Admin',
    'side.settings': 'Ajustes',
  },
  fr: {
    'nav.home': 'Accueil',
    'nav.analyzer': 'Analyseur',
    'nav.about': 'À propos',
    'nav.features': 'Fonctions',
    'nav.pipeline': 'Pipeline',
    'nav.demoUser': 'Démo Chercheur',
    'nav.demoAdmin': 'Démo Admin',
    'nav.login': 'Connexion',
    'nav.begin': 'Commencer',
    'hero.ctaStart': 'Lancer l’analyse',
    'hero.ctaTry': 'Tester l’analyseur',
    'side.overview': 'Aperçu',
    'side.newAnalysis': 'Nouvelle Analyse',
    'side.history': 'Historique',
    'side.anomalies': 'Explorateur',
    'side.aiLab': 'Labo IA',
    'side.copilot': 'Copilote IA',
    'side.experiments': 'Expériences',
    'side.datasets': 'Jeux de données',
    'side.admin': 'Console Admin',
    'side.settings': 'Paramètres',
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
