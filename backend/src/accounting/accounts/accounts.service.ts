import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateAccountDto, UpdateAccountDto } from './account.dto';
@Injectable()
export class AccountsService {
  constructor(private readonly prisma: PrismaService) {}
  findAll() {
    return this.prisma.account.findMany({ orderBy: { code: 'asc' } });
  }
  async findOne(id: string) {
    const account = await this.prisma.account.findUnique({ where: { id } });
    if (!account) throw new NotFoundException('Account not found');
    return account;
  }
  async create(dto: CreateAccountDto, userId: string) {
    const existing = await this.prisma.account.findUnique({ where: { code: dto.code } });
    if (existing) throw new ConflictException(`Account ${dto.code} already exists`);
    if (dto.parentId) await this.findOne(dto.parentId);
    return this.prisma.account.create({ data: { ...dto, createdBy: userId } });
  }
  async update(id: string, dto: UpdateAccountDto) {
    const account = await this.findOne(id);
    if (account.isSystem && dto.isActive === false) {
      throw new BadRequestException('A system account cannot be archived');
    }
    if (dto.parentId) await this.checkParent(id, dto.parentId);
    return this.prisma.account.update({ where: { id }, data: dto });
  }
  // Plan rule: delete an unused account; archive it if it is in use.
  async archive(id: string) {
    const account = await this.findOne(id);
    if (account.isSystem) {
      throw new BadRequestException('A system account cannot be deleted or archived');
    }
    const used =
      (await this.prisma.account.count({ where: { parentId: id } })) +
      (await this.prisma.journalLine.count({ where: { accountId: id } })) +
      (await this.prisma.item.count({
        where: { OR: [{ incomeAccountId: id }, { expenseAccountId: id }, { inventoryAccountId: id }] },
      }));
    if (used > 0) return this.update(id, { isActive: false });
    return this.prisma.account.delete({ where: { id } });
  }
  private async checkParent(id: string, parentId: string) {
    let next: string | null = parentId;
    while (next) {
      if (next === id) throw new BadRequestException('An account cannot be its own parent');
      next = (await this.findOne(next)).parentId;
    }
  }
}
