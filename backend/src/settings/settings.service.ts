import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CompanySetting, Prisma } from '@prisma/client';
import { AuditService } from '../audit/audit.service';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateSettingsDto } from './dto/update-settings.dto';

const toJson = (s: CompanySetting): Prisma.InputJsonObject => ({
  legalName: s.legalName,
  tin: s.tin,
  address: s.address,
  currency: s.currency,
  fiscalYearStart: s.fiscalYearStart.toISOString().slice(0, 10),
});

@Injectable()
export class SettingsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  async find() {
    const settings = await this.prisma.companySetting.findFirst();
    if (!settings) {
      throw new NotFoundException('Company settings are not set up yet');
    }
    return settings;
  }

  // There is only one settings row: created on the first PATCH
  async update(dto: UpdateSettingsDto, actorId: string) {
    const { before, after } = await this.prisma.$transaction(
      async (tx) => {
        const current = await tx.companySetting.findFirst();
        const date = dto.fiscalYearStart
          ? new Date(dto.fiscalYearStart)
          : undefined;

        if (current) {
          const updated = await tx.companySetting.update({
            where: { id: current.id },
            data: { ...dto, fiscalYearStart: date },
          });
          return { before: current, after: updated };
        }

        const { legalName, tin, address } = dto;
        if (!legalName || !tin || !address || !date) {
          throw new BadRequestException(
            'First setup needs legalName, tin, address and fiscalYearStart',
          );
        }
        const created = await tx.companySetting.create({
          data: {
            legalName,
            tin,
            address,
            currency: dto.currency ?? 'RWF',
            fiscalYearStart: date,
          },
        });
        return { before: null, after: created };
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
    );

    await this.audit.log({
      userId: actorId,
      action: before ? 'update' : 'create',
      entity: 'company_settings',
      entityId: after.id,
      before: before ? toJson(before) : undefined,
      after: toJson(after),
    });
    return after;
  }
}