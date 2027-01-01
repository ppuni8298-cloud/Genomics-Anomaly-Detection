'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search, ArrowRight, Command } from 'lucide-react';

const COMMANDS = [
  { label: 'Overview Dashboard', href: '/dashboard', role: 'all' },
  { label: 'New Genomic Analysis', href: '/dashboard/new-analysis', role: 'all' },
  { label: 'Analysis History', href: '/dashboard/history', role: 'all' },
  { label: 'Anomaly Explorer', href: '/dashboard/anomalies', role: 'all' },
  { label: 'Chromosome Explorer', href: '/dashboard/chromosome', role: 'all' },
  { label: 'Genome Digital Twin & What-If Simulator', href: '/dashboard/digital-twin', role: 'all' },
  { label: 'AI Model Lab (IF / LOF / SVM / DBSCAN)', href: '/dashboard/ai-lab', role: 'all' },
  { label: 'Autonomous AI Research Agents', href: '/dashboard/agents', role: 'all' },
  { label: 'Synthetic Genome Laboratory', href: '/dashboard/synthetic', role: 'all' },
  { label: 'Genome Knowledge Graph', href: '/dashboard/knowledge-graph', role: 'all' },
  { label: 'Autonomous Workflow Builder', href: '/dashboard/workflow-builder', role: 'all' },
  { label: 'AI Research Copilot', href: '/dashboard/copilot', role: 'all' },
  { label: 'Experiments & Audit Console', href: '/dashboard/experiments', role: 'all' },
  { label: 'Dataset Manager', href: '/dashboard/datasets', role: 'all' },
  { label: 'Enterprise Admin Console', href: '/dashboard/admin', role: 'admin' },
  { label: 'Account Settings', href: '/dashboard/settings', role: 'all' },
];

export default function QuickCommandPalette({ userRole }: { userRole: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((v) => !v);
      } else if (e.key === 'Escape') {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const filtered = COMMANDS.filter(
    (c) =>
      (c.role === 'all' || userRole === 'admin') &&
      c.label.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 px-3.5 py-2 rounded-full text-xs font-mono bg-[#0B1026]/85 text-[#F8FAFC] border border-[#28D7FF]/30 backdrop-blur-xl shadow-lg hover:border-[#28D7FF] cursor-pointer"
        aria-label="Open quick navigation command palette"
      >
        <Command className="w-3.5 h-3.5 text-[#28D7FF]" />
        <span>Quick Jump</span>
        <kbd className="px-1.5 py-0.5 text-[10px] rounded bg-white/10">⌘K</kbd>
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-start justify-center pt-24 px-4"
          onClick={() => setOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-2xl glass-panel p-4 space-y-3 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2.5 px-3 py-2 rounded-xl bg-[#050816]/70 border border-white/10">
              <Search className="w-4 h-4 text-[#28D7FF]" />
              <input
                autoFocus
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Jump to lab, module, or admin console..."
                className="flex-1 bg-transparent text-sm text-white focus:outline-none"
              />
            </div>

            <div className="max-h-72 overflow-y-auto space-y-1">
              {filtered.map((item) => (
                <button
                  key={item.href}
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    setQuery('');
                    router.push(item.href);
                  }}
                  className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm text-left text-[#F8FAFC] hover:bg-[#28D7FF]/15 transition-colors cursor-pointer"
                >
                  <span>{item.label}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#28D7FF]" />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
