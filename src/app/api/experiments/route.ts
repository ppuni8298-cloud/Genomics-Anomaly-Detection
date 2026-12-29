import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSession } from '@/lib/auth';

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const experiments = await prisma.experiment.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: 'desc' },
    take: 50,
  });

  return NextResponse.json({ experiments });
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  if (!body || !body.name || !body.modelType) {
    return NextResponse.json({ error: 'Experiment name and modelType are required.' }, { status: 400 });
  }

  const experiment = await prisma.experiment.create({
    data: {
      userId: session.user.id,
      name: String(body.name).slice(0, 120),
      datasetName: String(body.datasetName || 'Inline Sequence').slice(0, 120),
      modelType: String(body.modelType).slice(0, 40),
      parametersJson: JSON.stringify(body.parameters || {}),
      metricsJson: JSON.stringify(body.metrics || {}),
      status: String(body.status || 'completed'),
      notes: body.notes ? String(body.notes).slice(0, 2000) : null,
    },
  });

  await prisma.auditLog.create({
    data: {
      userId: session.user.id,
      action: 'EXPERIMENT_CREATED',
      resource: `experiment:${experiment.id}`,
      metadataJson: JSON.stringify({ modelType: experiment.modelType, datasetName: experiment.datasetName }),
    },
  });

  return NextResponse.json({ experiment }, { status: 201 });
}

export async function DELETE(req: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const id = req.nextUrl.searchParams.get('id');
  if (!id) {
    return NextResponse.json({ error: 'Missing experiment id' }, { status: 400 });
  }

  const deleted = await prisma.experiment.deleteMany({
    where: { id, userId: session.user.id },
  });

  if (deleted.count === 0) {
    return NextResponse.json({ error: 'Experiment not found' }, { status: 404 });
  }

  return NextResponse.json({ deleted: true });
}
