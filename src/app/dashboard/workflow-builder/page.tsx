'use client';

import React, { useEffect, useState } from 'react';
import { Workflow, Plus, Play, Trash2, CheckCircle2 } from 'lucide-react';

const AVAILABLE_NODES = [
  'Dataset Input',
  'Sequence Validation',
  'Preprocessing & Windowing',
  'Feature Extraction (27-D)',
  'AI Model Execution',
  'Anomaly Investigation',
  'Report Generation',
];

interface WorkflowLog {
  step: number;
  node: string;
  status: string;
  detail: string;
}

interface WorkflowRunItem {
  id: string;
  name: string;
  nodesJson: string;
  logsJson: string;
  createdAt: string;
}

export default function WorkflowBuilderPage() {
  const [name, setName] = useState('End-to-End Anomaly Screening DAG');
  const [nodes, setNodes] = useState<string[]>([
    'Dataset Input',
    'Sequence Validation',
    'Feature Extraction (27-D)',
    'AI Model Execution',
    'Report Generation',
  ]);
  const [sequence, setSequence] = useState(
    'ATGCGATAGCTAGCTGATCGATCGTAGCTAGCTAGCATCGATCGTAGCTAGGCGCGCGGCGCCGCGCGGCGGCC'
  );
  const [running, setRunning] = useState(false);
  const [latestLogs, setLatestLogs] = useState<WorkflowLog[]>([]);
  const [history, setHistory] = useState<WorkflowRunItem[]>([]);

  useEffect(() => {
    let active = true;
    (async () => {
      const res = await fetch('/api/workflows');
      if (res.ok && active) {
        const d = await res.json();
        setHistory(d.workflows || []);
      }
    })();
    return () => { active = false; };
  }, []);

  const executeWorkflow = async () => {
    if (running || nodes.length < 2) return;
    setRunning(true);
    try {
      const res = await fetch('/api/workflows', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, nodes, sequence }),
      });
      if (res.ok) {
        const data = await res.json();
        setLatestLogs(data.logs || []);
        setHistory((prev) => [data.workflow, ...prev]);
      }
    } finally {
      setRunning(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono text-[#28D7FF] bg-[#28D7FF]/10 border border-[#28D7FF]/30 mb-2">
          <Workflow className="w-3.5 h-3.5" />
          <span>Visual Pipeline Orchestration</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
          Autonomous Workflow Builder
        </h1>
        <p className="text-sm text-[#A7B1C8] mt-1">
          Compose connected bioinformatics pipeline stages, validate node order, and execute them on real sequence data.
        </p>
      </div>

      <div className="glass-panel rounded-2xl p-6 space-y-5">
        <div className="flex flex-wrap gap-3 items-center justify-between">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="flex-1 min-w-[220px] rounded-xl bg-[#050816]/80 border border-[#1A234A] px-3.5 py-2 text-sm text-white"
          />
          <button
            type="button"
            onClick={executeWorkflow}
            disabled={running || nodes.length < 2}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-[#28D7FF] to-[#8B5CF6] cursor-pointer disabled:opacity-50"
          >
            <Play className="w-4 h-4" />
            <span>{running ? 'Executing Pipeline...' : 'Execute Workflow'}</span>
          </button>
        </div>

        {/* Add Node Palette */}
        <div className="flex flex-wrap gap-2">
          {AVAILABLE_NODES.map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => setNodes((prev) => [...prev, n])}
              className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs bg-white/5 border border-white/10 text-[#A7B1C8] hover:text-white cursor-pointer"
            >
              <Plus className="w-3 h-3 text-[#28D7FF]" />
              <span>{n}</span>
            </button>
          ))}
        </div>

        {/* Connected Pipeline Nodes */}
        <div className="flex flex-wrap items-center gap-2 p-4 rounded-2xl bg-[#050816]/60 border border-white/10">
          {nodes.map((node, idx) => (
            <React.Fragment key={`${node}-${idx}`}>
              <div className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-[#28D7FF]/10 border border-[#28D7FF]/35 text-xs text-white font-mono">
                <span>{idx + 1}. {node}</span>
                <button
                  type="button"
                  onClick={() => setNodes((prev) => prev.filter((_, i) => i !== idx))}
                  className="text-rose-400 hover:text-rose-300 cursor-pointer"
                  aria-label={`Remove ${node}`}
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
              {idx < nodes.length - 1 && <span className="text-[#28D7FF] font-mono">→</span>}
            </React.Fragment>
          ))}
        </div>

        <textarea
          rows={2}
          value={sequence}
          onChange={(e) => setSequence(e.target.value)}
          className="w-full rounded-xl bg-[#050816]/80 border border-[#1A234A] p-3 text-xs font-mono text-white"
        />
      </div>

      {latestLogs.length > 0 && (
        <div className="glass-panel rounded-2xl p-6 space-y-2.5">
          <h2 className="text-sm font-bold text-white">Stage Execution Logs</h2>
          {latestLogs.map((l) => (
            <div key={l.step} className="p-3 rounded-xl bg-[#050816]/60 border border-white/10 flex items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <strong className="text-white">{l.node}</strong>
                <span className="text-[#A7B1C8] font-mono">{l.detail}</span>
              </div>
              <span className="text-emerald-400 font-mono uppercase">{l.status}</span>
            </div>
          ))}
        </div>
      )}

      {history.length > 0 && (
        <div className="glass-panel rounded-2xl p-5 space-y-2">
          <h3 className="text-sm font-bold text-white">Saved Workflow Executions ({history.length})</h3>
          {history.slice(0, 5).map((w) => (
            <div key={w.id} className="p-2.5 rounded-xl bg-[#050816]/50 border border-white/10 text-xs font-mono flex justify-between">
              <span className="text-white">{w.name}</span>
              <span className="text-[#A7B1C8]">{new Date(w.createdAt).toLocaleString()}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
