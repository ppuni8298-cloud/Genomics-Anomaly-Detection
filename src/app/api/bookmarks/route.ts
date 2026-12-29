import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSession } from '@/lib/auth';

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const bookmarks = await prisma.anomalyBookmark.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: 'desc' },
  });

  return NextResponse.json({ bookmarks });
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  if (!body || !body.anomalyId || !body.sequenceId) {
    return NextResponse.json({ error: 'anomalyId and sequenceId are required.' }, { status: 400 });
  }

  const bookmark = await prisma.anomalyBookmark.upsert({
    where: {
      userId_anomalyId: {
        userId: session.user.id,
        anomalyId: String(body.anomalyId),
      },
    },
    update: {
      annotation: body.annotation ? String(body.annotation).slice(0, 1000) : null,
      severity: String(body.severity || 'medium'),
    },
    create: {
      userId: session.user.id,
      anomalyId: String(body.anomalyId),
      sequenceId: String(body.sequenceId),
      annotation: body.annotation ? String(body.annotation).slice(0, 1000) : null,
      severity: String(body.severity || 'medium'),
    },
  });

  await prisma.auditLog.create({
    data: {
      userId: session.user.id,
      action: 'ANOMALY_BOOKMARKED',
      resource: `anomaly:${bookmark.anomalyId}`,
      metadataJson: JSON.stringify({ sequenceId: bookmark.sequenceId, severity: bookmark.severity }),
    },
  });

  return NextResponse.json({ bookmark }, { status: 201 });
}

export async function DELETE(req: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const anomalyId = req.nextUrl.searchParams.get('anomalyId');
  if (!anomalyId) {
    return NextResponse.json({ error: 'Missing anomalyId' }, { status: 400 });
  }

  await prisma.anomalyBookmark.deleteMany({
    where: { userId: session.user.id, anomalyId },
  });

  return NextResponse.json({ deleted: true });
}
