import { PrismaClient } from '@prisma/client';

async function main() {
  const prisma = new PrismaClient();
  try {
    console.log('Testing connection...');
    const result = await prisma.$queryRaw`SELECT 1 as connected`;
    console.log('Connection test result:', result);
    
    console.log('Adding BROKER to Role enum...');
    await prisma.$executeRawUnsafe(`ALTER TYPE "Role" ADD VALUE 'BROKER'`).catch(e => console.log('Enum value might already exist'));
    
    console.log('Adding is_pushed to lease_leads table...');
    await prisma.$executeRawUnsafe(`ALTER TABLE "lease_leads" ADD COLUMN "is_pushed" BOOLEAN DEFAULT false`).catch(e => console.log('Column might already exist'));
    
    console.log('Migration successful!');
  } catch (error) {
    console.error('Migration failed:', error);
  } finally {
    await prisma.$disconnect();
  }
}

main();
