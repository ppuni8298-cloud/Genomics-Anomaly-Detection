'use client';

import React, { useEffect, useState } from 'react';
import { FlaskConical, Sparkles, Copy, Check } from 'lucide-react';

interface SyntheticItem {
  id: string;
  name: string;
  strategy: string;
  lengthBp: number;
  gcTarget: number;
  sequence: string;
  validationJson: string;
  createdAt: string;
}

export default function SyntheticLabPage() {
  const [name, setName] = useState('Benchmark Anomaly Cohort');
  const [strategy, setStrategy] = useState('cpg_island');
  const [lengthBp, setLengthBp] = useState(300);
  const [gcTarget, setGcTarget] = useState(50);
  const [generating, setGenerating] = useState(false);
  const [datasets, setDatasets] = useState<SyntheticItem[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      const res = await fetch('/api/synthetic');
      if (res.ok && active) {
        const d = await res.json();
        setDatasets(d.datasets || []);
      }
    })();
    return () => { active = false; };
  }, []);

  const generate = async () => {
    if (generating) return;
    setGenerating(true);
    try {
      const res = await fetch('/api/synthetic', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, strategy, lengthBp, gcTarget }),
      });
      if (res.ok) {
        const data = await res.json();
        setDatasets((prev) => [data.dataset, ...prev]);
      }
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono text-amber-300 bg-amber-500/15 border border-amber-500/30 mb-2">
          <FlaskConical className="w-3.5 h-3.5" />
          <span>Synthetic Data Generator · Clearly Labelled</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
          Synthetic Genome Laboratory
        </h1>
        <p className="text-sm text-[#A7B1C8] mt-1">
          Generate synthetic nucleotide sequences with controlled GC% and motif profiles for benchmarking anomaly models.
        </p>
      </div>

      <div className="glass-panel rounded-2xl p-6 grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
        <div>
          <label className="text-xs font-mono text-[#A7B1C8] block mb-1">Cohort Name</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-xl bg-[#050816]/80 border border-[#1A234A] px-3 py-2 text-sm text-white"
          />
        </div>
        <div>
          <label className="text-xs font-mono text-[#A7B1C8] block mb-1">Strategy</label>
          <select
            value={strategy}
            onChange={(e) => setStrategy(e.target.value)}
            className="w-full rounded-xl bg-[#050816]/80 border border-[#1A234A] px-3 py-2 text-sm text-white"
          >
            <option value="balanced">Balanced (50% GC)</option>
            <option value="gc_rich">GC-Rich Outlier (~78%)</option>
            <option value="at_rich">AT-Rich Outlier (~22%)</option>
            <option value="cpg_island">CpG Island Enriched</option>
            <option value="motif_injected">Restriction Motif Injected</option>
          </select>
        </div>
        <div>
          <label className="text-xs font-mono text-[#A7B1C8] block mb-1">Length ({lengthBp} bp)</label>
          <input
            type="range"
            min={60}
            max={2000}
            step={60}
            value={lengthBp}
            onChange={(e) => setLengthBp(Number(e.target.value))}
            className="w-full"
          />
        </div>
        <button
          type="button"
          onClick={generate}
          disabled={generating}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-[#28D7FF] to-[#8B5CF6] cursor-pointer disabled:opacity-50"
        >
          <Sparkles className="w-4 h-4" />
          <span>{generating ? 'Generating...' : 'Generate Synthetic'}</span>
        </button>
      </div>

      <div className="space-y-3">
        {datasets.map((ds) => {
          const val = JSON.parse(ds.validationJson || '{}');
          return (
            <div key={ds.id} className="glass-panel rounded-2xl p-5 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <strong className="text-sm text-white">{ds.name}</strong>
                  <span className="ml-2 text-xs font-mono text-[#28D7FF]">
                    {ds.lengthBp} bp · GC {val.gcPercent}% · Score {val.anomalyScore}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(`>${ds.name}\n${ds.sequence}`);
                    setCopiedId(ds.id);
                    setTimeout(() => setCopiedId(null), 1500);
                  }}
                  className="inline-flex items-center gap-1 px-3 py-1 rounded-lg text-xs bg-white/10 text-white cursor-pointer"
                >
                  {copiedId === ds.id ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedId === ds.id ? 'Copied FASTA' : 'Copy FASTA'}</span>
                </button>
              </div>
              <p className="text-[11px] font-mono text-[#A7B1C8] truncate">{ds.sequence}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
