'use client';

import React from 'react';
import { Globe } from 'lucide-react';
import { LANGUAGES, useLanguage, type LangCode } from '@/context/LanguageContext';

export default function LanguageSwitcher({ compact = false }: { compact?: boolean }) {
  const { lang, setLang } = useLanguage();

  return (
    <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/[0.05] border border-black/10 text-xs">
      <Globe className="w-3.5 h-3.5 text-zinc-600 shrink-0" />
      <select
        aria-label="Select language"
        value={lang}
        onChange={(e) => setLang(e.target.value as LangCode)}
        className="bg-transparent text-zinc-900 font-medium focus:outline-none cursor-pointer pr-1"
      >
        {LANGUAGES.map((l) => (
          <option key={l.code} value={l.code} className="text-zinc-900 bg-white">
            {compact ? l.short : l.label}
          </option>
        ))}
      </select>
    </div>
  );
}
