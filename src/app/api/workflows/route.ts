import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSession } from '@/lib/auth';
import { analyzeSequence, extractTwinRegions, sanitizeDna } from '@/lib/genomicsCompute';

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const workflows = await prisma.workflowRun.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: 'desc' },
    take: 25,
  });

  return NextResponse.json({ workflows });
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await req.json().catch(() => null);
  const name = String(body?.name || 'Custom Genomics Pipeline').trim();
  const nodes: string[] = Array.isArray(body?.nodes) ? body.nodes.map(String) : [];
  const cleanSeq = sanitizeDna(String(body?.sequence || 'ATGCGATAGCTAGCTGATCGATCGTAGCTAGCTAGCATCGATCGTAGCTAG'));

  if (nodes.length < 2) {
    return NextResponse.json({ error: 'Workflow must contain at least 2 connected nodes.' }, { status: 400 });
  }

  const summary = analyzeSequence(cleanSeq);
  const regions = extractTwinRegions(cleanSeq, 40);

  const logs = nodes.map((node, idx) => ({
    step: idx + 1,
    node,
    status: 'completed',
    detail:
      node.includes('Validation')
        ? `Validated ${summary.length} bp canonical DNA sequence.`
        : node.includes('Feature')
        ? `Extracted ${regions.length} sliding windows (GC=${summary.gcPercent}%, Entropy=${summary.entropyBits}b).`
        : node.includes('Model') || node.includes('Anomaly')
        ? `Scored sequence outliers (Score=${summary.anomalyScore}, Flagged=${regions.filter((r) => r.status === 'flagged').length}).`
        : `Stage "${node}" executed successfully.`,
  }));

  const workflow = await prisma.workflowRun.create({
    data: {
      userId: session.user.id,
      name: name.slice(0, 120),
      nodesJson: JSON.stringify(nodes),
      status: 'completed',
      logsJson: JSON.stringify(logs),
      resultJson: JSON.stringify({ summary, regionCount: regions.length }),
    },
  });

  await prisma.auditLog.create({
    data: {
      userId: session.user.id,
      action: 'WORKFLOW_EXECUTED',
      resource: `workflow:${workflow.id}`,
      metadataJson: JSON.stringify({ nodeCount: nodes.length }),
    },
  });

  return NextResponse.json({ workflow, logs }, { status: 201 });
}
