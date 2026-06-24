import 'dotenv/config';
import prisma from './lib/prisma';
import bcrypt from 'bcryptjs';

async function seed() {
  const hashedPassword = await bcrypt.hash('Admin@123', 10);
  
  try {
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@fashionnova.local';

    const admin = await prisma.user.upsert({
      where: { username: 'tester999' },
      update: {
        role: 'admin',
        status: 'Active',
        email: adminEmail,
      },
      create: {
        username: 'tester999',
        phone: '0000000000',
        email: adminEmail,
        password: hashedPassword,
        paymentPassword: hashedPassword,
        role: 'admin',
        status: 'Active',
        invitationCode: 'ADMIN999',
      },
    });
    
    console.log("Admin user seeded/updated:", admin.username);
  } catch (error) {
    console.error("Error seeding admin:", error);
  } finally {
    await prisma.$disconnect();
  }
}

seed();
