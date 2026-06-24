'use server';

import prisma from '@/lib/prisma';
import { ProductSchema } from '@/lib/validations';
import { revalidatePath } from 'next/cache';

export async function createProduct(formData: FormData) {
  const rawData = {
    name: formData.get('name'),
    description: formData.get('description') || null,
    imageUrl: formData.get('imageUrl') || null,
    price: parseFloat(formData.get('price') as string),
    stock: parseInt(formData.get('stock') as string),
    evaluationValue: parseFloat(formData.get('evaluationValue') as string) || 0,
    productType: (formData.get('productType') as string) || 'General',
    premiumDeductPercent: parseFloat(formData.get('premiumDeductPercent') as string) || 50,
    status: formData.get('status'),
    remarks: formData.get('remarks'),
    categoryId: formData.get('categoryId') || null,
    images: formData.getAll('images') as string[],
    richDescription: formData.get('richDescription') || null,
    isFeatured: formData.get('isFeatured') === 'true',
  };

  const validated = ProductSchema.parse(rawData);

  const product = await prisma.product.create({
    data: {
      name: validated.name,
      description: validated.description ?? null,
      imageUrl: validated.imageUrl ?? null,
      price: validated.price,
      stock: validated.stock,
      evaluationValue: validated.evaluationValue,
      productType: validated.productType,
      premiumDeductPercent: validated.premiumDeductPercent,
      status: validated.status,
      remarks: validated.remarks ?? null,
      categoryId: validated.categoryId ?? null,
      images: validated.images ?? [],
      richDescription: validated.richDescription ?? null,
      isFeatured: validated.isFeatured ?? false,
    },
  });

  await prisma.auditLog.create({
    data: {
      adminId: null,
      action: 'CREATE_PRODUCT',
      targetId: product.id,
      details: `Created product ${product.name} with evaluation value ${product.evaluationValue}`,
    },
  });

  revalidatePath('/admin/products');
  return product;
}

export async function updateProduct(id: string, formData: FormData) {
  const rawData = {
    name: formData.get('name'),
    description: formData.get('description') || null,
    imageUrl: formData.get('imageUrl') || null,
    price: parseFloat(formData.get('price') as string),
    stock: parseInt(formData.get('stock') as string),
    evaluationValue: parseFloat(formData.get('evaluationValue') as string) || 0,
    productType: (formData.get('productType') as string) || 'General',
    premiumDeductPercent: parseFloat(formData.get('premiumDeductPercent') as string) || 50,
    status: formData.get('status'),
    remarks: formData.get('remarks'),
    categoryId: formData.get('categoryId') || null,
    images: formData.getAll('images') as string[],
    richDescription: formData.get('richDescription') || null,
    isFeatured: formData.get('isFeatured') === 'true',
  };

  const validated = ProductSchema.parse(rawData);

  const product = await prisma.product.update({
    where: { id },
    data: {
      name: validated.name,
      description: validated.description ?? null,
      imageUrl: validated.imageUrl ?? null,
      price: validated.price,
      stock: validated.stock,
      evaluationValue: validated.evaluationValue,
      productType: validated.productType,
      premiumDeductPercent: validated.premiumDeductPercent,
      status: validated.status,
      remarks: validated.remarks ?? null,
      categoryId: validated.categoryId ?? null,
      images: validated.images ?? [],
      richDescription: validated.richDescription ?? null,
      isFeatured: validated.isFeatured ?? false,
    },
  });

  await prisma.auditLog.create({
    data: {
      adminId: null,
      action: 'UPDATE_PRODUCT',
      targetId: product.id,
      details: `Updated product ${product.name} with new evaluation value ${product.evaluationValue}`,
    },
  });

  revalidatePath('/admin/products');
  return product;
}

export async function deleteProduct(id: string) {
  await prisma.product.delete({ where: { id } });

  await prisma.auditLog.create({
    data: {
      adminId: null,
      action: 'DELETE_PRODUCT',
      targetId: id,
      details: `Deleted product ${id}`,
    },
  });

  revalidatePath('/admin/products');
}
