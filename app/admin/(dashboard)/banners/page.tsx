export const dynamic = 'force-dynamic';
import React from 'react';
import prisma from '@/lib/prisma';
import { BannerPageClient } from '@/components/admin/BannerPageClient';

interface Banner {
  id: string;
  title: string;
  imageUrl: string;
  link: string | null;
  status: string;
  position: number;
  createdAt: Date;
}

export default async function BannerAdminPage() {
  const rawBanners = await prisma.banner.findMany({
    orderBy: { position: 'asc' },
  });

  const banners = (rawBanners as unknown as Banner[]).map((b) => ({
    id: b.id,
    title: b.title,
    imageUrl: b.imageUrl,
    link: b.link,
    position: b.position,
    status: b.status,
    createdAt: b.createdAt,
  }));

  return <BannerPageClient banners={banners} />;
}
