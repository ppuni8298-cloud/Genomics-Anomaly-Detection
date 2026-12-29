'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { UploadCloud, Cpu, BrainCircuit, LayoutDashboard } from 'lucide-react';

const steps = [
  {
    step: '01',
    title: 'Upload Genomic Data',
    subtitle: 'FASTA / CSV Ingestion',
    description:
      'Input nucleotide sequences from bioinformatics repositories or experimental runs. Sequences are validated and prepared for distributed streaming.',
    icon: UploadCloud,
  },
  {
    step: '02',
    title: 'Process with Apache Spark',
    subtitle: 'PySpark Parallel Execution',
    description:
      'Apache Spark partitions the dataset across cluster workers to perform concurrent GC-content calculation, nucleotide frequency counting, and vectorization.',
    icon: Cpu,
  },
  {
    step: '03',
    title: 'Detect Unusual Patterns',
    subtitle: 'Isolation Forest ML',
    description:
      'Unsupervised machine learning constructs isolation trees to score sequence anomalies based on multi-feature deviance and statistical outliers.',
    icon: BrainCircuit,
  },
  {
    step: '04',
    title: 'Explore in Dashboard',
    subtitle: 'Visual Analytics & Records',
    description:
      'Interactive frontend displays sequence health distributions, flags atypical segments, and provides detailed inspection records with export options.',
    icon: LayoutDashboard,
  },
];

export default function HowItWorksSection() {
  const [activeStep, setActiveStep] = useState(0);

  return (
    <section id="how-it-works" className="relative z-10 py-24 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.6 }}
          className="text-center max-w-3xl mx-auto space-y-4"
        >
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-xs font-mono text-zinc-700 bg-white/75 backdrop-blur-xl border border-black/10 shadow-sm">
            <span>Execution Lifecycle</span>
          </div>
          <h2 className="font-editorial text-4xl sm:text-5xl tracking-tight text-zinc-950 leading-none">
            How the Pipeline <span className="italic text-zinc-500">Works</span>
          </h2>
          <p className="text-base text-zinc-700 leading-relaxed">
            A four-stage distributed workflow transforming raw DNA nucleotide sequences into actionable anomaly insights.
          </p>
        </motion.div>

        <div className="mt-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {steps.map((item, idx) => {
            const Icon = item.icon;
            const isSelected = activeStep === idx;

            return (
              <motion.button
                key={item.step}
                type="button"
                onClick={() => setActiveStep(idx)}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.5, delay: idx * 0.08, ease: [0.16, 1, 0.3, 1] }}
                className={`text-left glass-specular rounded-[2rem] p-7 border transition-all duration-300 cursor-pointer flex flex-col justify-between ${
                  isSelected
                    ? 'bg-white/95 border-black/25 shadow-[0_24px_60px_-15px_rgba(0,0,0,0.14),inset_0_1px_0_rgba(255,255,255,1)] -translate-y-1'
                    : 'bg-white/85 border-black/[0.08] shadow-[0_14px_40px_-15px_rgba(0,0,0,0.08)] hover:bg-white/95'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <div
                      className={`w-11 h-11 rounded-2xl flex items-center justify-center transition-colors ${
                        isSelected ? 'bg-black text-white' : 'bg-black/[0.06] text-zinc-900'
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="font-editorial text-3xl text-zinc-400">{item.step}</span>
                  </div>

                  <span className="text-[11px] font-mono uppercase tracking-wider text-zinc-500 block mb-1">
                    {item.subtitle}
                  </span>
                  <h3 className="font-editorial text-2xl text-zinc-950 mb-2">
                    {item.title}
                  </h3>
                  <p className="text-sm text-zinc-600 leading-relaxed">
                    {item.description}
                  </p>
                </div>

                <div className="mt-6 pt-3 border-t border-black/[0.07] text-xs font-mono text-zinc-600">
                  {isSelected ? 'Active Stage' : 'Click to inspect'}
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
