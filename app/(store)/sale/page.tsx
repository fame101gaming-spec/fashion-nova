export const dynamic = 'force-dynamic';

import React from 'react';
import prisma from '@/lib/prisma';
import { storeListingPriceWhere } from '@/lib/storeListingBalance';
import { ProductCard } from '@/components/store/ProductCard';
import { type Product, type ProductSummary } from '@/lib/types';

export default async function SalePage() {
  const priceCap = await storeListingPriceWhere();
  // For now, let's treat "Sale" as products with evaluationValue > 10 or just a random selection
  // In a real app, we'd have a 'onSale' boolean or 'discountPrice'
  const productsResult = await prisma.product.findMany({
    where: { 
      status: 'Active',
      isFeatured: true, // Mocking sale items with featured items for now
      ...priceCap,
    },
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
          <div className="inline-block bg-red-600 text-white px-3 py-1 text-xs font-black uppercase tracking-widest mb-4">
            Flash Sale
          </div>
          <h1 className="text-4xl font-black uppercase tracking-tighter mb-4">Sale Selection</h1>
          <p className="text-zinc-500 font-medium">Limited time offers on our favorite pieces</p>
        </header>

        {formattedProducts.length === 0 ? (
          <div className="text-center py-20 bg-zinc-50 border border-zinc-200">
            <p className="uppercase tracking-widest text-sm text-zinc-400">No sale items available currently</p>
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
