'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Activity, Cpu, Radar, Sparkles, Zap } from 'lucide-react';

interface WindowPoint {
  id: string;
  gc: number;
  anomaly: boolean;
}

const BASE_WINDOWS: WindowPoint[] = [
  { id: 'CHR_01', gc: 48, anomaly: false },
  { id: 'CHR_02', gc: 52, anomaly: false },
  { id: 'CHR_03', gc: 49, anomaly: false },
  { id: 'CHR_04', gc: 84, anomaly: true },
  { id: 'CHR_05', gc: 51, anomaly: false },
  { id: 'CHR_06', gc: 47, anomaly: false },
  { id: 'CHR_07', gc: 24, anomaly: true },
  { id: 'CHR_08', gc: 50, anomaly: false },
  { id: 'CHR_09', gc: 53, anomaly: false },
  { id: 'CHR_10', gc: 88, anomaly: true },
  { id: 'CHR_11', gc: 49, anomaly: false },
  { id: 'CHR_12', gc: 51, anomaly: false },
];

export default function GenomicPulseSection() {
  const [windows, setWindows] = useState<WindowPoint[]>(BASE_WINDOWS);
  const [scanIndex, setScanIndex] = useState(0);
  const [hovered, setHovered] = useState<WindowPoint | null>(null);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;
    const id = setInterval(() => {
      setScanIndex((prev) => (prev + 1) % windows.length);
    }, 900);
    return () => clearInterval(id);
  }, [windows.length]);

  const injectOutlier = () => {
    const idx = Math.floor(Math.random() * windows.length);
    setWindows((prev) =>
      prev.map((w, i) =>
        i === idx
          ? { ...w, gc: Math.random() > 0.5 ? 89 : 21, anomaly: true }
          : { ...w, gc: Math.max(44, Math.min(56, w.gc + Math.round((Math.random() - 0.5) * 6))), anomaly: i === 3 || i === 9 ? w.anomaly : false }
      )
    );
    setScanIndex(idx);
  };

  const handleSpecularMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`);
  };

  const activePoint = hovered || windows[scanIndex];

  return (
    <section className="relative z-10 py-16 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
          onPointerMove={handleSpecularMove}
          className="glass-specular rounded-[2.25rem] p-6 sm:p-10 bg-white/80 backdrop-blur-2xl border border-black/[0.08] shadow-[0_24px_60px_-18px_rgba(0,0,0,0.12),inset_0_1px_0_rgba(255,255,255,0.95)]"
        >
          {/* Header */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-8 border-b border-black/[0.07]">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono text-zinc-700 bg-black/[0.04] border border-black/[0.08]">
                <Radar className="w-3.5 h-3.5 animate-spin" style={{ animationDuration: '6s' }} />
                <span>Real-Time Anomaly Radar</span>
              </div>
              <h2 className="font-editorial text-3xl sm:text-4xl text-zinc-950 leading-none">
                Sliding-Window <span className="italic text-zinc-500">GC-Skew Telemetry</span>
              </h2>
              <p className="text-sm text-zinc-600 max-w-xl">
                Watch PySpark partition genomic windows and Isolation Forest flag statistical outliers in real time.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="px-4 py-2 rounded-2xl bg-white/80 border border-black/[0.08] text-xs font-mono text-zinc-700">
                Scanning: <strong className="text-zinc-950">{activePoint.id}</strong> · GC{' '}
                <strong className={activePoint.anomaly ? 'text-amber-700' : 'text-emerald-700'}>
                  {activePoint.gc}%
                </strong>
              </div>
              <button
                type="button"
                onClick={injectOutlier}
                className="btn-sheen inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-semibold text-white bg-black hover:bg-zinc-800 shadow-md cursor-pointer"
              >
                <Zap className="w-3.5 h-3.5" />
                <span>Inject Synthetic Anomaly</span>
              </button>
            </div>
          </div>

          {/* Animated Waveform Bars */}
          <div className="pt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-8">
              <div className="h-52 flex items-end justify-between gap-2 sm:gap-3 px-2 pt-6 pb-2 rounded-3xl bg-black/[0.025] border border-black/[0.05]">
                {windows.map((w, idx) => {
                  const isScanning = idx === scanIndex;
                  return (
                    <div
                      key={w.id}
                      onMouseEnter={() => setHovered(w)}
                      onMouseLeave={() => setHovered(null)}
                      className="flex-1 flex flex-col items-center gap-2 h-full justify-end cursor-pointer group"
                    >
                      <div className="relative w-full flex justify-center items-end h-full">
                        {w.anomaly && (
                          <span className="absolute -top-2 w-2.5 h-2.5 rounded-full bg-amber-500 animate-ping" />
                        )}
                        <motion.div
                          animate={{
                            height: `${w.gc}%`,
                            scaleY: isScanning ? 1.06 : 1,
                          }}
                          transition={{ type: 'spring', stiffness: 260, damping: 22 }}
                          className={`w-full max-w-[34px] rounded-t-xl transition-colors ${
                            w.anomaly
                              ? 'bg-gradient-to-t from-amber-600 to-amber-400 shadow-[0_0_20px_rgba(245,158,11,0.35)]'
                              : isScanning
                              ? 'bg-gradient-to-t from-zinc-900 to-zinc-600 shadow-md'
                              : 'bg-zinc-900/25 group-hover:bg-zinc-900/50'
                          }`}
                        />
                      </div>
                      <span className="text-[10px] font-mono text-zinc-500 hidden sm:block">
                        {w.id.replace('CHR_', 'C')}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Live Cluster Nodes */}
            <div className="lg:col-span-4 grid grid-cols-2 gap-3">
              {[
                { label: 'Spark Driver', status: 'Active', icon: Cpu, metric: '4 Cores' },
                { label: 'RDD Partitions', status: 'Streaming', icon: Activity, metric: '12 / 12' },
                { label: 'Isolation Trees', status: 'Scored', icon: Sparkles, metric: '100 Trees' },
                {
                  label: 'Outliers Flagged',
                  status: 'Live',
                  icon: Radar,
                  metric: `${windows.filter((w) => w.anomaly).length} Loci`,
                },
              ].map((node, i) => {
                const Icon = node.icon;
                return (
                  <motion.div
                    key={node.label}
                    initial={{ opacity: 0, scale: 0.96 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.06 }}
                    className="p-4 rounded-2xl bg-white/85 border border-black/[0.07] shadow-sm flex flex-col justify-between gap-2"
                  >
                    <div className="flex items-center justify-between">
                      <Icon className="w-4 h-4 text-zinc-800" />
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                        {node.status}
                      </span>
                    </div>
                    <div>
                      <strong className="font-editorial text-2xl text-zinc-950 block leading-none">
                        {node.metric}
                      </strong>
                      <span className="text-[11px] text-zinc-500 mt-1 block">{node.label}</span>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
