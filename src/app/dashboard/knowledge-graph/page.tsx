'use client';

import React, { useEffect, useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import {
  Network,
  Dna,
  GitBranch,
  AlertTriangle,
  Cpu,
  Clock,
  Search,
  Download,
  HelpCircle,
  ArrowRight,
  Route,
  X,
  Sparkles,
} from 'lucide-react';
import type { GraphEdgePayload, GraphNodePayload } from '@/app/api/knowledge-graph/route';
import type { GraphViewMode } from '@/components/3d/KnowledgeGraph3D';
import { DnaLoader } from '@/components/ui/DnaLoader';

const KnowledgeGraph3D = dynamic(() => import('@/components/3d/KnowledgeGraph3D'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full flex items-center justify-center bg-[#030816]">
      <DnaLoader label="Initializing 3D Genome Knowledge Universe..." />
    </div>
  ),
});

const DEMO_NODES: GraphNodePayload[] = [
  {
    id: 'demo-ws',
    label: 'GenomeAI Core Workspace',
    type: 'workspace',
    meta: { mode: 'DEMO SAMPLE', entities: 8, engine: 'Apache Spark + PyTorch' },
    href: '/dashboard',
    createdAt: '2026-12-01T10:00:00Z',
  },
  {
    id: 'demo-twin-1',
    label: 'BRCA1 Digital Twin v2.1',
    type: 'twin',
    meta: { mode: 'DEMO SAMPLE', lengthBp: 81189, gcContent: '43.8%' },
    href: '/dashboard/digital-twin',
    createdAt: '2026-12-04T12:30:00Z',
  },
  {
    id: 'demo-sim-1',
    label: 'CpG Island Perturbation Sim',
    type: 'simulation',
    meta: { mode: 'DEMO SAMPLE', deltaScore: '+0.34', status: 'Completed' },
    href: '/dashboard/simulation-lab',
    createdAt: '2026-12-06T15:15:00Z',
  },
  {
    id: 'demo-exp-1',
    label: 'Isolation Forest Run #14',
    type: 'experiment',
    meta: { mode: 'DEMO SAMPLE', windows: 162, flagged: 4 },
    href: '/dashboard/history',
    createdAt: '2026-12-08T09:20:00Z',
  },
  {
    id: 'demo-exp-2',
    label: 'Ensemble (IF+LOF+SVM) #19',
    type: 'experiment',
    meta: { mode: 'DEMO SAMPLE', windows: 162, agreement: '94.2%' },
    href: '/dashboard/ai-lab',
    createdAt: '2026-12-10T11:45:00Z',
  },
  {
    id: 'demo-syn-1',
    label: 'Synthetic E. Coli Baseline',
    type: 'synthetic',
    meta: { mode: 'DEMO SAMPLE', lengthBp: 12000, generator: 'Markov-3' },
    href: '/dashboard/synthetic-lab',
    createdAt: '2026-12-12T16:00:00Z',
  },
  {
    id: 'demo-anom-1',
    label: 'CHR17:43094464 GC-Spike',
    type: 'anomaly',
    meta: { mode: 'DEMO SAMPLE', score: 0.89, severity: 'High' },
    href: '/dashboard/anomalies',
    createdAt: '2026-12-14T14:10:00Z',
  },
  {
    id: 'demo-anom-2',
    label: 'CHR17:43104122 Homopolymer',
    type: 'anomaly',
    meta: { mode: 'DEMO SAMPLE', score: 0.74, severity: 'Medium' },
    href: '/dashboard/anomalies',
    createdAt: '2026-12-15T18:05:00Z',
  },
];

const DEMO_EDGES: GraphEdgePayload[] = [
  { from: 'demo-ws', to: 'demo-twin-1', relation: 'hosts_twin' },
  { from: 'demo-ws', to: 'demo-exp-1', relation: 'owns_experiment' },
  { from: 'demo-ws', to: 'demo-exp-2', relation: 'owns_experiment' },
  { from: 'demo-ws', to: 'demo-syn-1', relation: 'generated_dataset' },
  { from: 'demo-twin-1', to: 'demo-sim-1', relation: 'simulated_in' },
  { from: 'demo-exp-1', to: 'demo-anom-1', relation: 'flagged_anomaly' },
  { from: 'demo-exp-2', to: 'demo-anom-1', relation: 'confirmed_anomaly' },
  { from: 'demo-exp-2', to: 'demo-anom-2', relation: 'flagged_anomaly' },
  { from: 'demo-sim-1', to: 'demo-anom-1', relation: 'models_region' },
  { from: 'demo-syn-1', to: 'demo-exp-2', relation: 'benchmarked_by' },
];

const VIEW_MODES: Array<{
  id: GraphViewMode;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  hint: string;
}> = [
  { id: 'network', label: '3D Genome Network', icon: Network, hint: 'Full orbital research universe' },
  { id: 'molecular', label: 'Molecular View', icon: Dna, hint: 'Detailed A/T/G/C double-helix core' },
  { id: 'research', label: 'Research Connections', icon: GitBranch, hint: 'Clustered by entity type' },
  { id: 'anomaly', label: 'Anomaly Map', icon: AlertTriangle, hint: 'Prioritizes flagged outliers at center' },
  { id: 'twin', label: 'Digital Twin View', icon: Cpu, hint: 'Concentric twin-to-anomaly layers' },
  { id: 'timeline', label: 'Timeline View', icon: Clock, hint: 'Chronological progression left-to-right' },
];

const ENTITY_FILTERS: Array<{ id: 'all' | GraphNodePayload['type']; label: string }> = [
  { id: 'all', label: 'ALL' },
  { id: 'workspace', label: 'WORKSPACE' },
  { id: 'twin', label: 'TWIN' },
  { id: 'simulation', label: 'SIMULATION' },
  { id: 'experiment', label: 'EXPERIMENT' },
  { id: 'synthetic', label: 'SYNTHETIC' },
  { id: 'anomaly', label: 'ANOMALY' },
];

function findShortestPath(
  startId: string,
  endId: string,
  edges: GraphEdgePayload[]
): { nodeIds: Set<string>; edgeKeys: Set<string>; ordered: string[] } {
  if (!startId || !endId || startId === endId) {
    return { nodeIds: new Set(), edgeKeys: new Set(), ordered: [] };
  }
  const adj = new Map<string, string[]>();
  for (const e of edges) {
    if (!adj.has(e.from)) adj.set(e.from, []);
    if (!adj.has(e.to)) adj.set(e.to, []);
    adj.get(e.from)?.push(e.to);
    adj.get(e.to)?.push(e.from);
  }

  const queue: string[][] = [[startId]];
  const visited = new Set<string>([startId]);

  while (queue.length > 0) {
    const path = queue.shift();
    if (!path) break;
    const curr = path[path.length - 1];
    if (curr === endId) {
      const nodeIds = new Set(path);
      const edgeKeys = new Set<string>();
      for (let i = 0; i < path.length - 1; i++) {
        edgeKeys.add(`${path[i]}->${path[i + 1]}`);
      }
      return { nodeIds, edgeKeys, ordered: path };
    }
    for (const neighbor of adj.get(curr) ?? []) {
      if (!visited.has(neighbor)) {
        visited.add(neighbor);
        queue.push([...path, neighbor]);
      }
    }
  }
  return { nodeIds: new Set(), edgeKeys: new Set(), ordered: [] };
}

export default function KnowledgeGraphPage() {
  const [nodes, setNodes] = useState<GraphNodePayload[]>([]);
  const [edges, setEdges] = useState<GraphEdgePayload[]>([]);
  const [hasRealData, setHasRealData] = useState<boolean>(true);
  const [loading, setLoading] = useState<boolean>(true);
  const [mode, setMode] = useState<GraphViewMode>('network');
  const [filterType, setFilterType] = useState<'all' | GraphNodePayload['type']>('all');
  const [search, setSearch] = useState<string>('');
  const [selectedNode, setSelectedNode] = useState<GraphNodePayload | null>(null);
  const [pathStartId, setPathStartId] = useState<string>('');
  const [pathEndId, setPathEndId] = useState<string>('');
  const [showGuide, setShowGuide] = useState<boolean>(false);
  const [reducedMotion, setReducedMotion] = useState<boolean>(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    queueMicrotask(() => setReducedMotion(mq.matches));
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  useEffect(() => {
    let active = true;
    fetch('/api/knowledge-graph')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active) return;
        if (data && Array.isArray(data.nodes) && data.hasRealData) {
          setNodes(data.nodes);
          setEdges(data.edges ?? []);
          setHasRealData(true);
          setSelectedNode(data.nodes[0] ?? null);
        } else {
          setNodes(DEMO_NODES);
          setEdges(DEMO_EDGES);
          setHasRealData(false);
          setSelectedNode(DEMO_NODES[0]);
        }
        setLoading(false);
      })
      .catch(() => {
        if (!active) return;
        setNodes(DEMO_NODES);
        setEdges(DEMO_EDGES);
        setHasRealData(false);
        setSelectedNode(DEMO_NODES[0]);
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filteredNodes = useMemo(() => {
    const q = search.trim().toLowerCase();
    return nodes.filter((n) => {
      const matchesType = filterType === 'all' || n.type === filterType;
      const matchesSearch =
        !q ||
        n.label.toLowerCase().includes(q) ||
        n.type.toLowerCase().includes(q) ||
        Object.values(n.meta).some((v) => String(v).toLowerCase().includes(q));
      return matchesType && matchesSearch;
    });
  }, [nodes, filterType, search]);

  const filteredEdges = useMemo(() => {
    const visibleIds = new Set(filteredNodes.map((n) => n.id));
    return edges.filter((e) => visibleIds.has(e.from) && visibleIds.has(e.to));
  }, [edges, filteredNodes]);

  const shortestPath = useMemo(
    () => findShortestPath(pathStartId, pathEndId, filteredEdges),
    [pathStartId, pathEndId, filteredEdges]
  );

  const handleExportJson = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      mode,
      hasRealData,
      nodes: filteredNodes,
      edges: filteredEdges,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `genomeai-knowledge-graph-${mode}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      {/* Header Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              3D Genome Knowledge Graph
            </h1>
            {!hasRealData && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-semibold bg-amber-500/15 text-amber-400 border border-amber-400/30">
                <Sparkles className="w-3 h-3" />
                DEMO SAMPLE MODE
              </span>
            )}
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
            Interactive 3D scientific universe connecting your Digital Twins, Simulations, AI Experiments, Synthetic Datasets, and Flagged Anomalies.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => setShowGuide((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium bg-cyan-500/15 text-cyan-600 dark:text-cyan-300 border border-cyan-500/30 hover:bg-cyan-500/25 transition-colors cursor-pointer"
          >
            <HelpCircle className="w-4 h-4" />
            How does this work?
          </button>
          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium bg-slate-900/10 dark:bg-white/10 text-slate-800 dark:text-slate-100 border border-slate-300/40 dark:border-white/15 hover:bg-slate-900/20 dark:hover:bg-white/20 transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4" />
            Export JSON
          </button>
        </div>
      </div>

      {/* Guided Explanation Drawer */}
      {showGuide && (
        <div className="rounded-2xl p-4 sm:p-5 bg-slate-900/95 text-slate-100 border border-cyan-500/30 shadow-xl">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-sm font-semibold text-cyan-300 uppercase tracking-wider">
                Researcher Guide: Exploring the 3D Knowledge Universe
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-3 text-xs text-slate-300 leading-relaxed">
                <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                  <p className="font-semibold text-white mb-1">1. Switch 3D Perspectives</p>
                  Use the 6 view modes to inspect the central A/T/G/C DNA helix (Molecular View), cluster by research stage, isolate anomalies, or trace chronological evolution.
                </div>
                <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                  <p className="font-semibold text-white mb-1">2. Click & Hover Nodes</p>
                  Drag to orbit, scroll to zoom, hover any node to highlight its direct links, and click to open its full metadata and jump directly to its module.
                </div>
                <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                  <p className="font-semibold text-white mb-1">3. Provenance Path Discovery</p>
                  Select a Start and Target node in the Path Finder bar to highlight the shortest research provenance chain connecting them.
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="p-1.5 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white cursor-pointer"
              aria-label="Close guide"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Mode Switcher + Search + Filters */}
      <div className="rounded-2xl p-3.5 bg-white/80 dark:bg-slate-950/75 border border-slate-200 dark:border-white/10 backdrop-blur-xl space-y-3">
        <div className="flex flex-wrap gap-2">
          {VIEW_MODES.map((m) => {
            const Icon = m.icon;
            const active = mode === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setMode(m.id)}
                title={m.hint}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition-all cursor-pointer ${
                  active
                    ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-md shadow-cyan-500/25'
                    : 'bg-slate-100 dark:bg-white/5 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-white/10 border border-slate-200 dark:border-white/10'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {m.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {ENTITY_FILTERS.map((f) => {
              const active = filterType === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setFilterType(f.id)}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-mono transition-colors cursor-pointer ${
                    active
                      ? 'bg-cyan-500 text-slate-950 font-bold'
                      : 'bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-white/10 hover:bg-slate-200 dark:hover:bg-white/10'
                  }`}
                >
                  {f.label}
                </button>
              );
            })}
          </div>

          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search nodes, scores, IDs..."
              className="w-full pl-9 pr-3 py-1.5 rounded-xl text-xs bg-slate-100 dark:bg-slate-900/90 text-slate-900 dark:text-white border border-slate-200 dark:border-white/15 focus:outline-none focus:border-cyan-400"
            />
          </div>
        </div>

        {/* Shortest Path Discovery */}
        <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-slate-200/70 dark:border-white/10 text-xs">
          <span className="inline-flex items-center gap-1 font-mono text-cyan-600 dark:text-cyan-300 font-semibold">
            <Route className="w-3.5 h-3.5" />
            Path Finder:
          </span>
          <select
            value={pathStartId}
            onChange={(e) => setPathStartId(e.target.value)}
            aria-label="Path start node"
            className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-900 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-white/15"
          >
            <option value="">Start node...</option>
            {filteredNodes.map((n) => (
              <option key={n.id} value={n.id}>
                {n.label}
              </option>
            ))}
          </select>
          <span className="text-slate-400">&rarr;</span>
          <select
            value={pathEndId}
            onChange={(e) => setPathEndId(e.target.value)}
            aria-label="Path target node"
            className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-900 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-white/15"
          >
            <option value="">Target node...</option>
            {filteredNodes.map((n) => (
              <option key={n.id} value={n.id}>
                {n.label}
              </option>
            ))}
          </select>
          {pathStartId && pathEndId && (
            <span className="text-[11px] font-mono text-slate-500 dark:text-slate-300">
              {shortestPath.ordered.length > 0
                ? `Connected in ${shortestPath.ordered.length - 1} hop(s)`
                : 'No direct path in current filter'}
            </span>
          )}
        </div>
      </div>

      {/* Main 3D Viewport + Inspector */}
      <div className="grid grid-cols-1 xl:grid-cols-4 gap-4">
        <div className="xl:col-span-3 h-[540px] sm:h-[620px] rounded-2xl overflow-hidden border border-cyan-500/20 bg-[#030816] relative shadow-2xl">
          {loading ? (
            <div className="w-full h-full flex items-center justify-center">
              <DnaLoader label="Loading Genomic Knowledge Graph..." />
            </div>
          ) : filteredNodes.length === 0 ? (
            <div className="w-full h-full flex flex-col items-center justify-center text-center p-6 text-slate-300">
              <p className="text-sm font-semibold text-white">No matching entities found</p>
              <p className="text-xs text-slate-400 mt-1">
                Clear the search query or switch entity filters to view the 3D universe.
              </p>
            </div>
          ) : (
            <KnowledgeGraph3D
              nodes={filteredNodes}
              edges={filteredEdges}
              mode={mode}
              selectedId={selectedNode?.id ?? null}
              highlightedPathIds={shortestPath.nodeIds}
              highlightedPathEdges={shortestPath.edgeKeys}
              onSelectNode={setSelectedNode}
              reducedMotion={reducedMotion}
            />
          )}

          {/* Bottom-left HUD */}
          <div className="absolute bottom-3 left-3 px-3 py-1.5 rounded-xl bg-slate-950/80 border border-white/10 backdrop-blur-md text-[11px] font-mono text-slate-300 pointer-events-none">
            {filteredNodes.length} Nodes &bull; {filteredEdges.length} Edges &bull; Drag to Orbit &bull; Scroll to Zoom
          </div>
        </div>

        {/* Entity Inspector Side Panel */}
        <div className="rounded-2xl p-4 bg-white/85 dark:bg-slate-950/80 border border-slate-200 dark:border-white/10 backdrop-blur-xl flex flex-col justify-between">
          {selectedNode ? (
            <div className="space-y-4">
              <div>
                <span className="inline-block px-2 py-0.5 rounded-md text-[10px] font-mono uppercase font-semibold bg-cyan-500/15 text-cyan-600 dark:text-cyan-300 border border-cyan-500/30">
                  {selectedNode.type}
                </span>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mt-2 break-words">
                  {selectedNode.label}
                </h3>
                <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400 mt-0.5">
                  ID: {selectedNode.id}
                </p>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Entity Metadata
                </p>
                <div className="rounded-xl bg-slate-100/80 dark:bg-white/5 border border-slate-200 dark:border-white/10 p-3 space-y-2">
                  {Object.entries(selectedNode.meta).map(([k, v]) => (
                    <div key={k} className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-mono text-slate-500 dark:text-slate-400">{k}</span>
                      <span className="font-mono font-semibold text-slate-900 dark:text-slate-100">
                        {String(v)}
                      </span>
                    </div>
                  ))}
                  <div className="flex items-center justify-between gap-2 text-xs pt-1 border-t border-slate-200 dark:border-white/10">
                    <span className="font-mono text-slate-500 dark:text-slate-400">created</span>
                    <span className="font-mono text-slate-700 dark:text-slate-300">
                      {new Date(selectedNode.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Connected Links
                </p>
                <div className="max-h-40 overflow-y-auto space-y-1.5 pr-1">
                  {filteredEdges
                    .filter((e) => e.from === selectedNode.id || e.to === selectedNode.id)
                    .map((e, idx) => {
                      const otherId = e.from === selectedNode.id ? e.to : e.from;
                      const other = filteredNodes.find((n) => n.id === otherId);
                      return (
                        <button
                          key={`${e.from}-${e.to}-${idx}`}
                          type="button"
                          onClick={() => other && setSelectedNode(other)}
                          className="w-full text-left px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-white/5 hover:bg-cyan-500/15 border border-slate-200 dark:border-white/10 text-xs transition-colors cursor-pointer"
                        >
                          <span className="font-mono text-[10px] text-cyan-600 dark:text-cyan-300 block">
                            {e.relation}
                          </span>
                          <span className="text-slate-800 dark:text-slate-100 font-medium truncate block">
                            {other?.label ?? otherId}
                          </span>
                        </button>
                      );
                    })}
                </div>
              </div>
            </div>
          ) : (
            <div className="text-xs text-slate-500 dark:text-slate-400 py-8 text-center">
              Click any 3D node to inspect its genomic metadata and provenance links.
            </div>
          )}

          {selectedNode && (
            <Link
              href={selectedNode.href}
              className="mt-4 w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white text-xs font-semibold hover:opacity-95 transition-opacity"
            >
              Open Module Record
              <ArrowRight className="w-4 h-4" />
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
