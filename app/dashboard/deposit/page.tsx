import React from 'react';
import prisma from '@/lib/prisma';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import DepositForm from '@/components/dashboard/DepositForm';

export default async function DepositPage() {
  const cookieStore = await cookies();
  const sessionId = cookieStore.get('session')?.value;

  if (!sessionId || sessionId === 'active') {
    redirect('/login');
  }

  const user = await prisma.user.findUnique({
    where: { id: sessionId }
  });

  if (!user) redirect('/login');

  return <DepositForm userId={user.id} />;
}
