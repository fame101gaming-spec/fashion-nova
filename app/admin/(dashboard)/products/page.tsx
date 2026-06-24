export const dynamic = 'force-dynamic';
import React from 'react';
import prisma from '@/lib/prisma';
import { ProductPageClient } from '@/components/admin/ProductPageClient';
import { Prisma } from '@prisma/client';

interface ProductWithCount {
  id: string;
  name: string;
  description: string | null;
  imageUrl: string | null;
  price: Prisma.Decimal;
  stock: number;
  evaluationValue: Prisma.Decimal;
  status: string;
  remarks: string | null;
  categoryId: string | null;
  images: string[];
  richDescription: string | null;
  isFeatured: boolean;
  createdAt: Date;
  _count: {
    orders: number;
  };
}

export default async function ProductAdminPage() {
  const rawProducts = await prisma.product.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      _count: { select: { orders: true } }
    }
  });

  const rawCategories = await prisma.category.findMany({
    orderBy: { name: 'asc' },
    select: { id: true, name: true }
  });

  // Serialize Decimal to number for client component
  const products = (rawProducts as unknown as ProductWithCount[]).map((p) => ({
    id: p.id,
    name: p.name,
    description: p.description,
    imageUrl: p.imageUrl,
    price: Number(p.price),
    stock: p.stock,
    evaluationValue: Number(p.evaluationValue),
    status: p.status,
    remarks: p.remarks,
    categoryId: p.categoryId,
    images: p.images,
    richDescription: p.richDescription,
    isFeatured: p.isFeatured,
    createdAt: p.createdAt,
    orderCount: p._count.orders,
  }));

  return <ProductPageClient products={products} categories={rawCategories} />;
}
