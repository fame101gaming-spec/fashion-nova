export const dynamic = 'force-dynamic';

import React from 'react';
import prisma from '@/lib/prisma';
import { storeListingPriceWhere } from '@/lib/storeListingBalance';
import { ProductCard } from '@/components/store/ProductCard';
import { type Product, type Category } from '@prisma/client';
import { type ProductSummary } from '@/lib/types';

type BestSellerProduct = Product & { category: Category | null };

export default async function BestsellersPage() {
  const priceCap = await storeListingPriceWhere();
  const products = await prisma.product.findMany({
    where: { 
      status: 'Active',
      isFeatured: true,
      ...priceCap,
    },
    include: { category: true },
    orderBy: { createdAt: 'desc' },
    take: 20
  });

  const formattedProducts: ProductSummary[] = products.map((p: BestSellerProduct) => ({
    id: p.id,
    name: p.name,
    price: Number(p.price),
    imageUrl: p.imageUrl,
    images: p.images
  }));

  return (
    <div className="min-h-screen bg-white pt-32 pb-20">
      <div className="max-w-[1600px] mx-auto px-6">
        <div className="flex flex-col items-center text-center mb-16">
          <span className="text-[10px] font-black uppercase tracking-[0.3em] text-zinc-400 mb-4">Trending Now</span>
          <h1 className="text-6xl font-black uppercase tracking-tighter mb-4 opacity-10 leading-none absolute select-none pointer-events-none">Bestsellers</h1>
          <h2 className="text-4xl font-black uppercase tracking-tighter mb-4 relative z-10">Bestsellers</h2>
          <div className="w-20 h-1 bg-black mt-2"></div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-x-6 gap-y-12">
          {formattedProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>

        {products.length === 0 && (
          <div className="py-20 text-center">
            <p className="text-zinc-500 uppercase tracking-widest font-black text-xs">No bestsellers found in curated collection.</p>
          </div>
        )}
      </div>
    </div>
  );
}
