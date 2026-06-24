import prisma from './lib/prisma';

async function checkCategories() {
  const categories = await prisma.category.findMany();
  console.log('Categories in DB:');
  categories.forEach(cat => {
    console.log(`- ${cat.name} (slug: ${cat.slug})`);
  });
}

checkCategories().finally(() => process.exit());
