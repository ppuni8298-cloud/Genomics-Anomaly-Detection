import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSession, hashPassword, verifyPassword } from '@/lib/auth';

export async function PATCH(req: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  if (!body) {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
  }

  const updateData: {
    name?: string;
    email?: string;
    phone?: string | null;
    avatarUrl?: string | null;
    organization?: string;
    passwordHash?: string;
  } = {};

  if (typeof body.name === 'string') {
    const trimmed = body.name.trim();
    if (trimmed.length < 2) {
      return NextResponse.json({ error: 'Name must be at least 2 characters.' }, { status: 400 });
    }
    updateData.name = trimmed;
  }

  if (typeof body.email === 'string' && body.email.trim()) {
    const nextEmail = body.email.trim().toLowerCase();
    if (!nextEmail.includes('@')) {
      return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 });
    }
    if (nextEmail !== session.user.email.toLowerCase()) {
      const existing = await prisma.user.findUnique({ where: { email: nextEmail } });
      if (existing && existing.id !== session.user.id) {
        return NextResponse.json({ error: 'This email is already in use by another account.' }, { status: 409 });
      }
      updateData.email = nextEmail;
    }
  }

  if (body.phone !== undefined) {
    const phoneStr = typeof body.phone === 'string' ? body.phone.trim() : '';
    updateData.phone = phoneStr || null;
  }

  if (typeof body.organization === 'string' && body.organization.trim()) {
    updateData.organization = body.organization.trim();
  }

  if (body.avatarUrl !== undefined) {
    if (body.avatarUrl === null || body.avatarUrl === '') {
      updateData.avatarUrl = null;
    } else if (typeof body.avatarUrl === 'string') {
      if (body.avatarUrl.length > 750_000) {
        return NextResponse.json({ error: 'Profile image is too large (max ~500KB).' }, { status: 400 });
      }
      updateData.avatarUrl = body.avatarUrl;
    }
  }

  if (typeof body.newPassword === 'string' && body.newPassword.length > 0) {
    if (body.newPassword.length < 6) {
      return NextResponse.json({ error: 'New password must be at least 6 characters.' }, { status: 400 });
    }
    if (typeof body.currentPassword === 'string' && body.currentPassword.length > 0) {
      const dbUser = await prisma.user.findUnique({ where: { id: session.user.id } });
      if (dbUser) {
        const valid = await verifyPassword(body.currentPassword, dbUser.passwordHash);
        if (!valid) {
          return NextResponse.json({ error: 'Current password is incorrect.' }, { status: 400 });
        }
      }
    }
    updateData.passwordHash = await hashPassword(body.newPassword);
  }

  const updated = await prisma.user.update({
    where: { id: session.user.id },
    data: updateData,
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      avatarUrl: true,
      role: true,
      organization: true,
    },
  });

  await prisma.auditLog.create({
    data: {
      userId: session.user.id,
      action: 'PROFILE_UPDATED',
      resource: `user:${updated.id}`,
      metadataJson: JSON.stringify({
        role: updated.role,
        updatedFields: Object.keys(updateData).filter((k) => k !== 'passwordHash'),
        passwordChanged: Boolean(updateData.passwordHash),
      }),
    },
  });

  return NextResponse.json({ user: updated });
}
