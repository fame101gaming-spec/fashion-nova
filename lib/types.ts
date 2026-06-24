import { Prisma } from '@prisma/client';

export interface Category {
  id: string;
  name: string;
  slug: string;
  imageUrl: string | null;
  status: string;
  createdAt: Date;
  _count: {
    products: number;
  };
}

export interface Product {
  id: string;
  name: string;
  description?: string | null;
  imageUrl: string | null;
  price: Prisma.Decimal;
  stock: number;
  evaluationValue: Prisma.Decimal;
  status: string;
  remarks?: string | null;
  createdAt: Date;
  categoryId?: string | null;
  images: string[];
  richDescription?: string | null;
  isFeatured: boolean;
}

export interface ProductSummary {
  id: string;
  name: string;
  price: number;
  imageUrl: string | null;
  images: string[];
}
