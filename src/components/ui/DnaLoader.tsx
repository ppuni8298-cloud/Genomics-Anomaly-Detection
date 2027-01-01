'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Dna, UploadCloud } from 'lucide-react';

export function DnaLoader({
  label = 'Initializing GenomeAI Molecular Workspace...',
  sublabel = 'Calibrating 27-D Feature Vectors & 3D Helix',
  light = false,
}: {
  label?: string;
  sublabel?: string;
  light?: boolean;
}) {
  const rungs = [0, 1, 2, 3, 4, 5, 6, 7];

  return (
    <div
      className="flex flex-col items-center justify-center py-10 gap-5 select-none"
      role="status"
      aria-live="polite"
    >
      {/* Orbital Double-Helix Pulse Ring */}
      <div className="relative w-28 h-28 flex items-center justify-center">
        <motion.div
          className="absolute inset-0 rounded-full border border-[#28D7FF]/35"
          animate={{ rotate: 360, scale: [1, 1.05, 1] }}
          transition={{
            rotate: { duration: 7, repeat: Infinity, ease: 'linear' },
            scale: { duration: 2.4, repeat: Infinity, ease: 'easeInOut' },
          }}
        />
        <motion.div
          className="absolute inset-2 rounded-full border border-dashed border-[#8B5CF6]/45"
          animate={{ rotate: -360 }}
          transition={{ duration: 10, repeat: Infinity, ease: 'linear' }}
        />

        {/* Animated Helix Base-Pair Bars */}
        <div className="flex items-center gap-1.5 h-12 z-10">
          {rungs.map((i) => (
            <motion.span
              key={i}
              className="w-1.5 rounded-full bg-gradient-to-t from-[#28D7FF] via-[#38BDF8] to-[#8B5CF6]"
              animate={{
                height: ['10px', '38px', '10px'],
                opacity: [0.4, 1, 0.4],
              }}
              transition={{
                duration: 1.05,
                repeat: Infinity,
                delay: i * 0.1,
                ease: 'easeInOut',
              }}
            />
          ))}
        </div>
      </div>

      {/* Labels & Shimmering Calibration Bar */}
      <div className="text-center space-y-2 max-w-xs">
        <p className={`font-editorial text-2xl tracking-tight ${light ? 'text-zinc-950' : 'text-[#F8FAFC]'}`}>
          {label}
        </p>
        <p className={`text-[11px] font-mono ${light ? 'text-zinc-500' : 'text-[#A7B1C8]'}`}>
          {sublabel}
        </p>
        <div className={`w-48 h-1 mx-auto rounded-full overflow-hidden ${light ? 'bg-black/10' : 'bg-white/10'}`}>
          <motion.div
            className="h-full w-1/2 rounded-full bg-gradient-to-r from-[#28D7FF] to-[#8B5CF6]"
            animate={{ x: ['-100%', '200%'] }}
            transition={{ duration: 1.15, repeat: Infinity, ease: 'easeInOut' }}
          />
        </div>
      </div>
    </div>
  );
}

export function ScientificEmptyState({
  title = 'Your research workspace is ready.',
  description = 'Upload a genomic dataset to begin distributed PySpark feature extraction and anomaly scoring.',
  actionHref = '/dashboard/new-analysis',
  actionLabel = 'Upload Genomic Dataset',
}: {
  title?: string;
  description?: string;
  actionHref?: string;
  actionLabel?: string;
}) {
  return (
    <div className="glass-panel rounded-2xl p-10 text-center max-w-xl mx-auto space-y-4">
      <div className="w-14 h-14 mx-auto rounded-2xl bg-[#28D7FF]/10 border border-[#28D7FF]/30 flex items-center justify-center text-[#28D7FF]">
        <Dna className="w-7 h-7" />
      </div>
      <h2 className="text-lg font-bold text-white">{title}</h2>
      <p className="text-sm text-[#A7B1C8] leading-relaxed">{description}</p>
      <Link
        href={actionHref}
        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-[#28D7FF] to-[#8B5CF6] hover:opacity-95 shadow-md"
      >
        <UploadCloud className="w-4 h-4" />
        <span>{actionLabel}</span>
      </Link>
    </div>
  );
}
