import 'dotenv/config';
import prisma from './lib/prisma';

async function checkData() {
  try {
    const userCount = await prisma.user.count();
    const productCount = await prisma.product.count();
    const orderCount = await prisma.order.count();
    const withdrawalCount = await prisma.withdrawal.count();
    const transactionCount = await prisma.transaction.count();
    
    console.log("--- Database Data Summary ---");
    console.log(`Users: ${userCount}`);
    console.log(`Products: ${productCount}`);
    console.log(`Orders: ${orderCount}`);
    console.log(`Withdrawals: ${withdrawalCount}`);
    console.log(`Transactions: ${transactionCount}`);
    
    if (userCount > 0) {
      const users = await prisma.user.findMany({ take: 5 });
      console.log("\nSample Users:");
      users.forEach(u => console.log(`- ${u.username} (${u.role})`));
    }
  } catch (error) {
    console.error("Error checking database data:", error);
  } finally {
    await prisma.$disconnect();
  }
}

checkData();
