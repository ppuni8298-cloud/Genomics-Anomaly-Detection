import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSession } from '@/lib/auth';

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  if (session.user.role !== 'admin') {
    return NextResponse.json({ error: 'Forbidden: Admin privileges required.' }, { status: 403 });
  }

  const [users, recentLogs, experimentCount, bookmarkCount] = await Promise.all([
    prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        organization: true,
        createdAt: true,
        _count: { select: { experiments: true, bookmarks: true } },
      },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.auditLog.findMany({
      orderBy: { createdAt: 'desc' },
      take: 40,
      include: { user: { select: { email: true, role: true } } },
    }),
    prisma.experiment.count(),
    prisma.anomalyBookmark.count(),
  ]);

  return NextResponse.json({
    users,
    recentLogs,
    totals: {
      users: users.length,
      experiments: experimentCount,
      bookmarks: bookmarkCount,
      auditEvents: recentLogs.length,
    },
  });
}

export async function PATCH(req: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  if (session.user.role !== 'admin') {
    return NextResponse.json({ error: 'Forbidden: Admin privileges required.' }, { status: 403 });
  }

  const body = await req.json().catch(() => null);
  const userId = String(body?.userId || '');
  const role = body?.role === 'admin' ? 'admin' : 'researcher';
  if (!userId) {
    return NextResponse.json({ error: 'userId is required.' }, { status: 400 });
  }

  const updated = await prisma.user.update({
    where: { id: userId },
    data: { role },
    select: { id: true, name: true, email: true, role: true },
  });

  await prisma.auditLog.create({
    data: {
      userId: session.user.id,
      action: 'ROLE_UPDATED',
      resource: `user:${updated.id}`,
      metadataJson: JSON.stringify({ targetEmail: updated.email, newRole: role }),
    },
  });

  return NextResponse.json({ user: updated });
}
