import prisma from './lib/prisma';
async function run() {
  const user = await prisma.user.findUnique({ where: { phone: '0000000000' } });
  if (user) {
    console.log("User fetched:", user.username, "Role:", user.role);
  } else {
    console.log("User not found");
  }
}
run().finally(() => process.exit(0));
