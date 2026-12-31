'use client';

import React, { useEffect, useState } from 'react';
import { FlaskConical, ShieldCheck, Trash2, Bookmark, Clock } from 'lucide-react';

interface ExperimentItem {
  id: string;
  name: string;
  datasetName: string;
  modelType: string;
  parametersJson: string;
  metricsJson: string;
  status: string;
  createdAt: string;
}

interface AuditItem {
  id: string;
  action: string;
  resource: string;
  metadataJson: string | null;
  createdAt: string;
}

export default function ExperimentsPage() {
  const [experiments, setExperiments] = useState<ExperimentItem[]>([]);
  const [logs, setLogs] = useState<AuditItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [expRes, logRes] = await Promise.all([
          fetch('/api/experiments'),
          fetch('/api/audit-logs'),
        ]);
        if (!active) return;
        if (expRes.ok) {
          const d = await expRes.json();
          if (active) setExperiments(d.experiments || []);
        }
        if (logRes.ok) {
          const d = await logRes.json();
          if (active) setLogs(d.logs || []);
        }
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, []);

  const deleteExperiment = async (id: string) => {
    const res = await fetch(`/api/experiments?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
    if (res.ok) {
      setExperiments((prev) => prev.filter((e) => e.id !== id));
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono text-[#28D7FF] bg-[#28D7FF]/10 border border-[#28D7FF]/30 mb-2">
          <FlaskConical className="w-3.5 h-3.5" />
          <span>Reproducible Research &amp; Governance</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
          Experiments &amp; Audit Console
        </h1>
        <p className="text-sm text-[#A7B1C8] mt-1">
          Persisted ML experiment versions, parameters, metrics, and enterprise security audit logs.
        </p>
      </div>

      {/* Saved Experiments */}
      <div className="glass-panel rounded-2xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <Bookmark className="w-4 h-4 text-[#28D7FF]" />
            <span>Saved ML Experiments ({experiments.length})</span>
          </h2>
        </div>

        {loading ? (
          <p className="text-sm text-[#A7B1C8]">Loading experiments...</p>
        ) : experiments.length === 0 ? (
          <p className="text-sm text-[#A7B1C8]">
            No experiments saved yet. Run a model comparison in <strong>AI Model Lab</strong> and click <strong>Save Experiment</strong>.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {experiments.map((exp) => (
              <div
                key={exp.id}
                className="p-4 rounded-xl bg-[#050816]/60 border border-white/10 space-y-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-semibold text-white text-sm">{exp.name}</h3>
                    <span className="text-xs font-mono text-[#28D7FF]">{exp.modelType}</span>
                    <span className="text-xs text-[#A7B1C8] ml-2">· {exp.datasetName}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteExperiment(exp.id)}
                    className="p-1.5 rounded-lg text-rose-400 hover:bg-rose-500/10 cursor-pointer"
                    aria-label="Delete experiment"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <pre className="text-[11px] font-mono text-[#A7B1C8] bg-black/20 p-2.5 rounded-lg overflow-x-auto">
                  {exp.metricsJson}
                </pre>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Security Audit Log */}
      <div className="glass-panel rounded-2xl p-6 space-y-4">
        <h2 className="text-base font-bold text-white flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span>Enterprise Audit Trail ({logs.length})</span>
        </h2>

        {logs.length === 0 ? (
          <p className="text-sm text-[#A7B1C8]">No audit events recorded yet.</p>
        ) : (
          <div className="space-y-2">
            {logs.map((log) => (
              <div
                key={log.id}
                className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-[#050816]/50 border border-white/10 text-xs font-mono"
              >
                <div className="flex items-center gap-2.5">
                  <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                    {log.action}
                  </span>
                  <span className="text-white">{log.resource}</span>
                </div>
                <span className="text-[#A7B1C8] inline-flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {new Date(log.createdAt).toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
