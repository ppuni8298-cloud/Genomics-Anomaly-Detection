import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { hashPassword, createSession, attachSessionCookie } from '@/lib/auth';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const requestedRole = body?.role === 'admin' ? 'admin' : 'researcher';

    const email = requestedRole === 'admin' ? 'admin@genomeai.dev' : 'demo@genomeai.dev';
    const name = requestedRole === 'admin' ? 'Admin Director' : 'Demo Researcher';

    let user = await prisma.user.findUnique({ where: { email } });

    if (!user) {
      const passwordHash = await hashPassword('DemoGenome2026!');
      user = await prisma.user.create({
        data: {
          name,
          email,
          role: requestedRole,
          passwordHash,
        },
      });
    } else if (user.role !== requestedRole) {
      user = await prisma.user.update({
        where: { id: user.id },
        data: { role: requestedRole },
      });
    }

    const session = await createSession({
      id: user.id,
      email: user.email,
      name: user.name,
    });

    await prisma.auditLog.create({
      data: {
        userId: user.id,
        action: 'DEMO_LOGIN',
        resource: `session:${requestedRole}`,
        metadataJson: JSON.stringify({ email: user.email, role: user.role }),
      },
    });

    const response = NextResponse.json({
      message: `Demo ${requestedRole} session created`,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });

    attachSessionCookie(response, session.token);
    return response;
  } catch (error) {
    console.error('Demo login error:', error);
    return NextResponse.json(
      { error: 'Unable to start demo session.' },
      { status: 500 }
    );
  }
}
