import {
  ConflictException,
  Injectable,
  NotFoundException,
  OnModuleInit,
} from '@nestjs/common';
import { AccountingPeriod, PeriodStatus } from '@prisma/client';
import { AuditService } from '../../audit/audit.service';
import { PrismaService } from '../../prisma/prisma.service';
const view = (p: AccountingPeriod) => ({
  ...p,
  startDate: p.startDate.toISOString().slice(0, 10),
  endDate: p.endDate.toISOString().slice(0, 10),
});
@Injectable()
export class PeriodsService implements OnModuleInit {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}
  // Monthly periods for the 2026 to 2030 plan. Existing ones are kept as they are.
  async onModuleInit(): Promise<void> {
    const data = Array.from({ length: 60 }, (_, i) => ({
      startDate: new Date(Date.UTC(2026, i, 1)),
      endDate: new Date(Date.UTC(2026, i + 1, 0)),
    }));
    await this.prisma.accountingPeriod.createMany({ data, skipDuplicates: true });
  }
  async findAll() {
    const periods = await this.prisma.accountingPeriod.findMany({
      orderBy: { startDate: 'asc' },
    });
    return periods.map(view);
  }
  close(id: string, actorId: string) {
    return this.change(id, PeriodStatus.open, PeriodStatus.closed, 'close', actorId);
  }
  reopen(id: string, actorId: string) {
    return this.change(id, PeriodStatus.closed, PeriodStatus.open, 'reopen', actorId);
  }
  async requestClose(id: string, actorId: string) {
    const changed = await this.prisma.accountingPeriod.updateMany({
      where: { id, status: PeriodStatus.open, closeRequestedAt: null },
      data: { closeRequestedAt: new Date(), closeRequestedBy: actorId },
    });
    const period = await this.prisma.accountingPeriod.findUnique({ where: { id } });
    if (!period) throw new NotFoundException('Accounting period not found');
    if (changed.count !== 1) {
      throw new ConflictException('The period is closed or closing was already requested');
    }
    await this.audit.log({
      userId: actorId,
      action: 'request_close',
      entity: 'accounting_period',
      entityId: id,
      after: { closeRequestedBy: actorId },
    });
    return view(period);
  }

  private async change(
    id: string,
    from: PeriodStatus,
    to: PeriodStatus,
    action: string,
    actorId: string,
  ) {
    const changed = await this.prisma.accountingPeriod.updateMany({
      where: { id, status: from },
      data: { status: to, closeRequestedAt: null, closeRequestedBy: null },
    });
    const period = await this.prisma.accountingPeriod.findUnique({
      where: { id },
    });
    if (!period) throw new NotFoundException('Accounting period not found');
    if (changed.count !== 1) {
      throw new ConflictException(`The period is already ${to}`);
    }
    await this.audit.log({
      userId: actorId,
      action,
      entity: 'accounting_period',
      entityId: id,
      before: { status: from },
      after: { status: to },
    });
    return view(period);
  }
}