'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Server, Binary, Compass, BarChart3, UploadCloud, History, CheckCircle2, Clock, type LucideIcon } from 'lucide-react';

type FilterGroup = 'All' | 'Spark Engine' | 'ML & Scoring' | 'Platform';

interface FeatureItem {
  id: number;
  title: string;
  category: string;
  group: Exclude<FilterGroup, 'All'>;
  description: string;
  icon: LucideIcon;
  status: 'Ready' | 'Planned (Phase 2)';
  bullets: string[];
}

const features: FeatureItem[] = [
  {
    id: 1,
    title: 'Big Data Processing',
    category: 'Apache Spark & PySpark',
    group: 'Spark Engine',
    description:
      'Distributed in-memory computing cluster architecture capable of partitioning and processing massive volumes of genomic sequences concurrently.',
    icon: Server,
    status: 'Ready',
    bullets: [
      'Spark RDD and DataFrame pipeline',
      'Worker node partitioning for horizontal scalability',
      'High-throughput sequence batch execution',
    ],
  },
  {
    id: 2,
    title: 'Genomic Feature Extraction',
    category: 'Bioinformatics Vectorization',
    group: 'Spark Engine',
    description:
      'Converts raw nucleotide strings into multidimensional numerical feature vectors suitable for statistical machine learning algorithms.',
    icon: Binary,
    status: 'Ready',
    bullets: [
      'GC-Content percentage calculation',
      'Individual nucleotide frequency counts (A, T, G, C)',
      'Sequence length & k-mer composition patterns',
    ],
  },
  {
    id: 3,
    title: 'Anomaly Detection',
    category: 'Isolation Forest & Outlier Scoring',
    group: 'ML & Scoring',
    description:
      'Unsupervised anomaly detection isolating anomalous genomic sequences based on multi-feature deviation without requiring labeled training datasets.',
    icon: Compass,
    status: 'Ready',
    bullets: [
      'Isolation Forest tree partitioning',
      'Quantitative anomaly score generation',
      'Automated threshold classification (Normal vs Flagged)',
    ],
  },
  {
    id: 4,
    title: 'Interactive Visualizations',
    category: '3D Molecular & Chart Analytics',
    group: 'Platform',
    description:
      'Real-time WebGL 3D DNA double helix rendering paired with GC-content distribution histograms and outlier scatter plots.',
    icon: BarChart3,
    status: 'Ready',
    bullets: [
      'Interactive React Three Fiber 3D helix',
      'Live GC-content & nucleotide charts',
      'Exportable analytical summaries',
    ],
  },
  {
    id: 5,
    title: 'Batch Dataset Upload',
    category: 'FASTA / CSV Ingestion',
    group: 'Platform',
    description:
      'Drag-and-drop genomic file ingestion pipeline with instant schema validation and streaming job progress tracking.',
    icon: UploadCloud,
    status: 'Ready',
    bullets: [
      'FASTA, FASTQ, and CSV support',
      'Client-side sequence validation',
      'Real-time job status telemetry',
    ],
  },
  {
    id: 6,
    title: 'Audit & Job History',
    category: 'Persistence & Reproducibility',
    group: 'ML & Scoring',
    description:
      'Structured persistence of every Spark analysis run, anomaly score threshold, and flagged sequence record for reproducible research.',
    icon: History,
    status: 'Planned (Phase 2)',
    bullets: [
      'Prisma & SQLite / PostgreSQL storage',
      'Historical run comparison',
      'Role-based workspace access',
    ],
  },
];

const FILTERS: FilterGroup[] = ['All', 'Spark Engine', 'ML & Scoring', 'Platform'];

export default function FeaturesSection() {
  const [activeFilter, setActiveFilter] = useState<FilterGroup>('All');
  const visible = activeFilter === 'All' ? features : features.filter((f) => f.group === activeFilter);

  return (
    <section id="features" className="relative z-10 py-24 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.6 }}
          className="text-center max-w-3xl mx-auto space-y-4"
        >
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-xs font-mono text-zinc-700 bg-white/75 backdrop-blur-xl border border-black/10 shadow-sm">
            <Compass className="w-3.5 h-3.5" />
            <span>Architecture Capabilities</span>
          </div>
          <h2 className="font-editorial text-4xl sm:text-5xl tracking-tight text-zinc-950 leading-none">
            End-to-End Genomic <span className="italic text-zinc-500">Pipeline</span>
          </h2>
          <p className="text-base text-zinc-700 leading-relaxed">
            Filter by subsystem to explore how distributed Spark processing, ML scoring, and visual analytics work together.
          </p>

          {/* Interactive Sliding Filter Pills */}
          <div className="pt-3 inline-flex flex-wrap justify-center gap-1.5 p-1.5 rounded-full bg-white/70 backdrop-blur-xl border border-black/[0.08] shadow-sm">
            {FILTERS.map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveFilter(tab)}
                className={`relative px-4 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                  activeFilter === tab ? 'text-white' : 'text-zinc-600 hover:text-black'
                }`}
              >
                {activeFilter === tab && (
                  <motion.span
                    layoutId="featureFilterPill"
                    transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                    className="absolute inset-0 rounded-full bg-black -z-10"
                  />
                )}
                {tab}
              </button>
            ))}
          </div>
        </motion.div>

        <div className="mt-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {visible.map((feature, index) => {
            const Icon = feature.icon;
            const isPlanned = feature.status.includes('Planned');

            return (
              <motion.div
                key={feature.id}
                layout
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.5, delay: index * 0.06, ease: [0.16, 1, 0.3, 1] }}
                onPointerMove={(e) => {
                  const r = e.currentTarget.getBoundingClientRect();
                  e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`);
                  e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`);
                }}
                className="glass-specular rounded-[2rem] p-7 bg-white/85 border border-black/[0.08] shadow-[0_20px_50px_-15px_rgba(0,0,0,0.08),inset_0_1px_0_rgba(255,255,255,0.95)] flex flex-col justify-between transition-transform duration-300 hover:-translate-y-1"
              >
                <div>
                  <div className="flex items-center justify-between mb-5">
                    <div className="w-11 h-11 rounded-2xl bg-black text-white flex items-center justify-center shadow-sm">
                      <Icon className="w-5 h-5" />
                    </div>

                    {isPlanned ? (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-mono text-zinc-700 bg-zinc-100 border border-black/10">
                        <Clock className="w-3 h-3" />
                        Planned
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-mono text-emerald-800 bg-emerald-50 border border-emerald-200">
                        <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                        Core Feature
                      </span>
                    )}
                  </div>

                  <span className="text-xs font-mono text-zinc-500 block mb-1">
                    {feature.category}
                  </span>
                  <h3 className="font-editorial text-2xl text-zinc-950 mb-2.5">
                    {feature.title}
                  </h3>
                  <p className="text-sm text-zinc-600 leading-relaxed mb-6">
                    {feature.description}
                  </p>
                </div>

                <div className="pt-4 border-t border-black/[0.07] space-y-2">
                  {feature.bullets.map((bullet, idx) => (
                    <div key={idx} className="flex items-start gap-2 text-xs text-zinc-600">
                      <span className="w-1.5 h-1.5 rounded-full bg-black mt-1.5 shrink-0" />
                      <span>{bullet}</span>
                    </div>
                  ))}
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
