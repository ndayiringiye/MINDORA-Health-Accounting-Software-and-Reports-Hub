import { NestFactory } from '@nestjs/core';
import { AppModule } from '../../app.module';
import { PrismaService } from '../../prisma/prisma.service';
import { CHART_OF_ACCOUNTS } from './chart-of-accounts';
// Safe to run again: accounts that already exist are left as they are.
async function main() {
  const app = await NestFactory.createApplicationContext(AppModule, { logger: ['error'] });
  try {
    const prisma = app.get(PrismaService, { strict: false });
    for (const [code, name, type, cashFlowCategory] of CHART_OF_ACCOUNTS) {
      await prisma.account.upsert({
        where: { code },
        update: {},
        create: { code, name, type, cashFlowCategory, isSystem: true },
      });
    }
    console.log(`Chart of accounts ready (${CHART_OF_ACCOUNTS.length} accounts).`);
  } finally {
    await app.close();
  }
}
main().catch((error) => {
  console.error(error);
  process.exit(1);
});
