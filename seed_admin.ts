import 'dotenv/config';
import prisma from './lib/prisma';
import bcrypt from 'bcryptjs';

const ADMIN_USERNAME = 'hassan@gmail.com';
const ADMIN_EMAIL = 'hassan@gmail.com';
const ADMIN_PASSWORD = 'Google1234@';

async function seed() {
  const hashedPassword = await bcrypt.hash(ADMIN_PASSWORD, 10);

  try {
    const originalAdmin = await prisma.user.findUnique({ where: { username: 'tester999' } });
    const extraAdmin = await prisma.user.findUnique({ where: { username: ADMIN_USERNAME } });

    // Remove the extra admin row created earlier — do not touch any other users.
    if (extraAdmin && originalAdmin && extraAdmin.id !== originalAdmin.id) {
      await prisma.loginLog.deleteMany({ where: { userId: extraAdmin.id } });
      await prisma.auditLog.updateMany({
        where: { adminId: extraAdmin.id },
        data: { adminId: null },
      });
      try {
        await prisma.user.delete({ where: { id: extraAdmin.id } });
        console.log('Removed extra admin user:', extraAdmin.id);
      } catch {
        await prisma.user.update({
          where: { id: extraAdmin.id },
          data: {
            username: `removed_${extraAdmin.id.slice(0, 8)}`,
            email: null,
            role: 'user',
            status: 'Blocked',
          },
        });
        console.log('Renamed extra admin user out of the way:', extraAdmin.id);
      }
    }

    const admin = originalAdmin
      ?? extraAdmin
      ?? (await prisma.user.findFirst({ where: { role: 'admin' } }));

    if (!admin) {
      throw new Error('No admin user found to update');
    }

    const updated = await prisma.user.update({
      where: { id: admin.id },
      data: {
        username: ADMIN_USERNAME,
        email: ADMIN_EMAIL,
        password: hashedPassword,
        paymentPassword: hashedPassword,
        role: 'admin',
        status: 'Active',
      },
    });

    console.log('Admin credentials updated only:', updated.username, updated.id);
  } catch (error) {
    console.error('Error updating admin:', error);
    process.exitCode = 1;
  } finally {
    await prisma.$disconnect();
  }
}

seed();
