import { PeriodsModule } from './accounting/periods/periods.module';
import { JournalsModule } from './accounting/journals/journals.module';
import { AccountsModule } from './accounting/accounts/accounts.module';
import { LedgerModule } from './accounting/ledger/ledger.module';
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import * as Joi from 'joi';
import { AppController } from './app.controller';
import { AuditModule } from './audit/audit.module';
import { AuthModule } from './auth/auth.module';
import { ContactsModule } from './contacts/contacts.module';
import { ItemsModule } from './items/items.module';
import { PrismaModule } from './prisma/prisma.module';
import { SettingsModule } from './settings/settings.module';
import { TaxModule } from './tax/tax.module';
import { UsersModule } from './users/users.module';
import { ReportsModule } from './reports/reports.module';
@Module({
  imports: [
    JournalsModule,
    AccountsModule,
    PeriodsModule,
    LedgerModule,
    ReportsModule,
    ContactsModule,
    ItemsModule,
    TaxModule,
    ConfigModule.forRoot({
      isGlobal: true,
      validationSchema: Joi.object({
        NODE_ENV: Joi.string()
          .valid('development', 'test', 'production')
          .default('development'),
        PORT: Joi.number().port().default(3000),
        DATABASE_URL: Joi.string()
          .uri({ scheme: ['postgresql', 'postgres'] })
          .required(),
        JWT_ACCESS_SECRET: Joi.string().min(32).required(),
      }),
    }),
    PrismaModule,
    AuditModule,
    AuthModule,
    UsersModule,
    SettingsModule,
  ],
  controllers: [AppController],
})
export class AppModule {}
