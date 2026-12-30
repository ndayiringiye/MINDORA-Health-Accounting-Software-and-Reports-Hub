import {
  BadRequestException,
  Injectable,
  OnModuleInit,
} from '@nestjs/common';
import { NumberSequenceType, Prisma } from '@prisma/client';
import { AuditService } from '../audit/audit.service';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateSequenceDto } from './dto/update-sequence.dto';

const DEFAULTS: { type: NumberSequenceType; prefix: string }[] = [
  { type: NumberSequenceType.invoice, prefix: 'INV-' },
  { type: NumberSequenceType.bill, prefix: 'BILL-' },
  { type: NumberSequenceType.journal, prefix: 'JE-' },
  { type: NumberSequenceType.payment, prefix: 'PAY-' },
];

@Injectable()
export class NumberSequencesService implements OnModuleInit {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  async onModuleInit(): Promise<void> {
    await this.prisma.numberSequence.createMany({
      data: DEFAULTS.map((d) => ({ ...d, nextNumber: 1 })),
      skipDuplicates: true,
    });
  }

  findAll() {
    return this.prisma.numberSequence.findMany({ orderBy: { type: 'asc' } });
  }

  // Pass the transaction that saves the document, so a failed save
  // does not use up a number
  async next(
    type: NumberSequenceType,
    tx: Prisma.TransactionClient,
  ): Promise<string> {
    const row = await tx.numberSequence.update({
      where: { type },
      data: { nextNumber: { increment: 1 } },
    });
    return `${row.prefix}${String(row.nextNumber - 1).padStart(type === NumberSequenceType.journal ? 5 : 4, '0')}`;
  }

  async update(
    type: NumberSequenceType,
    dto: UpdateSequenceDto,
    actorId: string,
  ) {
    const before = await this.prisma.numberSequence.findUniqueOrThrow({
      where: { type },
    });
    const changed = await this.prisma.numberSequence.updateMany({
      where: {
        type,
        // the counter may only move forward, or numbers would repeat
        nextNumber:
          dto.nextNumber === undefined ? undefined : { lte: dto.nextNumber },
      },
      data: { prefix: dto.prefix, nextNumber: dto.nextNumber },
    });
    if (changed.count !== 1) {
      throw new BadRequestException('nextNumber cannot go backwards');
    }
    const after = await this.prisma.numberSequence.findUniqueOrThrow({
      where: { type },
    });
    await this.audit.log({
      userId: actorId,
      action: 'update',
      entity: 'number_sequence',
      entityId: after.id,
      before: { prefix: before.prefix, nextNumber: before.nextNumber },
      after: { prefix: after.prefix, nextNumber: after.nextNumber },
    });
    return after;
  }
}