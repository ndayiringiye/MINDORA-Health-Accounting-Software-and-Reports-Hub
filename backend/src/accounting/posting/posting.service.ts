import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { JournalStatus, NumberSequenceType, Prisma } from '@prisma/client';
import { NumberSequencesService } from '../../settings/number-sequences.service';
import { assertAccounts, assertBalanced } from './posting.checks';
// The only place where journal entries become posted or reversed.
// Callers pass their transaction, so everything saves or nothing does.
@Injectable()
export class PostingService {
  constructor(private readonly sequences: NumberSequencesService) {}
  async postDraft(tx: Prisma.TransactionClient, id: string): Promise<void> {
    const claimed = await tx.journalEntry.updateMany({
      where: { id, status: JournalStatus.draft },
      data: { status: JournalStatus.posted, postedAt: new Date() },
    });
    const entry = await this.load(tx, id);
    if (claimed.count !== 1) {
      throw new ConflictException(
        'Posted entries cannot be edited, deleted or posted again. Reverse instead',
      );
    }
    await this.assertOpenPeriod(tx, entry.date);
    assertBalanced(entry.lines);
    await assertAccounts(tx, entry.lines.map((l) => l.accountId));
  }
  async reverse(
    tx: Prisma.TransactionClient,
    id: string,
    dto: { date?: string; memo?: string },
    actorId: string,
  ): Promise<string> {
    const original = await this.load(tx, id);
    const claimed = await tx.journalEntry.updateMany({
      where: { id, status: JournalStatus.posted },
      data: { status: JournalStatus.reversed },
    });
    if (claimed.count !== 1) {
      throw new ConflictException('Only a posted entry can be reversed');
    }
    // Today in Kigali (UTC+2)
    const today = new Date(Date.now() + 2 * 3600_000).toISOString().slice(0, 10);
    const date = new Date(dto.date ?? today);
    if (date < original.date) {
      throw new BadRequestException(
        'A reversal cannot be dated before the original entry',
      );
    }
    await this.assertOpenPeriod(tx, date);
    const reversal = await tx.journalEntry.create({
      data: {
        number: await this.sequences.next(NumberSequenceType.journal, tx),
        date,
        memo: dto.memo ?? `Reversal of ${original.number}`,
        status: JournalStatus.posted,
        postedAt: new Date(),
        sourceType: original.sourceType,
        sourceId: original.sourceId,
        reversalOfId: original.id,
        createdBy: actorId,
        lines: {
          create: original.lines.map((l) => ({
            accountId: l.accountId,
            debit: l.credit,
            credit: l.debit,
            contactId: l.contactId,
            segmentId: l.segmentId,
            contractId: l.contractId,
            createdBy: actorId,
          })),
        },
      },
    });
    return reversal.id;
  }
  private async load(tx: Prisma.TransactionClient, id: string) {
    const entry = await tx.journalEntry.findUnique({
      where: { id },
      include: { lines: true },
    });
    if (!entry) throw new NotFoundException('Journal entry not found');
    return entry;
  }
  // FOR SHARE makes a period close wait until this posting has finished
  private async assertOpenPeriod(tx: Prisma.TransactionClient, date: Date) {
    const day = date.toISOString().slice(0, 10);
    const [period] = await tx.$queryRaw<{ status: string }[]>`
      SELECT status::text AS status FROM accounting_periods
      WHERE ${day}::date BETWEEN start_date AND end_date
      FOR SHARE`;
    if (!period) {
      throw new BadRequestException(`No accounting period covers ${day}`);
    }
    if (period.status !== 'open') {
      throw new BadRequestException(`The accounting period for ${day} is closed`);
    }
  }
}