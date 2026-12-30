import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
  OnModuleInit,
} from '@nestjs/common';
import { JournalStatus, NumberSequenceType, Prisma } from '@prisma/client';
import { AuditService } from '../../audit/audit.service';
import { paginate } from '../../common/pagination/paginate';
import { PrismaService } from '../../prisma/prisma.service';
import { NumberSequencesService } from '../../settings/number-sequences.service';
import {
  CreateJournalEntryDto,
  JournalLineDto,
  JournalQueryDto,
  ReverseJournalEntryDto,
  UpdateJournalEntryDto,
} from './journal.dto';
import { assertAccounts, assertBalanced } from '../posting/posting.checks';
import { PostingService } from '../posting/posting.service';
const SEGMENTS = [
  { code: 'board_game', name: 'Board game' },
  { code: 'training', name: 'Training' },
  { code: 'subscription', name: 'Subscription' },
  { code: 'b2g', name: 'B2G' },
  { code: 'clinic', name: 'Clinic' },
];
const include = {
  lines: {
    include: {
      account: { select: { code: true, name: true } },
      segment: { select: { code: true, name: true } },
    },
    orderBy: [{ debit: 'desc' }, { id: 'asc' }],
  },
} satisfies Prisma.JournalEntryInclude;
type Entry = Prisma.JournalEntryGetPayload<{ include: typeof include }>;

// BigInt cannot be sent as JSON. Each amount is capped well inside
// the safe integer range, so Number() is exact.
const view = (entry: Entry) => ({
  ...entry,
  date: entry.date.toISOString().slice(0, 10),
  lines: entry.lines.map((l) => ({
    ...l,
    debit: Number(l.debit),
    credit: Number(l.credit),
  })),
});
const snapshot = (entry: Entry): Prisma.InputJsonObject =>
  JSON.parse(JSON.stringify(view(entry))) as Prisma.InputJsonObject;
@Injectable()
export class JournalsService implements OnModuleInit {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
    private readonly sequences: NumberSequencesService,
    private readonly posting: PostingService,
  ) {}
  // NumberSequencesService creates the "journal" sequence itself
  async onModuleInit(): Promise<void> {
    await this.prisma.segment.createMany({
      data: SEGMENTS,
      skipDuplicates: true,
    });
  }
  async findAll(query: JournalQueryDto) {
    const where: Prisma.JournalEntryWhereInput = {
      status: query.status,
      date: {
        gte: query.from ? new Date(query.from) : undefined,
        lte: query.to ? new Date(query.to) : undefined,
      },
    };
    const [rows, total] = await Promise.all([
      this.prisma.journalEntry.findMany({
        where,
        include,
        orderBy: [{ date: 'desc' }, { number: 'desc' }],
        skip: query.skip,
        take: query.limit,
      }),
      this.prisma.journalEntry.count({ where }),
    ]);
    return paginate(rows.map(view), total, query);
  }
  async findOne(id: string) {
    return view(await this.load(this.prisma, id));
  }
  async create(dto: CreateJournalEntryDto, actorId: string) {
    assertBalanced(dto.lines);
    const entry = await this.prisma.$transaction(async (tx) => {
      const lines = await this.toLines(tx, dto.lines, actorId);
      return tx.journalEntry.create({
        data: {
          number: await this.sequences.next(NumberSequenceType.journal, tx),
          date: new Date(dto.date),
          memo: dto.memo,
          sourceType: 'manual',
          createdBy: actorId,
          lines: { create: lines },
        },
        include,
      });
    });
    await this.record('create', actorId, undefined, entry);
    return view(entry);
  }
  async update(id: string, dto: UpdateJournalEntryDto, actorId: string) {
    if (dto.lines) assertBalanced(dto.lines);
    const { before, after } = await this.prisma.$transaction(async (tx) => {
      await this.lockDraft(tx, id);
      const before = await this.load(tx, id);
      const lines = dto.lines
        ? await this.toLines(tx, dto.lines, actorId)
        : undefined;
      const after = await tx.journalEntry.update({
        where: { id },
        data: {
          date: dto.date ? new Date(dto.date) : undefined,
          memo: dto.memo,
          lines: lines ? { deleteMany: {}, create: lines } : undefined,
        },
        include,
      });
      return { before, after };
    });
    await this.record('update', actorId, before, after);
    return view(after);
  }
  async remove(id: string, actorId: string) {
    const before = await this.prisma.$transaction(async (tx) => {
      await this.lockDraft(tx, id);
      const entry = await this.load(tx, id);
      await tx.journalEntry.delete({ where: { id } });
      return entry;
    });
    await this.record('delete', actorId, before, undefined);
    return { deleted: true };
  }
  async post(id: string, actorId: string) {
    const entry = await this.prisma.$transaction(async (tx) => {
      await this.posting.postDraft(tx, id);
      return this.load(tx, id);
    });
    await this.record('post', actorId, undefined, entry);
    return view(entry);
  }
  async reverse(id: string, dto: ReverseJournalEntryDto, actorId: string) {
    const reversal = await this.prisma.$transaction(async (tx) => {
      const reversalId = await this.posting.reverse(tx, id, dto, actorId);
      return this.load(tx, reversalId);
    });
    await this.record('reverse', actorId, undefined, reversal);
    return view(reversal);
  }  private async load(db: Prisma.TransactionClient, id: string) {
    const entry = await db.journalEntry.findUnique({ where: { id }, include });
    if (!entry) throw new NotFoundException('Journal entry not found');
    return entry;
  }
  // Locks the row until the transaction ends, and only if it is a draft
  private async lockDraft(tx: Prisma.TransactionClient, id: string) {
    const locked = await tx.journalEntry.updateMany({
      where: { id, status: JournalStatus.draft },
      data: { status: JournalStatus.draft },
    });
    if (locked.count === 1) return;
    await this.load(tx, id);
    throw new ConflictException(
      'Posted entries cannot be edited, deleted or posted again. Reverse instead',
    );
  }
  private async toLines(
    tx: Prisma.TransactionClient,
    lines: JournalLineDto[],
    actorId: string,
  ) {
    await assertAccounts(tx, lines.map((l) => l.accountId));
    const segments = await tx.segment.findMany({ where: { isActive: true } });
    const ids = new Map(segments.map((s) => [s.code, s.id]));
    return lines.map((l) => {
      const segmentId = l.segment ? ids.get(l.segment) : undefined;
      if (l.segment && !segmentId) {
        throw new BadRequestException(`Segment ${l.segment} is not active`);
      }
      return {
        accountId: l.accountId,
        debit: BigInt(l.debit),
        credit: BigInt(l.credit),
        contactId: l.contactId,
        segmentId,
        contractId: l.contractId,
        createdBy: actorId,
      };
    });
  }
  private record(action: string, userId: string, before?: Entry, after?: Entry) {
    return this.audit.log({
      userId,
      action,
      entity: 'journal_entry',
      entityId: (after ?? before)!.id,
      before: before ? snapshot(before) : undefined,
      after: after ? snapshot(after) : undefined,
    });
  }
}