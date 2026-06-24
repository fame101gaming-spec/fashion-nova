export const dynamic = 'force-dynamic';

import React from 'react';
import prisma from '@/lib/prisma';
import { storeListingPriceWhere } from '@/lib/storeListingBalance';
import { ProductCard } from '@/components/store/ProductCard';
import { type Product, type ProductSummary } from '@/lib/types';

export default async function NewArrivalsPage() {
  const priceCap = await storeListingPriceWhere();
  const productsResult = await prisma.product.findMany({
    where: { status: 'Active', ...priceCap },
    orderBy: { createdAt: 'desc' },
    take: 20
  });

  const products = productsResult as unknown as Product[];

  const formattedProducts: ProductSummary[] = products.map((p) => ({
    id: p.id,
    name: p.name,
    price: Number(p.price),
    imageUrl: p.imageUrl,
    images: p.images
  }));

  return (
    <div className="min-h-screen bg-white">
      <div className="py-12 px-6 max-w-[1600px] mx-auto w-full">
        <header className="mb-12">
          <h1 className="text-4xl font-black uppercase tracking-tighter mb-4">New Arrivals</h1>
          <p className="text-zinc-500 font-medium">The latest drops from Fashion Nova</p>
        </header>

        {formattedProducts.length === 0 ? (
          <div className="text-center py-20 bg-zinc-50 border border-zinc-200">
            <p className="uppercase tracking-widest text-sm text-zinc-400">No new arrivals at the moment</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-x-6 gap-y-12">
            {formattedProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
