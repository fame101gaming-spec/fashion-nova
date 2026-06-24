'use server';

import prisma from '@/lib/prisma';
import { revalidatePath } from 'next/cache';

// ========== CATEGORY ACTIONS ==========

export async function createCategory(formData: FormData) {
  const name = formData.get('name') as string;
  const slug = formData.get('slug') as string;
  const imageUrl = formData.get('imageUrl') as string;

  if (!name || !slug) throw new Error('Name and slug are required');

  await prisma.category.create({
    data: { name, slug, imageUrl },
  });

  revalidatePath('/admin/categories');
  return { success: true };
}

export async function updateCategory(id: string, formData: FormData) {
  const name = formData.get('name') as string;
  const slug = formData.get('slug') as string;
  const imageUrl = formData.get('imageUrl') as string;
  const status = formData.get('status') as string;

  await prisma.category.update({
    where: { id },
    data: { name, slug, imageUrl, status },
  });

  revalidatePath('/admin/categories');
  return { success: true };
}

export async function deleteCategory(id: string) {
  await prisma.category.delete({ where: { id } });
  revalidatePath('/admin/categories');
  return { success: true };
}

export async function getCategories() {
  return await prisma.category.findMany({
    orderBy: { name: 'asc' },
  });
}

// ========== BANNER ACTIONS ==========

export async function createBanner(formData: FormData) {
  const title = formData.get('title') as string;
  const imageUrl = formData.get('imageUrl') as string;
  const link = formData.get('link') as string;
  const position = parseInt(formData.get('position') as string) || 0;

  if (!title || !imageUrl) throw new Error('Title and Image URL are required');

  await prisma.banner.create({
    data: { title, imageUrl, link, position },
  });

  revalidatePath('/admin/banners');
  return { success: true };
}

export async function updateBanner(id: string, formData: FormData) {
  const title = formData.get('title') as string;
  const imageUrl = formData.get('imageUrl') as string;
  const link = formData.get('link') as string;
  const status = formData.get('status') as string;
  const position = parseInt(formData.get('position') as string) || 0;

  await prisma.banner.update({
    where: { id },
    data: { title, imageUrl, link, status, position },
  });

  revalidatePath('/admin/banners');
  return { success: true };
}

export async function deleteBanner(id: string) {
  await prisma.banner.delete({ where: { id } });
  revalidatePath('/admin/banners');
  return { success: true };
}

export async function getBanners() {
  return await prisma.banner.findMany({
    orderBy: { position: 'asc' },
  });
}
