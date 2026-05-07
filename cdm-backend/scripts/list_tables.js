const fs = require('fs');
const path = require('path');

const envPath = path.resolve(__dirname, '..', '.env');
if (!fs.existsSync(envPath)) {
  console.error('.env not found at', envPath);
  process.exit(1);
}
const envContent = fs.readFileSync(envPath, 'utf8');
const m = envContent.match(/^DATABASE_URL=(.*)$/m);
if (!m) {
  console.error('DATABASE_URL not found in .env');
  process.exit(1);
}
let url = m[1].trim();
if (url.startsWith('"') && url.endsWith('"')) url = url.slice(1, -1);
process.env.DATABASE_URL = url;

const { PrismaClient } = require('@prisma/client');
const client = new PrismaClient();

(async () => {
  try {
    const rows = await client.$queryRawUnsafe("SELECT table_name FROM information_schema.tables WHERE table_schema='public' ORDER BY table_name;");
    console.log(JSON.stringify(rows, null, 2));
  } catch (e) {
    console.error(e);
    process.exit(1);
  } finally {
    await client.$disconnect();
  }
})();
