import 'dotenv/config';
import prisma from './lib/prisma';
import bcrypt from 'bcryptjs';

const ADMIN_USERNAME = 'hassan@gmail.com';
const ADMIN_EMAIL = 'hassan@gmail.com';
const ADMIN_PASSWORD = 'Google1234@';

async function uniqueAdminPhone(): Promise<string> {
  const candidates = ['03001234567', '03000000001', '0000000001'];
  for (const phone of candidates) {
    const taken = await prisma.user.findFirst({
      where: { phone, NOT: { username: ADMIN_USERNAME } },
      select: { id: true },
    });
    if (!taken) return phone;
  }
  return `03${Date.now().toString().slice(-9)}`;
}

async function seed() {
  const hashedPassword = await bcrypt.hash(ADMIN_PASSWORD, 10);

  try {
    await prisma.user.updateMany({
      where: {
        role: 'admin',
        NOT: { username: ADMIN_USERNAME },
      },
      data: {
        role: 'user',
        status: 'Blocked',
      },
    });

    await prisma.user.updateMany({
      where: { username: 'tester999' },
      data: {
        role: 'user',
        status: 'Blocked',
      },
    });

    const existing =
      (await prisma.user.findUnique({ where: { username: ADMIN_USERNAME } })) ??
      (await prisma.user.findUnique({ where: { email: ADMIN_EMAIL } }));

    if (existing) {
      const admin = await prisma.user.update({
        where: { id: existing.id },
        data: {
          username: ADMIN_USERNAME,
          email: ADMIN_EMAIL,
          password: hashedPassword,
          paymentPassword: hashedPassword,
          role: 'admin',
          status: 'Active',
        },
      });
      console.log('Admin user updated:', admin.username, admin.id);
    } else {
      const admin = await prisma.user.create({
        data: {
          username: ADMIN_USERNAME,
          phone: await uniqueAdminPhone(),
          email: ADMIN_EMAIL,
          password: hashedPassword,
          paymentPassword: hashedPassword,
          role: 'admin',
          status: 'Active',
          invitationCode: 'HASSAN1',
        },
      });
      console.log('Admin user created:', admin.username, admin.id);
    }
  } catch (error) {
    console.error('Error seeding admin:', error);
    process.exitCode = 1;
  } finally {
    await prisma.$disconnect();
  }
}

seed();
