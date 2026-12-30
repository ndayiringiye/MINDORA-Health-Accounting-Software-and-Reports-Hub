import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { paginate } from '../common/pagination/paginate';
import { PrismaService } from '../prisma/prisma.service';
import {
  ContactQueryDto,
  CreateContactDto,
  UpdateContactDto,
} from './contact.dto';
@Injectable()
export class ContactsService {
  constructor(private readonly prisma: PrismaService) {}
  async findAll(query: ContactQueryDto) {
    const where: Prisma.ContactWhereInput = {
      type: query.type,
      orgSize: query.org_size,
      OR: query.search
        ? [
            { name: { contains: query.search, mode: 'insensitive' } },
            { email: { contains: query.search, mode: 'insensitive' } },
            { tin: { contains: query.search, mode: 'insensitive' } },
          ]
        : undefined,
    };
    const [data, total] = await Promise.all([
      this.prisma.contact.findMany({
        where,
        skip: query.skip,
        take: query.limit,
        orderBy: { name: 'asc' },
      }),
      this.prisma.contact.count({ where }),
    ]);
    return paginate(data, total, query);
  }
  async findOne(id: string) {
    const contact = await this.prisma.contact.findUnique({ where: { id } });
    if (!contact) throw new NotFoundException('Contact not found');
    return contact;
  }
  async create(dto: CreateContactDto, actorId: string) {
    return this.prisma.contact.create({
      data: { ...dto, createdBy: actorId },
    });
  }
  async update(id: string, dto: UpdateContactDto) {
    await this.findOne(id);
    return this.prisma.contact.update({ where: { id }, data: dto });
  }
  async remove(id: string) {
    await this.findOne(id);
    const journalLines = await this.prisma.journalLine.count({
      where: { contactId: id },
    });
    if (journalLines > 0) {
      throw new ConflictException('Contact is in use and cannot be deleted');
    }
    await this.prisma.contact.delete({ where: { id } });
    return { deleted: true };
  }
}
