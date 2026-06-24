'use client';

import React from 'react';
import Link from 'next/link';

import { type ProductSummary } from '@/lib/types';

export function ProductCard({ product }: { product: ProductSummary }) {
  // Use first gallery image as hover image if available
  const hasMultipleImages = product.images && product.images.length > 0;
  
  return (
    <Link href={`/product/${product.id}`} className="group relative block">
      <div className="relative aspect-[3/4] overflow-hidden bg-zinc-100 mb-4">
        {product.imageUrl ? (
          <>
            <img 
              src={product.imageUrl} 
              alt={product.name} 
              className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-500 ${hasMultipleImages ? 'group-hover:opacity-0' : 'group-hover:scale-105'}`}
            />
            {hasMultipleImages && (
              <img 
                src={product.images[0]} 
                alt={`${product.name} alternate`} 
                className="absolute inset-0 w-full h-full object-cover opacity-0 group-hover:opacity-100 transition-opacity duration-500 transform scale-105"
              />
            )}
          </>
        ) : (
          <div className="absolute inset-0 flex items-center justify-center text-zinc-400 font-medium text-xs tracking-widest uppercase">
            No Image
          </div>
        )}
        
      </div>
      
      <div>
        <h3 className="text-sm font-bold uppercase tracking-wider text-zinc-900 mb-1 line-clamp-1">{product.name}</h3>
        <p className="text-zinc-600 font-medium">${product.price.toFixed(2)}</p>
      </div>
    </Link>
  );
}
