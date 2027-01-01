'use client';

import React, { useEffect, useState } from 'react';
import { Dna, GitBranch, Play, Sparkles, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { DnaLoader } from '@/components/ui/DnaLoader';

interface TwinItem {
  id: string;
  name: string;
  datasetName: string;
  version: number;
  sequence: string;
  regionsJson: string;
  metricsJson: string;
  createdAt: string;
}

interface SimDelta {
  gcDelta: number;
  tmDelta: number;
  cpgDelta: number;
  entropyDelta: number;
  scoreDelta: number;
  editCount: number;
  original: { gcPercent: number; anomalyScore: number };
  mutated: { gcPercent: number; anomalyScore: number };
}

interface SimItem {
  id: string;
  name: string;
  deltaMetricsJson: string;
  createdAt: string;
}

const DEFAULT_SEQ =
  'ATGCGATAGCTAGCTGATCGATCGTAGCTAGCTAGCATCGATCGTAGCTAGATGCGATAGCTAGCTGATCGATCGTAGCTAGCTAGCATCGATCGTAGCTAG';

export default function DigitalTwinPage() {
  const [twins, setTwins] = useState<TwinItem[]>([]);
  const [sims, setSims] = useState<SimItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [twinName, setTwinName] = useState('BRCA1-Region-Twin');
  const [sequence, setSequence] = useState(DEFAULT_SEQ);
  const [mutatedSequence, setMutatedSequence] = useState(
    DEFAULT_SEQ.slice(0, 30) + 'GCGCGCGCGCGCGCGCGCGC' + DEFAULT_SEQ.slice(50)
  );
  const [selectedTwin, setSelectedTwin] = useState<TwinItem | null>(null);
  const [creating, setCreating] = useState(false);
  const [simulating, setSimulating] = useState(false);
  const [latestDelta, setLatestDelta] = useState<SimDelta | null>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [tRes, sRes] = await Promise.all([fetch('/api/twins'), fetch('/api/simulations')]);
        if (!active) return;
        if (tRes.ok) {
          const td = await tRes.json();
          setTwins(td.twins || []);
          if (td.twins?.[0]) setSelectedTwin(td.twins[0]);
        }
        if (sRes.ok) {
          const sd = await sRes.json();
          setSims(sd.simulations || []);
        }
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, []);

  const createTwin = async () => {
    if (creating) return;
    setCreating(true);
    try {
      const res = await fetch('/api/twins', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: twinName, datasetName: 'User Sequence Input', sequence }),
      });
      if (res.ok) {
        const data = await res.json();
        setTwins((prev) => [data.twin, ...prev]);
        setSelectedTwin(data.twin);
        setMutatedSequence(data.twin.sequence);
      }
    } finally {
      setCreating(false);
    }
  };

  const runSimulation = async () => {
    if (simulating) return;
    setSimulating(true);
    try {
      const orig = selectedTwin ? selectedTwin.sequence : sequence;
      const res = await fetch('/api/simulations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          twinId: selectedTwin?.id || null,
          name: `What-If · ${selectedTwin?.name || 'Sequence'}`,
          originalSequence: orig,
          mutatedSequence,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setLatestDelta(data.delta);
        setSims((prev) => [data.simulation, ...prev]);
      }
    } finally {
      setSimulating(false);
    }
  };

  if (loading) return <DnaLoader label="Loading Genome Digital Twins & Simulations..." />;

  const parsedRegions: Array<{ regionId: string; startBp: number; endBp: number; gcPercent: number; status: string }> =
    selectedTwin ? JSON.parse(selectedTwin.regionsJson || '[]') : [];

  return (
    <div className="space-y-6">
      <div>
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono text-[#28D7FF] bg-[#28D7FF]/10 border border-[#28D7FF]/30 mb-2">
          <Dna className="w-3.5 h-3.5" />
          <span>Computational Representation &amp; What-If Sandbox</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
          Genome Digital Twin &amp; Simulation Engine
        </h1>
        <p className="text-sm text-[#A7B1C8] mt-1">
          Build versioned digital twins from genomic sequences and test hypothetical nucleotide edits on isolated copies.
        </p>
      </div>

      {/* Create Twin Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-panel rounded-2xl p-6 space-y-4">
          <h2 className="font-bold text-white flex items-center gap-2 text-base">
            <GitBranch className="w-4 h-4 text-[#28D7FF]" />
            <span>1. Build Versioned Digital Twin</span>
          </h2>
          <input
            type="text"
            value={twinName}
            onChange={(e) => setTwinName(e.target.value)}
            placeholder="Twin identifier..."
            className="w-full rounded-xl bg-[#050816]/80 border border-[#1A234A] px-3.5 py-2.5 text-sm text-white"
          />
          <textarea
            rows={3}
            value={sequence}
            onChange={(e) => setSequence(e.target.value)}
            className="w-full rounded-xl bg-[#050816]/80 border border-[#1A234A] p-3 text-xs font-mono text-white"
          />
          <button
            type="button"
            onClick={createTwin}
            disabled={creating}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-[#28D7FF] to-[#8B5CF6] cursor-pointer disabled:opacity-50"
          >
            <Sparkles className="w-4 h-4" />
            <span>{creating ? 'Building Twin...' : 'Create Digital Twin Version'}</span>
          </button>

          {twins.length > 0 && (
            <div className="pt-3 border-t border-white/10 space-y-2">
              <span className="text-xs font-mono text-[#A7B1C8]">Saved Twins ({twins.length})</span>
              <div className="flex flex-wrap gap-2">
                {twins.map((tw) => (
                  <button
                    key={tw.id}
                    type="button"
                    onClick={() => {
                      setSelectedTwin(tw);
                      setMutatedSequence(tw.sequence);
                    }}
                    className={`px-3 py-1.5 rounded-full text-xs font-mono border cursor-pointer ${
                      selectedTwin?.id === tw.id
                        ? 'bg-[#28D7FF]/20 text-[#28D7FF] border-[#28D7FF]/50'
                        : 'bg-white/5 text-[#A7B1C8] border-white/10'
                    }`}
                  >
                    {tw.name} · v{tw.version}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* What-If Simulation Engine */}
        <div className="glass-panel rounded-2xl p-6 space-y-4">
          <h2 className="font-bold text-white flex items-center gap-2 text-base">
            <Play className="w-4 h-4 text-[#C084FC]" />
            <span>2. What-If Sequence Simulation (Isolated Copy)</span>
          </h2>
          <p className="text-xs text-[#A7B1C8]">
            Modify nucleotides below without altering the original Digital Twin. Computational deltas are calculated deterministically.
          </p>
          <textarea
            rows={4}
            value={mutatedSequence}
            onChange={(e) => setMutatedSequence(e.target.value)}
            className="w-full rounded-xl bg-[#050816]/80 border border-[#1A234A] p-3 text-xs font-mono text-white"
          />
          <button
            type="button"
            onClick={runSimulation}
            disabled={simulating}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-[#8B5CF6] to-[#28D7FF] cursor-pointer disabled:opacity-50"
          >
            <Play className="w-4 h-4" />
            <span>{simulating ? 'Simulating...' : 'Run Hypothetical Simulation'}</span>
          </button>

          {latestDelta && (
            <div className="grid grid-cols-3 gap-2.5 pt-2">
              <div className="p-3 rounded-xl bg-[#050816]/60 border border-white/10">
                <span className="text-[10px] font-mono text-[#A7B1C8] block">GC Delta</span>
                <strong className="text-lg text-white">{latestDelta.gcDelta > 0 ? '+' : ''}{latestDelta.gcDelta}%</strong>
              </div>
              <div className="p-3 rounded-xl bg-[#050816]/60 border border-white/10">
                <span className="text-[10px] font-mono text-[#A7B1C8] block">Score Delta</span>
                <strong className="text-lg text-white">{latestDelta.scoreDelta > 0 ? '+' : ''}{latestDelta.scoreDelta}</strong>
              </div>
              <div className="p-3 rounded-xl bg-[#050816]/60 border border-white/10">
                <span className="text-[10px] font-mono text-[#A7B1C8] block">Base Edits</span>
                <strong className="text-lg text-white">{latestDelta.editCount}</strong>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Twin Region Map */}
      {parsedRegions.length > 0 && (
        <div className="glass-panel rounded-2xl p-6 space-y-3">
          <h3 className="text-sm font-bold text-white">
            Digital Twin Regional Architecture · {selectedTwin?.name} (v{selectedTwin?.version})
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-2.5">
            {parsedRegions.map((reg) => (
              <div
                key={reg.regionId}
                className={`p-3 rounded-xl border text-xs font-mono ${
                  reg.status === 'flagged'
                    ? 'bg-amber-500/10 border-amber-500/35 text-amber-200'
                    : 'bg-[#050816]/60 border-white/10 text-white'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span>{reg.regionId}</span>
                  {reg.status === 'flagged' ? (
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
                  ) : (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  )}
                </div>
                <span className="text-[10px] text-[#A7B1C8] block">
                  {reg.startBp}–{reg.endBp} bp · GC {reg.gcPercent}%
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {sims.length > 0 && (
        <div className="glass-panel rounded-2xl p-5 space-y-2">
          <h3 className="text-sm font-bold text-white">Recent Isolated Simulations ({sims.length})</h3>
          <div className="space-y-1.5">
            {sims.slice(0, 5).map((s) => (
              <div key={s.id} className="p-2.5 rounded-xl bg-[#050816]/50 border border-white/10 text-xs font-mono flex justify-between">
                <span className="text-white">{s.name}</span>
                <span className="text-[#A7B1C8]">{new Date(s.createdAt).toLocaleString()}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
