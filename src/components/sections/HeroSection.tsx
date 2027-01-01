'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';
import { motion, AnimatePresence } from 'framer-motion';
import { DnaLoader } from '@/components/ui/DnaLoader';
import {
  ArrowRight,
  Activity,
  ShieldCheck,
  AlertTriangle,
  Database,
  ChevronDown,
  Pause,
  Play,
  Sparkles,
  Copy,
  Check,
  Shuffle,
  Download,
  Upload,
  Dna,
} from 'lucide-react';

const DnaHelixCanvas = dynamic(() => import('../3d/DnaHelixCanvas'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[360px] sm:h-[420px] flex items-center justify-center">
      <div className="flex flex-col items-center gap-3">
        <div className="w-10 h-10 rounded-full border-2 border-black/15 border-t-black animate-spin" />
        <span className="text-xs font-mono text-zinc-600">Initializing 3D Helix...</span>
      </div>
    </div>
  ),
});

const VIDEO_SRC =
  'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260328_083109_283f3553-e28f-428b-a723-d639c617eb2b.mp4';

const HEADLINE_WORDS: Array<{ text: string; italic?: boolean }> = [
  { text: 'Decode' },
  { text: 'Complexity.', italic: true },
  { text: 'Discover' },
  { text: 'Intelligence.', italic: true },
];

const CODON_TABLE: Record<string, string> = {
  TTT:'Phe',TTC:'Phe',TTA:'Leu',TTG:'Leu',CTT:'Leu',CTC:'Leu',CTA:'Leu',CTG:'Leu',
  ATT:'Ile',ATC:'Ile',ATA:'Ile',ATG:'Met',GTT:'Val',GTC:'Val',GTA:'Val',GTG:'Val',
  TCT:'Ser',TCC:'Ser',TCA:'Ser',TCG:'Ser',CCT:'Pro',CCC:'Pro',CCA:'Pro',CCG:'Pro',
  ACT:'Thr',ACC:'Thr',ACA:'Thr',ACG:'Thr',GCT:'Ala',GCC:'Ala',GCA:'Ala',GCG:'Ala',
  TAT:'Tyr',TAC:'Tyr',TAA:'STOP',TAG:'STOP',CAT:'His',CAC:'His',CAA:'Gln',CAG:'Gln',
  AAT:'Asn',AAC:'Asn',AAA:'Lys',AAG:'Lys',GAT:'Asp',GAC:'Asp',GAA:'Glu',GAG:'Glu',
  TGT:'Cys',TGC:'Cys',TGA:'STOP',TGG:'Trp',CGT:'Arg',CGC:'Arg',CGA:'Arg',CGG:'Arg',
  AGT:'Ser',AGC:'Ser',AGA:'Arg',AGG:'Arg',GGT:'Gly',GGC:'Gly',GGA:'Gly',GGG:'Gly',
};

const SAMPLE_PRESETS = [
  {
    id: 'normal',
    label: 'BRCA1 Baseline',
    seq: 'ATGCGATAGCTAGCTGATCGATCGTAGCTAGCTAGCATCGATCGTAGCTAG',
  },
  {
    id: 'gc-spike',
    label: 'GC-Spike Anomaly',
    seq: 'GCGCGCGGCGCCGCGCGGCGGCCGCGCGCGGCGCGCGGCGGCCGCGCGCG',
  },
  {
    id: 'at-outlier',
    label: 'AT-Rich Outlier',
    seq: 'ATATAAATTTAAATTAATTAAATTTTAAAATTTAAATAAATTTAAATTAA',
  },
];

