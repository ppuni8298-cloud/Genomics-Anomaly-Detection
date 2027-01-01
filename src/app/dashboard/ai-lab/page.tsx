'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { BrainCircuit, Play, Save, AlertCircle, CheckCircle2, Cpu, Sparkles } from 'lucide-react';
import { DnaLoader } from '@/components/ui/DnaLoader';

interface ModelResult {
  model_type: string;
  anomaly_count: number;
  window_count: number;
  mean_score: number;
  max_score: number;
  execution_ms: number;
  severity_counts: Record<string, number>;
  pca_sample: Array<{ pc1: number; pc2: number; is_anomaly: boolean; score: number }>;
}

const MODELS = [
  { id: 'isolation_forest', label: 'Isolation Forest' },
  { id: 'lof', label: 'Local Outlier Factor' },
  { id: 'one_class_svm', label: 'One-Class SVM' },
  { id: 'dbscan', label: 'DBSCAN Clustering' },
  { id: 'ensemble', label: 'Ensemble (IF+LOF+SVM)' },
];

const SAMPLE_SEQ =
  'ATGCGATAGCTAGCTGATCGATCGTAGCTAGCTAGCATCGATCGTAGCTAG'.repeat(4) +
  'GCGCGCGGCGCCGCGCGGCGGCCGCGCGCGGCGCGCGGCGGCCGCGCGCG'.repeat(2) +
  'ATGCGATAGCTAGCTGATCGATCGTAGCTAGCTAGCATCGATCGTAGCTAG'.repeat(4);

