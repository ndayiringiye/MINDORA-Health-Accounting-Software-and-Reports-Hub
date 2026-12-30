import { Controller, Get, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Prisma, RoleName } from '@prisma/client';
import { Roles } from '../common/guards/decorators';
import { paginate } from '../common/pagination/paginate';
import { PrismaService } from '../prisma/prisma.service';
import { AuditQueryDto } from './dto/audit-query.dto';

// Read-only on purpose: there are no routes to change or delete audit records
@ApiTags('audit-logs')
@ApiBearerAuth()
@Roles(RoleName.admin)
@Controller('audit-logs')
export class AuditController {
  constructor(private readonly prisma: PrismaService) {}
  @Get()
  async findAll(@Query() query: AuditQueryDto) {
    const filters: Prisma.Sql[] = [];
    if (query.userId) {
      filters.push(Prisma.sql`user_id = ${query.userId}::uuid`);
    }
    if (query.action) filters.push(Prisma.sql`action = ${query.action}`);
    if (query.entity) filters.push(Prisma.sql`entity = ${query.entity}`);
    if (query.entityId) {
      filters.push(Prisma.sql`entity_id = ${query.entityId}`);
    }
    const where = filters.length
      ? Prisma.sql`WHERE ${Prisma.join(filters, ' AND ')}`
      : Prisma.empty;
    // Raw query because the time is inside the "after" JSON, and Prisma
    // cannot sort by it. Values above are sent as parameters.
    const data = await this.prisma.$queryRaw<unknown[]>(Prisma.sql`
      SELECT id, user_id AS "userId", action, entity,
             entity_id AS "entityId", "before", "after"
      FROM audit_logs ${where}
      ORDER BY "after"->>'at' DESC NULLS LAST, id
      LIMIT ${query.limit} OFFSET ${query.skip}
    `);
    const [{ total }] = await this.prisma.$queryRaw<{ total: number }[]>(
      Prisma.sql`SELECT count(*)::int AS total FROM audit_logs ${where}`,
    );
    return paginate(data, total, query);
  }
}