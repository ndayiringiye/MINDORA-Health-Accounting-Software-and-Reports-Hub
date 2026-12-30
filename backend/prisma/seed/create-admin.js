// Creates the four roles and one admin account. Safe to run again.
const { PrismaClient } = require('@prisma/client');
const { PrismaPg } = require('@prisma/adapter-pg');
const argon2 = require('argon2');
const readline = require('readline');

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});
const ROLES = {
  admin: ['*'],
  accountant: ['read', 'write'],
  sales: ['read', 'write'],
  viewer: ['read'],
};
function ask(question, hidden = false) {
  return new Promise((resolve) => {
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
      terminal: true,
    });
    rl.question(question, (answer) => {
      rl.close();
      if (hidden) process.stdout.write('\n');
      resolve(answer);
    });
    if (hidden) rl._writeToOutput = () => {};
  });
}
async function main() {
  for (const [name, permissions] of Object.entries(ROLES)) {
    await prisma.role.upsert({
      where: { name },
      update: {},
      create: { name, permissions },
    });
  }
  const name = (await ask('Admin name: ')).trim();
  const email = (await ask('Admin email: ')).trim().toLowerCase();
  const password = await ask('Admin password (12+ characters, hidden): ', true);
  if (!name || !email.includes('@') || password.length < 12) {
    throw new Error('Need a name, a valid email and 12+ characters');
  }
  if (await prisma.user.findUnique({ where: { email } })) {
    throw new Error('A user with this email already exists');
  }
  await prisma.user.create({
    data: {
      name,
      email,
      passwordHash: await argon2.hash(password, {
        type: argon2.argon2id,
        memoryCost: 65536,
        timeCost: 3,
        parallelism: 1,
      }),
      role: { connect: { name: 'admin' } },
    },
  });
  console.log('Admin created: ' + email);
}
main()
  .catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());