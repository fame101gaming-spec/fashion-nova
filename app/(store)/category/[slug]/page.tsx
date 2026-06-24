export const dynamic = 'force-dynamic';

import React from 'react';
import prisma from '@/lib/prisma';
import { storeListingPriceWhere } from '@/lib/storeListingBalance';
import { notFound } from 'next/navigation';
import { ProductCard } from '@/components/store/ProductCard';
import { type Product } from '@prisma/client';
import { type ProductSummary } from '@/lib/types';

type CategoryProduct = Product;


export default async function CategoryPage({ 
  params 
}: { 
  params: Promise<{ slug: string }> 
}) {
  const resolvedParams = await params;
  const priceCap = await storeListingPriceWhere();

  const category = await prisma.category.findUnique({
    where: { slug: resolvedParams.slug },
    include: {
      products: {
        where: { status: 'Active', ...priceCap },
        orderBy: { createdAt: 'desc' }
      }
    }
  });

  if (!category || category.status !== 'Active') {
    notFound();
  }

  const products: ProductSummary[] = category.products.map((p: CategoryProduct) => ({
    ...p,
    price: Number(p.price)
  }));

  return (
    <div className="flex flex-col min-h-screen">
      {/* Category Header */}
      <div className="relative w-full h-[40vh] md:h-[50vh] bg-zinc-900 overflow-hidden flex items-center justify-center text-center px-6">
        {category.imageUrl ? (
          <>
            <img 
              src={category.imageUrl} 
              alt={category.name} 
              className="absolute inset-0 w-full h-full object-cover opacity-60"
            />
            <div className="absolute inset-0 bg-black/40" />
          </>
        ) : (
          <div className="absolute inset-0 bg-gradient-to-tr from-zinc-800 to-zinc-900" />
        )}
        <div className="relative z-10 max-w-4xl mx-auto">
          <h1 className="text-4xl md:text-6xl font-black uppercase tracking-tighter text-white mb-4">
            {category.name}
          </h1>
          <p className="text-zinc-300 font-medium tracking-widest uppercase text-sm">
            {products.length} Items Available
          </p>
        </div>
      </div>

      {/* Product Grid */}
      <div className="max-w-[1600px] mx-auto w-full px-6 py-16 md:py-24">
        {products.length === 0 ? (
          <div className="text-center py-24 bg-zinc-50 border border-zinc-200">
            <p className="text-zinc-500 font-medium uppercase tracking-widest text-sm">
              No products found in this category.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-6 gap-y-12">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