export default function HeroSection() {
  const router = useRouter();
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isVideoPaused, setIsVideoPaused] = useState(false);
  const [launchingWorkspace, setLaunchingWorkspace] = useState(false);
  const [sequenceInput, setSequenceInput] = useState(SAMPLE_PRESETS[0].seq);
  const [activePreset, setActivePreset] = useState(SAMPLE_PRESETS[0].id);
  const [copiedFasta, setCopiedFasta] = useState(false);

  const handleRandomize = () => {
    const bases = ['A', 'T', 'G', 'C'];
    let out = '';
    for (let i = 0; i < 50; i++) {
      out += bases[Math.floor(Math.random() * 4)];
    }
    setActivePreset('custom');
    setSequenceInput(out);
  };

  const handleCopyFasta = () => {
    const fasta = `>GenomeAI_Sample | GC=${metrics.gc}% | Score=${metrics.score}\n${sequenceInput.toUpperCase()}`;
    navigator.clipboard?.writeText(fasta).then(() => {
      setCopiedFasta(true);
      setTimeout(() => setCopiedFasta(false), 1800);
    }).catch(() => {});
  };

  // Live genomic sequence metrics (real-world molecular calculations)
  const metrics = (() => {
    const clean = sequenceInput.toUpperCase().replace(/[^ATGC]/g, '');
    const len = clean.length || 1;
    let a = 0, t = 0, g = 0, c = 0, cg = 0;
    for (let i = 0; i < clean.length; i++) {
      const ch = clean[i];
      if (ch === 'A') a++;
      else if (ch === 'T') t++;
      else if (ch === 'G') g++;
      else if (ch === 'C') {
        c++;
        if (clean[i + 1] === 'G') cg++;
      }
    }
    const gc = Math.round(((g + c) / len) * 100);
    // Melting Temp (Tm): Wallace rule for <14bp, standard GC formula for >=14bp
    const tm =
      clean.length < 14
        ? 2 * (a + t) + 4 * (g + c)
        : Number((64.9 + (41 * (g + c - 16.4)) / len).toFixed(1));
    // CpG Observed / Expected ratio (biomarker for CpG islands: >0.60)
    const expectedCpg = (c * g) / len;
    const cpgRatio = expectedCpg > 0 ? Number((cg / expectedCpg).toFixed(2)) : 0;
    // Reverse complement & mRNA transcription
    const compMap: Record<string, string> = { A: 'T', T: 'A', G: 'C', C: 'G' };
    const revComp = clean
      .split('')
      .reverse()
      .map((ch) => compMap[ch] || ch)
      .join('');
    const mrna = clean.replace(/T/g, 'U');

    const deviation = Math.abs(gc - 50) / 50;
    const score = Number((0.12 + deviation * 0.82).toFixed(2));
    const isAnomaly = gc > 68 || gc < 32 || cpgRatio > 1.35;

    // Real-time Codon -> Amino Acid Translation (first 12 codons)
    const codons: Array<{ codon: string; aa: string }> = [];
    for (let i = 0; i + 2 < clean.length && codons.length < 12; i += 3) {
      const codon = clean.slice(i, i + 3);
      codons.push({ codon, aa: CODON_TABLE[codon] || 'Xaa' });
    }
    const startCodons = (clean.match(/ATG/g) || []).length;

    // Shannon Entropy (0..2.00 bits) & Restriction Enzyme / Motif Scanner
    let entropy = 0;
    for (const count of [a, t, g, c]) {
      if (count > 0) {
        const p = count / len;
        entropy -= p * Math.log2(p);
      }
    }
    const entropyBits = Number(entropy.toFixed(2));
    const motifDefs = [
      { name: 'EcoRI', seq: 'GAATTC' },
      { name: 'BamHI', seq: 'GGATCC' },
      { name: 'HindIII', seq: 'AAGCTT' },
      { name: 'NotI', seq: 'GCGGCCGC' },
      { name: 'CpG Island', seq: 'CGCG' },
      { name: 'TATA Box', seq: 'TATAAA' },
    ];
    const motifs: Array<{ name: string; pos: number }> = [];
    for (const m of motifDefs) {
      const idx = clean.indexOf(m.seq);
      if (idx !== -1) motifs.push({ name: m.name, pos: idx + 1 });
    }

    return {
      len: clean.length,
      a, t, g, c, gc, tm, cpgRatio, revComp, mrna, score, isAnomaly,
      codons, startCodons, entropyBits, motifs,
    };
  })();

  const handleFastaUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result || '');
      // Strip FASTA header lines starting with '>'
      const seq = text
        .split(/\r?\n/)
        .filter((line) => !line.trim().startsWith('>'))
        .join('')
        .replace(/[^ATGCatgc]/g, '')
        .slice(0, 5000);
      if (seq) {
        setActivePreset('custom');
        setSequenceInput(seq.toUpperCase());
      }
    };
    reader.readAsText(file);
  };

  const handleExportCsv = () => {
    const csv = [
      'sequence_length,gc_percent,tm_celsius,cpg_ratio,anomaly_score,classification,a_count,t_count,g_count,c_count',
      `${metrics.len},${metrics.gc},${metrics.tm},${metrics.cpgRatio},${metrics.score},${metrics.isAnomaly ? 'Flagged' : 'Normal'},${metrics.a},${metrics.t},${metrics.g},${metrics.c}`,
    ].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'genomeai-sequence-report.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      queueMicrotask(() => setIsVideoPaused(true));
      v.pause();
    } else {
      const p = v.play();
      if (p && p.catch) p.catch(() => {});
    }
  }, []);

  const toggleVideo = () => {
    const v = videoRef.current;
    if (!v) return;
    if (isVideoPaused) {
      setIsVideoPaused(false);
      const p = v.play();
      if (p && p.catch) p.catch(() => {});
    } else {
      setIsVideoPaused(true);
      v.pause();
    }
  };

  const handleSpecularMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty('--my', `${e.clientY - rect.top}px`);
  };

  return (
    <section className="relative min-h-screen pt-28 pb-16 lg:pt-32 lg:pb-20 flex flex-col justify-center overflow-hidden">
      {/* Fixed Serene Landscape Video Background (matches Aethera aesthetic) */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden" aria-hidden="true">
        <video
          ref={videoRef}
          muted
          loop
          playsInline
          preload="metadata"
          src={VIDEO_SRC}
          className="w-full h-full object-cover opacity-90"
        />
        {/* Clean white-to-transparent-to-white editorial gradient */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(to bottom, rgba(255,255,255,0.95) 0%, rgba(255,255,255,0.72) 24%, rgba(255,255,255,0.12) 55%, rgba(255,255,255,0.78) 88%, rgba(255,255,255,0.96) 100%)',
          }}
        />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          {/* Left Column: Editorial Headline + CTAs */}
          <div className="lg:col-span-7 space-y-6 text-left">
            {/* Frosted Glass Status Pill */}
            <div className="anim-rise inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full text-xs font-medium text-zinc-900 bg-white/75 backdrop-blur-xl border border-black/10 shadow-[0_6px_20px_-6px_rgba(0,0,0,0.1),inset_0_1px_0_rgba(255,255,255,0.9)]">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <Database className="w-3.5 h-3.5 text-zinc-700" />
              <span>Apache Spark · Isolation Forest · PySpark</span>
            </div>

            {/* Editorial Serif Masked Headline */}
            <h1 className="font-editorial font-normal text-5xl sm:text-6xl lg:text-[4.75rem] tracking-[-0.03em] text-zinc-950 leading-[0.95]">
              {HEADLINE_WORDS.map((word, idx) => (
                <React.Fragment key={word.text}>
                  <span className="word-mask" style={{ '--i': idx } as React.CSSProperties}>
                    <span className={word.italic ? 'italic text-zinc-500' : undefined}>
                      {word.text}
                    </span>
                  </span>
                  {idx < HEADLINE_WORDS.length - 1 ? ' ' : ''}
                </React.Fragment>
              ))}
            </h1>

            {/* High-Contrast Description */}
            <p className="anim-rise anim-rise-d1 font-ui text-base sm:text-lg text-zinc-700 leading-relaxed max-w-xl">
              An intelligent genomics research platform combining advanced machine learning, distributed computing, and scientific visualization.
            </p>

            {/* Primary & Secondary Glass Buttons */}
            <div className="anim-rise anim-rise-d2 pt-1 flex flex-wrap items-center gap-3.5">
              <a
                href="#analyzer"
                className="btn-sheen inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-full font-medium text-white bg-black hover:bg-zinc-800 shadow-[0_14px_30px_-8px_rgba(0,0,0,0.35)]"
              >
                <Sparkles className="w-4 h-4" />
                <span>Explore GenomeAI</span>
              </a>

              <button
                type="button"
                onClick={() => {
                  setLaunchingWorkspace(true);
                  router.push('/login');
                }}
                className="btn-sheen inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full font-medium text-zinc-900 bg-white/80 backdrop-blur-md border border-black/10 hover:bg-white shadow-[0_8px_24px_-8px_rgba(0,0,0,0.1),inset_0_1px_0_rgba(255,255,255,0.9)] cursor-pointer"
              >
                <span>Launch Research Workspace</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => window.dispatchEvent(new Event('genomeai:replay-intro'))}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-3.5 rounded-full text-xs font-mono font-medium text-zinc-700 bg-white/65 backdrop-blur-md border border-black/10 hover:bg-white hover:text-zinc-950 transition-colors cursor-pointer"
              >
                <Dna className="w-3.5 h-3.5" />
                <span>Replay Intro</span>
              </button>
            </div>

            <AnimatePresence>
              {launchingWorkspace && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="fixed inset-0 z-[70] bg-white/85 backdrop-blur-xl flex items-center justify-center px-4"
                >
                  <DnaLoader
                    light
                    label="Initializing GenomeAI Workspace..."
                    sublabel="Connecting PySpark & 3D Molecular Console"
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Right Column: Transparent Frosted Glass 3D DNA Helix */}
          <div className="lg:col-span-5 relative flex items-center justify-center">
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
              onPointerMove={handleSpecularMove}
              className="glass-specular relative w-full max-w-md lg:max-w-none rounded-[2rem] bg-white/35 backdrop-blur-xl border border-white/60 shadow-[0_24px_60px_-15px_rgba(0,0,0,0.12),inset_0_1px_0_rgba(255,255,255,0.85)] p-3"
            >
              <div className="flex items-center justify-between px-3 pt-2 pb-1 text-[11px] font-mono text-zinc-700">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  3D Molecular Helix
                </span>
                <span className="text-zinc-500">Interactive WebGL</span>
              </div>
              <DnaHelixCanvas />
            </motion.div>
          </div>
        </div>

        {/* Interactive Live Sequence Analyzer Card */}
        <motion.div
          id="analyzer"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, delay: 0.45, ease: [0.16, 1, 0.3, 1] }}
          onPointerMove={handleSpecularMove}
          className="glass-specular mt-12 rounded-[2rem] bg-white/70 backdrop-blur-2xl border border-black/[0.08] shadow-[0_24px_60px_-18px_rgba(0,0,0,0.12),inset_0_1px_0_rgba(255,255,255,0.95)] p-6 sm:p-8"
        >
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-black/[0.07]">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-black text-white flex items-center justify-center">
                <Activity className="w-4 h-4" />
              </div>
              <div>
                <h2 className="font-editorial text-2xl text-zinc-950 leading-none">
                  Live Sequence Inspector
                </h2>
                <p className="text-xs text-zinc-600 mt-1">
                  Test nucleotide strings in real time or pick a preset to simulate Isolation Forest scoring.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {SAMPLE_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => {
                    setActivePreset(preset.id);
                    setSequenceInput(preset.seq);
                  }}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer ${
                    activePreset === preset.id
                      ? 'bg-black text-white shadow-sm'
                      : 'bg-white/70 text-zinc-700 border border-black/10 hover:bg-white'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-5 items-center">
            <div className="lg:col-span-6 space-y-2">
              <label htmlFor="seq-input" className="text-xs font-mono uppercase tracking-wider text-zinc-500">
                Nucleotide Sequence (A, T, G, C)
              </label>
              <input
                id="seq-input"
                type="text"
                value={sequenceInput}
                onChange={(e) => {
                  setActivePreset('custom');
                  setSequenceInput(e.target.value);
                }}
                placeholder="Paste A/T/G/C sequence..."
                className="w-full px-4 py-3 rounded-2xl bg-white/80 border border-black/10 font-mono text-xs sm:text-sm text-zinc-900 focus:outline-none focus:border-black transition-colors"
              />
              {/* Live A / T / G / C Distribution Bars + Quick Actions */}
              <div className="space-y-2 pt-1">
                <div className="h-2 w-full rounded-full bg-black/[0.06] overflow-hidden flex">
                  <motion.div
                    className="h-full bg-emerald-500"
                    animate={{ width: `${(metrics.a / (metrics.len || 1)) * 100}%` }}
                    transition={{ type: 'spring', stiffness: 220, damping: 24 }}
                    title="Adenine (A)"
                  />
                  <motion.div
                    className="h-full bg-sky-500"
                    animate={{ width: `${(metrics.t / (metrics.len || 1)) * 100}%` }}
                    transition={{ type: 'spring', stiffness: 220, damping: 24 }}
                    title="Thymine (T)"
                  />
                  <motion.div
                    className="h-full bg-amber-500"
                    animate={{ width: `${(metrics.g / (metrics.len || 1)) * 100}%` }}
                    transition={{ type: 'spring', stiffness: 220, damping: 24 }}
                    title="Guanine (G)"
                  />
                  <motion.div
                    className="h-full bg-violet-500"
                    animate={{ width: `${(metrics.c / (metrics.len || 1)) * 100}%` }}
                    transition={{ type: 'spring', stiffness: 220, damping: 24 }}
                    title="Cytosine (C)"
                  />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-3 text-[11px] font-mono text-zinc-600">
                    <span className="inline-flex items-center gap-1"><i className="w-2 h-2 rounded-full bg-emerald-500 inline-block" />A: <strong className="text-zinc-950">{metrics.a}</strong></span>
                    <span className="inline-flex items-center gap-1"><i className="w-2 h-2 rounded-full bg-sky-500 inline-block" />T: <strong className="text-zinc-950">{metrics.t}</strong></span>
                    <span className="inline-flex items-center gap-1"><i className="w-2 h-2 rounded-full bg-amber-500 inline-block" />G: <strong className="text-zinc-950">{metrics.g}</strong></span>
                    <span className="inline-flex items-center gap-1"><i className="w-2 h-2 rounded-full bg-violet-500 inline-block" />C: <strong className="text-zinc-950">{metrics.c}</strong></span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <label className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium bg-white/80 border border-black/10 text-zinc-700 hover:text-black hover:bg-white transition-colors cursor-pointer">
                      <Upload className="w-3 h-3" />
                      <span>Load FASTA</span>
                      <input type="file" accept=".fasta,.fa,.fna,.txt" onChange={handleFastaUpload} className="hidden" />
                    </label>
                    <button
                      type="button"
                      onClick={handleRandomize}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium bg-white/80 border border-black/10 text-zinc-700 hover:text-black hover:bg-white transition-colors cursor-pointer"
                    >
                      <Shuffle className="w-3 h-3" />
                      <span>Randomize</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleCopyFasta}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium bg-white/80 border border-black/10 text-zinc-700 hover:text-black hover:bg-white transition-colors cursor-pointer"
                    >
                      {copiedFasta ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                      <span>{copiedFasta ? 'Copied FASTA' : 'Copy FASTA'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleExportCsv}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium bg-black text-white hover:bg-zinc-800 transition-colors cursor-pointer"
                    >
                      <Download className="w-3 h-3" />
                      <span>Export CSV</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6 grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div className="p-3.5 rounded-2xl bg-white/75 border border-black/[0.06]">
                <span className="text-[11px] font-mono text-zinc-500 block">GC Content</span>
                <strong className="font-editorial text-3xl text-zinc-950">{metrics.gc}%</strong>
              </div>

              <div className="p-3.5 rounded-2xl bg-white/75 border border-black/[0.06]">
                <span className="text-[11px] font-mono text-zinc-500 block">Melting Temp (Tm)</span>
                <strong className="font-editorial text-3xl text-zinc-950">{metrics.tm}°C</strong>
              </div>

              <div className="p-3.5 rounded-2xl bg-white/75 border border-black/[0.06]">
                <span className="text-[11px] font-mono text-zinc-500 block">CpG Ratio</span>
                <strong className="font-editorial text-3xl text-zinc-950">{metrics.cpgRatio}</strong>
              </div>

              <div className="p-3.5 rounded-2xl bg-white/75 border border-black/[0.06]">
                <span className="text-[11px] font-mono text-zinc-500 block">Anomaly Score</span>
                <strong className="font-editorial text-3xl text-zinc-950">{metrics.score}</strong>
              </div>

              <div className="p-3.5 rounded-2xl bg-white/75 border border-black/[0.06]">
                <span className="text-[11px] font-mono text-zinc-500 block">Base Pairs</span>
                <strong className="font-editorial text-3xl text-zinc-950">{metrics.len}</strong>
              </div>

              <div
                className={`p-3.5 rounded-2xl border flex flex-col justify-between ${
                  metrics.isAnomaly
                    ? 'bg-amber-50/90 border-amber-300/60 text-amber-900'
                    : 'bg-emerald-50/90 border-emerald-300/60 text-emerald-900'
                }`}
              >
                <span className="text-[11px] font-mono opacity-75">Classification</span>
                <div className="flex items-center gap-1.5 font-medium text-sm mt-1">
                  {metrics.isAnomaly ? (
                    <>
                      <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                      <span>Flagged</span>
                    </>
                  ) : (
                    <>
                      <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>Normal</span>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Live Reverse Complement & mRNA Transcription Strip */}
          <div className="mt-5 pt-4 border-t border-black/[0.06] grid grid-cols-1 md:grid-cols-2 gap-3 text-[11px] font-mono">
            <div className="p-3 rounded-2xl bg-white/65 border border-black/[0.06] flex items-center gap-2 overflow-hidden">
              <Dna className="w-3.5 h-3.5 text-zinc-600 shrink-0" />
              <span className="text-zinc-500 shrink-0">3&apos;→5&apos; RevComp:</span>
              <span className="text-zinc-900 truncate">{metrics.revComp || '—'}</span>
            </div>
            <div className="p-3 rounded-2xl bg-white/65 border border-black/[0.06] flex items-center gap-2 overflow-hidden">
              <Sparkles className="w-3.5 h-3.5 text-zinc-600 shrink-0" />
              <span className="text-zinc-500 shrink-0">mRNA Transcript:</span>
              <span className="text-zinc-900 truncate">{metrics.mrna || '—'}</span>
            </div>
          </div>

          {/* Animated Codon-to-Protein Translation Strip */}
          {metrics.codons.length > 0 && (
            <div className="mt-3 p-3.5 rounded-2xl bg-white/65 border border-black/[0.06] space-y-2">
              <div className="flex items-center justify-between text-[11px] font-mono text-zinc-600">
                <span>5&apos;→3&apos; Codon → Amino Acid Translation (First {metrics.codons.length} triplets)</span>
                <span className="px-2 py-0.5 rounded-full bg-black/[0.05] text-zinc-800">
                  Start Codons (ATG): {metrics.startCodons}
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {metrics.codons.map((c, idx) => (
                  <motion.span
                    key={`${c.codon}-${idx}`}
                    initial={{ opacity: 0, scale: 0.88 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: idx * 0.025, type: 'spring', stiffness: 320, damping: 22 }}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-mono border ${
                      c.aa === 'Met'
                        ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                        : c.aa === 'STOP'
                        ? 'bg-rose-50 border-rose-300 text-rose-900'
                        : 'bg-white/90 border-black/10 text-zinc-800'
                    }`}
                  >
                    <span className="text-zinc-400">{c.codon}</span>
                    <span>→</span>
                    <strong>{c.aa}</strong>
                  </motion.span>
                ))}
              </div>

              {/* Shannon Entropy & Restriction Motif Scanner */}
              <div className="pt-2 border-t border-black/[0.06] flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
                <div className="flex items-center gap-2">
                  <span className="text-zinc-500">Shannon Entropy:</span>
                  <strong className="text-zinc-950">{metrics.entropyBits} / 2.00 bits</strong>
                  <div className="w-20 h-1.5 rounded-full bg-black/[0.08] overflow-hidden">
                    <motion.div
                      className="h-full bg-black"
                      animate={{ width: `${(metrics.entropyBits / 2) * 100}%` }}
                      transition={{ type: 'spring', stiffness: 220, damping: 24 }}
                    />
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-zinc-500">Motifs:</span>
                  {metrics.motifs.length > 0 ? (
                    metrics.motifs.map((m) => (
                      <span key={m.name} className="px-2 py-0.5 rounded-full bg-amber-50 border border-amber-300 text-amber-900">
                        {m.name} @ {m.pos}bp
                      </span>
                    ))
                  ) : (
                    <span className="text-zinc-500">No restriction sites detected</span>
                  )}
                </div>
              </div>
            </div>
          )}
        </motion.div>

        {/* Animated Glassmorphic Pipeline Strip */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="mt-6 rounded-full bg-white/60 backdrop-blur-xl border border-black/[0.08] shadow-[0_8px_24px_-8px_rgba(0,0,0,0.08),inset_0_1px_0_rgba(255,255,255,0.9)] px-4 py-2.5 overflow-hidden"
        >
          <motion.div
            className="flex items-center gap-8 whitespace-nowrap w-max text-xs font-mono text-zinc-700"
            animate={{ x: ['0%', '-50%'] }}
            transition={{ duration: 24, repeat: Infinity, ease: 'linear' }}
          >
            {[
              'FASTA / FASTQ Ingestion',
              'PySpark RDD Partitioning',
              'GC-Content Vectorization',
              'Isolation Forest Scoring',
              'Outlier Anomaly Flagging',
              '3D Molecular Visualization',
              'FASTA / FASTQ Ingestion',
              'PySpark RDD Partitioning',
              'GC-Content Vectorization',
              'Isolation Forest Scoring',
              'Outlier Anomaly Flagging',
              '3D Molecular Visualization',
            ].map((stage, i) => (
              <span key={i} className="inline-flex items-center gap-2.5">
                <span className="w-1.5 h-1.5 rounded-full bg-black" />
                <span>{stage}</span>
              </span>
            ))}
          </motion.div>
        </motion.div>
      </div>

      {/* Floating Glass Video Motion Control (WCAG 2.2.2) */}
      <button
        type="button"
        onClick={toggleVideo}
        aria-label={isVideoPaused ? 'Play background video' : 'Pause background video'}
        className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium text-zinc-900 bg-white/80 backdrop-blur-xl border border-black/10 shadow-[0_10px_28px_-6px_rgba(0,0,0,0.15),inset_0_1px_0_rgba(255,255,255,0.9)] hover:bg-white transition-all active:scale-95 cursor-pointer"
      >
        {isVideoPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
        <span>{isVideoPaused ? 'Play Motion' : 'Pause Motion'}</span>
      </button>

      {/* Scroll Cue */}
      <div className="mt-8 flex justify-center relative z-10">
        <a
          href="#about"
          className="inline-flex flex-col items-center gap-1 text-zinc-600 hover:text-black transition-colors text-xs"
          aria-label="Scroll to About section"
        >
          <span className="font-mono text-[11px] uppercase tracking-wider">Explore</span>
          <ChevronDown className="w-4 h-4 animate-bounce" />
        </a>
      </div>
    </section>
  );
}
