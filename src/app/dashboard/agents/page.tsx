'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Bot, Play, CheckCircle2 } from 'lucide-react';
import { DnaLoader } from '@/components/ui/DnaLoader';

interface Subtask {
  agent: string;
  status: string;
  output: string;
}

interface AgentRunItem {
  id: string;
  objective: string;
  subtasksJson: string;
  summary: string;
  createdAt: string;
}

export default function AgentsPage() {
  const [objective, setObjective] = useState(
    'Validate sequence composition, check for GC-content outliers, and recommend an unsupervised model.'
  );
  const [sequence, setSequence] = useState(
    'ATGCGATAGCTAGCTGATCGATCGTAGCTAGCTAGCATCGATCGTAGCTAGGCGCGCGGCGCCGCGCGGCGGCC'
  );
  const [running, setRunning] = useState(false);
  const [runs, setRuns] = useState<AgentRunItem[]>([]);
  const [latestSubtasks, setLatestSubtasks] = useState<Subtask[]>([]);

  useEffect(() => {
    let active = true;
    (async () => {
      const res = await fetch('/api/agents');
      if (res.ok && active) {
        const d = await res.json();
        setRuns(d.runs || []);
        if (d.runs?.[0]) {
          setLatestSubtasks(JSON.parse(d.runs[0].subtasksJson || '[]'));
        }
      }
    })();
    return () => { active = false; };
  }, []);

  const executeAgents = async () => {
    if (running || !objective.trim()) return;
    setRunning(true);
    try {
      const res = await fetch('/api/agents', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ objective, sequence }),
      });
      if (res.ok) {
        const data = await res.json();
        setLatestSubtasks(data.subtasks || []);
        setRuns((prev) => [data.run, ...prev]);
      }
    } finally {
      setRunning(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono text-[#C084FC] bg-[#8B5CF6]/15 border border-[#8B5CF6]/30 mb-2">
          <Bot className="w-3.5 h-3.5" />
          <span>Multi-Agent Research Orchestrator</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
          Autonomous AI Research Agents
        </h1>
        <p className="text-sm text-[#A7B1C8] mt-1">
          Specialized agents decompose your objective, validate sequences, score anomalies, and compile grounded summaries.
        </p>
      </div>

      <div className="glass-panel rounded-2xl p-6 space-y-4">
        <input
          type="text"
          value={objective}
          onChange={(e) => setObjective(e.target.value)}
          placeholder="Enter research objective..."
          className="w-full rounded-xl bg-[#050816]/80 border border-[#1A234A] px-4 py-3 text-sm text-white"
        />
        <textarea
          rows={2}
          value={sequence}
          onChange={(e) => setSequence(e.target.value)}
          placeholder="Optional target DNA sequence..."
          className="w-full rounded-xl bg-[#050816]/80 border border-[#1A234A] p-3 text-xs font-mono text-white"
        />
        <button
          type="button"
          onClick={executeAgents}
          disabled={running}
          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-[#28D7FF] to-[#8B5CF6] cursor-pointer disabled:opacity-50"
        >
          <Play className="w-4 h-4" />
          <span>{running ? 'Orchestrating Agents...' : 'Dispatch Agent Swarm'}</span>
        </button>
      </div>

      {running && <DnaLoader label="Activating Specialized Research Agents..." />}

      {latestSubtasks.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {latestSubtasks.map((task, idx) => (
            <motion.div
              key={task.agent}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.06 }}
              className="glass-panel rounded-2xl p-5 space-y-2"
            >
              <div className="flex items-center justify-between">
                <strong className="text-sm text-white">{task.agent}</strong>
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              </div>
              <p className="text-xs text-[#A7B1C8] leading-relaxed">{task.output}</p>
            </motion.div>
          ))}
        </div>
      )}

      {runs.length > 0 && (
        <div className="glass-panel rounded-2xl p-5 space-y-3">
          <h2 className="text-sm font-bold text-white">Orchestration History ({runs.length})</h2>
          {runs.slice(0, 5).map((r) => (
            <div key={r.id} className="p-3 rounded-xl bg-[#050816]/60 border border-white/10 text-xs space-y-1">
              <strong className="text-[#28D7FF] block">{r.objective}</strong>
              <p className="text-[#A7B1C8]">{r.summary}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
