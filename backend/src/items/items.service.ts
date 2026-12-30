import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { paginate } from '../common/pagination/paginate';
import { PrismaService } from '../prisma/prisma.service';
import {
  CreateItemDto,
  ItemQueryDto,
  PackageComponentDto,
  PriceRuleDto,
  UpdateItemDto,
} from './item.dto';

@Injectable()
export class ItemsService {
  constructor(private readonly prisma: PrismaService) {}
  async findAll(query: ItemQueryDto) {
    const where: Prisma.ItemWhereInput = {
      type: query.type,
      OR: query.search
        ? [
            { sku: { contains: query.search, mode: 'insensitive' } },
            { name: { contains: query.search, mode: 'insensitive' } },
          ]
        : undefined,
    };
    const [data, total] = await Promise.all([
      this.prisma.item.findMany({
        where,
        skip: query.skip,
        take: query.limit,
        orderBy: { sku: 'asc' },
        include: {
          incomeAccount: { select: { id: true, code: true, name: true } },
          expenseAccount: { select: { id: true, code: true, name: true } },
          inventoryAccount: { select: { id: true, code: true, name: true } },
        },
      }),
      this.prisma.item.count({ where }),
    ]);
    return paginate(data, total, query);
  }
  async findOne(id: string) {
    const item = await this.prisma.item.findUnique({
      where: { id },
      include: {
        priceRules: { orderBy: { validFrom: 'desc' } },
        packageComponents: true,
      },
    });
    if (!item) throw new NotFoundException('Item not found');
    return item;
  }
  async create(dto: CreateItemDto, actorId: string) {
    await this.assertAccounts(dto);
    return this.prisma.item.create({
      data: { ...dto, createdBy: actorId },
    });
  }
  async update(id: string, dto: UpdateItemDto) {
    await this.findOne(id);
    await this.assertAccounts(dto);
    return this.prisma.item.update({ where: { id }, data: dto });
  }
  async remove(id: string) {
    await this.findOne(id);
    const used = await this.prisma.priceRule.count({ where: { itemId: id } });
    if (used > 0) {
      throw new ConflictException('Item is in use and cannot be deleted');
    }
    await this.prisma.item.delete({ where: { id } });
    return { deleted: true };
  }
  async getPrices(id: string) {
    await this.findOne(id);
    return this.prisma.priceRule.findMany({
      where: { itemId: id },
      orderBy: [{ validFrom: 'desc' }, { orgSize: 'asc' }],
    });
  }
  async putPrices(id: string, prices: PriceRuleDto[], actorId: string) {
    await this.findOne(id);
    const keys = new Set<string>();
    for (const price of prices) {
      if (price.minPrice > price.maxPrice) {
        throw new BadRequestException('minPrice cannot exceed maxPrice');
      }
      if (
        price.defaultPrice < price.minPrice ||
        price.defaultPrice > price.maxPrice
      ) {
        throw new BadRequestException(
          'defaultPrice must be within minPrice and maxPrice',
        );
      }
      if (price.validTo && price.validTo < price.validFrom) {
        throw new BadRequestException('validTo cannot precede validFrom');
      }
      const key = `${price.orgSize}:${price.billingUnit}:${price.validFrom}`;
      if (keys.has(key)) {
        throw new BadRequestException('Duplicate price rule in request');
      }
      keys.add(key);
    }
    await this.prisma.$transaction(
      prices.map((price) =>
        this.prisma.priceRule.upsert({
          where: {
            itemId_orgSize_billingUnit_validFrom: {
              itemId: id,
              orgSize: price.orgSize,
              billingUnit: price.billingUnit,
              validFrom: new Date(price.validFrom),
            },
          },
          create: {
            itemId: id,
            orgSize: price.orgSize,
            billingUnit: price.billingUnit,
            minPrice: BigInt(price.minPrice),
            maxPrice: BigInt(price.maxPrice),
            defaultPrice: BigInt(price.defaultPrice),
            validFrom: new Date(price.validFrom),
            validTo: price.validTo ? new Date(price.validTo) : undefined,
            createdBy: actorId,
          },
          update: {
            minPrice: BigInt(price.minPrice),
            maxPrice: BigInt(price.maxPrice),
            defaultPrice: BigInt(price.defaultPrice),
            validTo: price.validTo ? new Date(price.validTo) : null,
          },
        }),
      ),
    );
    return this.getPrices(id);
  }
  async putComponents(
    id: string,
    components: PackageComponentDto[],
    actorId: string,
  ) {
    const item = await this.findOne(id);
    if (item.type !== 'package') {
      throw new BadRequestException('Components require a package item');
    }
    const share = components.reduce(
      (total, component) => total + component.revenueSharePercent,
      0,
    );
    if (Math.abs(share - 100) > 0.001) {
      throw new BadRequestException('Revenue shares must total 100');
    }
    await this.prisma.$transaction(async (tx) => {
      await tx.packageComponent.deleteMany({ where: { packageItemId: id } });
      await tx.packageComponent.createMany({
        data: components.map((component) => ({
          packageItemId: id,
          component: component.component,
          quantity: component.quantity,
          revenueSharePercent: component.revenueSharePercent,
          createdBy: actorId,
        })),
      });
    });
    return this.findOne(id);
  }
  private async assertAccounts(
    dto: Pick<
      CreateItemDto,
      'incomeAccountId' | 'expenseAccountId' | 'inventoryAccountId'
    >,
  ) {
    const ids = [
      dto.incomeAccountId,
      dto.expenseAccountId,
      dto.inventoryAccountId,
    ].filter((id): id is string => Boolean(id));
    const accounts = await this.prisma.account.count({
      where: { id: { in: ids }, isActive: true },
    });
    if (accounts !== new Set(ids).size) {
      throw new BadRequestException('An account is missing or inactive');
    }
  }
}
