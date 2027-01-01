import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSession } from '@/lib/auth';
import { analyzeSequence, extractTwinRegions, sanitizeDna } from '@/lib/genomicsCompute';

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const twins = await prisma.digitalTwin.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: 'desc' },
    take: 30,
  });

  return NextResponse.json({ twins });
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await req.json().catch(() => null);
  const name = String(body?.name || '').trim();
  const datasetName = String(body?.datasetName || 'Reference Sequence').trim();
  const cleanSeq = sanitizeDna(String(body?.sequence || ''));

  if (!name || cleanSeq.length < 30) {
    return NextResponse.json(
      { error: 'Twin name and at least 30 valid A/T/G/C bases are required.' },
      { status: 400 }
    );
  }

  const existingCount = await prisma.digitalTwin.count({
    where: { userId: session.user.id, name },
  });

  const summary = analyzeSequence(cleanSeq);
  const regions = extractTwinRegions(cleanSeq, 50);

  const twin = await prisma.digitalTwin.create({
    data: {
      userId: session.user.id,
      name: name.slice(0, 120),
      datasetName: datasetName.slice(0, 120),
      version: existingCount + 1,
      sequence: cleanSeq.slice(0, 10000),
      regionsJson: JSON.stringify(regions),
      metricsJson: JSON.stringify(summary),
    },
  });

  await prisma.auditLog.create({
    data: {
      userId: session.user.id,
      action: 'DIGITAL_TWIN_CREATED',
      resource: `twin:${twin.id}`,
      metadataJson: JSON.stringify({ name: twin.name, version: twin.version, length: summary.length }),
    },
  });

  return NextResponse.json({ twin }, { status: 201 });
}
