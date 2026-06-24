import prisma from './lib/prisma';
import bcrypt from 'bcryptjs';

async function main() {
  console.log('Seeding Demo E-Commerce Data...');

  // 1. Create Categories
  const catDresses = await prisma.category.upsert({
    where: { slug: 'dresses' },
    update: {
      imageUrl: 'https://res.cloudinary.com/dmzkp55wq/image/upload/v1774379405/fashion_nova_demo/photo-1515347619362-e6fdef0659cb_ysf9q9.jpg'
    },
    create: {
      name: 'Dresses',
      slug: 'dresses',
      imageUrl: 'https://res.cloudinary.com/dmzkp55wq/image/upload/v1774379405/fashion_nova_demo/photo-1515347619362-e6fdef0659cb_ysf9q9.jpg',
      status: 'Active'
    }
  });

  const catTops = await prisma.category.upsert({
    where: { slug: 'tops' },
    update: {
      imageUrl: 'https://res.cloudinary.com/dmzkp55wq/image/upload/v1774379408/fashion_nova_demo/photo-1503342394128-c104d54dba01_f8nfoa.jpg'
    },
    create: {
      name: 'Tops',
      slug: 'tops',
      imageUrl: 'https://res.cloudinary.com/dmzkp55wq/image/upload/v1774379408/fashion_nova_demo/photo-1503342394128-c104d54dba01_f8nfoa.jpg',
      status: 'Active'
    }
  });

  const catActivewear = await prisma.category.upsert({
    where: { slug: 'activewear' },
    update: {
      imageUrl: 'https://res.cloudinary.com/dmzkp55wq/image/upload/v1774379407/fashion_nova_demo/photo-1518310383802-640c2de311b2_qsvr06.jpg'
    },
    create: {
      name: 'Activewear',
      slug: 'activewear',
      imageUrl: 'https://res.cloudinary.com/dmzkp55wq/image/upload/v1774379407/fashion_nova_demo/photo-1518310383802-640c2de311b2_qsvr06.jpg',
      status: 'Active'
    }
  });

  console.log('Categories created!');

  // 2. Create Banners
  await prisma.banner.deleteMany({}); // clear existing
  await prisma.banner.createMany({
    data: [
      {
        title: 'SUMMER COLLECTION 2026',
        imageUrl: 'https://res.cloudinary.com/dmzkp55wq/image/upload/v1774379409/fashion_nova_demo/photo-1469334031218-e382a71b716b_olo69w.jpg',
        link: '/category/dresses',
        position: 1,
        status: 'Active'
      },
      {
        title: 'NEW ARRIVALS: ACTIVEWEAR',
        imageUrl: 'https://res.cloudinary.com/dmzkp55wq/image/upload/v1774379407/fashion_nova_demo/photo-1518310383802-640c2de311b2_qsvr06.jpg',
        link: '/category/activewear',
        position: 2,
        status: 'Active'
      }
    ]
  });
  console.log('Banners created!');

  // 3. Create Products
  const dummyRichDescription = `
    <p>This stunning piece is designed to turn heads. Crafted from premium materials, it offers both unparalleled comfort and a highly flattering silhouette.</p>
    <ul>
      <li>High-quality breathable fabric</li>
      <li>Form-fitting design</li>
      <li>Perfect for both casual wear and elegant evenings</li>
      <li>Machine washable</li>
    </ul>
  `;

  const products = [
    {
      name: 'Midnight Black Bodycon Dress',
      price: 49.99,
      evaluationValue: 10,
      categoryId: catDresses.id,
      imageUrl: 'https://res.cloudinary.com/dmzkp55wq/image/upload/v1774379410/fashion_nova_demo/photo-1539008835657-9e8e9680c956_x6panh.jpg',
      images: [
        'https://res.cloudinary.com/dmzkp55wq/image/upload/v1774379410/fashion_nova_demo/photo-1539008835657-9e8e9680c956_x6panh.jpg'
      ],
      description: 'A timeless black dress that fits like a glove.',
      richDescription: dummyRichDescription,
      stock: 100,
      isFeatured: true,
      status: 'Active'
    },
    {
      name: 'Floral Summer Maxi',
      price: 59.99,
      evaluationValue: 15,
      categoryId: catDresses.id,
      imageUrl: 'https://res.cloudinary.com/dmzkp55wq/image/upload/v1774379493/fashion_nova_demo/d0vuiz7jaoz4ymt1z5s2.jpg',
      images: ['https://res.cloudinary.com/dmzkp55wq/image/upload/v1774379493/fashion_nova_demo/d0vuiz7jaoz4ymt1z5s2.jpg'],
      description: 'Light, breezy, and perfect for the beach.',
      richDescription: dummyRichDescription,
      stock: 50,
      isFeatured: true,
      status: 'Active'
    },
    {
      name: 'Ribbed Knit Crop Top',
      price: 24.99,
      evaluationValue: 5,
      categoryId: catTops.id,
      imageUrl: 'https://res.cloudinary.com/dmzkp55wq/image/upload/v1774379411/fashion_nova_demo/photo-1503342217505-b0a15ec3261c_s4fhmb.jpg',
      images: ['https://res.cloudinary.com/dmzkp55wq/image/upload/v1774379411/fashion_nova_demo/photo-1503342217505-b0a15ec3261c_s4fhmb.jpg'],
      description: 'Essential everyday ribbed top available in neutral shades.',
      richDescription: dummyRichDescription,
      stock: 200,
      isFeatured: true,
      status: 'Active'
    },
    {
      name: 'Seamless Workout Leggings',
      price: 39.99,
      evaluationValue: 8,
      categoryId: catActivewear.id,
      imageUrl: 'https://res.cloudinary.com/dmzkp55wq/image/upload/v1774379412/fashion_nova_demo/photo-1506629082955-511b1aa562c8_lgukbe.jpg',
      images: ['https://res.cloudinary.com/dmzkp55wq/image/upload/v1774379412/fashion_nova_demo/photo-1506629082955-511b1aa562c8_lgukbe.jpg'],
      description: 'Squat-proof, high-waisted seamless leggings.',
      richDescription: dummyRichDescription,
      stock: 150,
      isFeatured: false,
      status: 'Active'
    },
    {
      name: 'Silk Camisole Top',
      price: 34.00,
      evaluationValue: 7,
      categoryId: catTops.id,
      imageUrl: 'https://res.cloudinary.com/dmzkp55wq/image/upload/v1774379408/fashion_nova_demo/photo-1503342394128-c104d54dba01_f8nfoa.jpg',
      images: ['https://res.cloudinary.com/dmzkp55wq/image/upload/v1774379408/fashion_nova_demo/photo-1503342394128-c104d54dba01_f8nfoa.jpg'],
      description: 'Luxurious silk cami for a sophisticated look.',
      richDescription: dummyRichDescription,
      stock: 75,
      isFeatured: true,
      status: 'Active'
    },
    {
      name: 'Elegant Evening Gown',
      price: 129.99,
      evaluationValue: 20,
      categoryId: catDresses.id,
      imageUrl: 'https://res.cloudinary.com/dmzkp55wq/image/upload/v1774379414/fashion_nova_demo/photo-1566150905458-1bf1fc113f0d_ygy8mc.jpg',
      images: ['https://res.cloudinary.com/dmzkp55wq/image/upload/v1774379414/fashion_nova_demo/photo-1566150905458-1bf1fc113f0d_ygy8mc.jpg'],
      description: 'A show-stopping gown for elegant occasions.',
      richDescription: dummyRichDescription,
      stock: 30,
      isFeatured: true,
      status: 'Active'
    },
    {
      name: 'Cotton Essential T-Shirt',
      price: 19.99,
      evaluationValue: 4,
      categoryId: catTops.id,
      imageUrl: 'https://res.cloudinary.com/dmzkp55wq/image/upload/v1774379415/fashion_nova_demo/photo-1521572163474-6864f9cf17ab_qj8urb.jpg',
      images: ['https://res.cloudinary.com/dmzkp55wq/image/upload/v1774379415/fashion_nova_demo/photo-1521572163474-6864f9cf17ab_qj8urb.jpg'],
      description: 'Your everyday premium cotton tee.',
      richDescription: dummyRichDescription,
      stock: 300,
      isFeatured: false,
      status: 'Active'
    },
    {
      name: 'High-Waist Performance Shorts',
      price: 29.99,
      evaluationValue: 6,
      categoryId: catActivewear.id,
      imageUrl: 'https://res.cloudinary.com/dmzkp55wq/image/upload/v1774379495/fashion_nova_demo/yirixmmhuuectmtmto2l.jpg',
      images: ['https://res.cloudinary.com/dmzkp55wq/image/upload/v1774379495/fashion_nova_demo/yirixmmhuuectmtmto2l.jpg'],
      description: 'Breathable shorts designed for maximum mobility.',
      richDescription: dummyRichDescription,
      stock: 120,
      isFeatured: false,
      status: 'Active'
    },
    {
      name: 'Classic Denim Jacket',
      price: 79.99,
      evaluationValue: 12,
      categoryId: catTops.id,
      imageUrl: 'https://res.cloudinary.com/dmzkp55wq/image/upload/v1774379418/fashion_nova_demo/photo-1576871337622-98d48d1cf531_e6fa3y.jpg',
      images: ['https://res.cloudinary.com/dmzkp55wq/image/upload/v1774379418/fashion_nova_demo/photo-1576871337622-98d48d1cf531_e6fa3y.jpg'],
      description: 'A vintage-wash denim jacket for effortless layering.',
      richDescription: dummyRichDescription,
      stock: 85,
      isFeatured: true,
      status: 'Active'
    },
    {
      name: 'Wrap Front Midi Dress',
      price: 64.99,
      evaluationValue: 10,
      categoryId: catDresses.id,
      imageUrl: 'https://res.cloudinary.com/dmzkp55wq/image/upload/v1774379419/fashion_nova_demo/photo-1612336307429-8a898d10e223_oyouse.jpg',
      images: ['https://res.cloudinary.com/dmzkp55wq/image/upload/v1774379419/fashion_nova_demo/photo-1612336307429-8a898d10e223_oyouse.jpg'],
      description: 'A versatile midi dress with a flattering wrap design.',
      richDescription: dummyRichDescription,
      stock: 60,
      isFeatured: false,
      status: 'Active'
    },
    {
      name: 'Athletic Sports Bra',
      price: 28.99,
      evaluationValue: 6,
      categoryId: catActivewear.id,
      imageUrl: 'https://res.cloudinary.com/dmzkp55wq/image/upload/v1774379420/fashion_nova_demo/photo-1606902965551-dce093cda6e7_niytgv.jpg',
      images: ['https://res.cloudinary.com/dmzkp55wq/image/upload/v1774379420/fashion_nova_demo/photo-1606902965551-dce093cda6e7_niytgv.jpg'],
      description: 'High-support sports bra for intense workouts.',
      richDescription: dummyRichDescription,
      stock: 140,
      isFeatured: false,
      status: 'Active'
    },
    {
      name: 'Oversized Graphic Hoodie',
      price: 54.99,
      evaluationValue: 9,
      categoryId: catTops.id,
      imageUrl: 'https://res.cloudinary.com/dmzkp55wq/image/upload/v1774379420/fashion_nova_demo/photo-1556821840-3a63f95609a7_h2lrd3.jpg',
      images: ['https://res.cloudinary.com/dmzkp55wq/image/upload/v1774379420/fashion_nova_demo/photo-1556821840-3a63f95609a7_h2lrd3.jpg'],
      description: 'Cozy, oversized fit with a bold street-style graphic.',
      richDescription: dummyRichDescription,
      stock: 110,
      isFeatured: true,
      status: 'Active'
    }
  ];

  for (const product of products) {
    // Upsert by name to avoid duplicates on re-runs
    const existing = await prisma.product.findFirst({ where: { name: product.name } });
    if (existing) {
      await prisma.product.update({
        where: { id: existing.id },
        data: product
      });
    } else {
      await prisma.product.create({
        data: product
      });
    }
  }

  console.log('Products created!');
  console.log('Demo Data Seeding Completed Successfully.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
