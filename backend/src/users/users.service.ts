import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { RoleName } from '@prisma/client';
import { AuditService } from '../audit/audit.service';
import { hashPassword } from '../auth/password';
import { paginate } from '../common/pagination/paginate';
import { PaginationQueryDto } from '../common/pagination/pagination-query.dto';
import { PrismaService } from '../prisma/prisma.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

// passwordHash is never selected
const SAFE_USER = {
  id: true,
  name: true,
  email: true,
  isActive: true,
  role: { select: { name: true } },
} as const;

@Injectable()
export class UsersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  async findAll(query: PaginationQueryDto) {
    const [data, total] = await this.prisma.$transaction([
      this.prisma.user.findMany({
        select: SAFE_USER,
        orderBy: { name: 'asc' },
        skip: query.skip,
        take: query.limit,
      }),
      this.prisma.user.count(),
    ]);
    return paginate(data, total, query);
  }

  async findOne(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: SAFE_USER,
    });
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  async create(dto: CreateUserDto, actorId: string) {
    const user = await this.prisma.user.create({
      data: {
        name: dto.name,
        email: dto.email,
        passwordHash: await hashPassword(dto.password),
        role: { connect: { name: dto.role } },
      },
      select: SAFE_USER,
    });
    await this.audit.log({
      userId: actorId,
      action: 'create',
      entity: 'user',
      entityId: user.id,
      after: { email: user.email, role: user.role.name },
    });
    return user;
  }

  async update(id: string, dto: UpdateUserDto, actorId: string) {
    const before = await this.findOne(id);
    const losesAdmin =
      dto.isActive === false ||
      (dto.role !== undefined && dto.role !== RoleName.admin);
    if (id === actorId && losesAdmin) {
      throw new BadRequestException(
        'You cannot deactivate or demote your own account',
      );
    }

    const user = await this.prisma.user.update({
      where: { id },
      data: {
        name: dto.name,
        email: dto.email,
        isActive: dto.isActive,
        passwordHash: dto.password
          ? await hashPassword(dto.password)
          : undefined,
        role: dto.role ? { connect: { name: dto.role } } : undefined,
      },
      select: SAFE_USER,
    });

    // Sign the user out everywhere after a sensitive change
    if (dto.password || dto.role || dto.isActive === false) {
      await this.prisma.refreshToken.deleteMany({ where: { userId: id } });
    }
    await this.audit.log({
      userId: actorId,
      action: 'update',
      entity: 'user',
      entityId: id,
      before: {
        email: before.email,
        role: before.role.name,
        isActive: before.isActive,
      },
      after: {
        email: user.email,
        role: user.role.name,
        isActive: user.isActive,
        passwordChanged: Boolean(dto.password),
      },
    });
    return user;
  }

  // Users are deactivated, never deleted, so their history stays intact
  deactivate(id: string, actorId: string) {
    return this.update(id, { isActive: false }, actorId);
  }
}