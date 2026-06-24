'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';

type Banner = {
  id: string;
  title: string;
  imageUrl: string;
  link: string | null;
};

export function HeroCarousel({ banners, isLoggedIn }: { banners: Banner[], isLoggedIn?: boolean }) {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    if (banners.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % banners.length);
    }, 6000);
    return () => clearInterval(interval);
  }, [banners.length]);

  if (banners.length === 0) {
    return (
      <div className="w-full h-[70vh] bg-zinc-100 flex flex-col items-center justify-center text-center px-6">
        <h1 className="text-5xl md:text-7xl font-black uppercase tracking-tighter mb-4 max-w-4xl text-zinc-300">
          The New Standard
        </h1>
        <p className="text-zinc-500 font-medium tracking-wide uppercase max-w-xl">
          Elevate your wardrobe with our latest arrivals.
        </p>
      </div>
    );
  }

  return (
    <div className="relative w-full h-[70vh] md:h-[85vh] bg-black overflow-hidden group">
      {banners.map((banner, index) => (
        <div 
          key={banner.id}
          className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
            index === currentIndex ? 'opacity-100' : 'opacity-0 pointer-events-none'
          }`}
        >
          <img 
            src={banner.imageUrl} 
            alt={banner.title} 
            className="absolute inset-0 w-full h-full object-cover opacity-80"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex flex-col items-center justify-end text-center pb-20 md:pb-32 px-6">
            <h2 className="text-5xl md:text-7xl font-black uppercase tracking-tighter text-white mb-6 drop-shadow-xl max-w-5xl leading-none">
              {banner.title}
            </h2>
            {banner.link && (
              isLoggedIn ? (
                <Link 
                  href="/dashboard" 
                  className="bg-white text-black px-8 py-4 text-sm font-bold uppercase tracking-widest hover:bg-zinc-200 transition-colors flex items-center gap-3"
                >
                  Go to Dashboard <ArrowRight size={18} />
                </Link>
              ) : (
                <Link 
                  href="/login" 
                  className="bg-white text-black px-8 py-4 text-sm font-bold uppercase tracking-widest hover:bg-zinc-200 transition-colors flex items-center gap-3"
                >
                  Login <ArrowRight size={18} />
                </Link>
              )
            )}
          </div>
        </div>
      ))}

      {banners.length > 1 && (
        <>
          <button 
            onClick={() => setCurrentIndex((prev) => (prev === 0 ? banners.length - 1 : prev - 1))}
            className="absolute left-6 top-1/2 -translate-y-1/2 w-12 h-12 bg-white/10 hover:bg-white/20 backdrop-blur-md text-white flex items-center justify-center z-10 transition-colors opacity-0 group-hover:opacity-100"
          >
            <ChevronLeft size={24} className="stroke-[1.5]" />
          </button>
          <button 
            onClick={() => setCurrentIndex((prev) => (prev + 1) % banners.length)}
            className="absolute right-6 top-1/2 -translate-y-1/2 w-12 h-12 bg-white/10 hover:bg-white/20 backdrop-blur-md text-white flex items-center justify-center z-10 transition-colors opacity-0 group-hover:opacity-100"
          >
            <ChevronRight size={24} className="stroke-[1.5]" />
          </button>
          
          <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-3 z-10">
            {banners.map((_, i) => (
              <button 
                key={i}
                onClick={() => setCurrentIndex(i)}
                className={`w-12 h-1 transition-colors ${i === currentIndex ? 'bg-white' : 'bg-white/30 hover:bg-white/50'}`}
                aria-label={`Go to slide ${i + 1}`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
