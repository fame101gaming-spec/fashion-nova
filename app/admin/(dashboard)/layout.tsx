import React from 'react';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { Header } from '@/components/layout/Header';
import { AdminSidebar } from '@/components/admin/AdminSidebar';
import prisma from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export default async function AdminDashboardLayout({ children }: { children: React.ReactNode }) {
  const cookieStore = await cookies();
  const sessionId = cookieStore.get('session')?.value;
  const role = cookieStore.get('role')?.value;

  if (!sessionId || role !== 'admin') {
    redirect('/login');
  }

  const admin = await prisma.user.findUnique({
    where: { id: sessionId },
    select: { role: true, status: true },
  });

  if (!admin || admin.role !== 'admin' || admin.status === 'Blocked') {
    redirect('/login');
  }

  return (
    <div className="min-h-screen bg-black">
      <Header role="admin" />
      <div className="flex bg-black">
        <AdminSidebar />
        <main className="flex-1 w-full md:pl-64 transition-all pb-12 box-border">
          {children}
        </main>
      </div>
    </div>
  );
}
