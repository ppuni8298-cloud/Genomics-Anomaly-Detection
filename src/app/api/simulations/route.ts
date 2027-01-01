import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSession } from '@/lib/auth';
import { analyzeSequence, sanitizeDna } from '@/lib/genomicsCompute';

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const simulations = await prisma.simulation.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: 'desc' },
    take: 30,
  });

  return NextResponse.json({ simulations });
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await req.json().catch(() => null);
  const originalSeq = sanitizeDna(String(body?.originalSequence || ''));
  const mutatedSeq = sanitizeDna(String(body?.mutatedSequence || ''));
  const name = String(body?.name || 'What-If Sequence Simulation').trim();
  const twinId = body?.twinId ? String(body.twinId) : null;

  if (originalSeq.length < 20 || mutatedSeq.length < 20) {
    return NextResponse.json({ error: 'Both original and mutated sequences (>= 20 bp) are required.' }, { status: 400 });
  }

  // Compute exact nucleotide edits without mutating any original DigitalTwin
  const minLen = Math.min(originalSeq.length, mutatedSeq.length);
  const edits: Array<{ pos: number; from: string; to: string }> = [];
  for (let i = 0; i < minLen && edits.length < 50; i++) {
    if (originalSeq[i] !== mutatedSeq[i]) {
      edits.push({ pos: i + 1, from: originalSeq[i], to: mutatedSeq[i] });
    }
  }

  const origMetrics = analyzeSequence(originalSeq);
  const mutMetrics = analyzeSequence(mutatedSeq);

  const delta = {
    original: origMetrics,
    mutated: mutMetrics,
    gcDelta: Number((mutMetrics.gcPercent - origMetrics.gcPercent).toFixed(1)),
    tmDelta: Number((mutMetrics.tmCelsius - origMetrics.tmCelsius).toFixed(1)),
    cpgDelta: Number((mutMetrics.cpgRatio - origMetrics.cpgRatio).toFixed(2)),
    entropyDelta: Number((mutMetrics.entropyBits - origMetrics.entropyBits).toFixed(2)),
    scoreDelta: Number((mutMetrics.anomalyScore - origMetrics.anomalyScore).toFixed(3)),
    editCount: edits.length + Math.abs(originalSeq.length - mutatedSeq.length),
  };

  const simulation = await prisma.simulation.create({
    data: {
      userId: session.user.id,
      twinId,
      name: name.slice(0, 120),
      originalSequence: originalSeq.slice(0, 5000),
      mutatedSequence: mutatedSeq.slice(0, 5000),
      mutationsJson: JSON.stringify(edits),
      deltaMetricsJson: JSON.stringify(delta),
    },
  });

  await prisma.auditLog.create({
    data: {
      userId: session.user.id,
      action: 'SIMULATION_EXECUTED',
      resource: `simulation:${simulation.id}`,
      metadataJson: JSON.stringify({ editCount: delta.editCount, scoreDelta: delta.scoreDelta }),
    },
  });

  return NextResponse.json({ simulation, delta }, { status: 201 });
}
