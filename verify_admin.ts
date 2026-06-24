import prisma from './lib/prisma';
import bcrypt from 'bcryptjs';

async function verifyAdmin() {
  const user = await prisma.user.findUnique({
    where: { username: 'tester999' }
  });
  
  if (user) {
    console.log('✅ Admin user found:');
    console.log('Username:', user.username);
    console.log('Role:', user.role);
    console.log('Phone:', user.phone);
    
    // Check if we can verify a known password
    const isMatched = await bcrypt.compare('Admin@123', user.password);
    console.log('Password "Admin@123" matches:', isMatched);
  } else {
    console.log('❌ Admin user NOT found in the database.');
  }
}

verifyAdmin().finally(() => process.exit());
