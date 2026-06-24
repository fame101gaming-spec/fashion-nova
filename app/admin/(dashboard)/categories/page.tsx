export const dynamic = 'force-dynamic';
import React from 'react';
import prisma from '@/lib/prisma';
import { CategoryPageClient } from '@/components/admin/CategoryPageClient';

interface CategoryWithCount {
  id: string;
  name: string;
  slug: string;
  imageUrl: string | null;
  status: string;
  createdAt: Date;
  _count: {
    products: number;
  };
}

export default async function CategoryAdminPage() {
  const rawCategories = await prisma.category.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      _count: { select: { products: true } }
    }
  });

  const categories = (rawCategories as unknown as CategoryWithCount[]).map((c) => ({
    id: c.id,
    name: c.name,
    slug: c.slug,
    imageUrl: c.imageUrl,
    status: c.status,
    createdAt: c.createdAt,
    productCount: c._count.products,
  }));

  return <CategoryPageClient categories={categories} />;
}
