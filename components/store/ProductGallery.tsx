'use client';

import React, { useState } from 'react';

export function ProductGallery({ images }: { images: string[] | null }) {
  const [currentIndex, setCurrentIndex] = useState(0);

  if (!images || images.length === 0) {
    return (
      <div className="aspect-[3/4] md:aspect-square w-full bg-zinc-100 flex items-center justify-center text-zinc-400 font-medium text-sm tracking-widest uppercase mb-4">
        No Image Available
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Main Image */}
      <div className="aspect-[3/4] md:aspect-square w-full bg-zinc-100 relative group overflow-hidden">
        <img 
          src={images[currentIndex]} 
          alt="Product Thumbnail" 
          className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
        />
      </div>

      {/* Thumbnails */}
      {images.length > 1 && (
        <div className="grid grid-cols-4 md:grid-cols-5 gap-4">
          {images.map((img, idx) => (
            <button
              key={idx}
              onClick={() => setCurrentIndex(idx)}
              className={`relative aspect-[3/4] bg-zinc-100 overflow-hidden cursor-pointer transition-all ${
                currentIndex === idx ? 'ring-2 ring-black ring-offset-2' : 'hover:opacity-80'
              }`}
            >
              <img 
                src={img} 
                alt={`Thumbnail ${idx + 1}`} 
                className="absolute inset-0 w-full h-full object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
