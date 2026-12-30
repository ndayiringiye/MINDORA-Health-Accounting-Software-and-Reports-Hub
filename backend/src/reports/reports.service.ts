import { BadRequestException, Injectable } from '@nestjs/common';
import { JournalStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { TrialBalanceQueryDto } from './reports.dto';

@Injectable()
export class ReportsService {
  constructor(private readonly prisma: PrismaService) {}
  async trialBalance(query: TrialBalanceQueryDto) {
    const range = this.resolveRange(query);
    const [accounts, movements] = await Promise.all([
      this.prisma.account.findMany({
        select: {
          id: true,
          code: true,
          name: true,
          type: true,
          isActive: true,
        },
        orderBy: { code: 'asc' },
      }),
      this.prisma.journalLine.groupBy({
        by: ['accountId'],
        where: {
          entry: {
            status: { in: [JournalStatus.posted, JournalStatus.reversed] },
            date: range,
          },
        },
        _sum: { debit: true, credit: true },
      }),
    ]);
    const totals = new Map(
      movements.map((movement) => [
        movement.accountId,
        {
          debit: Number(movement._sum.debit ?? 0),
          credit: Number(movement._sum.credit ?? 0),
        },
      ]),
    );
    const rows = accounts.map((account) => {
      const movement = totals.get(account.id) ?? { debit: 0, credit: 0 };
      return {
        accountId: account.id,
        accountCode: account.code,
        accountName: account.name,
        accountType: account.type,
        isActive: account.isActive,
        debit: movement.debit,
        credit: movement.credit,
        balance: movement.debit - movement.credit,
      };
    });
    const summary = rows.reduce(
      (result, row) => ({
        debit: result.debit + row.debit,
        credit: result.credit + row.credit,
      }),
      { debit: 0, credit: 0 },
    );
    if (summary.debit !== summary.credit) {
      throw new BadRequestException('Trial balance does not net to zero');
    }
    return {
      from: query.from ?? null,
      to: query.as_of ?? query.to ?? null,
      rows,
      totals: summary,
      difference: summary.debit - summary.credit,
    };
  }
  private resolveRange(query: TrialBalanceQueryDto) {
    if (query.as_of && (query.from || query.to)) {
      throw new BadRequestException('Use as_of or from/to, not both');
    }
    if (query.from && query.to && query.from > query.to) {
      throw new BadRequestException('from cannot be later than to');
    }
    if (query.as_of) {
      return { lte: new Date(query.as_of) };
    }
    return {
      gte: query.from ? new Date(query.from) : undefined,
      lte: query.to ? new Date(query.to) : undefined,
    };
  }
}
