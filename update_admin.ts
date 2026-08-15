import prisma from './lib/prisma';

async function main() {
  const user = await prisma.user.update({
    where: { username: 'hassan@gmail.com' },
    data: { role: 'admin' }
  });
  console.log(`Updated user ${user.username} to role: ${user.role}`);
}

main()
  .catch(e => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
