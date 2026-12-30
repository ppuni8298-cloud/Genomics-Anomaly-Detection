'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Dna, UploadCloud } from 'lucide-react';

export function DnaLoader({ label = 'Analyzing genomic windows...' }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 gap-4" role="status" aria-live="polite">
      <div className="flex items-center gap-1.5 h-10">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <motion.span
            key={i}
            className="w-2 rounded-full bg-gradient-to-t from-[#28D7FF] to-[#8B5CF6]"
            animate={{ height: ['12px', '36px', '12px'], opacity: [0.45, 1, 0.45] }}
            transition={{ duration: 1.1, repeat: Infinity, delay: i * 0.12, ease: 'easeInOut' }}
          />
        ))}
      </div>
      <span className="text-xs font-mono text-[#A7B1C8]">{label}</span>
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
