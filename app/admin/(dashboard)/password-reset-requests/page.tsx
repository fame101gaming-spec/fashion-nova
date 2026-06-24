import React from 'react';
import prisma from '@/lib/prisma';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { PasswordResetRequestsClient } from '@/components/admin/PasswordResetRequestsClient';

export const dynamic = 'force-dynamic';

export default async function AdminPasswordResetRequestsPage() {
  const cookieStore = await cookies();
  if (cookieStore.get('role')?.value !== 'admin') {
    redirect('/login');
  }

  const raw = await prisma.memberPasswordResetRequest.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      user: { select: { id: true, username: true, phone: true, email: true } },
    },
  });

  const initialRows = raw.map((r) => ({
    id: r.id,
    submittedIdentifier: r.submittedIdentifier,
    status: r.status,
    userId: r.userId,
    createdAt: r.createdAt.toISOString(),
    resolvedAt: r.resolvedAt?.toISOString() ?? null,
    user: r.user,
  }));

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <PasswordResetRequestsClient initialRows={initialRows} />
    </div>
  );
}
