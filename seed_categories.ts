import prisma from './lib/prisma';
import bcrypt from 'bcryptjs';

async function seedMissing() {
  // 1. Add Categories
  const men = await prisma.category.upsert({
    where: { slug: 'men' },
    update: {
      imageUrl: 'https://res.cloudinary.com/dmzkp55wq/image/upload/v1774382952/fashion_nova/categories/men.jpg'
    },
    create: {
      name: 'Menswear',
      slug: 'men',
      imageUrl: 'https://res.cloudinary.com/dmzkp55wq/image/upload/v1774382952/fashion_nova/categories/men.jpg'
    }
  });

  const women = await prisma.category.upsert({
    where: { slug: 'women' },
    update: {
      imageUrl: 'https://res.cloudinary.com/dmzkp55wq/image/upload/v1774382953/fashion_nova/categories/women.jpg'
    },
    create: {
      name: 'Womenswear',
      slug: 'women',
      imageUrl: 'https://res.cloudinary.com/dmzkp55wq/image/upload/v1774382953/fashion_nova/categories/women.jpg'
    }
  });

  // 2. Add some products for these categories
  const products = [
    {
      name: 'Oversized Street Hoodie',
      price: 89,
      categoryId: men.id,
      description: 'Premium heavyweight cotton oversized hoodie.',
      images: ['https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&q=80&w=1000'],
      isFeatured: true,
      stock: 50,
      evaluationValue: 50
    },
    {
      name: 'Cargo Tech Pants',
      price: 120,
      categoryId: men.id,
      description: 'Functional techwear cargo pants with multiple pockets.',
      images: ['https://images.unsplash.com/photo-1517441551121-657df669389a?auto=format&fit=crop&q=80&w=1000'],
      isFeatured: false,
      stock: 30,
      evaluationValue: 40
    },
    {
      name: 'Cut-out Bodycon Dress',
      price: 110,
      categoryId: women.id,
      description: 'Elegant cutout bodycon dress for evening wear.',
      images: ['https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?auto=format&fit=crop&q=80&w=1000'],
      isFeatured: true,
      stock: 40,
      evaluationValue: 60
    }
  ];

  for (const p of products) {
    // Check if product exists by name for simplicity in this demo seeder
    const existing = await prisma.product.findFirst({
      where: { name: p.name }
    });

    if (!existing) {
      await prisma.product.create({
        data: {
          name: p.name,
          price: p.price,
          description: p.description,
          categoryId: p.categoryId,
          images: p.images,
          isFeatured: p.isFeatured,
          stock: p.stock,
          evaluationValue: p.evaluationValue,
          imageUrl: p.images[0]
        }
      });
    }
  }

  console.log('✅ Missing categories and products seeded.');
}

seedMissing().finally(() => process.exit());
