import 'dotenv/config';
import prisma from './lib/prisma';
import bcrypt from 'bcryptjs';

async function main() {
  const admin = await prisma.user.findUnique({ where: { username: 'hassan@gmail.com' } });
  const tester = await prisma.user.findUnique({ where: { username: 'tester999' } });
  const admins = await prisma.user.findMany({
    where: { role: 'admin' },
    select: { username: true, role: true, status: true },
  });
  console.log({
    hassan: admin && {
      username: admin.username,
      email: admin.email,
      role: admin.role,
      status: admin.status,
      passwordOk: await bcrypt.compare('Google1234@', admin.password),
    },
    tester999: tester,
    admins,
  });
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
