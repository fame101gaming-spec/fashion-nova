export const dynamic = 'force-dynamic';

import React from 'react';
import prisma from '@/lib/prisma';
import { notFound } from 'next/navigation';
import { ProductGallery } from '@/components/store/ProductGallery';

import { ShieldCheck, Truck, RefreshCcw } from 'lucide-react';
import Link from 'next/link';

export default async function ProductDetailPage({ 
  params 
}: { 
  params: Promise<{ id: string }> 
}) {
  const resolvedParams = await params;
  
  const product = await prisma.product.findUnique({
    where: { id: resolvedParams.id },
    include: { category: true }
  });

  if (!product || product.status !== 'Active') {
    notFound();
  }

  // Combine main image and additional images for the gallery
  const allImages = [
    ...(product.imageUrl ? [product.imageUrl] : []),
    ...(product.images || [])
  ];

  return (
    <div className="max-w-[1600px] mx-auto px-6 py-12 md:py-20 flex flex-col lg:flex-row gap-12 lg:gap-20">
      {/* Left: Image Gallery */}
      <div className="w-full lg:w-[55%]">
        <ProductGallery images={allImages.length > 0 ? allImages : null} />
      </div>

      {/* Right: Product Info */}
      <div className="w-full lg:w-[45%] flex flex-col">
        {/* Breadcrumbs */}
        <nav className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-zinc-500 mb-6">
          <Link href="/" className="hover:text-black transition-colors">Home</Link>
          <span>/</span>
          {product.category ? (
            <>
              <Link href={`/category/${product.category.slug}`} className="hover:text-black transition-colors">
                {product.category.name}
              </Link>
              <span>/</span>
            </>
          ) : null}
          <span className="text-zinc-900 truncate max-w-[200px]">{product.name}</span>
        </nav>

        {/* Title & Price */}
        <h1 className="text-3xl md:text-5xl font-black uppercase tracking-tighter text-zinc-900 mb-4">{product.name}</h1>
        <p className="text-2xl font-medium text-zinc-900 mb-8">${Number(product.price).toFixed(2)}</p>

        {/* Short Description */}
        {product.description && (
          <p className="text-zinc-600 text-sm leading-relaxed mb-8">
            {product.description}
          </p>
        )}



        {/* Rich Description */}
        {product.richDescription && (
          <div className="prose prose-sm prose-zinc max-w-none mb-12 border-t border-zinc-200 pt-8"
            dangerouslySetInnerHTML={{ __html: product.richDescription }}
          />
        )}

        {/* Trust Badges */}
        <div className="border border-zinc-200 p-6 flex flex-col gap-4 mt-auto">
          <div className="flex items-center gap-4 text-sm font-medium text-zinc-900">
            <Truck size={20} className="text-zinc-400 stroke-[1.5]" />
            Complimentary shipping on orders over $150
          </div>
          <div className="flex items-center gap-4 text-sm font-medium text-zinc-900">
            <RefreshCcw size={20} className="text-zinc-400 stroke-[1.5]" />
            Free returns within 30 days
          </div>
          <div className="flex items-center gap-4 text-sm font-medium text-zinc-900">
            <ShieldCheck size={20} className="text-zinc-400 stroke-[1.5]" />
            100% Secure Checkout
          </div>
        </div>
      </div>
    </div>
  );
}
