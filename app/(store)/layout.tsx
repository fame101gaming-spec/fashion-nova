export const dynamic = 'force-dynamic';

import React from 'react';
import { StoreHeader } from '@/components/store/StoreHeader';
import { StoreFooter } from '@/components/store/StoreFooter';
import prisma from '@/lib/prisma';

export default async function StoreLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Fetch active categories for the header navigation
  const categories = await prisma.category.findMany({
    where: { status: 'Active' },
    orderBy: { name: 'asc' },
    select: { id: true, name: true, slug: true }
  });

  return (
    <div className="min-h-screen flex flex-col bg-white text-zinc-950 font-sans selection:bg-black selection:text-white">
      <StoreHeader categories={categories} />
      <main className="flex-1 pt-[80px]">
        {children}
      </main>
      <StoreFooter />
    </div>
  );
}
