'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Dna, ShieldCheck, Sparkles, FastForward, RotateCcw } from 'lucide-react';

interface InitStage {
  id: string;
  label: string;
  progress: number;
}

const STAGES: InitStage[] = [
  { id: 'init', label: 'Initializing GenomeAI', progress: 25 },
  { id: 'env', label: 'Loading scientific environment', progress: 55 },
  { id: 'auth', label: 'Establishing secure session', progress: 82 },
  { id: 'ready', label: 'Environment ready', progress: 100 },
];

function deterministicHash(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

export default function CinematicIntro() {
  const [visible, setVisible] = useState(false);
  const [stageIndex, setStageIndex] = useState(0);
  const [sessionStatus, setSessionStatus] = useState<string>('Verifying credentials...');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const particles = useMemo(() => {
    return Array.from({ length: 28 }, (_, i) => ({
      id: i,
      left: `${Math.round(deterministicHash(i + 1) * 94 + 3)}%`,
      top: `${Math.round(deterministicHash(i + 51) * 90 + 5)}%`,
      size: Math.round(deterministicHash(i + 101) * 4 + 2),
      delay: (deterministicHash(i + 151) * 1.4).toFixed(2),
    }));
  }, []);

  const finishIntro = useCallback(() => {
    try {
      sessionStorage.setItem('genome_intro_seen', '1');
    } catch {
      // Ignore storage errors in private mode
    }
    setVisible(false);
  }, []);

  const runInitialization = useCallback(async () => {
    setErrorMsg(null);
    setStageIndex(0);
    setSessionStatus('Verifying workspace runtime...');

    const hardTimeout = window.setTimeout(() => {
      setStageIndex(3);
      setSessionStatus('Workspace ready');
      window.setTimeout(() => finishIntro(), 260);
    }, 2800);

    try {
      await new Promise((r) => setTimeout(r, 280));
      setStageIndex(1);
      setSessionStatus('Preparing molecular & genomic modules...');

      await new Promise((r) => setTimeout(r, 320));
      setStageIndex(2);

      const res = await fetch('/api/auth/me', {
        signal: AbortSignal.timeout(1800),
        cache: 'no-store',
      });

      if (res.ok) {
        const data = await res.json().catch(() => null);
        if (data?.user?.email) {
          setSessionStatus(`Authenticated: ${data.user.email}`);
        } else {
          setSessionStatus('Guest research mode active');
        }
      } else {
        setSessionStatus('Public landing session active');
      }

      setStageIndex(3);
      window.clearTimeout(hardTimeout);
      window.setTimeout(() => finishIntro(), 350);
    } catch {
      window.clearTimeout(hardTimeout);
      setSessionStatus('Offline/Guest fallback ready');
      setStageIndex(3);
      window.setTimeout(() => finishIntro(), 350);
    }
  }, [finishIntro]);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let seen = false;
    try {
      seen = sessionStorage.getItem('genome_intro_seen') === '1';
    } catch {
      seen = false;
    }

    if (!seen && !reduced) {
      queueMicrotask(() => {
        setVisible(true);
        void runInitialization();
      });
    }

    const handleReplay = () => {
      try {
        sessionStorage.removeItem('genome_intro_seen');
      } catch {
        // ignore
      }
      setVisible(true);
      void runInitialization();
    };

    window.addEventListener('genomeai:replay-intro', handleReplay);
    return () => window.removeEventListener('genomeai:replay-intro', handleReplay);
  }, [runInitialization]);

  const currentStage = STAGES[stageIndex] ?? STAGES[0];

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.45, ease: 'easeOut' }}
          className="fixed inset-0 z-[100] bg-[#030712] text-white flex flex-col items-center justify-center overflow-hidden px-4"
          role="status"
          aria-live="polite"
        >
          {/* Ambient radial glow */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                'radial-gradient(circle at 50% 45%, rgba(34, 211, 238, 0.16), rgba(3, 7, 18, 0.96) 65%)',
            }}
          />

          {/* Lightweight GPU particle field */}
          <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
            {particles.map((p) => (
              <motion.span
                key={p.id}
                className="absolute rounded-full bg-cyan-400/50"
                style={{
                  left: p.left,
                  top: p.top,
                  width: p.size,
                  height: p.size,
                }}
                animate={{
                  opacity: [0.15, 0.8, 0.15],
                  y: [0, -14, 0],
                }}
                transition={{
                  duration: 2.8,
                  repeat: Infinity,
                  delay: Number(p.delay),
                  ease: 'easeInOut',
                }}
              />
            ))}
          </div>

          {/* Center DNA Helix Assembly + Brand Reveal */}
          <div className="relative z-10 flex flex-col items-center text-center max-w-md w-full">
            <motion.div
              initial={{ scale: 0.86, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.5 }}
              className="relative w-28 h-28 rounded-3xl bg-white/[0.04] border border-cyan-400/30 flex items-center justify-center shadow-[0_0_50px_-10px_rgba(34,211,238,0.45)] mb-6"
            >
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 10, repeat: Infinity, ease: 'linear' }}
                className="absolute inset-2 rounded-2xl border border-dashed border-cyan-400/30"
              />
              <Dna className="w-12 h-12 text-cyan-300" />
            </motion.div>

            <motion.div
              initial={{ y: 10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.45, delay: 0.1 }}
              className="space-y-1.5"
            >
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-cyan-500/10 border border-cyan-400/30 text-[10px] font-mono text-cyan-300 uppercase tracking-widest">
                <Sparkles className="w-3 h-3" />
                GenomeAI Platform
              </div>
              <h2 className="font-editorial text-3xl sm:text-4xl tracking-tight text-white">
                Beyond Sequence. <span className="italic text-cyan-300">Into Discovery.</span>
              </h2>
            </motion.div>

            {/* Real Initialization Progress */}
            <div className="w-full mt-7 space-y-2.5">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-cyan-200 flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" />
                  {currentStage.label}
                </span>
                <span className="text-slate-400">{currentStage.progress}%</span>
              </div>

              <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
                <motion.div
                  className="h-full bg-gradient-to-r from-cyan-400 via-sky-400 to-violet-400"
                  initial={{ width: '0%' }}
                  animate={{ width: `${currentStage.progress}%` }}
                  transition={{ duration: 0.35, ease: 'easeOut' }}
                />
              </div>

              <p className="text-[11px] font-mono text-slate-400">{sessionStatus}</p>
            </div>

            {errorMsg && (
              <div className="mt-4 flex items-center gap-2">
                <span className="text-xs text-rose-300">{errorMsg}</span>
                <button
                  type="button"
                  onClick={() => void runInitialization()}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/10 text-xs hover:bg-white/20 cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  Retry
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={finishIntro}
              className="mt-7 inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-mono text-slate-300 hover:text-white bg-white/5 hover:bg-white/10 border border-white/10 transition-colors cursor-pointer"
            >
              <span>Skip Introduction</span>
              <FastForward className="w-3.5 h-3.5" />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
