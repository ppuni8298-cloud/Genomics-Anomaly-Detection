import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSession } from '@/lib/auth';
import { analyzeSequence, generateSyntheticDna } from '@/lib/genomicsCompute';

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const datasets = await prisma.syntheticDataset.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: 'desc' },
    take: 30,
  });

  return NextResponse.json({ datasets });
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await req.json().catch(() => null);
  const name = String(body?.name || 'Synthetic Genome Cohort').trim();
  const strategy = String(body?.strategy || 'balanced');
  const lengthBp = Math.max(60, Math.min(3000, Number(body?.lengthBp || 300)));
  const gcTarget = Math.max(15, Math.min(85, Number(body?.gcTarget || 50)));

  const sequence = generateSyntheticDna(lengthBp, strategy, gcTarget);
  const validation = analyzeSequence(sequence);

  const dataset = await prisma.syntheticDataset.create({
    data: {
      userId: session.user.id,
      name: `[SYNTHETIC] ${name}`.slice(0, 120),
      strategy,
      lengthBp: sequence.length,
      gcTarget,
      sequence,
      validationJson: JSON.stringify({ ...validation, synthetic: true }),
    },
  });

  await prisma.auditLog.create({
    data: {
      userId: session.user.id,
      action: 'SYNTHETIC_GENOME_GENERATED',
      resource: `synthetic:${dataset.id}`,
      metadataJson: JSON.stringify({ strategy, lengthBp: dataset.lengthBp, gcPercent: validation.gcPercent }),
    },
  });

  return NextResponse.json({ dataset, validation }, { status: 201 });
}
