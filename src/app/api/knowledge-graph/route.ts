import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSession } from '@/lib/auth';

export interface GraphNodePayload {
  id: string;
  label: string;
  type: 'workspace' | 'twin' | 'simulation' | 'experiment' | 'synthetic' | 'anomaly';
  meta: Record<string, string | number>;
  href: string;
  createdAt: string;
}

export interface GraphEdgePayload {
  from: string;
  to: string;
  relation: string;
}

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const isAdmin = session.user.role === 'admin';
  const whereClause = isAdmin ? {} : { userId: session.user.id };

  const [experiments, twins, simulations, synthetics, bookmarks] = await Promise.all([
    prisma.experiment.findMany({ where: whereClause, take: isAdmin ? 40 : 20, orderBy: { createdAt: 'desc' } }),
    prisma.digitalTwin.findMany({ where: whereClause, take: isAdmin ? 40 : 20, orderBy: { createdAt: 'desc' } }),
    prisma.simulation.findMany({ where: whereClause, take: isAdmin ? 40 : 20, orderBy: { createdAt: 'desc' } }),
    prisma.syntheticDataset.findMany({ where: whereClause, take: isAdmin ? 40 : 20, orderBy: { createdAt: 'desc' } }),
    prisma.anomalyBookmark.findMany({ where: whereClause, take: isAdmin ? 40 : 20, orderBy: { createdAt: 'desc' } }),
  ]);

  const nodes: GraphNodePayload[] = [
    {
      id: 'workspace',
      label: isAdmin ? 'GenomeAI Global Platform' : `${session.user.name} Lab`,
      type: 'workspace',
      meta: { role: session.user.role, organization: session.user.organization, scope: isAdmin ? 'ALL_USERS' : 'PERSONAL' },
      href: isAdmin ? '/dashboard/admin' : '/dashboard',
      createdAt: new Date().toISOString(),
    },
  ];
  const edges: GraphEdgePayload[] = [];

  for (const t of twins) {
    const id = `twin:${t.id}`;
    const m = JSON.parse(t.metricsJson || '{}');
    nodes.push({
      id,
      label: `${t.name} (v${t.version})`,
      type: 'twin',
      meta: { dataset: t.datasetName, version: t.version, gcPercent: m.gcPercent ?? '—', lengthBp: m.length ?? '—' },
      href: '/dashboard/digital-twin',
      createdAt: t.createdAt.toISOString(),
    });
    edges.push({ from: 'workspace', to: id, relation: 'OWNS_TWIN' });
  }

  for (const s of simulations) {
    const id = `sim:${s.id}`;
    const d = JSON.parse(s.deltaMetricsJson || '{}');
    nodes.push({
      id,
      label: s.name,
      type: 'simulation',
      meta: { editCount: d.editCount ?? 0, gcDelta: d.gcDelta ?? 0, scoreDelta: d.scoreDelta ?? 0 },
      href: '/dashboard/digital-twin',
      createdAt: s.createdAt.toISOString(),
    });
    edges.push({ from: s.twinId ? `twin:${s.twinId}` : 'workspace', to: id, relation: 'SIMULATED' });
  }

  for (const e of experiments) {
    const id = `exp:${e.id}`;
    const m = JSON.parse(e.metricsJson || '{}');
    nodes.push({
      id,
      label: `${e.name} (${e.modelType})`,
      type: 'experiment',
      meta: { model: e.modelType, dataset: e.datasetName, flagged: m.anomaly_count ?? '—' },
      href: '/dashboard/experiments',
      createdAt: e.createdAt.toISOString(),
    });
    edges.push({ from: 'workspace', to: id, relation: 'EXECUTED' });
  }

  for (const syn of synthetics) {
    const id = `syn:${syn.id}`;
    const v = JSON.parse(syn.validationJson || '{}');
    nodes.push({
      id,
      label: syn.name,
      type: 'synthetic',
      meta: { strategy: syn.strategy, lengthBp: syn.lengthBp, gcPercent: v.gcPercent ?? syn.gcTarget },
      href: '/dashboard/synthetic',
      createdAt: syn.createdAt.toISOString(),
    });
    edges.push({ from: 'workspace', to: id, relation: 'GENERATED' });
  }

  for (const b of bookmarks) {
    const id = `anom:${b.id}`;
    nodes.push({
      id,
      label: `${b.sequenceId} (${b.severity})`,
      type: 'anomaly',
      meta: { sequenceId: b.sequenceId, severity: b.severity, annotation: b.annotation || 'Flagged locus' },
      href: '/dashboard/anomalies',
      createdAt: b.createdAt.toISOString(),
    });
    edges.push({ from: 'workspace', to: id, relation: 'FLAGGED' });
  }

  return NextResponse.json({
    nodes,
    edges,
    hasRealData: nodes.length > 1,
  });
}
