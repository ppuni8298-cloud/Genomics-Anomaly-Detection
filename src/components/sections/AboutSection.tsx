'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Dna, AlertTriangle, Cpu, BookOpen } from 'lucide-react';

const concepts = [
  {
    tag: 'FASTA / FASTQ sequence models',
    title: 'What Are Genomic Sequences?',
    body: 'Genomic sequences are the fundamental biological blueprints of life, composed of four nucleotide bases: Adenine (A), Cytosine (C), Guanine (G), and Thymine (T) encoded across millions of base pairs.',
    icon: Dna,
  },
  {
    tag: 'Statistical outlier isolation',
    title: 'Why Anomalies Matter',
    body: 'Unusual sequence patterns highlight structural variations, rare genetic mutations, sequencing read errors, and abnormal GC-content spikes without manually scanning millions of records.',
    icon: AlertTriangle,
  },
  {
    tag: 'Distributed PySpark RDDs',
    title: 'Why Apache Spark?',
    body: 'Distributed in-memory partitioning lets GenomeAI compute nucleotide frequencies, k-mer vectors, and Isolation Forest scores across massive datasets concurrently.',
    icon: Cpu,
  },
];

export default function AboutSection() {
  return (
    <section id="about" className="relative z-10 py-24 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.6 }}
          className="text-center max-w-3xl mx-auto space-y-4"
        >
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-xs font-mono text-zinc-700 bg-white/75 backdrop-blur-xl border border-black/10 shadow-sm">
            <BookOpen className="w-3.5 h-3.5" />
            <span>Academic &amp; Technical Context</span>
          </div>
          <h2 className="font-editorial text-4xl sm:text-5xl tracking-tight text-zinc-950 leading-none">
            Understanding Genomics &amp; <span className="italic text-zinc-500">Big Data</span>
          </h2>
          <p className="text-base text-zinc-700 leading-relaxed">
            A clear explanation of biological sequences, why anomaly detection matters, and how Apache Spark powers massive genomic pipelines.
          </p>
        </motion.div>

        <div className="mt-14 grid grid-cols-1 md:grid-cols-3 gap-6">
          {concepts.map((item, idx) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.55, delay: idx * 0.08, ease: [0.16, 1, 0.3, 1] }}
                onPointerMove={(e) => {
                  const r = e.currentTarget.getBoundingClientRect();
                  e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`);
                  e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`);
                }}
                className="glass-specular rounded-[2rem] p-8 bg-white/85 border border-black/[0.08] shadow-[0_20px_50px_-15px_rgba(0,0,0,0.08),inset_0_1px_0_rgba(255,255,255,0.95)] flex flex-col justify-between transition-transform duration-300 hover:-translate-y-1"
              >
                <div className="space-y-4">
                  <div className="w-11 h-11 rounded-2xl bg-black text-white flex items-center justify-center shadow-sm">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-editorial text-2xl text-zinc-950 leading-tight">
                    {item.title}
                  </h3>
                  <p className="text-sm text-zinc-600 leading-relaxed">
                    {item.body}
                  </p>
                </div>
                <div className="mt-6 pt-4 border-t border-black/[0.07] flex items-center gap-2 text-xs font-mono text-zinc-600">
                  <span className="w-1.5 h-1.5 rounded-full bg-black" />
                  {item.tag}
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