export default function AiLabPage() {
  const [selectedModels, setSelectedModels] = useState<string[]>([
    'isolation_forest',
    'lof',
    'one_class_svm',
    'ensemble',
  ]);
  const [sequence, setSequence] = useState(SAMPLE_SEQ);
  const [windowSize, setWindowSize] = useState(100);
  const [contamination, setContamination] = useState(0.1);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<ModelResult[]>([]);
  const [windowsAnalyzed, setWindowsAnalyzed] = useState<number>(0);
  const [savingModel, setSavingModel] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const toggleModel = (id: string) => {
    setSelectedModels((prev) =>
      prev.includes(id) ? (prev.length > 1 ? prev.filter((m) => m !== id) : prev) : [...prev, id]
    );
  };

  const runComparison = async () => {
    setRunning(true);
    setError(null);
    setSavedNotice(null);
    try {
      const res = await fetch('/api/proxy/lab/compare-models', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sequence,
          models: selectedModels,
          windowSize,
          windowStep: Math.max(25, Math.floor(windowSize / 2)),
          contaminationRate: contamination,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.detail || 'Model comparison failed. Ensure the FastAPI backend is running on port 8000.');
        setResults([]);
        return;
      }
      setResults(data.results || []);
      setWindowsAnalyzed(data.windows_analyzed || 0);
    } catch {
      setError('Unable to reach FastAPI compute backend.');
    } finally {
      setRunning(false);
    }
  };

  const saveExperiment = async (r: ModelResult) => {
    setSavingModel(r.model_type);
    setSavedNotice(null);
    try {
      const res = await fetch('/api/experiments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: `Lab Run · ${r.model_type}`,
          datasetName: `Inline (${windowsAnalyzed} windows)`,
          modelType: r.model_type,
          parameters: { windowSize, contamination },
          metrics: {
            anomaly_count: r.anomaly_count,
            mean_score: r.mean_score,
            max_score: r.max_score,
            execution_ms: r.execution_ms,
          },
          notes: 'Executed via GenomeAI Multi-Model Laboratory.',
        }),
      });
      if (res.ok) {
        setSavedNotice(`Saved ${r.model_type} experiment to Prisma database.`);
      }
    } finally {
      setSavingModel(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono text-[#28D7FF] bg-[#28D7FF]/10 border border-[#28D7FF]/30 mb-2">
            <BrainCircuit className="w-3.5 h-3.5" />
            <span>Scikit-Learn Multi-Model Engine</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            AI Anomaly Detection Laboratory
          </h1>
          <p className="text-sm text-[#A7B1C8] mt-1">
            Execute real unsupervised models side-by-side on 27-dimensional genomic feature vectors with PCA projection.
          </p>
        </div>

        <button
          type="button"
          onClick={runComparison}
          disabled={running}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-sm text-white bg-gradient-to-r from-[#28D7FF] to-[#8B5CF6] shadow-lg hover:opacity-95 disabled:opacity-50 cursor-pointer shrink-0"
        >
          <Play className="w-4 h-4" />
          <span>{running ? 'Executing Models...' : 'Run Model Comparison'}</span>
        </button>
      </div>

      {/* Configuration Panel */}
      <div className="glass-panel rounded-2xl p-6 space-y-5">
        <div>
          <span className="text-xs font-mono uppercase tracking-wider text-[#A7B1C8] block mb-2.5">
            Select Algorithms
          </span>
          <div className="flex flex-wrap gap-2">
            {MODELS.map((m) => {
              const active = selectedModels.includes(m.id);
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => toggleModel(m.id)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition-all cursor-pointer ${
                    active
                      ? 'bg-[#28D7FF]/15 text-[#28D7FF] border-[#28D7FF]/50'
                      : 'bg-white/5 text-[#A7B1C8] border-white/10 hover:border-white/25'
                  }`}
                >
                  {m.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2">
            <label className="text-xs font-mono text-[#A7B1C8] block mb-1.5">
              Target Nucleotide Sequence (&ge; 100 bp)
            </label>
            <textarea
              rows={3}
              value={sequence}
              onChange={(e) => setSequence(e.target.value)}
              className="w-full rounded-xl bg-[#050816]/80 border border-[#1A234A] p-3 text-xs font-mono text-[#F8FAFC] focus:outline-none focus:border-[#28D7FF]"
            />
          </div>

          <div className="space-y-3">
            <div>
              <label className="text-xs font-mono text-[#A7B1C8] flex justify-between mb-1">
                <span>Window Size</span>
                <span>{windowSize} bp</span>
              </label>
              <input
                type="range"
                min={50}
                max={300}
                step={25}
                value={windowSize}
                onChange={(e) => setWindowSize(Number(e.target.value))}
                className="w-full"
              />
            </div>
            <div>
              <label className="text-xs font-mono text-[#A7B1C8] flex justify-between mb-1">
                <span>Contamination</span>
                <span>{Math.round(contamination * 100)}%</span>
              </label>
              <input
                type="range"
                min={0.02}
                max={0.3}
                step={0.02}
                value={contamination}
                onChange={(e) => setContamination(Number(e.target.value))}
                className="w-full"
              />
            </div>
          </div>
        </div>
      </div>

      {running && (
        <div className="glass-panel rounded-2xl p-6">
          <DnaLoader
            label="Executing Multi-Model Anomaly Pipeline..."
            sublabel="Extracting 27-D k-mer features & computing PCA projections"
          />
        </div>
      )}

      {error && (
        <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-start gap-3 text-sm text-amber-200">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <div>
            <strong className="block">Backend Execution Notice</strong>
            <span>{error}</span>
          </div>
        </div>
      )}

      {savedNotice && (
        <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center gap-2 text-sm text-emerald-300">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{savedNotice}</span>
        </div>
      )}

      {results.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {results.map((r, i) => (
            <motion.div
              key={r.model_type}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.06 }}
              className="glass-panel rounded-2xl p-5 space-y-4"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <Cpu className="w-4 h-4 text-[#28D7FF]" />
                  <h2 className="font-bold text-white uppercase text-sm tracking-wide">
                    {r.model_type.replace(/_/g, ' ')}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => saveExperiment(r)}
                  disabled={savingModel === r.model_type}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-[#28D7FF]/15 text-[#28D7FF] border border-[#28D7FF]/30 hover:bg-[#28D7FF]/25 cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{savingModel === r.model_type ? 'Saving...' : 'Save Experiment'}</span>
                </button>
              </div>

              <div className="grid grid-cols-4 gap-2 text-center">
                <div className="p-2.5 rounded-xl bg-[#050816]/60 border border-white/10">
                  <span className="text-[10px] font-mono text-[#A7B1C8] block">Flagged</span>
                  <strong className="text-lg text-white">{r.anomaly_count}</strong>
                </div>
                <div className="p-2.5 rounded-xl bg-[#050816]/60 border border-white/10">
                  <span className="text-[10px] font-mono text-[#A7B1C8] block">Mean Score</span>
                  <strong className="text-lg text-white">{r.mean_score}</strong>
                </div>
                <div className="p-2.5 rounded-xl bg-[#050816]/60 border border-white/10">
                  <span className="text-[10px] font-mono text-[#A7B1C8] block">Max Score</span>
                  <strong className="text-lg text-white">{r.max_score}</strong>
                </div>
                <div className="p-2.5 rounded-xl bg-[#050816]/60 border border-white/10">
                  <span className="text-[10px] font-mono text-[#A7B1C8] block">Latency</span>
                  <strong className="text-lg text-white">{r.execution_ms}ms</strong>
                </div>
              </div>

              {/* Mini PCA 2D Projection */}
              {r.pca_sample.length > 0 && (
                <div className="p-3 rounded-xl bg-[#050816]/50 border border-white/10">
                  <div className="flex items-center justify-between text-[10px] font-mono text-[#A7B1C8] mb-2">
                    <span className="inline-flex items-center gap-1">
                      <Sparkles className="w-3 h-3 text-[#28D7FF]" />
                      PCA 2D Feature Embedding
                    </span>
                    <span>{r.window_count} windows</span>
                  </div>
                  <svg viewBox="-4 -4 8 8" className="w-full h-28">
                    {r.pca_sample.map((pt, idx) => (
                      <circle
                        key={idx}
                        cx={Math.max(-3.6, Math.min(3.6, pt.pc1))}
                        cy={Math.max(-3.6, Math.min(3.6, pt.pc2))}
                        r={pt.is_anomaly ? 0.28 : 0.16}
                        fill={pt.is_anomaly ? '#f59e0b' : '#28D7FF'}
                        opacity={pt.is_anomaly ? 0.95 : 0.55}
                      />
                    ))}
                  </svg>
                </div>
              )}
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
