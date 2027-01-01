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

  const [
    users,
    experiments,
    twins,
    simulations,
    synthetics,
    recentLogs,
    bookmarkCount,
  ] = await Promise.all([
    prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        organization: true,
        createdAt: true,
        _count: {
          select: {
            experiments: true,
            bookmarks: true,
            digitalTwins: true,
            simulations: true,
            syntheticDatasets: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.experiment.findMany({
      orderBy: { createdAt: 'desc' },
      take: 50,
      include: { user: { select: { email: true, name: true } } },
    }),
    prisma.digitalTwin.findMany({
      orderBy: { createdAt: 'desc' },
      take: 50,
      include: { user: { select: { email: true, name: true } } },
    }),
    prisma.simulation.findMany({
      orderBy: { createdAt: 'desc' },
      take: 50,
      include: { user: { select: { email: true, name: true } } },
    }),
    prisma.syntheticDataset.findMany({
      orderBy: { createdAt: 'desc' },
      take: 50,
      include: { user: { select: { email: true, name: true } } },
    }),
    prisma.auditLog.findMany({
      orderBy: { createdAt: 'desc' },
      take: 60,
      include: { user: { select: { email: true, role: true } } },
    }),
    prisma.anomalyBookmark.count(),
  ]);

  const adminCount = users.filter((u) => u.role === 'admin').length;

  return NextResponse.json({
    users,
    experiments,
    twins,
    simulations,
    synthetics,
    recentLogs,
    totals: {
      users: users.length,
      admins: adminCount,
      researchers: users.length - adminCount,
      experiments: experiments.length,
      twins: twins.length,
      simulations: simulations.length,
      synthetics: synthetics.length,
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
  const resourceType = String(body?.resourceType || 'user');

  if (resourceType === 'experiment') {
    const id = String(body?.id || '');
    const status = String(body?.status || '').trim();
    if (!id || !status) {
      return NextResponse.json({ error: 'Experiment id and status are required.' }, { status: 400 });
    }
    const updated = await prisma.experiment.update({
      where: { id },
      data: { status },
    });
    await prisma.auditLog.create({
      data: {
        userId: session.user.id,
        action: 'ADMIN_MODIFIED_EXPERIMENT',
        resource: `experiment:${updated.id}`,
        metadataJson: JSON.stringify({ status }),
      },
    });
    return NextResponse.json({ experiment: updated });
  }

  const userId = String(body?.userId || '');
  if (!userId) {
    return NextResponse.json({ error: 'userId is required.' }, { status: 400 });
  }

  const data: { role?: string; organization?: string; name?: string } = {};
  if (body?.role === 'admin' || body?.role === 'researcher') {
    data.role = body.role;
  }
  if (typeof body?.organization === 'string' && body.organization.trim()) {
    data.organization = body.organization.trim();
  }
  if (typeof body?.name === 'string' && body.name.trim()) {
    data.name = body.name.trim();
  }

  const updated = await prisma.user.update({
    where: { id: userId },
    data,
    select: { id: true, name: true, email: true, role: true, organization: true },
  });

  await prisma.auditLog.create({
    data: {
      userId: session.user.id,
      action: 'ADMIN_UPDATED_USER',
      resource: `user:${updated.id}`,
      metadataJson: JSON.stringify({ targetEmail: updated.email, ...data }),
    },
  });

  return NextResponse.json({ user: updated });
}

export async function DELETE(req: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  if (session.user.role !== 'admin') {
    return NextResponse.json({ error: 'Forbidden: Admin privileges required.' }, { status: 403 });
  }

  const body = await req.json().catch(() => null);
  const resourceType = String(body?.resourceType || '');
  const id = String(body?.id || '');
  if (!resourceType || !id) {
    return NextResponse.json({ error: 'resourceType and id are required.' }, { status: 400 });
  }

  if (resourceType === 'user') {
    if (id === session.user.id) {
      return NextResponse.json({ error: 'Cannot delete your own active admin account.' }, { status: 400 });
    }
    await prisma.user.delete({ where: { id } });
  } else if (resourceType === 'experiment') {
    await prisma.experiment.delete({ where: { id } });
  } else if (resourceType === 'twin') {
    await prisma.digitalTwin.delete({ where: { id } });
  } else if (resourceType === 'simulation') {
    await prisma.simulation.delete({ where: { id } });
  } else if (resourceType === 'synthetic') {
    await prisma.syntheticDataset.delete({ where: { id } });
  } else {
    return NextResponse.json({ error: 'Unsupported resourceType.' }, { status: 400 });
  }

  await prisma.auditLog.create({
    data: {
      userId: session.user.id,
      action: 'ADMIN_DELETED_RESOURCE',
      resource: `${resourceType}:${id}`,
      metadataJson: JSON.stringify({ resourceType, id }),
    },
  });

  return NextResponse.json({ deleted: true, resourceType, id });
}
