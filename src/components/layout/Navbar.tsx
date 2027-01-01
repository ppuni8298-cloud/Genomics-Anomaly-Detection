'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Menu, X, ArrowRight, Sparkles, Shield } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import LanguageSwitcher from '@/components/LanguageSwitcher';
import { DnaLoader } from '@/components/ui/DnaLoader';

export default function Navbar() {
  const router = useRouter();
  const { t } = useLanguage();
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [demoLoading, setDemoLoading] = useState<'researcher' | 'admin' | null>(null);
  const [user, setUser] = useState<{ name: string; email: string; role?: string } | null>(null);

  const handleDemoLogin = async (role: 'researcher' | 'admin') => {
    if (demoLoading) return;
    setDemoLoading(role);
    try {
      const res = await fetch('/api/auth/demo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role }),
      });
      if (res.ok) {
        router.push(role === 'admin' ? '/dashboard/admin' : '/dashboard');
        router.refresh();
      }
    } finally {
      setDemoLoading(null);
    }
  };

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll, { passive: true });

    fetch('/api/auth/me')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.user) setUser(data.user);
      })
      .catch(() => {});

    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header
      className={`fixed left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled ? 'top-3 px-4 sm:px-6' : 'top-4 px-4 sm:px-6'
      }`}
    >
      <div
        className={`max-w-7xl mx-auto px-4 sm:px-6 transition-all duration-300 rounded-full border backdrop-blur-2xl ${
          isScrolled
            ? 'bg-white/80 border-black/10 shadow-[0_16px_40px_-12px_rgba(0,0,0,0.12),inset_0_1px_0_rgba(255,255,255,0.9)]'
            : 'bg-white/60 border-black/[0.08] shadow-[0_8px_30px_-10px_rgba(0,0,0,0.06),inset_0_1px_0_rgba(255,255,255,0.85)]'
        }`}
      >
        <div className={`flex items-center justify-between transition-all duration-300 ${isScrolled ? 'h-14' : 'h-16'}`}>
          {/* Brand Logo */}
          <Link
            href="/"
            className="flex items-center gap-2.5 group focus:outline-none focus-visible:ring-2 focus-visible:ring-black rounded-full"
          >
            <div className="w-9 h-9 rounded-full overflow-hidden bg-white border border-black/15 flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
              <img src="/genomeai-logo.jpg" alt="GenomeAI Logo" className="w-full h-full object-cover" />
            </div>
            <span className="font-editorial text-2xl tracking-tight text-black leading-none">
              Genome<span className="italic text-zinc-500">AI</span>
              <sup className="text-[10px] font-ui font-medium text-zinc-500 ml-1">Spark</sup>
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav aria-label="Main Navigation" className="hidden lg:flex items-center gap-1 text-sm font-medium text-zinc-600">
            <Link href="/" className="px-3 py-1.5 rounded-full text-black bg-black/[0.05] transition-colors">
              {t('nav.home', 'Home')}
            </Link>
            <a href="#analyzer" className="px-3 py-1.5 rounded-full hover:text-black hover:bg-black/[0.04] transition-colors">
              {t('nav.analyzer', 'Live Analyzer')}
            </a>
            <a href="#about" className="px-3 py-1.5 rounded-full hover:text-black hover:bg-black/[0.04] transition-colors">
              {t('nav.about', 'About')}
            </a>
            <a href="#features" className="px-3 py-1.5 rounded-full hover:text-black hover:bg-black/[0.04] transition-colors">
              {t('nav.features', 'Features')}
            </a>
            <a href="#how-it-works" className="px-3 py-1.5 rounded-full hover:text-black hover:bg-black/[0.04] transition-colors">
              {t('nav.pipeline', 'Pipeline')}
            </a>
            {user && (
              <Link href="/dashboard" className="px-3 py-1.5 rounded-full text-black font-semibold hover:bg-black/[0.05] transition-colors">
                Dashboard
              </Link>
            )}
          </nav>

          {/* Quick Actions (always accessible) */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            <LanguageSwitcher compact tone="light" />
            {user ? (
              <Link
                href={user.role === 'admin' ? '/dashboard/admin' : '/dashboard'}
                className="btn-sheen inline-flex items-center gap-2 px-4 sm:px-5 py-2 text-xs sm:text-sm font-medium text-white bg-black rounded-full hover:bg-zinc-800 shadow-sm"
              >
                <span>{user.role === 'admin' ? 'Admin' : 'Dashboard'} ({user.name.split(' ')[0]})</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => handleDemoLogin('researcher')}
                  disabled={demoLoading !== null}
                  className="inline-flex items-center gap-1 px-2.5 sm:px-3 py-1.5 text-xs font-medium text-zinc-900 bg-black/[0.06] hover:bg-black/[0.1] rounded-full transition-colors cursor-pointer disabled:opacity-60"
                >
                  <Sparkles className="w-3 h-3" />
                  <span>{demoLoading === 'researcher' ? '...' : t('nav.demoUser', 'Demo User')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDemoLogin('admin')}
                  disabled={demoLoading !== null}
                  className="inline-flex items-center gap-1 px-2.5 sm:px-3 py-1.5 text-xs font-medium text-violet-900 bg-violet-100 hover:bg-violet-200 border border-violet-300/60 rounded-full transition-colors cursor-pointer disabled:opacity-60"
                >
                  <Shield className="w-3 h-3" />
                  <span>{demoLoading === 'admin' ? '...' : t('nav.demoAdmin', 'Demo Admin')}</span>
                </button>
                <Link
                  href="/login"
                  className="hidden sm:inline-flex px-3 py-1.5 text-sm font-medium text-zinc-700 hover:text-black rounded-full hover:bg-black/[0.04] transition-colors"
                >
                  {t('nav.login', 'Login')}
                </Link>
                <Link
                  href="/signup"
                  className="hidden sm:inline-flex btn-sheen items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-black rounded-full hover:bg-zinc-800 shadow-[0_6px_18px_-4px_rgba(0,0,0,0.28)]"
                >
                  <span>{t('nav.begin', 'Begin Journey')}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="md:hidden p-2 rounded-full text-black hover:bg-black/5 transition-colors"
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden pb-5 pt-2 border-t border-black/10 space-y-2">
            <div className="flex flex-col gap-1 text-sm font-medium text-zinc-700">
              <a href="#analyzer" onClick={() => setMobileMenuOpen(false)} className="px-3 py-2 rounded-xl hover:bg-black/5">Live Analyzer</a>
              <a href="#about" onClick={() => setMobileMenuOpen(false)} className="px-3 py-2 rounded-xl hover:bg-black/5">About</a>
              <a href="#features" onClick={() => setMobileMenuOpen(false)} className="px-3 py-2 rounded-xl hover:bg-black/5">Features</a>
              <a href="#how-it-works" onClick={() => setMobileMenuOpen(false)} className="px-3 py-2 rounded-xl hover:bg-black/5">Pipeline</a>
            </div>
            <div className="flex items-center gap-2 pt-2">
              {user ? (
                <Link href="/dashboard" className="w-full text-center py-2.5 rounded-full bg-black text-white text-sm font-medium">
                  Dashboard
                </Link>
              ) : (
                <>
                  <Link href="/login" className="flex-1 text-center py-2.5 rounded-full border border-black/15 text-black text-sm font-medium">
                    Login
                  </Link>
                  <Link href="/signup" className="flex-1 text-center py-2.5 rounded-full bg-black text-white text-sm font-medium">
                    Begin Journey
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </div>

      {demoLoading && (
        <div className="fixed inset-0 z-[70] bg-white/85 backdrop-blur-xl flex items-center justify-center px-4">
          <DnaLoader
            light
            label={demoLoading === 'admin' ? 'Launching Admin Governance Console...' : 'Launching Researcher Workspace...'}
            sublabel="Authenticating Encrypted Session & Loading Labs"
          />
        </div>
      )}
    </header>
  );
}
