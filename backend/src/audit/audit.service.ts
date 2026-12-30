import { Injectable } from '@nestjs/common';
import type { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AuditService {
  constructor(private readonly prisma: PrismaService) {}
  async log(entry: {
    userId?: string | null;
    action: string;
    entity: string;
    entityId: string;
    before?: Prisma.InputJsonObject;
    after?: Prisma.InputJsonObject;
  }): Promise<void> {
    // audit_logs has no timestamp column, so the time is stored in "after"
    await this.prisma.auditLog.create({
      data: {
        ...entry,
        after: { ...entry.after, at: new Date().toISOString() },
      },
    });
  }
}