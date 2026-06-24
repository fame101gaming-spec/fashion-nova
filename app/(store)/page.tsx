export const dynamic = 'force-dynamic';
import React from 'react';
import prisma from '@/lib/prisma';
import { storeListingPriceWhere } from '@/lib/storeListingBalance';
import { HeroCarousel } from '@/components/store/HeroCarousel';
import { ProductCard } from '@/components/store/ProductCard';
import { cookies } from 'next/headers';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { type Category, type Product } from '@/lib/types';

export default async function StoreHomePage() {
  const cookieStore = await cookies();
  const sessionId = cookieStore.get('session')?.value;
  const isLoggedIn = !!sessionId && sessionId !== 'active';

  const priceCap = await storeListingPriceWhere();

  // Fetch active banners
  const banners = await prisma.banner.findMany({
    where: { status: 'Active' },
    orderBy: { position: 'asc' }
  });

  // Fetch featured categories (active ones with product count)
  const categoriesRaw = await prisma.category.findMany({
    where: { status: 'Active' },
    orderBy: { createdAt: 'desc' },
    take: 4,
    include: {
      _count: { select: { products: true } }
    }
  });

  const categories = categoriesRaw as unknown as Category[];

  // Fetch featured products
  const rawFeaturedProducts = await prisma.product.findMany({
    where: { 
      status: 'Active',
      isFeatured: true,
      ...priceCap,
    },
    orderBy: { createdAt: 'desc' },
    take: 8
  });

  const featuredProducts = (rawFeaturedProducts as unknown as Product[]).map((p) => ({
    id: p.id,
    name: p.name,
    price: Number(p.price),
    imageUrl: p.imageUrl,
    images: p.images
  }));

  return (
    <div className="flex flex-col min-h-screen">
      <HeroCarousel banners={banners} isLoggedIn={isLoggedIn} />
      
      {/* Featured Categories */}
      {categories.length > 0 && (
        <section className="py-20 px-6 max-w-[1600px] mx-auto w-full">
          <div className="flex items-end justify-between mb-10">
            <div>
              <h2 className="text-3xl font-black uppercase tracking-tighter mb-2">Shop by Category</h2>
              <p className="text-zinc-500 font-medium">Explore our curated collections</p>
            </div>
            <Link href="/categories" className="hidden md:flex items-center gap-2 text-sm font-bold uppercase tracking-wider hover:text-blue-600 transition-colors">
              View All <ArrowRight size={16} />
            </Link>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {categories.map((cat: Category, i) => (
              <Link key={cat.id} href={`/category/${cat.slug}`} className="group relative aspect-[4/5] overflow-hidden bg-zinc-100 flex items-center justify-center">
                {cat.imageUrl ? (
                  <img 
                    src={cat.imageUrl} 
                    alt={cat.name} 
                    className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out" 
                  />
                ) : (
                  <div className="absolute inset-0 bg-gradient-to-br from-zinc-200 to-zinc-300" />
                )}
                {/* Overlay */}
                <div className="absolute inset-0 bg-black/20 group-hover:bg-black/30 transition-colors" />
                <div className="absolute bottom-8 left-8 right-8">
                  <h3 className="text-white text-2xl font-black uppercase tracking-tight mb-1">{cat.name}</h3>
                  <p className="text-white/80 text-sm font-medium">{cat._count.products} Items</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Featured Products */}
      <section className="py-20 px-6 max-w-[1600px] mx-auto w-full border-t border-zinc-100">
        <div className="flex items-end justify-between mb-10">
          <div>
            <h2 className="text-3xl font-black uppercase tracking-tighter mb-2">Editor's Picks</h2>
            <p className="text-zinc-500 font-medium">This week's most wanted pieces</p>
          </div>
          <Link href="/new" className="hidden md:flex items-center gap-2 text-sm font-bold uppercase tracking-wider hover:text-blue-600 transition-colors">
            Shop All <ArrowRight size={16} />
          </Link>
        </div>
        
        {featuredProducts.length === 0 ? (
          <div className="text-center py-20 bg-zinc-50 border border-zinc-200 text-zinc-500 font-medium uppercase tracking-widest text-sm">
            Check back soon for new drops
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-6 gap-y-12">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
