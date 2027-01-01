import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSession } from '@/lib/auth';

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const [experiments, twins, simulations, synthetics, bookmarks] = await Promise.all([
    prisma.experiment.findMany({ where: { userId: session.user.id }, take: 15, orderBy: { createdAt: 'desc' } }),
    prisma.digitalTwin.findMany({ where: { userId: session.user.id }, take: 15, orderBy: { createdAt: 'desc' } }),
    prisma.simulation.findMany({ where: { userId: session.user.id }, take: 15, orderBy: { createdAt: 'desc' } }),
    prisma.syntheticDataset.findMany({ where: { userId: session.user.id }, take: 15, orderBy: { createdAt: 'desc' } }),
    prisma.anomalyBookmark.findMany({ where: { userId: session.user.id }, take: 15, orderBy: { createdAt: 'desc' } }),
  ]);

  const nodes: Array<{ id: string; label: string; type: string }> = [
    { id: 'workspace', label: `${session.user.name} Lab`, type: 'workspace' },
  ];
  const edges: Array<{ from: string; to: string; relation: string }> = [];

  for (const t of twins) {
    const id = `twin:${t.id}`;
    nodes.push({ id, label: `${t.name} (v${t.version})`, type: 'twin' });
    edges.push({ from: 'workspace', to: id, relation: 'OWNS_TWIN' });
  }
  for (const s of simulations) {
    const id = `sim:${s.id}`;
    nodes.push({ id, label: s.name, type: 'simulation' });
    edges.push({ from: s.twinId ? `twin:${s.twinId}` : 'workspace', to: id, relation: 'SIMULATED' });
  }
  for (const e of experiments) {
    const id = `exp:${e.id}`;
    nodes.push({ id, label: `${e.name} (${e.modelType})`, type: 'experiment' });
    edges.push({ from: 'workspace', to: id, relation: 'EXECUTED' });
  }
  for (const syn of synthetics) {
    const id = `syn:${syn.id}`;
    nodes.push({ id, label: syn.name, type: 'synthetic' });
    edges.push({ from: 'workspace', to: id, relation: 'GENERATED' });
  }
  for (const b of bookmarks) {
    const id = `anom:${b.id}`;
    nodes.push({ id, label: `${b.sequenceId} (${b.severity})`, type: 'anomaly' });
    edges.push({ from: 'workspace', to: id, relation: 'FLAGGED' });
  }

  return NextResponse.json({ nodes, edges });
}
