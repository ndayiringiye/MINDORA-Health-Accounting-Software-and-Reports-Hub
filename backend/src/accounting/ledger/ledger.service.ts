import { BadRequestException, Injectable } from '@nestjs/common';
import { JournalStatus } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { LedgerQueryDto } from './ledger.dto';

@Injectable()
export class LedgerService {
  constructor(private readonly prisma: PrismaService) {}
  async findAll(query: LedgerQueryDto) {
    this.validateRange(query.from, query.to);
    const lines = await this.prisma.journalLine.findMany({
      where: {
        accountId: query.account_id,
        entry: {
          status: { in: [JournalStatus.posted, JournalStatus.reversed] },
          date: {
            gte: query.from ? new Date(query.from) : undefined,
            lte: query.to ? new Date(query.to) : undefined,
          },
        },
      },
      include: {
        account: { select: { code: true, name: true, type: true } },
        entry: {
          select: { number: true, date: true, memo: true, postedAt: true },
        },
        segment: { select: { code: true, name: true } },
      },
      orderBy: [
        { entry: { date: 'asc' } },
        { entry: { number: 'asc' } },
        { id: 'asc' },
      ],
    });
    const balances = await this.openingBalances(query);
    const running = (line: (typeof lines)[number]) => {
      const net = (balances.get(line.accountId) ?? BigInt(0)) + line.debit - line.credit;
      balances.set(line.accountId, net);
      const debitNormal = line.account.type === 'asset' || line.account.type === 'expense';
      return Number(debitNormal ? net : -net);
    };
    return lines.map((line) => ({
      balance: running(line),
      id: line.id,
      entryNumber: line.entry.number,
      date: line.entry.date.toISOString().slice(0, 10),
      postedAt: line.entry.postedAt,
      memo: line.entry.memo,
      accountId: line.accountId,
      accountCode: line.account.code,
      accountName: line.account.name,
      debit: Number(line.debit),
      credit: Number(line.credit),
      segment: line.segment,
      contactId: line.contactId,
      contractId: line.contractId,
    }));
  }
  private async openingBalances(query: LedgerQueryDto) {
    if (!query.from) return new Map<string, bigint>();
    const sums = await this.prisma.journalLine.groupBy({
      by: ['accountId'],
      where: {
        accountId: query.account_id,
        entry: {
          status: { in: [JournalStatus.posted, JournalStatus.reversed] },
          date: { lt: new Date(query.from) },
        },
      },
      _sum: { debit: true, credit: true },
    });
    return new Map<string, bigint>(
      sums.map((s) => [s.accountId, (s._sum.debit ?? BigInt(0)) - (s._sum.credit ?? BigInt(0))]),
    );
  }
  private validateRange(from?: string, to?: string) {
    if (from && to && from > to) {
      throw new BadRequestException('from cannot be later than to');
    }
  }
}
