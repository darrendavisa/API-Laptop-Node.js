// Pakai: npm run create-admin -- "Nama Admin" admin@gmail.com passwordRahasia
require('dotenv').config();
const bcrypt = require('bcrypt');
const prisma = require('../src/db');

(async () => {
  const [name, gmail, password] = process.argv.slice(2);
  if (!name || !gmail || !password || password.length < 6) {
    console.error('Pakai: npm run create-admin -- "Nama" gmail password(min 6)');
    process.exit(1);
  }
  const hashed = await bcrypt.hash(password, 10);
  const user = await prisma.user.upsert({
    where: { gmail: gmail.toLowerCase() },
    update: { role: 'admin', password: hashed, name_user: name },
    create: { name_user: name, gmail: gmail.toLowerCase(), password: hashed, role: 'admin' },
  });
  console.log(`Admin siap: ${user.gmail} (id ${user.id_user})`);
  await prisma.$disconnect();
})().catch((e) => { console.error(e); process.exit(1); });
