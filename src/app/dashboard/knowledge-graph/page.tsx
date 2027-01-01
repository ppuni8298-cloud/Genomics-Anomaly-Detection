'use client';

import React, { useEffect, useState } from 'react';
import { Share2 } from 'lucide-react';
import { DnaLoader } from '@/components/ui/DnaLoader';

interface GraphNode {
  id: string;
  label: string;
  type: string;
}

interface GraphEdge {
  from: string;
  to: string;
  relation: string;
}

const TYPE_COLOR: Record<string, string> = {
  workspace: '#28D7FF',
  twin: '#38BDF8',
  simulation: '#C084FC',
  experiment: '#34D399',
  synthetic: '#FBBF24',
  anomaly: '#FB7185',
};

export default function KnowledgeGraphPage() {
  const [nodes, setNodes] = useState<GraphNode[]>([]);
  const [edges, setEdges] = useState<GraphEdge[]>([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch('/api/knowledge-graph');
        if (!active) return;
        if (res.ok) {
          const d = await res.json();
          setNodes(d.nodes || []);
          setEdges(d.edges || []);
        } else {
          setErrorMsg('Unable to load Knowledge Graph records. Please refresh or sign in again.');
        }
      } catch {
        if (active) setErrorMsg('Network error loading Knowledge Graph.');
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, []);

  if (loading) return <DnaLoader label="Building Genome Knowledge Graph..." />;

  const visibleNodes = filter === 'all' ? nodes : nodes.filter((n) => n.type === filter || n.type === 'workspace');
  const cx = 300;
  const cy = 180;
  const positioned = visibleNodes.map((n, idx) => {
    if (idx === 0) return { ...n, x: cx, y: cy };
    const angle = ((idx - 1) / Math.max(1, visibleNodes.length - 1)) * Math.PI * 2;
    const r = 135;
    return { ...n, x: cx + Math.cos(angle) * r, y: cy + Math.sin(angle) * r };
  });

  const posMap = Object.fromEntries(positioned.map((p) => [p.id, p]));

  return (
    <div className="space-y-6">
      <div>
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono text-[#28D7FF] bg-[#28D7FF]/10 border border-[#28D7FF]/30 mb-2">
          <Share2 className="w-3.5 h-3.5" />
          <span>Entity-Relationship Provenance</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
          Genome Knowledge Graph
        </h1>
        <p className="text-sm text-[#A7B1C8] mt-1">
          Explore live connections across your Digital Twins, Simulations, Experiments, Synthetic Datasets, and Flagged Anomalies.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {['all', 'twin', 'simulation', 'experiment', 'synthetic', 'anomaly'].map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setFilter(t)}
            className={`px-3 py-1 rounded-full text-xs font-mono uppercase border cursor-pointer ${
              filter === t ? 'bg-[#28D7FF]/20 text-[#28D7FF] border-[#28D7FF]/50' : 'bg-white/5 text-[#A7B1C8] border-white/10'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="glass-panel rounded-2xl p-6 space-y-4">
        {errorMsg && (
          <p className="text-xs font-mono text-amber-400">{errorMsg}</p>
        )}
        {!errorMsg && positioned.length <= 1 && (
          <p className="text-xs text-[#A7B1C8]">
            Your workspace graph currently has only the root node. Create a <strong>Digital Twin</strong>, run a <strong>Simulation</strong>, or generate a <strong>Synthetic Genome</strong> to populate connected entities.
          </p>
        )}
        <svg viewBox="0 0 600 360" className="w-full h-80">
          {edges.map((e, idx) => {
            const from = posMap[e.from];
            const to = posMap[e.to];
            if (!from || !to) return null;
            return (
              <line
                key={idx}
                x1={from.x}
                y1={from.y}
                x2={to.x}
                y2={to.y}
                stroke="rgba(40,215,255,0.28)"
                strokeWidth="1.5"
              />
            );
          })}
          {positioned.map((n) => (
            <g key={n.id}>
              <circle cx={n.x} cy={n.y} r={n.type === 'workspace' ? 18 : 11} fill={TYPE_COLOR[n.type] || '#28D7FF'} />
              <text
                x={n.x}
                y={n.y + 24}
                textAnchor="middle"
                fill="currentColor"
                className="text-[9px] font-mono fill-[#A7B1C8]"
              >
                {n.label.slice(0, 22)}
              </text>
            </g>
          ))}
        </svg>
      </div>
    </div>
  );
}
