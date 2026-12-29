'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Layers, Terminal, Sparkles, Database, Code2, Cpu } from 'lucide-react';

const technologies = [
  {
    name: 'Next.js & React',
    role: 'Frontend & UI Engineering',
    description:
      'App Router architecture, React Server/Client Components, Tailwind CSS, and React Three Fiber 3D visuals for real-time exploratory dashboards.',
    tag: 'TypeScript / WebGL',
    icon: Code2,
  },
  {
    name: 'Python & FastAPI',
    role: 'Backend API Gateway',
    description:
      'High-performance asynchronous REST endpoints orchestrating Spark job submission, payload parsing, and analytical result formatting.',
    tag: 'Async / Pydantic',
    icon: Terminal,
  },
  {
    name: 'Apache Spark / PySpark',
    role: 'Distributed Big Data Engine',
    description:
      'Parallel sequence transformations, GC-content computation, and distributed DataFrame operations handling high-throughput genomic files.',
    tag: 'Cluster Processing',
    icon: Cpu,
  },
  {
    name: 'Scikit-learn',
    role: 'Machine Learning Model',
    description:
      'Unsupervised Isolation Forest algorithm isolating atypical genomic sequences based on multi-dimensional numerical feature deviance.',
    tag: 'Isolation Forest',
    icon: Sparkles,
  },
  {
    name: 'SQLite & Prisma',
    role: 'Structured Persistence',
    description:
      'Lightweight structured SQL storage for sequence jobs, audit history, and user sessions. Production PostgreSQL ready.',
    tag: 'Local Structured Storage',
    icon: Database,
  },
];

export default function TechStackSection() {
  return (
    <section id="tech-stack" className="relative z-10 py-24 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.6 }}
          className="text-center max-w-3xl mx-auto space-y-4"
        >
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-xs font-mono text-zinc-700 bg-white/75 backdrop-blur-xl border border-black/10 shadow-sm">
            <Layers className="w-3.5 h-3.5" />
            <span>Technology Architecture</span>
          </div>
          <h2 className="font-editorial text-4xl sm:text-5xl tracking-tight text-zinc-950 leading-none">
            Project Technology <span className="italic text-zinc-500">Stack</span>
          </h2>
          <p className="text-base text-zinc-700 leading-relaxed">
            The multi-tier system architecture engineered for distributed genomic processing and interactive visualization.
          </p>
        </motion.div>

        <div className="mt-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {technologies.map((tech, index) => {
            const Icon = tech.icon;

            return (
              <motion.div
                key={tech.name}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.5, delay: index * 0.08, ease: [0.16, 1, 0.3, 1] }}
                onPointerMove={(e) => {
                  const r = e.currentTarget.getBoundingClientRect();
                  e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`);
                  e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`);
                }}
                className="glass-specular rounded-[2rem] p-7 bg-white/85 border border-black/[0.08] shadow-[0_20px_50px_-15px_rgba(0,0,0,0.08),inset_0_1px_0_rgba(255,255,255,0.95)] flex flex-col justify-between transition-transform duration-300 hover:-translate-y-1"
              >
                <div>
                  <div className="flex items-center justify-between mb-5">
                    <div className="w-10 h-10 rounded-2xl bg-black text-white flex items-center justify-center">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="px-3 py-1 rounded-full text-[11px] font-mono text-zinc-600 bg-black/[0.04] border border-black/[0.06]">
                      {tech.tag}
                    </span>
                  </div>

                  <h3 className="font-editorial text-2xl text-zinc-950">
                    {tech.name}
                  </h3>
                  <span className="text-xs font-mono text-zinc-500 block mb-3">
                    {tech.role}
                  </span>
                  <p className="text-sm text-zinc-600 leading-relaxed">
                    {tech.description}
                  </p>
                </div>

                <div className="mt-6 pt-3 border-t border-black/[0.07] flex items-center gap-2 text-xs font-mono text-zinc-500">
                  <span className="w-1.5 h-1.5 rounded-full bg-black" />
                  <span>Integrated Specification</span>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
