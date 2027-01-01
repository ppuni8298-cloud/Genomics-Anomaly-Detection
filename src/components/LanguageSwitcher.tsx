'use client';

import React from 'react';
import { Globe } from 'lucide-react';
import { LANGUAGES, useLanguage, type LangCode } from '@/context/LanguageContext';
import { useTheme } from '@/context/ThemeContext';

export default function LanguageSwitcher({
  compact = false,
  tone = 'auto',
}: {
  compact?: boolean;
  tone?: 'auto' | 'light';
}) {
  const { lang, setLang } = useLanguage();
  const { theme } = useTheme();
  const isLightSurface = tone === 'light' || theme === 'light';

  return (
    <div
      className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs border transition-colors ${
        isLightSurface
          ? 'bg-black/[0.05] border-black/15 text-zinc-900'
          : 'bg-[#0B1026] border-[#28D7FF]/30 text-[#F8FAFC]'
      }`}
    >
      <Globe className={`w-3.5 h-3.5 shrink-0 ${isLightSurface ? 'text-zinc-700' : 'text-[#28D7FF]'}`} />
      <select
        aria-label="Select language"
        value={lang}
        onChange={(e) => setLang(e.target.value as LangCode)}
        className={`bg-transparent font-medium focus:outline-none cursor-pointer pr-1 ${
          isLightSurface ? 'text-zinc-900' : 'text-[#F8FAFC]'
        }`}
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
